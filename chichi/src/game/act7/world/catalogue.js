/**
 * catalogue — which model stands in for which building in the town.
 *
 * THE TOWN IS FROMVILLE, and data/townMap.js was transcribed from it: Colony
 * House on its hill, the Diner, the Church, the Barn, the Lius' and the Myers'
 * houses, the Grand Rapids Runner bus, the Car Graveyard, the Star Magic Motel
 * pool with no motel behind it, the Brundles' pond. A few things are French
 * transplants rather than canon — the école, the ferme sign, the petrol station
 * — because she drives into this place out of Alsace and the road signs did not
 * get the memo.
 *
 * WHAT THE SHOW ESTABLISHES, and what it costs us:
 *   - The buildings sit LINEARLY along the one paved road. A main street.
 *     That is why scale.js stretches the map along the road and pulls it in
 *     across: a village is a ribbon, not a blob.
 *   - The houses, the Diner and the Sheriff's Station are mid-20th-century.
 *     Kenney's suburban kit is a good-enough stand-in, once repainted.
 *   - The Church and the Barn are FAR older, with stone ruins nearby. Hence
 *     the graveyard kit's crypts and broken walls doing duty as masonry.
 *   - Colony House is a three-storey Victorian mansion with wraparound
 *     porches, standing on a hill, visible from the road. Nothing in any CC0
 *     kit is that building, so it is built by hand in world/colonyHouse.js as
 *     a distance impostor: correct silhouette, no detail you could not see
 *     from the road anyway.
 *
 * WIDTHS come from data/townMap.js via world/fromMap.js and are already in
 * metres; models.js measures whatever geometry arrives and fits it. So an
 * entry here says which model and which way it faces, never how big it is.
 */

const SUB = '/models/town/suburban';
const COM = '/models/town/commercial';
const YARD = '/models/town/graveyard';

/**
 * One entry per `key` in townMap.BUILDINGS.
 *   model    - glb url
 *   parts    - extra models stacked on the same spot (awnings, roofs, crosses)
 *   yaw      - extra rotation in radians ON TOP of the map's `face`
 *   roof     - index into palette.ROOFS; omitted means "vary it by position"
 *   ruin     - scatter broken masonry around it
 */
export const BUILDINGS = {
  /* -- Fromville proper ------------------------------------------------- */

  /**
   * COLONY HOUSE IS BUILT, NOT CAST. See world/colonyHouse.js — it is the one
   * silhouette in the show that no CC0 kit contains, and it is only ever seen
   * from the road at 200-400m through fog, so it is modelled as exactly the
   * things that survive that distance and nothing else.
   */
  colony: {
    procedural: 'colonyHouse',
    /**
     * Pushed east, off the main road and onto the ground the loop encircles.
     * The map's own coordinate puts it 19m off the centre line, which with a
     * terrace under it reads as sitting on the road. It belongs up on the hill
     * inside the loop, at a distance — that separation is the entire point of
     * the building.
     */
    offset: { x: 11.5, z: 142 },
    yaw: -1.15,
  },

  /**
   * THE DINER. The most iconic place in the township and the one building
   * everybody in it passes through, so it gets more attention than anything
   * else on this list.
   *
   * Low, wide and flat-roofed, sitting close to the road with a long awning
   * across the whole frontage and lights under it — a roadside diner reads by
   * its silhouette and by being the only warm thing on a grey street. It is
   * also the widest building in town after Colony House, and unlike Colony
   * House it is at eye level, on the main street, where she cannot miss it.
   */
  diner: {
    model: `${COM}/building-e.glb`,
    maxHeight: 5.8,
    widthScale: 1.35,
    parts: [
      { model: `${COM}/detail-awning-wide.glb`, at: [0, 0, 0.58], width: 1.3, maxHeight: 3.8 },
      { model: `${COM}/detail-parasol-a.glb`, at: [-0.52, 0, 0.66], width: 0.28, maxHeight: 2.6 },
      { model: `${COM}/detail-parasol-a.glb`, at: [0.52, 0, 0.66], width: 0.28, maxHeight: 2.6 },
    ],
    /** The only lit windows on the street. Nothing else in town glows. */
    glow: { colour: '#ffd9a0', intensity: 5.2, distance: 34, at: [0, 3.0, 0.5] },
    roof: 1,
  },

  chapel: {
    model: `${YARD}/crypt-large.glb`,
    maxHeight: 8,
    parts: [
      { model: `${YARD}/crypt-large-roof.glb`, stack: true },
      { model: `${YARD}/cross-column.glb`, at: [0, 0, 0.75], width: 0.22 },
    ],
    ruin: true,
    roof: 0,
  },

  /**
   * Built, not cast — no kit has a gambrel roof, and that roof IS the barn.
   * Turned to face WEST, down the dirt track toward the road, because the
   * gambrel and the big sliding door are both on the gable end and neither
   * reads at all from the long side. A barn seen side-on is just a shed.
   */
  barn: { procedural: 'barn', yaw: -Math.PI / 2 },

  /**
   * The Sheriff's Station, wearing a POSTE sign because she is French.
   * A flat-roofed suburban type rather than anything from the commercial kit —
   * every model in that kit is three storeys of city and this is a village.
   */
  post: {
    model: `${SUB}/building-type-o.glb`,
    // The map gives this a 13m frontage, which on a flat-roofed model made a
    // featureless grey slab the size of a supermarket. A rural sheriff's
    // station is a small municipal building with a porch on it — narrower
    // than the map thinks, and with something on the facade to catch light.
    widthScale: 0.72,
    maxHeight: 6.8,
    roof: 0,
  },

  /* -- the houses along the main street --------------------------------- */

  sara: { maxHeight: 8, model: `${SUB}/building-type-a.glb`, roof: 0 },
  liu: { maxHeight: 8, model: `${SUB}/building-type-c.glb`, roof: 2 },
  grey: { maxHeight: 8, model: `${SUB}/building-type-i.glb`, roof: 1 },
  blue: { maxHeight: 8, model: `${SUB}/building-type-h.glb`, roof: 3 },
  'loop-a': { maxHeight: 8, model: `${SUB}/building-type-j.glb`, roof: 0 },
  'loop-b': { maxHeight: 8, model: `${SUB}/building-type-a.glb`, roof: 2 },

  /* -- the French transplants ------------------------------------------- */

  school: { model: `${SUB}/building-type-p.glb`, maxHeight: 8.5, roof: 1 },
  gas: {
    model: `${SUB}/building-type-l.glb`,
    maxHeight: 5.5,
    parts: [{ model: `${COM}/detail-overhang-wide.glb`, at: [0, 0, 0.62], width: 1.15, maxHeight: 4.2 }],
    roof: 1,
  },
};

