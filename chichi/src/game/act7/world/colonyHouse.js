/**
 * colonyHouse — the one building in the township that had to be built by hand.
 *
 * WHY THIS IS NOT A KIT MODEL
 *   Colony House is a three-storey Victorian mansion with wraparound porches,
 *   standing on a hill above Town and visible from the road. No CC0 kit has
 *   one; the suburban kit's largest house is a two-storey semi, and scaling it
 *   up just made a very big semi. It is the most recognisable silhouette in
 *   the show and the placeholder was the weakest thing in the act.
 *
 * WHY IT IS BOXES AND NOT A DOWNLOADED MESH
 *   She never goes there. It is seen from the road, at two to four hundred
 *   metres, through November fog — and at that range a building IS its
 *   silhouette. Roof pitch, the tower breaking the skyline, the horizontal
 *   line of the porch, the count of storeys. Nothing else survives the
 *   distance. So this models exactly those things and skips everything that
 *   would only ever be one pixel: no window frames, no spindles, no shingles.
 *
 *   That is the oldest trick in real-time rendering — an impostor for the
 *   thing you can only look at from far away — and it is the reason this is
 *   about ninety triangles rather than a fifty-thousand-triangle asset that
 *   would look no different.
 *
 * IF IT EVER NEEDS TO BE VISITED, this becomes a placeholder again and wants
 * a real model. Until then it is not a compromise, it is the correct build.
 */

import * as THREE from 'three';
import { SCHEME, ROOFS } from './palette.js';

/* ---------------------------------------------------------------------------
   PROPORTIONS — Second Empire, which is the shape the show's house reads as.
   All metres. Everything is relative to WIDTH so the whole thing scales as one.
   --------------------------------------------------------------------------- */

const SPEC = {
  width: 19,
  depth: 14,
  storey: 3.4,          // floor to floor
  storeys: 3,
  roofPitch: 5.2,       // how far the main roof rises above the top storey
  eaves: 0.7,           // roof overhang

  porchDepth: 3.2,
  porchHeight: 3.1,
  postCount: 7,

  towerSide: 5.0,       // square turret on the front corner
  towerExtra: 4.4,      // how far it out-tops the main roof
  towerSpire: 5.6,

  chimneys: [[-0.28, -0.22], [0.33, 0.18]],   // fractions of width/depth
  chimneyH: 2.6,

  /**
   * The terrace it stands on. The show puts it up a hill; a hill needs terrain
   * physics, and a raised terrace reads the same from the road for the price
   * of one cylinder.
   *
   * 26m was too wide: with the house 19m off the centre line the terrace
   * reached across the tarmac, so from the road Colony House looked like it
   * was standing IN the carriageway rather than up above the loop. Narrowed,
   * and the house is pushed further out — see the catalogue's `offset`.
   */
  moundR: 12,
  moundH: 5.0,
};

const MATS = () => ({
  wall: new THREE.MeshLambertMaterial({ color: new THREE.Color(SCHEME.wall).multiplyScalar(0.86) }),
  roof: new THREE.MeshLambertMaterial({ color: new THREE.Color(ROOFS[3]) }),
  trim: new THREE.MeshLambertMaterial({ color: new THREE.Color(SCHEME.wall).multiplyScalar(0.62) }),
  glass: new THREE.MeshBasicMaterial({ color: 0x2b3038 }),
  stone: new THREE.MeshLambertMaterial({ color: new THREE.Color(SCHEME.stone).multiplyScalar(0.8) }),
});

const box = (w, h, d, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y + h / 2, z);
  return m;
};

/**
 * Windows as flat dark panels on the facade. At this distance a window is a
 * dark rectangle and nothing else, so that is precisely what it is — three
 * rows of them, which is how the eye counts the storeys.
 */
function windows(mat, s) {
  const g = new THREE.Group();
  const perRow = 5;
  const w = 1.0;
  const h = 1.7;
  for (let row = 0; row < s.storeys; row += 1) {
    for (let i = 0; i < perRow; i += 1) {
      const x = (i / (perRow - 1) - 0.5) * (s.width - 3.2);
      const y = row * s.storey + s.storey * 0.45;
      const front = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      front.position.set(x, y, s.depth / 2 + 0.02);
      g.add(front);
      const back = front.clone();
      back.position.z = -s.depth / 2 - 0.02;
      back.rotation.y = Math.PI;
      g.add(back);
    }
  }
  // and a column down each side
  for (let row = 0; row < s.storeys; row += 1) {
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
      m.position.set(side * (s.width / 2 + 0.02), row * s.storey + s.storey * 0.45, 0);
      m.rotation.y = side * Math.PI / 2;
      g.add(m);
    }
  }
  return g;
}

