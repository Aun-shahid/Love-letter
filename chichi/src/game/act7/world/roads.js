/**
 * roads — every piece of tarmac except the main road's own straight run.
 *
 * WHAT WAS WRONG WITH THE OLD ONE
 *   Side roads were drawn as one independent quad per segment, all forced to
 *   the width of whichever segment happened to be first in the array. So the
 *   loop up to Colony House was a string of disconnected rectangles that
 *   overlapped at the outside of every bend and left a wedge of grass on the
 *   inside, and each lane simply stopped dead where it met the main road with
 *   a hard square end. From the car it looked like grey paper laid on the
 *   field, which is exactly what it was.
 *
 * WHAT THIS DOES INSTEAD
 *   - MITRED JOINS. A polyline is one ribbon; at each interior point the two
 *     segments share an edge whose normal is the average of theirs, so the
 *     surface is continuous round a bend with no overlap and no gap.
 *   - JUNCTION FLARES. Where a lane meets the main road it widens into a
 *     trapezium, the way a real junction has radii on its corners. This is the
 *     single biggest improvement per line of code in the file.
 *   - ELEVATION. Points carry a y, so the loop can climb.
 */

import * as THREE from 'three';
import { ROAD_W } from '../scale.js';

export const COLORS = {
  TARMAC: 0x4b4d52,
  TARMAC_WORN: 0x565a5f,
  DIRT: 0x6d5f49,
  SHOULDER: 0x6b6459,
};

/** Depth bias, same trick the main road uses. See ground.js. */
const decal = (material, order) => {
  material.polygonOffset = true;
  material.polygonOffsetFactor = -order;
  material.polygonOffsetUnits = -order * 2;
  return material;
};

const sub = (a, b) => ({ x: a.x - b.x, z: a.z - b.z });
const norm = (v) => {
  const l = Math.hypot(v.x, v.z) || 1;
  return { x: v.x / l, z: v.z / l };
};

/**
 * A ribbon following a polyline of {x, y, z} points, mitred at every interior
 * join.
 *
 * The mitre: at an interior point the offset direction is the normalised sum
 * of the two segments' normals, scaled by 1/cos(half-angle) so the outer edge
 * reaches the true corner. Clamped, because a hairpin sends that scale to
 * infinity and would fire a spike of tarmac across the map.
 */