/**
 * Small standing things, keyed by the `art` name fromMap gives them.
 * Widths are absolute metres — these are not in the map's footprint table.
 */
export const PROPS = {
  /** The Grand Rapids Runner, with its destination board still lit. */
  bus: { procedural: 'bus' },
  /** Wrecks at both ends of the road. Same vehicle as the one that comes for her. */
  camper: { procedural: 'camper', args: { variant: 'wreck' } },
  /** The only words in the act. */
  fingerpost: { procedural: 'sign', args: { kind: 'fingerpost' } },
  speedSign: { procedural: 'sign', args: { kind: 'speed' } },

  parkedCar: { model: '/models/town/car/sedan.glb', width: 4.1 },
  kennel: { model: `${YARD}/crypt-small.glb`, width: 2.4 },
  playground: { model: `${YARD}/bench.glb`, width: 2.0 },
  starMagic: { model: `${YARD}/lightpost-single.glb`, width: 1.2 },
};

/** Gravestones for the car graveyard's actual graveyard neighbour. */
export const MASONRY = [
  `${YARD}/stone-wall-damaged.glb`,
  `${YARD}/stone-wall.glb`,
  `${YARD}/stone-wall-column.glb`,
  `${YARD}/rocks.glb`,
  `${YARD}/rocks-tall.glb`,
];

/**
 * THE FOREST. Fromville is ringed by dense conifer, and the suburban kit's
 * trees are poplars, so these come from the graveyard kit instead. Crooked and
 * fallen variants are mixed in because a treeline of identical cones reads as
 * wallpaper the moment the camera moves.
 */
export const FOREST = [
  { model: `${YARD}/pine.glb`, height: 14, weight: 0.44 },
  { model: `${YARD}/pine-crooked.glb`, height: 12, weight: 0.3 },
  { model: `${YARD}/pine-fall.glb`, height: 15, weight: 0.16 },
  { model: `${YARD}/pine-fall-crooked.glb`, height: 11, weight: 0.1 },
];

/** Everything still standing in for something it is not. Surfaced in the HUD. */
export const PLACEHOLDERS = Object.entries({ ...BUILDINGS, ...PROPS })
  .filter(([, v]) => v.placeholder)
  .map(([k, v]) => `${k}: ${v.placeholder}`);

export default { BUILDINGS, PROPS, MASONRY, FOREST, PLACEHOLDERS };
