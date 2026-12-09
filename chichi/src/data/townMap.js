/**
 * The town, in plan — transcribed from the Fromville map and the town bible,
 * consumed by game/act7 (three.js), which converts it to metres in world/fromMap.js.
 *
 * COORDINATES are "world pixels" in a 2400x6200 plan; the main road runs
 * north-south. They are NOT metres: game/act7/scale.js converts them with
 * three separate factors (along the road, across it, and object size) — see
 * that file for why one factor would not do. The TOPOLOGY here is correct
 * and is the thing to edit if the town's shape changes; its size is not.
 *
 * One rule from the map governs everything: the town is a CLEARING. The
 * forest owns every pixel nothing else claims.
 */

export const TOWN_W = 2400;
export const TOWN_H = 6200;

/** The main road. */
export const ROAD = { x: 1200, w: 190 };

/** Where she starts: south end, on the road, facing north into town. */
export const SPAWN = { x: 1200, y: 5950, heading: -Math.PI / 2 };

/** Beyond these, on the road, she is quietly delivered to the other end. */
export const EXIT_N = 140;
export const EXIT_S = 6060;

/** Driving through this band counts as "passing the town". */
export const TOWN_ZONE = { y0: 1000, y1: 2200 };

/**
 * Buildings. x,y = footprint top-left. `img` names a baked billboard in
 * /art/act7 (legacy bakes); `draw` names the old procedural billboard. act7's catalogue.js maps keys to real models.
 * `w` is the on-ground footprint width the billboard is scaled to.
 */
export const BUILDINGS = [
  // -- west side, north to south, as the map runs: the chapel anchors the
  // north-west corner, Sara and the diner below it, the playground south,
  // and the school stands APART to the south-west.
  { key: 'chapel', draw: 'chapel', x: 780, y: 1060, w: 200 },
  { key: 'sara', img: 'house-a', x: 720, y: 1340, w: 230, yard: true, face: 0 },
  { key: 'diner', draw: 'diner', x: 660, y: 1580, w: 340 },
  { key: 'school', img: 'school', x: 600, y: 2240, w: 300, yard: true, face: Math.PI / 2, label: 'ÉCOLE' },

  // -- east side: Liu below the pool, post office below Liu, the petrol
  // station east on its spur, the unnamed grey and blue houses south.
  { key: 'liu', img: 'house-b', x: 1480, y: 1330, w: 230, yard: true, face: Math.PI },
  { key: 'post', img: 'post-office', x: 1490, y: 1580, w: 290, face: Math.PI, label: 'POSTE' },
  { key: 'gas', draw: 'gasStation', x: 1460, y: 1840, w: 300 },
  { key: 'grey', img: 'house-d', x: 1520, y: 2080, w: 230, yard: true, face: Math.PI },
  { key: 'blue', img: 'house-c', x: 1560, y: 2360, w: 230, yard: true, face: Math.PI },

  // -- the loop's own buildings: Colony House at its head, and the two
  // small places on the east arm the map marks beside it.
  { key: 'colony', img: 'colony-house', x: 1420, y: 470, w: 420, face: Math.PI / 2 },
  { key: 'loop-a', img: 'house-e', x: 1900, y: 620, w: 190, yard: true, face: Math.PI },
  { key: 'loop-b', img: 'house-d', x: 2010, y: 760, w: 180, yard: true, face: Math.PI },

  // -- east of town, per the map --
  { key: 'barn', draw: 'barn', x: 1880, y: 2120, w: 320 },
];

/**
 * Side roads: centre-line segments off the main road, all DRIVABLE. This is
 * the branching the map is made of — the school street, the loop road up to
 * Colony House, the barn track, the chapel lane.
 */
export const SIDE_ROADS = [
  { x1: 1200, y1: 1140, x2: 720, y2: 1140, w: 120 },              // chapel street
  { x1: 1200, y1: 1680, x2: 920, y2: 1680, w: 120 },              // diner forecourt
  { x1: 1200, y1: 2320, x2: 700, y2: 2320, w: 110 },              // school lane, SW
  { x1: 1200, y1: 1430, x2: 1480, y2: 1430, w: 120 },             // Liu street
  { x1: 1200, y1: 1660, x2: 1490, y2: 1660, w: 120 },             // post office street
  { x1: 1200, y1: 1920, x2: 1470, y2: 1920, w: 120 },             // gas station spur
  { x1: 1200, y1: 2230, x2: 2200, y2: 2230, w: 96, dirt: true },  // barn track, on to the dog area
];

/**
 * The loop — the map's signature: an oval of road the main road threads
 * into, ringing the ground below Colony House, with both connectors on its
 * west side. Drawn as a chain; each segment meets the next.
 */