export function polylineRibbon(points, width, lift = 0.02) {
  if (points.length < 2) return null;
  const half = width / 2;
  const pos = [];
  const uv = [];
  const idx = [];

  // Per-point offset direction and length.
  const offsets = points.map((p, i) => {
    const prev = points[i - 1];
    const next = points[i + 1];
    let n;
    let scale = 1;
    if (!prev) {
      const d = norm(sub(next, p));
      n = { x: -d.z, z: d.x };
    } else if (!next) {
      const d = norm(sub(p, prev));
      n = { x: -d.z, z: d.x };
    } else {
      const d1 = norm(sub(p, prev));
      const d2 = norm(sub(next, p));
      const n1 = { x: -d1.z, z: d1.x };
      const n2 = { x: -d2.z, z: d2.x };
      const m = norm({ x: n1.x + n2.x, z: n1.z + n2.z });
      const cos = m.x * n1.x + m.z * n1.z;
      scale = Math.min(1 / Math.max(cos, 0.28), 3.5);
      n = m;
    }
    return { x: n.x * half * scale, z: n.z * half * scale };
  });

  let run = 0;
  points.forEach((p, i) => {
    if (i > 0) run += Math.hypot(p.x - points[i - 1].x, p.z - points[i - 1].z);
    const o = offsets[i];
    const y = (p.y ?? 0) + lift;
    pos.push(p.x + o.x, y, p.z + o.z, p.x - o.x, y, p.z - o.z);
    const v = run / width;
    uv.push(0, v, 1, v);
    if (i > 0) {
      const a = (i - 1) * 2;
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * A trapezium fanning a lane out into the main road.
 *
 * Anchored ON the main road's edge and flaring outward, so the two surfaces
 * always overlap slightly and no sliver of grass can show through the corner
 * however the numbers move.
 */
function junctionFlare(endX, endZ, width, lift) {
  const side = Math.sign(endX) || 1;
  const inner = side * (ROAD_W / 2 - 0.4);   // biting into the carriageway
  const outer = side * (ROAD_W / 2 + width * 1.15);
  const mouth = width / 2 + width * 0.85;    // half-width where it meets the road

  const pos = [
    inner, lift, endZ - mouth,
    inner, lift, endZ + mouth,
    outer, lift, endZ - width / 2,
    outer, lift, endZ + width / 2,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(side > 0 ? [0, 2, 1, 1, 2, 3] : [0, 1, 2, 1, 3, 2]);
  g.computeVertexNormals();
  return g;
}

/**
 * The loop's height profile: flat where it leaves the main road, climbing as
 * it runs east, level by the time it reaches the ground Colony House stands
 * on. Smoothstep rather than linear so there is no crease at either end —
 * a road that changes gradient in one step reads as a ramp, not a hill.
 */
export function loopHeight(x, summit, atX) {
  const t = Math.min(Math.max(x / atX, 0), 1);
  return summit * t * t * (3 - 2 * t);
}

/**
 * @param {object} map      world/fromMap.js
 * @param {object} opts
 * @param {number} opts.summit   how high the loop climbs, metres
 * @param {number} opts.summitAt how far east the climb completes, metres
 * @returns {{ group: THREE.Group, ramp: {vertices: Float32Array, indices: Uint32Array}|null }}
 */
export function buildRoads(map, { summit = 5.0, summitAt = 30 } = {}) {
  const group = new THREE.Group();
  group.name = 'roads';

  const mat = (colour, order = 2) => decal(
    new THREE.MeshLambertMaterial({ color: colour }), order,
  );

  /* --- the loop, as ONE mitred polyline that climbs ---------------------- */
  const loopPts = [];
  map.loopRoads.forEach((r, i) => {
    if (i === 0) loopPts.push({ x: r.ax, z: r.az, y: loopHeight(r.ax, summit, summitAt) });
    loopPts.push({ x: r.bx, z: r.bz, y: loopHeight(r.bx, summit, summitAt) });
  });

  let ramp = null;
  if (loopPts.length > 1) {
    const geo = polylineRibbon(loopPts, map.loopRoads[0].w, 0.02);
    group.add(new THREE.Mesh(geo, mat(COLORS.TARMAC_WORN)));

    /* The same surface, handed to the physics world as a trimesh, so she can
       actually drive up it. A flat ground plane plus a visibly climbing road
       would have her floating. */
    ramp = {
      vertices: new Float32Array(geo.attributes.position.array),
      indices: new Uint32Array(geo.index.array),
    };

    // Both ends of the loop touch the main road and both want a flare.
    for (const p of [loopPts[0], loopPts[loopPts.length - 1]]) {
      if (Math.abs(p.x) < ROAD_W) {
        group.add(new THREE.Mesh(
          junctionFlare(p.x, p.z, map.loopRoads[0].w, 0.022),
          mat(COLORS.TARMAC_WORN, 2),
        ));
      }
    }
  }

  /* --- the straight lanes, each at ITS OWN width ------------------------- */
  for (const r of map.sideRoads) {
    const pts = [{ x: r.ax, z: r.az, y: 0 }, { x: r.bx, z: r.bz, y: 0 }];
    const geo = polylineRibbon(pts, r.w, 0.02);
    group.add(new THREE.Mesh(geo, mat(r.dirt ? COLORS.DIRT : COLORS.TARMAC_WORN)));

    // Flare whichever end is the one meeting the main road.
    const near = Math.abs(r.ax) < Math.abs(r.bx) ? pts[0] : pts[1];
    if (Math.abs(near.x) < ROAD_W * 1.2) {
      group.add(new THREE.Mesh(
        junctionFlare(near.x || 1, near.z, r.w, 0.022),
        mat(r.dirt ? COLORS.DIRT : COLORS.TARMAC_WORN, 2),
      ));
    }
  }

  return { group, ramp };
}

export default buildRoads;
