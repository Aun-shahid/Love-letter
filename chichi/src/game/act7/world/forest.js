/**
 * forest — the wall of conifer that owns every metre the town does not.
 *
 * In Fromville the forest is not scenery, it is the fence. So it has to read
 * as SOLID from every angle on the road: no gaps to see daylight through, no
 * repeating silhouette that gives away that it is a texture of a wood rather
 * than a wood.
 *
 * Two things buy that cheaply:
 *   - RANKS. Trees are placed on a jittered grid several deep, so from any
 *     eye-line a tree is always behind another tree.
 *   - VARIETY. Four pine models at four heights with random yaw and a spread
 *     of scales. A treeline of identical cones is wallpaper the instant the
 *     camera moves, and the camera in this act moves constantly.
 *
 * All of it is four InstancedMeshes — one per model — so five thousand trees
 * cost four draw calls.
 */

import * as THREE from 'three';
import { loadInstanceSource } from './models.js';
import { FOREST } from './catalogue.js';

/** Metres between grid cells. One tree per cell, jittered inside it. */
const SPACING = 6.5;

/** How far past the drivable world the trees keep going, so it has no edge. */
const OVERSHOOT = 70;

/**
 * Metres either side of the road centre line the forest may not grow in.
 * The map's own road-corridor clearing is 9m, which put fourteen-metre pines
 * within six metres of the tarmac — accurate to the show, and from a car it
 * read as driving down a slot. This is the verge the road actually needs.
 */
const VERGE_CLEAR = 17;

/** Deterministic — the same wood every run, because a retake is a retake. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Is this point inside any rectangle the forest may not grow in? */
function inClearing(x, z, clearings, margin) {
  for (const c of clearings) {
    if (x > c.x - margin && x < c.x + c.w + margin
      && z > c.z - margin && z < c.z + c.d + margin) return true;
  }
  return false;
}

/**
 * @param {object} map      world/fromMap.js
 * @param {{for:(url:string)=>THREE.Texture}} palettes  resolver from palette.js
 * @param {number} seed
 * @returns {Promise<{ group: THREE.Group, count: number, isBlocked: Function }>}
 */
export async function buildForest(map, palettes, seed = 906) {
  const rand = mulberry32(seed);
  const group = new THREE.Group();
  group.name = 'forest';

  const sources = await Promise.all(
    FOREST.map((f) => loadInstanceSource(f.model, { height: f.height, palette: palettes.for(f.model) })),
  );

  /* Decide every tree's position first, so each InstancedMesh can be sized
     exactly rather than allocated for the worst case and half empty. */
  const buckets = FOREST.map(() => []);
  const cumulative = [];
  let acc = 0;
  for (const f of FOREST) { acc += f.weight; cumulative.push(acc); }

  const x0 = map.extent.xMin - OVERSHOOT;
  const x1 = map.extent.xMax + OVERSHOOT;
  const z0 = map.extent.zMin - OVERSHOOT;
  const z1 = map.extent.zMax + OVERSHOOT;

  for (let z = z0; z < z1; z += SPACING) {
    for (let x = x0; x < x1; x += SPACING) {
      const jx = x + (rand() - 0.5) * SPACING * 0.9;
      const jz = z + (rand() - 0.5) * SPACING * 0.9;
      // A little margin so trees never grow through a wall or onto a verge.
      if (inClearing(jx, jz, map.clearings, 3)) continue;
      // Keep the road's own shoulders open regardless of what the map says.
      if (Math.abs(jx - map.mainRoad.x) < VERGE_CLEAR) continue;

      const r = rand() * acc;
      let k = 0;
      while (k < cumulative.length - 1 && r > cumulative[k]) k += 1;
      buckets[k].push({
        x: jx, z: jz,
        yaw: rand() * Math.PI * 2,
        // Height spread is what stops the canopy reading as one flat ceiling.
        scale: 0.72 + rand() * 0.62,
      });
    }
  }

  const dummy = new THREE.Object3D();
  let count = 0;
  sources.forEach((src, i) => {
    const list = buckets[i];
    if (!list.length) return;
    const mesh = new THREE.InstancedMesh(src.geometry, src.material, list.length);
    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    list.forEach((t, n) => {
      dummy.position.set(t.x, 0, t.z);
      dummy.rotation.set(0, t.yaw, 0);
      dummy.scale.setScalar(t.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(n, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    // The whole wood is static and always on screen somewhere; letting three
    // frustum-cull it per-instance would cost more than it saves.
    mesh.frustumCulled = false;
    group.add(mesh);
    count += list.length;
  });

  /**
   * The forest is also the collision. Rather than give five thousand trees
   * physics bodies, the rule is simply: outside a clearing, you may not go.
   * That is exactly the trap the show runs, expressed as one predicate.
   */
  const isBlocked = (x, z) => !inClearing(x, z, map.clearings, -1);

  return { group, count, isBlocked };
}

export default buildForest;
