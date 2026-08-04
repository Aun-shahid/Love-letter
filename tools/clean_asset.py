"""
clean_asset.py — turn a generated image into a usable game sprite.

    python tools/clean_asset.py in.jpg -o out.png
    python tools/clean_asset.py in.jpg -o out.png --keep-bg      # scenery
    python tools/clean_asset.py in.jpg -o out.png --width 240    # force resolution
    python tools/clean_asset.py in.jpg -o out.png --colors 24    # tighter palette
    python tools/clean_asset.py in.jpg -o out.png --debug        # show the search

Why this exists
---------------
Gemini returns "pixel art" that is not actually pixel art:

  1. It is rendered huge (e.g. 1408x768) with each logical pixel drawn as a
     block, so the file is ~100x bigger than the art inside it.
  2. It comes back as JPEG, so every block edge is wrapped in compression mush
     and the flat colours are no longer flat.
  3. Asking for a transparent background makes it *draw a checkerboard* — the
     visual shorthand for transparency — instead of an alpha channel.

Finding the real resolution
---------------------------
The obvious approach is to look for an integer block size by measuring where
colour changes land. That fails on real output, and it's worth knowing why:
a 1408px-wide image of 240px art is upscaled by **5.87**, not by an integer.
Blocks are 5 or 6 pixels wide in an irregular pattern, so there is no integer
grid to lock onto and edge-period detection confidently returns nonsense.

So instead we ask directly: *for each candidate width N, if the source really
were N pixels across, how well does N reconstruct the image?* Downscale to N
by area-average, blow it back up with NEAREST, and measure the difference. At
the true resolution the error collapses — on the test portrait it drops from
~3.0 to 1.19 at exactly N=240, with every neighbouring value up at 2.8-3.2.
"""

from __future__ import annotations

import argparse
import sys
from collections import deque

import numpy as np
from PIL import Image


# ----------------------------------------------------------------------------
# 1. Find the true source resolution
# ----------------------------------------------------------------------------

def _reconstruction_error(src: Image.Image, orig: np.ndarray, n: int) -> float:
    """Downscale to width n, blow back up, and see how much we lost."""
    w, h = src.size
    nh = max(1, round(h * n / w))
    back = src.resize((n, nh), Image.BOX).resize((w, h), Image.NEAREST)
    return float(np.abs(np.array(back).astype(np.float32) - orig).mean())