export const LOOP_ROADS = [
  { x1: 1200, y1: 740, x2: 1400, y2: 660, w: 110 },
  { x1: 1400, y1: 660, x2: 1720, y2: 620, w: 110 },
  { x1: 1720, y1: 620, x2: 1980, y2: 700, w: 110 },
  { x1: 1980, y1: 700, x2: 2040, y2: 850, w: 110 },
  { x1: 2040, y1: 850, x2: 1900, y2: 980, w: 110 },
  { x1: 1900, y1: 980, x2: 1560, y2: 1010, w: 110 },
  { x1: 1560, y1: 1010, x2: 1200, y2: 960, w: 110 },
];

/** The hill Colony House keeps its distance on — painted lighter, ringed. */
export const HILL = { x: 1300, y: 420, w: 680, h: 400 };

/** The Star Magic Motel: a pool and a sign. There is no motel. */
export const STAR_MAGIC = { x: 1350, y: 1140 };

/** The dog area, at the end of the barn track. */
export const DOG_AREA = { x: 2260, y: 2260 };

/** The cave entrance, south-east, at the end of its walked path. */
export const CAVE = { x: 2100, y: 2760 };

/** The Grand Rapids bus, parked for good. */
export const BUS = { x: 1330, y: 1620 };

/** The playground, west, south of the diner. */
export const PLAYGROUND = { x: 820, y: 1760 };

/** The car graveyard, south of town, west of the road. */
export const GRAVEYARD = [
  { x: 990, y: 2620, angle: 0.4 },
  { x: 905, y: 2700, angle: -1.2 },
  { x: 1035, y: 2760, angle: 2.6 },
  { x: 930, y: 2850, angle: 1.8 },
  { x: 1060, y: 2890, angle: -0.5 },
];

/** Ponds. Painted water; driving in is walled off by the forest collision. */
export const PONDS = [
  { x: 1440, y: 240, rx: 150, ry: 95 },       // beside the road, at the top
  { x: 2150, y: 1180, rx: 130, ry: 85 },      // the Brundles, far east
  { x: 1600, y: 2780, rx: 150, ry: 100 },     // the south pond
];

/** The crashed campers near the ends of the road. */
export const DEAD_CAMPERS = [
  { x: 1050, y: 360, angle: 0.5 },
  { x: 985, y: 5700, angle: -2.8 },
];

/** ⬜ No fallen trees. The baked root discs read as debris on the road. */
export const FALLEN_TREES = [];

/** Fingerposts at the junction mouths. */
export const SIGNS = [
  { x: 1070, y: 2360, text: 'ÉCOLE', dir: -1 },
  { x: 1330, y: 1035, text: 'COLONY HOUSE', dir: 1 },
  { x: 1330, y: 2270, text: 'FERME', dir: 1 },
  { x: 1075, y: 990, text: '50', speed: true },
  { x: 1330, y: 2470, text: '50', speed: true },
];

/** Farmland in the wilderness half: painted as tilled fields. */
export const FIELDS = [
  { x: 620, y: 3300, w: 520, h: 620 },
  { x: 1420, y: 4300, w: 620, h: 700 },
  { x: 560, y: 4900, w: 540, h: 560 },
];

/**
 * Clearings: rectangles the forest may NOT grow in. Everything else is
 * treeline — visually dense, physically solid.
 */
export const CLEARINGS = [
  { x: 1000, y: 0, w: 400, h: TOWN_H },               // the road corridor
  { x: 460, y: 960, w: 1400, h: 1460 },               // the town clearing
  { x: 1160, y: 380, w: 1000, h: 720 },               // the hill + the loop
  { x: 1240, y: 100, w: 400, h: 300 },                // the north pond
  { x: 1980, y: 1050, w: 340, h: 270 },               // the Brundles
  { x: 1400, y: 2620, w: 420, h: 330 },               // the south pond
  { x: 820, y: 2520, w: 340, h: 460 },                // the graveyard
  { x: 1700, y: 2140, w: 700, h: 260 },               // barn track + dog area
  { x: 1980, y: 2560, w: 300, h: 320 },               // the cave clearing
  { x: 1700, y: 2060, w: 420, h: 300 },               // the barn yard
  { x: 920, y: 260, w: 320, h: 200 },                 // north camper
  { x: 880, y: 5610, w: 300, h: 200 },                // south camper
  { x: 620, y: 3300, w: 520, h: 620 },                // field west
  { x: 1420, y: 4300, w: 620, h: 700 },               // field east
  { x: 560, y: 4900, w: 540, h: 560 },                // field south-west
];

export default {
  TOWN_W, TOWN_H, ROAD, SPAWN, EXIT_N, EXIT_S, TOWN_ZONE, BUILDINGS,
  SIDE_ROADS, LOOP_ROADS, HILL, STAR_MAGIC, DOG_AREA, CAVE, BUS, PLAYGROUND,
  GRAVEYARD, PONDS, DEAD_CAMPERS, FALLEN_TREES, SIGNS, CLEARINGS, FIELDS,
};
