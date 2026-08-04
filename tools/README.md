# Asset pipeline

Two tools. Generate with Gemini, then clean the result into a usable sprite.

```bash
node tools/gen-asset.mjs --preset portrait-chichi
python tools/clean_asset.py chichi/public/art/portraits/chichi.jpg \
       -o chichi/public/art/portraits/chichi.png --scale 3
```

`GEMINI_API_KEY` lives in `.env` at the repo root. `.env` is gitignored; neither
tool ever prints the key.

---

## What generation is actually good for

Tested, not guessed.

| | Verdict |
|---|---|
| ✅ **Dialogue portraits** | Excellent. One prompt produced a Chichi that matches `character.json` exactly — curly black hair, brown eyes, black tee, white scarf. |
| ✅ **Backgrounds / scenery** | Good. Use `--keep-bg`. |
| ✅ **Single props, UI frames, ending art** | Good. |
| ⚠️ **Tilesets** | Possible, rarely grid-aligned. Expect hand cleanup. |
| ❌ **Animation spritesheets** | Don't. Frame-to-frame consistency isn't there — a 9-frame walk cycle comes back as nine different people. **Chichi's movement stays LPC.** |

---

## Three traps, and why the tools are shaped like this

### 1. It returns JPEG, not PNG

Whatever you ask for. So every crisp pixel edge arrives wrapped in compression
mush and the flat colours are no longer flat. `gen-asset.mjs` writes the real
extension rather than lying in the filename.

### 2. "Transparent background" makes it draw a checkerboard

It renders the *visual shorthand* for transparency instead of an alpha channel.

So we don't ask. `STYLE.pixel` demands a **flat magenta `#FF00FF` backdrop** and
`clean_asset.py` keys it out.

> **Why magenta and not "dark".** The first version flood-filled inward from the
> image border. On a dark backdrop that leaked straight into Chichi's black
> t-shirt and deleted her torso — the fill cannot tell a dark background from a
> dark garment. Magenta is nowhere near this game's palette, so a generous
> tolerance is safe. Flood-fill is still available via `--chroma none`.

### 3. The "pixel art" is upscaled by a non-integer factor

This is the subtle one and it cost the most time.

A 1408px-wide image of 240px art is upscaled by **5.87×**. Blocks are 5 *or* 6
pixels wide in an irregular pattern, so **there is no integer grid to detect.**
An edge-period detector run on that image confidently returned `47`, which
downsampled a portrait to 5×12 pixels.

The fix is to stop looking for a grid and ask a different question: *for each
candidate width N, if the art really were N across, how well does N reconstruct
the image?* Downscale to N by area-average, blow it back up with NEAREST,
measure the error. At the true resolution the error collapses:

```
N=232  err=3.15
N=238  err=2.87
N=240  err=1.19   <-- the answer
N=241  err=2.48
N=246  err=2.83
```

Harmonics also score well (480 scored 1.04 here), so the detector takes the
**smallest** width within 30% of the floor to land on the fundamental.

---

## `gen-asset.mjs`

```
--preset <name>    one of the presets defined in the file
--prompt "..."     freeform
--out <path>       extension is corrected to the real format
--model <id>       default gemini-3-pro-image
```

Presets keep a shared `STYLE` block so everything generated belongs to the same
game. Add new ones there rather than passing long prompts by hand.

Prefers IPv4 (`dns.setDefaultResultOrder`) and retries 3× — the v6 route to the
API times out from here.

## `clean_asset.py`

```
--width N          force source resolution (0 = detect)
--colors N         palette size, default 32 (0 = skip)
--chroma RRGGBB    backdrop to key out, default FF00FF ('none' = flood fill)
--keep-bg          scenery: keep the background
--scale N          integer upscale of the result
--debug            show the resolution search
```

Order of operations: **detect resolution → area-downsample → quantise palette →
chroma-key → trim → optional upscale.**

Needs `Pillow` and `numpy`.
