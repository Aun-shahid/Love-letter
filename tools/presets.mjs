/**
 * presets.mjs — shared style rules and named prompts.
 *
 * Split out of gen-asset.mjs so gen.mjs and gen-asset.mjs cannot drift apart
 * on what "the style" means. Add new presets HERE, not in either tool.
 *
 * A preset may carry:
 *   out      where the file lands
 *   prompt   what to draw
 *   ref      [paths] passed to Gemini as reference images (gen.mjs only)
 *   refMode  style | content | palette   (default style)
 *   style    which STYLE block to append  (default pixel)
 */

export const STYLE = {
  // Never ask for "transparent" — the model draws a checkerboard, which is the
  // visual shorthand for transparency rather than actual alpha. Ask for a flat
  // chroma-key colour instead and let clean_asset.py key it out. Magenta is
  // chosen because nothing in this game's palette is anywhere near it; a dark
  // backdrop leaked into Chichi's black t-shirt and deleted her torso.
  pixel:
    'Pixel art, limited palette, crisp hard pixel edges, no anti-aliasing, '
    + 'no gradients, no blur, no text, no watermark, no signature. '
    + 'Readable at small size. '
    + 'The background must be FLAT SOLID PURE MAGENTA #FF00FF, completely '
    + 'uniform, no checkerboard, no gradient, no shadow, no vignette.',
  // Scenery keeps its background, so it doesn't need the magenta backdrop —
  // asking for one here just puts a magenta sky behind the buildings.
  pixelScene:
    'Pixel art, limited palette, crisp hard pixel edges, no anti-aliasing, '
    + 'no gradients, no blur, no watermark, no signature. '
    + 'Readable at small size.',
  painterly:
    'Soft painterly digital illustration, muted palette, gentle grain, '
    + 'no text, no watermark, no signature.',
};

export const PRESETS = {
  // ---- dialogue portraits (highest value, most reliable) ----
  'portrait-chichi': {
    out: 'chichi/public/art/portraits/chichi.png',
    prompt:
      `Head-and-shoulders portrait of a young French woman, long curly black hair, `
      + `brown eyes, warm light skin, black short-sleeve top, thin white scarf. `
      + `Tired but warm expression, half-smiling. Facing slightly left. `
      + `${STYLE.pixel}`,
  },
  'portrait-mirror-chichi': {
    out: 'chichi/public/art/portraits/mirror-chichi.png',
    prompt:
      `Head-and-shoulders portrait of the SAME young French woman: long curly black `
      + `hair, brown eyes, black short-sleeve top, thin white scarf — but as a `
      + `mirror reflection. Hair parted on the opposite side, scarf knotted on the `
      + `opposite shoulder. Expression calm, patient, kind, and very slightly too `
      + `still. Colder light. ${STYLE.pixel}`,
  },
  'portrait-bat': {
    out: 'chichi/public/art/portraits/bat.png',
    prompt:
      `Small purple cartoon bat hanging upside down, large red eyes, wings folded. `
      + `Cute, but subtly wrong — the eyes are a little too attentive. `
      + `${STYLE.pixel}`,
  },

  // ---- what's outside the window ----
  //
  // Seen from inside her attic at night, through a frame whose opening is
  // 58x60 source px — so near-square, and everything has to read at that
  // size. Generate with --keep-bg; there is no background to key out.
  //
  // The SIGN is load-bearing, not decoration. Act 2 draws this same image
  // flipped, and script.md's second tell is Chichi noticing the street is
  // "read backwards" — which only works if there is lettering to reverse.
  'window-strasbourg': {
    out: 'chichi/public/art/window/strasbourg-night.png',
    prompt:
      `View out of a FIRST-FLOOR window at night — one storey above the street, `
      + `close to the houses opposite, looking slightly down. Present-day `
      + `Strasbourg, a quiet residential side street. `
      + `Directly across the narrow street: the front of one ordinary house, pale `
      + `cream render, tall shuttered windows, two of them lit warm yellow, a `
      + `plain door. Below, a narrow pavement, one parked car, a bicycle leaning `
      + `against the wall, a single streetlamp with a soft pool of light. `
      + `A strip of dark sky above the roofline. `
      + `SIMPLE and CLOSE: only a few things, seen near. Not a panorama, not an `
      + `aerial view, no long perspective down a boulevard, no tram, no crowd of `
      + `buildings. NO half-timbering, NO medieval architecture, NO cobblestones. `
      + `Still, quiet, nobody about. Lonely but calm. `
      + `Vertical composition, slightly taller than wide. ${STYLE.pixelScene}`,
  },

  // ---- mirror world dressing ----
  'mirror-wallpaper': {
    out: 'chichi/public/art/mirror/wallpaper.png',
    prompt:
      `Seamless tiling wallpaper texture, pale plaster with a faint repeating `
      + `damask pattern, drained of colour, cold grey-lilac cast, slightly `
      + `water-stained. Seamless on all four edges. 64x64. ${STYLE.pixel}`,
  },
};
