/**
 * groundcover — tussocky grass along the verges.
 *
 * WHY IT MATTERS MORE THAN IT SOUNDS
 *   The verge was a flat green quad meeting a flat grey quad in a hard line,
 *   and at 80km/h a hard line with no detail on it gives the eye nothing to
 *   measure speed against. The road felt slow and the world felt like a
 *   diorama. Scattered tufts near the kerb fix both: they streak past, and
 *   they break the seam between tarmac and field.
 *
 * WHY THE GEOMETRY IS BUILT HERE RATHER THAN LOADED
 *   No CC0 kit in this project ships grass, and a tuft is nine triangles. It
 *   is genuinely less code to make one than to find one, and it means the
 *   blade colours come from this act's palette rather than someone else's.
 *
 * ONE InstancedMesh for the whole roadside. Tens of thousands of tufts, one
 * draw call, no per-instance culling.
 */

import * as THREE from 'three';
import { ROAD_W, SHOULDER_W } from '../scale.js';

/** How far out from the tarmac edge grass grows. */
const BAND_FROM = ROAD_W / 2 + SHOULDER_W * 0.5;
const BAND_TO = ROAD_W / 2 + 7.5;

/** Metres between attempts along the road. Lower is denser and dearer. */
const STRIDE = 0.85;

/** Tufts per attempt, scattered across the band. */
const PER_STRIDE = 4;

/**
 * These used to be noticeably DARKER than the field they stand in, which made
 * every tuft a separate little black spike rather than texture on the grass —
 * the field looked like it had a rash. They now sit just either side of the
 * ground colour, so from a moving car they read as unevenness rather than as
 * objects.
 */
const COLORS = ['#61704f', '#67784f', '#5b6a4a', '#6e7a54', '#5f7355'];

/**
 * One tuft: three crossed blades, each a tapered triangle pair. Deliberately
 * not a billboard — billboards spin to face the camera and a whole verge doing
 * that at once is very visible from a moving car.
 */
function tuftGeometry(height = 0.22, width = 0.11) {
  const pos = [];
  const idx = [];
  let v = 0;

  for (let b = 0; b < 3; b += 1) {
    const a = (b / 3) * Math.PI;
    const dx = Math.cos(a) * width;
    const dz = Math.sin(a) * width;
    // A blade leans a little, so the tuft is not a perfect star from above.
    const leanX = Math.cos(a + 1.1) * height * 0.22;
    const leanZ = Math.sin(a + 1.1) * height * 0.22;

    pos.push(
      -dx, 0, -dz,
      dx, 0, dz,
      leanX, height, leanZ,
    );
    idx.push(v, v + 1, v + 2);
    v += 3;
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Grass down both verges of the main road, and along the side roads.
 *
 * @param {object} map    world/fromMap.js
 * @param {number} seed
 * @returns {THREE.Group}
 */
export function buildGroundcover(map, seed = 906) {
  const rand = mulberry32(seed);
  const group = new THREE.Group();
  group.name = 'groundcover';

  const placements = [];
  const zFrom = map.mainRoad.zNorth;
  const zTo = map.mainRoad.zSouth;

  for (let z = zFrom; z < zTo; z += STRIDE) {
    for (let n = 0; n < PER_STRIDE; n += 1) {
      const side = rand() < 0.5 ? -1 : 1;
      // Biased toward the kerb: density falling off with distance is what
      // makes the verge read as a verge and not as a lawn.
      const t = rand() ** 1.7;
      const x = side * (BAND_FROM + t * (BAND_TO - BAND_FROM));
      placements.push({
        x: x + (rand() - 0.5) * 0.6,
        z: z + (rand() - 0.5) * STRIDE,
        yaw: rand() * Math.PI,
        /**
         * KEEP IT SHORT. At 0.62–1.57 on a 0.42m tuft this reached almost a
         * metre — waist-high on the car — and from a 3.4m chase cam looking
         * ALONG the road, two verges of metre-high grass closed over the
         * middle and hid the tarmac completely. The road looked like it had
         * been deleted. Verge grass tops out around a third of a metre.
         */
        scale: 0.5 + rand() * 0.42,
        tint: Math.floor(rand() * COLORS.length),
      });
    }
  }

  /* One mesh per colour, so the verge is not uniformly one green. Five draw
     calls for the entire roadside. */
  const geo = tuftGeometry();
  COLORS.forEach((hex, ci) => {
    const list = placements.filter((p) => p.tint === ci);
    if (!list.length) return;
    const mat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(hex),
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.InstancedMesh(geo, mat, list.length);
    mesh.instanceMatrix.setUsage(THREE.StaticDrawUsage);
    const dummy = new THREE.Object3D();
    list.forEach((p, i) => {
      dummy.position.set(p.x, 0, p.z);
      dummy.rotation.set(0, p.yaw, 0);
      dummy.scale.set(p.scale, p.scale * (0.85 + rand() * 0.3), p.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.frustumCulled = false;
    group.add(mesh);
  });

  group.userData.count = placements.length;
  return group;
}

export default buildGroundcover;
