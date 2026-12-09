/**
 * THE SCALE CONTRACT for Act 7.
 *
 * One three.js unit is ONE METRE. Every other number in this act derives from
 * this file, and nothing anywhere else may invent its own idea of how big a
 * thing is. If something looks the wrong size, it gets fixed here.
 *
 * WHY THIS FILE EXISTS
 *   The mode-7 town it replaces had no scale contract, so constants were
 *   eyeballed one at a time and drifted apart. Working backwards from its own
 *   speedometer (speedKmh = speed * 0.36 => 10px = 1m) the old world was:
 *
 *     road 19m wide          a motorway, not a route départementale
 *     car wheelbase 6m       a coach
 *     houses 23m wide        a supermarket
 *     whole countryside 620m crossed in fourteen seconds
 *     town strip 120m        holding twelve buildings
 *
 *   Which is why it read as cramped: not one error but two opposite ones.
 *
 * THE TWO OPPOSITE ERRORS, because this is the thing to understand here:
 *   ACROSS the road the old map was far too SPREAD OUT — the chapel sat 42
 *   metres from the centre line, which is a retail park, not a village.
 *   ALONG the road it was far too COMPRESSED — twelve buildings inside 120
 *   metres, which is a terrace.
 *   Net effect: the town was a wide, short blob. A village is the opposite —
 *   a long, narrow RIBBON, buildings close to the road, strung out along it.
 *
 *   So the rescale is deliberately ANISOTROPIC. Three different factors, and
 *   two of them pull in opposite directions. This is not a bug. Do not
 *   "simplify" it to one number.
 */

/* ---------------------------------------------------------------------------
   SPEEDS — a learner in a small French town car, not an arcade racer.
   --------------------------------------------------------------------------- */

/** Signed and posted in the town. The old map's 50 signs were already right. */
export const TOWN_KMH = 50;

/** Route départementale outside built-up areas. Her natural cruise. */
export const CRUISE_KMH = 80;

/** All she has. A 208 will do more; she is not going to, and neither is this act. */
export const TOP_SPEED_KMH = 110;

export const KMH_TO_MS = 1 / 3.6;
export const MS_TO_KMH = 3.6;

export const TOP_SPEED = TOP_SPEED_KMH * KMH_TO_MS;   // 30.6 m/s
export const CRUISE_SPEED = CRUISE_KMH * KMH_TO_MS;   // 22.2 m/s

/* ---------------------------------------------------------------------------
   THE ROAD — French route départementale, one lane each way.
   --------------------------------------------------------------------------- */

/**
 * A French route départementale is 3.0–3.5m a lane and 6.5m all in, and at
 * 6.5m this road read as a footpath from the chase cam. Widened until it looks
 * like a road you would actually do 80 on. It is now at the top of the real
 * range rather than the middle of it — accuracy loses to legibility here,
 * because the player spends the whole act looking down it.
 */
export const LANE_W = 4.25;
export const ROAD_W = LANE_W * 2;        // 8.5m of tarmac, kerb to kerb
export const SHOULDER_W = 1.6;           // the bit you can put two wheels on
export const VERGE_W = 3.5;              // mown grass before the treeline
export const SIDE_ROAD_W = 5.4;          // single-track lanes off the main road
export const TRACK_W = 4.2;              // the dirt barn track

/* ---------------------------------------------------------------------------
   THE CAR — Clio-sized, because that is what a French auto-école runs.
   --------------------------------------------------------------------------- */

export const CAR_LEN = 4.05;
export const CAR_W = 1.75;
export const CAR_H = 1.45;
export const WHEELBASE = 2.60;

/* ---------------------------------------------------------------------------
   THE WORLD — derived from how long a pass should TAKE, not the other way
   round. The horror of this act is the odometer climbing while the place
   refuses to change, so the empty stretch has to be long enough to feel
   like distance and short enough that the third lap is not a chore.
   --------------------------------------------------------------------------- */

/** One end of the road to the other. ~107 seconds at cruise. */
export const ROAD_LENGTH = 2368;

/** The built-up strip. Twelve buildings across it, so ~40m apart. A village. */
export const TOWN_STRIP = 480;

/** Forest wall to forest wall. The clearing the whole town sits in. */
export const WORLD_W = 132;

/* ---------------------------------------------------------------------------
   CONVERSION FROM THE OLD MAP
   data/townMap.js is still authored in the old world-pixel coordinates. Rather
   than hand-retype 177 lines of layout and introduce transcription errors into
   a topology that is already correct, the map is converted on load.
   These three factors are the whole conversion.
   --------------------------------------------------------------------------- */

/**
 * Along the road (the old map's y). Stretches the village into a ribbon.
 * Anchored so the old 1200px town zone becomes TOWN_STRIP metres.
 */
export const ALONG = 0.40;