/** The wraparound porch: a flat roof on thin posts, round the front and sides. */
function porch(mats, s) {
  const g = new THREE.Group();
  const outerW = s.width + s.porchDepth * 2;
  const outerD = s.depth + s.porchDepth;

  const deck = box(outerW, 0.35, outerD, mats.stone, 0, 0, s.porchDepth / 2);
  g.add(deck);

  const roof = box(outerW, 0.3, outerD, mats.roof, 0, s.porchHeight, s.porchDepth / 2);
  g.add(roof);

  // Posts along the front and down both returns. The rhythm of the posts is
  // most of what says "porch" from far away.
  for (let i = 0; i < s.postCount; i += 1) {
    const x = (i / (s.postCount - 1) - 0.5) * (outerW - 0.6);
    g.add(box(0.24, s.porchHeight, 0.24, mats.trim, x, 0.35, outerD / 2 + s.porchDepth / 2 - 0.3));
  }
  for (const side of [-1, 1]) {
    for (let i = 1; i <= 3; i += 1) {
      const z = s.porchDepth / 2 + (outerD / 2) * (1 - i / 3.5);
      g.add(box(0.24, s.porchHeight, 0.24, mats.trim, side * (outerW / 2 - 0.3), 0.35, z));
    }
  }
  return g;
}

/**
 * Build Colony House.
 * @param {object} opts
 * @param {boolean} [opts.mound]  stand it on its terrace (true for the hill)
 * @returns {{ group: THREE.Group, height: number, radius: number }}
 */
export function buildColonyHouse({ mound = true } = {}) {
  const s = SPEC;
  const mats = MATS();
  const group = new THREE.Group();
  group.name = 'colony-house';

  const base = new THREE.Group();
  const lift = mound ? s.moundH : 0;

  if (mound) {
    const m = new THREE.Mesh(
      new THREE.CylinderGeometry(s.moundR * 0.78, s.moundR, s.moundH, 18),
      new THREE.MeshLambertMaterial({ color: 0x556347 }),
    );
    m.position.y = s.moundH / 2;
    group.add(m);
  }

  const bodyH = s.storey * s.storeys;
  base.add(box(s.width, bodyH, s.depth, mats.wall));
  base.add(windows(mats.glass, s));
  base.add(porch(mats, s));

  /* Main roof: a steep truncated pyramid. Second Empire's near-vertical
     lower slope is what makes the house read as Victorian rather than as a
     tall box, so the taper is deliberately slight. */
  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(
      Math.hypot(s.width, s.depth) * 0.30,
      Math.hypot(s.width, s.depth) * 0.52,
      s.roofPitch, 4,
    ),
    mats.roof,
  );
  roof.rotation.y = Math.PI / 4;
  roof.position.y = bodyH + s.roofPitch / 2;
  roof.scale.set(1, 1, s.depth / s.width);
  base.add(roof);

  /* The tower. It is the whole silhouette — the one vertical that breaks the
     treeline, and the reason you can pick the house out from the road. */
  const tx = -s.width / 2 + s.towerSide / 2;
  const tz = s.depth / 2 - s.towerSide / 2;
  const towerH = bodyH + s.towerExtra;
  base.add(box(s.towerSide, towerH, s.towerSide, mats.wall, tx, 0, tz));
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(s.towerSide * 0.78, s.towerSpire, 4),
    mats.roof,
  );
  spire.rotation.y = Math.PI / 4;
  spire.position.set(tx, towerH + s.towerSpire / 2, tz);
  base.add(spire);

  for (const [fx, fz] of s.chimneys) {
    base.add(box(0.9, s.chimneyH, 0.9, mats.stone,
      fx * s.width, bodyH + s.roofPitch * 0.55, fz * s.depth));
  }

  base.position.y = lift;
  group.add(base);

  return {
    group,
    height: lift + towerH + s.towerSpire,
    radius: mound ? s.moundR : Math.max(s.width, s.depth) * 0.7,
  };
}

export default buildColonyHouse;
