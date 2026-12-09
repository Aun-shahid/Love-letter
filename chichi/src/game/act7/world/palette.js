/**
 * palette — recolours the entire Kenney town from one 11KB image.
 *
 * HOW THE KENNEY KITS ARE TEXTURED
 *   Every model in City Kit Suburban and Commercial shares a single
 *   `colormap.png`: a 16x16 grid of flat colour cells. A model's UVs do not
 *   describe a surface, they just point at a cell. So the roof of every house
 *   in the kit samples the same handful of pixels.
 *
 *   Which means the whole town's colour scheme is ONE IMAGE, and repainting
 *   four rectangles in it repaints the village. No per-model materials, no
 *   vertex colours, no shader.
 *
 * WHY IT NEEDS REPAINTING
 *   Kenney ships a cheerful suburb: bright green roofs, white walls, summer
 *   foliage. This act is rural Alsace under November overcast. Straight out of
 *   the box the town looked like a Californian subdivision that had wandered
 *   into a horror story.
 *
 * WHICH CELLS ARE WHICH
 *   Determined by staining candidate bands and looking, not by reading the
 *   UVs — see the two green bands below, which are the same colour in the
 *   source image and drive completely different things. Guessing would have
 *   turned every tree in the forest to slate.
 */

import * as THREE from 'three';

/** Cell rectangles in the 16x16 grid: [col0, row0, col1, row1], inclusive. */
export const BANDS = {
  /** Verified by probe: every pitched roof in the suburban kit. */
  roof: [0, 4, 1, 7],
  /** Verified by probe: tree canopies. Same source colour as `roof`, different cells. */
  foliage: [2, 12, 3, 15],
  /** The white band. House walls and most render. */
  wall: [6, 8, 7, 11],
  /** Warm mid-greys — kerbs, paths, concrete. */
  stone: [0, 8, 1, 11],
};

/**
 * Rural Alsace in November. Muted, cold, and nothing saturated.
 * Roofs come in variants so the village is not a clone army; everything else
 * is shared, because a village IS mostly one render colour and one stone.
 */
export const SCHEME = {
  wall: '#ece5d8',        // lime render, gone slightly grey
  foliage: '#47603f',     // conifer, late in the year
  stone: '#8d8b84',
};

/** Roof variants, in the order buildings should cycle through them. */
export const ROOFS = [
  '#3f434b',              // blue-grey slate, the Alsace default
  '#4a4d52',              // slate, weathered lighter
  '#6d4b3d',              // old clay tile
  '#3a3d42',              // slate, nearly black with damp
];

/** Cached so twenty buildings sharing a roof colour share one GPU texture. */
const cache = new Map();
let basePromise = null;

/** Load the untouched Kenney colormap once. */
function loadBase(url) {
  if (!basePromise) {
    basePromise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`palette: cannot load ${url}`));
      img.src = url;
    });
  }
  return basePromise;
}

/**
 * Build a recoloured palette texture.
 *
 * @param {HTMLImageElement} base   the loaded colormap
 * @param {object} colours          { roof, wall, foliage, stone } — any subset
 * @returns {THREE.CanvasTexture}
 */
export function paintPalette(base, colours) {
  const key = JSON.stringify(colours);
  const hit = cache.get(key);
  if (hit) return hit;

  const canvas = document.createElement('canvas');
  canvas.width = base.width;
  canvas.height = base.height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(base, 0, 0);

  const cw = base.width / 16;
  const ch = base.height / 16;
  for (const [band, colour] of Object.entries(colours)) {
    const rect = BANDS[band];
    if (!rect || !colour) continue;
    const [c0, r0, c1, r1] = rect;
    ctx.fillStyle = colour;
    ctx.fillRect(c0 * cw, r0 * ch, (c1 - c0 + 1) * cw, (r1 - r0 + 1) * ch);
  }

  const tex = new THREE.CanvasTexture(canvas);
  // glTF samples with the origin at the top left; three flips by default.
  tex.flipY = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  // The cells are flat colour, so filtering only ever bleeds neighbours in.
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.needsUpdate = true;

  cache.set(key, tex);
  return tex;
}

/**
 * EVERY KIT SHIPS ITS OWN COLORMAP, AND THEY ARE ALL DIFFERENT FILES.
 *
 * Suburban, Commercial, Graveyard and Car Kit have four distinct palettes with
 * four distinct cell layouts. Applying one kit's recoloured palette to another
 * kit's models does not fail — it silently samples the wrong cells, and you
 * get a brown forest and a purple car.
 *
 * `recolour: true` means the cell layout has been PROBED and BANDS above is
 * known to be correct for it. Everything else keeps its own texture, exactly
 * as Kenney shipped it, until someone probes it. Guessing here is how the
 * forest turns to rust.
 */
const KITS = {
  suburban: { path: 'suburban', recolour: true },
  commercial: { path: 'commercial', recolour: false },
  graveyard: { path: 'graveyard', recolour: false },
  car: { path: 'car', recolour: false },
};

const kitBases = new Map();

function loadKitBase(kit) {
  if (!kitBases.has(kit)) {
    const img = new Image();
    const p = new Promise((resolve, reject) => {
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error(`palette: cannot load ${kit} colormap`));
    });
    img.src = `/models/town/${KITS[kit].path}/Textures/colormap.png`;
    kitBases.set(kit, p);
  }
  return kitBases.get(kit);
}

/** Which kit a model url belongs to. */
export function kitOf(url) {
  const m = /\/models\/town\/([^/]+)\//.exec(url ?? '');
  return m && KITS[m[1]] ? m[1] : 'suburban';
}

/**
 * Load every kit's palette, recolouring only the ones whose layout is known.
 *
 * @returns {Promise<{ for: (url: string, variant?: number) => THREE.Texture }>}
 */
export async function loadKitPalettes() {
  const entries = await Promise.all(Object.keys(KITS).map(async (kit) => {
    const base = await loadKitBase(kit);
    if (!KITS[kit].recolour) {
      // Untouched, but still needs glTF's flip and colour space.
      const tex = new THREE.Texture(base);
      tex.flipY = false;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.magFilter = THREE.NearestFilter;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.needsUpdate = true;
      return [kit, [tex]];
    }
    return [kit, ROOFS.map((roof) => paintPalette(base, { ...SCHEME, roof }))];
  }));

  const byKit = Object.fromEntries(entries);
  return {
    for(url, variant = 0) {
      const list = byKit[kitOf(url)];
      return list[variant % list.length];
    },
  };
}

/**
 * Swap every material on an object onto the given palette.
 *
 * The array handling below looks fussy and is load-bearing: three.js treats a
 * material ARRAY as multi-material and needs matching geometry groups to draw
 * it. Wrapping a single-material mesh's material in a one-element array — which
 * is what mapping over it and forgetting to unwrap does — renders absolutely
 * nothing, silently, with no warning in the console.
 */
export function applyPalette(object3d, texture) {
  const repaint = (m) => {
    const c = m.clone();
    c.map = texture;
    // Kenney exports these with a slight gloss that reads as wet plastic
    // under a flat overcast sky.
    if ('roughness' in c) c.roughness = 0.94;
    if ('metalness' in c) c.metalness = 0.0;
    c.needsUpdate = true;
    return c;
  };

  object3d.traverse((n) => {
    if (!n.isMesh || !n.material) return;
    n.material = Array.isArray(n.material)
      ? n.material.map(repaint)
      : repaint(n.material);
  });
  return object3d;
}

export default { BANDS, SCHEME, ROOFS, paintPalette, loadKitPalettes, kitOf, applyPalette };
