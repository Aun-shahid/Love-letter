/**
 * fromMap — data/townMap.js, converted to metres.
 *
 * The old map is authored in "world pixels" and its TOPOLOGY IS CORRECT: the
 * village strung along the road, the loop up to Colony House, the school off
 * on its own lane, the barn track running east. None of that wants changing.
 * Only the units were wrong, so only the units get changed, and they get
 * changed HERE — in one place, on load — rather than by retyping 177 lines of
 * layout and inventing transcription errors in a plan that already works.
 *
 * Everything this module exports is in metres, in three.js world space:
 *   x  across the road, east positive
 *   z  along the road, north negative
 *   y  up (this module never sets it; the ground is at y=0)
 *
 * If the town's SHAPE ever needs to change, change data/townMap.js. If its
 * SIZE is wrong, change act7/scale.js. Nothing needs changing in this file.
 */

import * as MAP from '../../../data/townMap.js';
import {
  toWorld, toSize, toAcross, toAlong,
  ROAD_W, SIDE_ROAD_W, TRACK_W,
  ROAD_LENGTH, TOWN_ZONE_HALF, OVERRUN,
} from '../scale.js';

/** A road segment, as a centre line in metres plus a width. */
const segment = (x1, y1, x2, y2, w, dirt = false) => {
  const a = toWorld(x1, y1);
  const b = toWorld(x2, y2);
  return { ax: a.x, az: a.z, bx: b.x, bz: b.z, w, dirt };
};

/* ---------------------------------------------------------------------------
   THE MAIN ROAD — the only straight line in the act, and the whole trap.
   --------------------------------------------------------------------------- */

/**
 * NOTE THE TWO DIFFERENT ENDS. `zNorth`/`zSouth` are where the TARMAC stops
 * and they run OVERRUN metres past `exits`, which is where the trap fires.
 * Building the road only as far as the exit is what made the loop visible.
 */
export const mainRoad = {
  x: 0,                              // the centre line IS the world's x origin
  w: ROAD_W,
  halfLength: ROAD_LENGTH / 2,
  zNorth: -(ROAD_LENGTH / 2 + OVERRUN),
  zSouth: ROAD_LENGTH / 2 + OVERRUN,
};

/**
 * Where she starts: south end, on the road, pointing north into town.
 *
 * HEADING IS MEASURED FROM +z, not from +x. The old map was authored in xy
 * where -PI/2 meant north; here forward is (sin h, cos h), so north — driving
 * toward -z, into town — is PI. Copying the old value across drove her
 * sideways into the treeline at a steady 80km/h.
 */
export const spawn = {
  x: 0,
  z: mainRoad.zSouth - 40,
  heading: Math.PI,
};

/**
 * Driving past either of these springs the loop. NOT the same as the tarmac
 * ends above — the road carries on OVERRUN metres beyond both, so that she is
 * always wrapped while there is still road ahead of her and road behind her.
 */
export const exits = {
  north: -ROAD_LENGTH / 2,
  south: ROAD_LENGTH / 2,
};

/** Inside this band of z=0 she counts as "passing the town". */
export const townZone = { z0: -TOWN_ZONE_HALF, z1: TOWN_ZONE_HALF };

/* ---------------------------------------------------------------------------
   EVERYTHING THAT STANDS UP
   --------------------------------------------------------------------------- */

export const buildings = MAP.BUILDINGS.map((b) => {
  // The old map anchors buildings by footprint TOP-LEFT; centre them.
  const p = toWorld(b.x + b.w / 2, b.y);
  return {
    key: b.key,
    x: p.x,
    z: p.z,
    width: toSize(b.w),
    /** Radians. The old map's `face` is already an angle, so it survives. */
    face: b.face ?? 0,
    /** Which art this building used before: either a baked set or a procedural draw. */
    art: b.img ?? b.draw,
    label: b.label ?? null,
    hasYard: !!b.yard,
  };
});

export const byKey = Object.fromEntries(buildings.map((b) => [b.key, b]));

/* ---------------------------------------------------------------------------
   EVERYTHING YOU CAN DRIVE ON
   --------------------------------------------------------------------------- */

export const sideRoads = MAP.SIDE_ROADS.map((r) =>
  segment(r.x1, r.y1, r.x2, r.y2, r.dirt ? TRACK_W : SIDE_ROAD_W, !!r.dirt));

export const loopRoads = MAP.LOOP_ROADS.map((r) =>
  segment(r.x1, r.y1, r.x2, r.y2, SIDE_ROAD_W));

export const allSideRoads = [...sideRoads, ...loopRoads];

/* ---------------------------------------------------------------------------
   TERRAIN AND SCATTER
   --------------------------------------------------------------------------- */

/** Rectangles the forest may not grow in. Everything else is treeline. */
export const clearings = MAP.CLEARINGS.map((c) => {
  const a = toWorld(c.x, c.y);
  return { x: a.x, z: a.z, w: toAcross(c.w), d: toAlong(c.h) };
});

export const fields = MAP.FIELDS.map((f) => {
  const a = toWorld(f.x, f.y);
  return { x: a.x, z: a.z, w: toAcross(f.w), d: toAlong(f.h) };
});

export const ponds = MAP.PONDS.map((p) => {
  const a = toWorld(p.x, p.y);
  return { x: a.x, z: a.z, rx: toAcross(p.rx), rz: toAlong(p.ry) };
});

export const hill = (() => {
  const a = toWorld(MAP.HILL.x, MAP.HILL.y);
  return { x: a.x, z: a.z, w: toAcross(MAP.HILL.w), d: toAlong(MAP.HILL.h) };
})();

/** Small standing things: point, facing, and what art to use. */
const prop = (oldX, oldY, art, extra = {}) => {
  const p = toWorld(oldX, oldY);
  return { x: p.x, z: p.z, art, ...extra };
};

export const props = [
  prop(MAP.BUS.x, MAP.BUS.y, 'bus'),
  prop(MAP.PLAYGROUND.x, MAP.PLAYGROUND.y, 'playground', { solid: false }),
  prop(MAP.STAR_MAGIC.x, MAP.STAR_MAGIC.y, 'starMagic'),
  prop(MAP.DOG_AREA.x, MAP.DOG_AREA.y, 'kennel'),
  ...MAP.DEAD_CAMPERS.map((c) => prop(c.x, c.y, 'camper', { angle: c.angle })),
  ...MAP.GRAVEYARD.map((g) => prop(g.x, g.y, 'parkedCar', { angle: g.angle, faded: true })),
];

export const signs = MAP.SIGNS.map((s) =>
  prop(s.x, s.y, s.speed ? 'speedSign' : 'fingerpost', { text: s.text, dir: s.dir ?? 1 }));

/* ---------------------------------------------------------------------------
   THE EXTENT — how big a ground plane and a forest we need.
   --------------------------------------------------------------------------- */

export const extent = {
  xMin: toAcross(0 - MAP.ROAD.x),
  xMax: toAcross(MAP.TOWN_W - MAP.ROAD.x),
  zMin: mainRoad.zNorth,
  zMax: mainRoad.zSouth,
  get width() { return this.xMax - this.xMin; },
  get depth() { return this.zMax - this.zMin; },
};

export default {
  mainRoad, spawn, exits, townZone, buildings, byKey,
  sideRoads, loopRoads, allSideRoads,
  clearings, fields, ponds, hill, props, signs, extent,
};