/**
 * Across the road (the old map's x). Pulls the buildings IN toward the
 * tarmac. Anchored so the main-street buildings land 14–21m off the centre
 * line — that is 11–18m of front garden past the kerb, which is a village.
 * At the old spacing the chapel stood 42m back, which is a car park.
 *
 * This also sets the width of the whole clearing (132m -> 108m), and that is
 * a bonus rather than a cost: the treeline closing in is the act working.
 */
export const ACROSS = 0.045;

/**
 * Footprint widths. NUMERICALLY EQUAL TO ACROSS RIGHT NOW, AND STILL A
 * SEPARATE CONSTANT — a building's SIZE and its DISTANCE from the road are
 * unrelated quantities that merely shared a unit in the old map. They drifted
 * apart once already during tuning and will again. Do not merge them.
 * Anchored so a village house is ~10m wide.
 */
export const SIZE = 0.045;

/** The old map's road centre line, in old pixels. New world puts it at x=0. */
export const OLD_ROAD_X = 1200;

/** Old-map y of the town zone's midpoint. New world puts it at z=0. */
export const OLD_TOWN_MID = 1600;

/**
 * Convert an old-map point to metres.
 * x runs across the road (east positive), z runs along it (north negative,
 * matching three.js's right-handed convention with y up).
 */
export const toWorld = (oldX, oldY) => ({
  x: (oldX - OLD_ROAD_X) * ACROSS,
  z: (oldY - OLD_TOWN_MID) * ALONG,
});

/** Convert an old-map footprint width to metres. */
export const toSize = (oldW) => oldW * SIZE;

/** Convert an old-map along-road distance to metres. */
export const toAlong = (oldLen) => oldLen * ALONG;

/** Convert an old-map across-road distance to metres. */
export const toAcross = (oldLen) => oldLen * ACROSS;

/* ---------------------------------------------------------------------------
   CAMERA — chase cam. Tuned against CRUISE_SPEED, not TOP_SPEED, because that
   is where she spends the act.
   --------------------------------------------------------------------------- */

/**
 * A NEED FOR SPEED CHASE CAM. Close, low, behind the car, looking slightly
 * down over its roof at the road it is about to eat.
 *
 * THE HISTORY HERE IS WORTH KNOWING because it went wrong twice in opposite
 * directions. It started at 62 degrees and 11 metres — a near-90-degree
 * wide-angle, which exaggerates whatever is nearest and shrinks everything
 * far, so the car looked huge against houses that looked like models. The fix
 * for THAT is a longer lens; but a longer lens alone magnifies the car too, so
 * the camera went back to 19 metres to compensate, and at 19 metres with a
 * 42-degree lens the car became a distant speck and the whole act read as
 * somebody watching a car from a hill.
 *
 * Neither is what a driving game does. An arcade chase cam sits about one and
 * a half car-lengths back and roughly a metre above the roof, at a moderate
 * fifty-something degrees — near enough that the car has presence and the
 * verge rips past, far enough that the wide-angle distortion that made the car
 * look oversized is gone.
 *
 * For the record, the car was never actually too big: measured against the
 * map, a house is 2.56x the car's length and 5.52x its height, which is a real
 * village house beside a real hatchback. It was always the lens.
 */
export const CAM_HEIGHT = 2.45;          // m above the road — about a metre over the roof
export const CAM_BACK = 6.8;             // m behind the car — ~1.7 car lengths
export const CAM_LOOK_AHEAD = 11.0;      // m ahead; short, so the camera pitches DOWN over the car
export const CAM_FOV = 56;               // degrees, vertical
export const CAM_LAG = 6.0;              // how fast the camera catches up, per second

/* ---------------------------------------------------------------------------
   VISIBILITY — Alsace in November. Overcast, and the fog is doing structural
   work: it is what lets the road end without showing you that it ends.
   --------------------------------------------------------------------------- */

export const NEAR_PLANE = 0.5;
export const FAR_PLANE = 900;
export const FOG_NEAR = 90;
export const FOG_FAR = 620;

/* ---------------------------------------------------------------------------
   THE TRAP — the From engine. Distances along the road, in metres.
   --------------------------------------------------------------------------- */

/** Past this from the midpoint, either way, she is quietly put at the far end. */
export const EXIT_FROM_MID = ROAD_LENGTH / 2;

/**
 * How far the road, the field and the forest carry on PAST each exit.
 *
 * The loop used to be obvious because the geometry stopped exactly where the
 * teleport happened: she drove to the literal end of the world, saw it, and
 * was moved. For the trick to work she must never see an end, which means the
 * built world has to run further than she can see — so this is comfortably
 * more than FOG_FAR. Both exits then sit in identical anonymous forest, and
 * the view a metre before the wrap is the same view a metre after it.
 */
export const OVERRUN = 760;

/** Inside this band of the midpoint, she counts as "passing the town". */
export const TOWN_ZONE_HALF = TOWN_STRIP / 2;

/** How far past the town, outbound on pass 3, the camper's headlights appear. */
export const CAMPER_DISTANCE = 240;