def detect_source_width(src: Image.Image, lo: int = 32, hi: int = 512,
                        debug: bool = False) -> int:
    """
    Recover the width the art was actually drawn at.

    Coarse sweep to find the neighbourhood, then a fine sweep around it. Where
    several widths tie, take the SMALLEST — integer-scaled art scores equally
    well at N and 2N, and N is the one we want.
    """
    w, _ = src.size
    hi = min(hi, w // 2)
    if hi <= lo:
        return w
    orig = np.array(src).astype(np.float32)

    coarse = {n: _reconstruction_error(src, orig, n) for n in range(lo, hi + 1, 8)}
    best_coarse = min(coarse, key=coarse.get)

    fine_lo = max(lo, best_coarse - 10)
    fine_hi = min(hi, best_coarse + 10)
    fine = {n: _reconstruction_error(src, orig, n) for n in range(fine_lo, fine_hi + 1)}

    scores = {**coarse, **fine}
    floor = min(scores.values())

    # Anything within 30% of the floor counts as "explains the image"; take the
    # smallest such width so we land on the fundamental, not a multiple of it.
    good = [n for n, e in scores.items() if e <= floor * 1.3]
    chosen = min(good)

    if debug:
        near = sorted(scores.items())[:0] or sorted(fine.items(), key=lambda kv: kv[1])[:6]
        print("      best widths: " + ", ".join(f"{n}:{e:.2f}" for n, e in near))
        print(f"      floor {floor:.2f}, chose {chosen}")
    return chosen


# ----------------------------------------------------------------------------
# 2. Palette
# ----------------------------------------------------------------------------

def quantise(rgb: np.ndarray, colors: int) -> np.ndarray:
    """Snap to a small palette so the flats are genuinely flat again."""
    img = Image.fromarray(rgb, "RGB")
    pal = img.quantize(colors=colors, method=Image.Quantize.MEDIANCUT,
                       dither=Image.Dither.NONE)
    return np.array(pal.convert("RGB"))


# ----------------------------------------------------------------------------
# 3. Background
# ----------------------------------------------------------------------------

def remove_background(rgb: np.ndarray, tol: int = 26) -> np.ndarray:
    """
    Flood-fill inward from every border pixel; whatever it reaches becomes
    transparent.

    Seeding from the entire border rather than one corner is what handles the
    fake transparency checkerboard: its two colours each form a separate
    diagonally-connected network and both touch the edge, so both get eaten.
    8-connectivity matters for the same reason.
    """
    h, w, _ = rgb.shape
    flat = rgb.astype(np.int16)
    bg = np.zeros((h, w), dtype=bool)
    seen = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()

    for x in range(w):
        for y in (0, h - 1):
            if not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if not seen[y, x]:
                seen[y, x] = True
                q.append((y, x))

    neighbours = ((-1, -1), (-1, 0), (-1, 1), (0, -1),
                  (0, 1), (1, -1), (1, 0), (1, 1))

    while q:
        y, x = q.popleft()
        bg[y, x] = True
        ref = flat[y, x]
        for dy, dx in neighbours:
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not seen[ny, nx]:
                if np.abs(flat[ny, nx] - ref).max() <= tol:
                    seen[ny, nx] = True
                    q.append((ny, nx))

    rgba = np.dstack([rgb, np.full((h, w), 255, dtype=np.uint8)])
    rgba[bg, 3] = 0
    return rgba


def remove_chroma(rgb: np.ndarray, key: tuple[int, int, int], tol: int = 90) -> np.ndarray:
    """
    Key out a known backdrop colour.

    Far safer than flood-filling from the edges, which cannot tell a dark
    background from a dark shirt — that exact failure deleted Chichi's torso.
    With a magenta backdrop we can use a generous tolerance (JPEG smears the
    boundary badly) and still never touch the character.
    """
    diff = np.abs(rgb.astype(np.int16) - np.array(key, dtype=np.int16)).sum(axis=2)
    bg = diff <= tol
    rgba = np.dstack([rgb, np.full(rgb.shape[:2], 255, dtype=np.uint8)])
    rgba[bg, 3] = 0

    # JPEG leaves a magenta halo one pixel wide around the subject. Pull any
    # surviving pixel back toward neutral if it is still magenta-dominant.
    edge = (~bg) & (diff <= tol * 2.2)
    if edge.any():
        px = rgba[edge][:, :3].astype(np.int16)
        # Magenta = high R and B, low G. Clamp R and B toward G to kill the fringe.
        g = px[:, 1]
        px[:, 0] = np.minimum(px[:, 0], g + 40)
        px[:, 2] = np.minimum(px[:, 2], g + 40)
        rgba[edge, :3] = px.astype(np.uint8)
    return rgba


def trim(rgba: np.ndarray) -> np.ndarray:
    """Crop to the visible content."""
    solid = rgba[:, :, 3] > 0
    if not solid.any():
        return rgba
    ys, xs = np.where(solid)
    return rgba[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]


# ----------------------------------------------------------------------------

def main() -> int:
    ap = argparse.ArgumentParser(description="Clean a generated image into a game sprite.")
    ap.add_argument("input")
    ap.add_argument("-o", "--out", required=True)
    ap.add_argument("--width", type=int, default=0, help="force source width (0 = detect)")
    ap.add_argument("--colors", type=int, default=32, help="palette size (0 = skip)")
    ap.add_argument("--tol", type=int, default=26, help="background colour tolerance")
    ap.add_argument("--chroma-tol", type=int, default=200,
                    help="how far a pixel may sit from the chroma colour and still "
                         "count as background (sum of RGB deltas). Generous on "
                         "purpose: JPEG smears the boundary badly and magenta is "
                         "nowhere near this game's palette. 90 was too tight and "
                         "silently keyed nothing on a tightly-cropped subject.")
    ap.add_argument("--chroma", default="FF00FF",
                    help="backdrop colour to key out, hex; 'none' = flood-fill from edges")
    ap.add_argument("--keep-bg", action="store_true", help="scenery: keep the background")
    ap.add_argument("--scale", type=int, default=1, help="integer upscale of the result")
    ap.add_argument("--debug", action="store_true", help="show the resolution search")
    args = ap.parse_args()

    src = Image.open(args.input).convert("RGB")
    print(f"in    {src.width}x{src.height}")

    n = args.width or detect_source_width(src, debug=args.debug)
    nh = max(1, round(src.height * n / src.width))
    print(f"res   {n}x{nh}" + ("  (forced)" if args.width else f"  (detected, {src.width / n:.2f}x upscale)"))

    small = np.array(src.resize((n, nh), Image.BOX))

    # KEY BEFORE QUANTISING. The other order looks harmless and is not:
    # quantising first hands the palette every JPEG-blended magenta edge pixel,
    # which then becomes its own palette entry sitting a long way from pure
    # #FF00FF — so the key can no longer match it and the sprite ships with a
    # magenta halo. Found on the Act 4 scooter.
    if args.keep_bg:
        out = np.dstack([small, np.full(small.shape[:2], 255, dtype=np.uint8)])
    elif args.chroma.lower() != "none":
        key = tuple(int(args.chroma[i:i + 2], 16) for i in (0, 2, 4))
        out = trim(remove_chroma(small, key, tol=args.chroma_tol))
    else:
        out = trim(remove_background(small, tol=args.tol))

    # Quantise only what survived, and never let a palette entry leak into a
    # transparent pixel.
    if args.colors:
        alpha = out[:, :, 3].copy()
        rgb = quantise(out[:, :, :3], args.colors)
        out = np.dstack([rgb, alpha])
        out[alpha == 0] = 0
        print(f"pal   {args.colors} colours (after keying)")
        kept = int((out[:, :, 3] > 0).sum())
        total = out.shape[0] * out.shape[1]
        print(f"alpha {out.shape[1]}x{out.shape[0]}  {100 * kept / total:.0f}% kept")

    img = Image.fromarray(out, "RGBA")
    if args.scale > 1:
        img = img.resize((img.width * args.scale, img.height * args.scale), Image.NEAREST)

    img.save(args.out)
    print(f"out   {args.out}  {img.width}x{img.height}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
