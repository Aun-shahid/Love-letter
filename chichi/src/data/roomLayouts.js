/**
 * Shared room layouts — Chichi's attic bedroom in Strasbourg.
 *
 * Act 2 is a COPY of this room made by something that only ever saw it from
 * outside, so it reuses this exact layout with a colder palette. One source of
 * truth here is what makes it read as "her room, but wrong".
 *
 * MIXED SHEETS, ADDRESSED BY PIXEL RECT.
 * Furniture and fittings are Midcentury Modern (16px source), surfaces are
 * LPC (32px source). Everything is `px: [sx, sy, w, h]` measured off the sheet
 * with a connected-component scan rather than guessed from tile coordinates —
 * both packs place objects at arbitrary offsets.
 *
 * See /public/tiles/room/INDEX.md for the full library and known-good picks.
 */

/**
 * Deliberately compact. At 880x600 the furniture was swimming in empty floor;
 * a smaller room reads as a lived-in attic rather than a showroom.
 */
export const ROOM_W = 680;
export const ROOM_H = 470;
export const WALL_H = 168;

/**
 * One scale for everything. Source pixels must render at the same size across
 * sheets or the 16px furniture looks lower-resolution than the 32px floor.
 */
export const ZOOM = 1.4;

export const ROOM_BOUNDS = { minX: 28, maxX: 652, minY: 196, maxY: 440 };

/** Repeating surface tiles (LPC, 32px source). Verified seamless. */
export const WALL_TILE = { sheet: 'lpc', px: [24 * 32, 53 * 32, 32, 32] };  // pale plaster
export const FLOOR_TILE = { sheet: 'lpc', px: [1 * 32, 42 * 32, 32, 32] };  // warm floorboards

/**
 * The attic slope.
 *
 * Her room is up under the roof, so the ceiling comes down on the window side.
 * Drawn as a shaded triangle over the left of the wall: the hypotenuse reads
 * as the rafter line, and the bed tucks in underneath it.
 */
export const ATTIC_SLOPE = {
  points: [0, 0, 196, 0, 0, WALL_H],
  fill: 0x2a2028,
  alpha: 0.34,
  beamColor: 0x5d4a3c,
};

/**
 * Deliberately sparse. A real bedroom with a few good pieces beats a room
 * crowded with everything a sheet happens to contain.
 *
 * `solid` is an absolute collision rect [x, y, w, h] in room pixels, covering
 * only the piece's FOOTPRINT on the floor, not its full drawn height.
 */
/**
 * The window is drawn in three layers, because the sheet's window piece is a
 * FRAME AND CURTAINS ON TRANSPARENCY — it expects a hole already cut in the
 * wall behind it. On its own it reads as curtains hanging over nothing.
 * So we paint the night sky first, then lay the frame over it.
 */
export const WINDOW = {
  glass: { x: 216, y: 10, w: 80, h: 74 },
  sky: 0x141a33,
  glow: 0x2b3660,
  stars: [[12, 14], [34, 8], [58, 26], [22, 44], [66, 52], [46, 62]],
};

export const BEDROOM = [
  // Window frame only. The source piece is 70x120 — frame on top, curtains
  // below — and the curtain half rendered as a floating white slab, so it's
  // cropped off at h=60.
  { sheet: 'memwalls', px: [349, 160, 70, 60], x: 206, y: 2, scale: 1.0 },

  // Bed — head to the wall, tucked under the slope
  { sheet: 'mem', px: [165, 192, 54, 64], x: 34, y: 140, solid: [36, 154, 72, 76] },

  // Tall dresser
  { sheet: 'mem', px: [4, 380, 41, 67], x: 336, y: 74, solid: [336, 144, 57, 24] },

  // Bookshelf, with a plant already on top of it
  { sheet: 'mem', px: [97, 373, 44, 74], x: 404, y: 64, solid: [404, 144, 62, 24] },

  // Study desk and its chair
  { sheet: 'mem', px: [1, 217, 46, 38], x: 512, y: 115, solid: [512, 148, 64, 20] },
  { sheet: 'mem', px: [70, 152, 36, 39], x: 520, y: 170, solid: [524, 202, 42, 20] },

  // Plant in the far corner
  { sheet: 'mem', px: [416, 299, 31, 53], x: 612, y: 236, solid: [614, 292, 39, 18] },

  // Her bedroom door. The Bat changes it later; see DOOR / MAGIC_DOOR below —
  // it is the SAME door in the SAME place, not a second one appearing.
];

/**
 * Where the door is. Both states are drawn here, one at a time.
 *
 * The door sprite has 9 source px of transparent padding below the artwork
 * (measured), so aligning the BOX to the wall base left the visible door
 * floating ~13px above the floor. `y` aligns the ART instead:
 *   y = WALL_H - artHeight*ZOOM = 168 - 60*1.4 = 84
 */
export const DOOR_POS = { x: 600, y: 84, w: 45, h: 84 };

/**
 * The two states of that one door.
 *
 * The Bat doesn't conjure a new door somewhere else — he changes hers. Same
 * wall, same frame, different door. That's why both use DOOR_POS.
 */
export const DOOR_NORMAL = { sheet: 'memwalls', px: [0, 292, 32, 69] };
export const DOOR_MAGIC = { sheet: 'memwalls', px: [192, 292, 32, 69] };

/** Drawn under the furniture. Scaled up — it's an area rug, not a mat. */
export const BEDROOM_RUGS = [
  { sheet: 'mem', px: [451, 195, 58, 58], x: 240, y: 254, scale: 1.55 },
];

/** The painted world's copy: identical furniture, colder light. */
export const PAINTED_BEDROOM = [...BEDROOM];

/** Interactables. The player must be within RANGE of a spot's centre. */
export const INTERACT_RANGE = 84;

export const BEDROOM_SPOTS = [
  { id: 'bed', x: 34, y: 140, w: 76, h: 90, label: 'Look under the bed' },
  { id: 'wardrobe', x: 336, y: 74, w: 57, h: 94, label: 'The dresser' },
  { id: 'table', x: 512, y: 115, w: 64, h: 53, label: 'The desk' },
];

/** Centre point of a spot, for distance checks and prompt placement. */
export const spotCentre = (s) => ({ x: s.x + s.w / 2, y: s.y + s.h / 2 });
