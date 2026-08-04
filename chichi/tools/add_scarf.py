"""
Put Chichi's scarf back on the animations that lost it.

WHY THIS EXISTS
---------------
character.json gives her `neck_scarf (white)`, but the LPC library only draws
that layer for the ORIGINAL animation set (walk, hurt, spellcast...). The newer
sheets — idle, sit, run, jump, emote, combat — have no scarf artwork, so the
generator silently exports them without it. In game she wore the scarf while
walking and lost it the moment she stopped.

HOW IT WORKS
------------
No repainting. `walk` frame 0 and `idle` frame 0 are the SAME pose, so
differencing them yields the scarf and nothing else:

    idle left  f0 vs walk f0 ->  51 differing px, all at y 33..38
    idle down  f0 vs walk f0 -> 123 differing px, all at y 33..50
    idle right f0 vs walk f0 ->  96 differing px, all at y 33..46

Those pixels ARE the scarf. We lift them out of `walk`, then stamp them onto
each target frame at whatever offset best aligns that frame's head and torso.

Usage:
    python tools/add_scarf.py idle sit          # writes *.scarf.png next to them
    python tools/add_scarf.py idle --in-place
"""

import argparse
import sys
from pathlib import Path

import numpy as np
from PIL import Image

SHEETS = Path('src/assets/chichi/standard')
COLS, SIZE = 13, 64
ROWS = ['up', 'left', 'down', 'right']

# The scarf lives at the neck. Restricting the difference to this band keeps
# leg and foot variation out of the mask.
NECK_BAND = (26, 54)

# Align on head + torso only; the legs are doing something different in every
# animation and would drag the fit off.
ALIGN_BAND = (8, 42)

# The scarf is pure grayscale — measured across the clean `down` extraction,
# median saturation 0, 90th percentile 0. Skin, pants and hair-with-highlights
# are all chromatic, so this drops pose-mismatch noise out of the mask.
# Without it the `up` row picked up 216 "scarf" px, most of them her hip.
MAX_SATURATION = 14

# A frame whose head and torso don't line up with the reference can't take a
# rigid stamp — the scarf lands across her arm instead of her neck. Skip those
# and say so rather than shipping a smear.
ALIGN_TOLERANCE = 190


def frame(sheet, row, col):
    return sheet[row * SIZE:(row + 1) * SIZE, col * SIZE:(col + 1) * SIZE]


def differs(a, b, tol=12):
    return np.abs(a.astype(int) - b.astype(int)).sum(axis=2) > tol


def scarf_masks(walk, idle):
    """Per-row scarf mask and pixels, lifted from walk frame 0."""
    out = {}
    for r, name in enumerate(ROWS):
        best = None
        for wf in range(9):
            d = differs(frame(walk, r, wf), frame(idle, r, 0))
            band = np.zeros_like(d)
            band[NECK_BAND[0]:NECK_BAND[1]] = d[NECK_BAND[0]:NECK_BAND[1]]
            # A real match differs ONLY in the neck band; a pose mismatch
            # scatters differences down the legs as well.
            outside = d.sum() - band.sum()
            score = (outside, band.sum())
            if best is None or score < best[0]:
                best = (score, wf, band)
        (outside, n), wf, mask = best
        src = frame(walk, r, wf).copy()

        # A row is only usable if some walk frame matches the idle pose
        # EXACTLY outside the neck — then the difference is the scarf and
        # nothing else. `up` never matches: walk and idle differ only below
        # y=38, i.e. in the legs, which means the scarf contributes nothing
        # above the waist from behind. Her hair covers it. Nothing to add.
        if outside > 0:
            out[name] = {'mask': None, 'src': src, 'px': 0}
            print(f'  {name:5s}: no clean match (pose differs by {outside} px '
                  f'outside the neck) — leaving this direction alone')
            continue

        # Keep only grayscale pixels — see MAX_SATURATION.
        rgb = src[:, :, :3].astype(int)
        gray = (rgb.max(axis=2) - rgb.min(axis=2)) <= MAX_SATURATION
        mask = mask & gray

        out[name] = {'mask': mask, 'src': src, 'walk_frame': wf,
                     'px': int(mask.sum()), 'noise': int(outside)}
        print(f'  {name:5s}: scarf = {mask.sum():3d} px from walk f{wf} '
              f'({n - mask.sum()} chromatic px dropped)')
    return out


def best_offset(src, dst, max_shift=3):
    """Shift that best aligns dst's head+torso onto src's."""
    lo, hi = ALIGN_BAND
    a = src[lo:hi].astype(int)
    best, arg = None, (0, 0)
    for dy in range(-max_shift, max_shift + 1):
        for dx in range(-max_shift, max_shift + 1):
            sh = np.roll(np.roll(dst, -dy, axis=0), -dx, axis=1)[lo:hi].astype(int)
            score = (np.abs(a - sh).sum(axis=2) > 12).sum()
            if best is None or score < best:
                best, arg = score, (dx, dy)
    return arg, best


def apply(target_path, masks, in_place):
    sheet = np.array(Image.open(target_path).convert('RGBA'))
    rows = sheet.shape[0] // SIZE
    added, skipped = 0, []

    for r in range(rows):
        name = ROWS[r] if rows > 1 else 'down'   # 1-row sheets face the camera
        info = masks[name]
        if info['px'] == 0:
            continue
        ys, xs = np.where(info['mask'])

        for c in range(COLS):
            f = frame(sheet, r, c)
            if f[:, :, 3].sum() == 0:
                continue                          # unused frame
            (dx, dy), residual = best_offset(info['src'], f)
            if residual > ALIGN_TOLERANCE:
                skipped.append(f'{name} f{c} (residual {residual})')
                continue
            ty, tx = ys + dy, xs + dx
            ok = (ty >= 0) & (ty < SIZE) & (tx >= 0) & (tx < SIZE)
            f[ty[ok], tx[ok]] = info['src'][ys[ok], xs[ok]]
            added += 1

    out = target_path if in_place else target_path.with_suffix('.scarf.png')
    Image.fromarray(sheet).save(out)
    print(f'  -> {out.name}  ({added} frames scarfed)')
    if skipped:
        print(f'     pose too different, left alone: {", ".join(skipped)}')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('sheets', nargs='+', help='sheet names, e.g. idle sit')
    ap.add_argument('--in-place', action='store_true')
    args = ap.parse_args()

    walk = np.array(Image.open(SHEETS / 'walk.png').convert('RGBA'))
    idle = np.array(Image.open(SHEETS / 'idle.png').convert('RGBA'))

    print('Extracting the scarf from walk.png:')
    masks = scarf_masks(walk, idle)

    for name in args.sheets:
        p = SHEETS / f'{name}.png'
        if not p.exists():
            sys.exit(f'no such sheet: {p}')
        print(f'\n{name}.png')
        apply(p, masks, args.in_place)


if __name__ == '__main__':
    main()
