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

// minY sits below the furniture bases, which now overhang the wall line by
// DROP px so they stand ON the floorboards instead of flush to the wall.
export const ROOM_BOUNDS = { minX: 28, maxX: 652, minY: 214, maxY: 442 };

/* --------------------------------------------------------------------------
   THE FLOOR PLAN IS A GRID
   --------------------------------------------------------------------------

   One floor tile on screen is 32 source px at ZOOM = 44.8. Furniture used to
   be placed at whatever pixel x it happened to be measured at, so nothing
   lined up with the boards underfoot and the tile cursor never agreed with
   the objects it was pointing at.

   Now every piece is given a whole number of COLUMNS and its art is centred
   inside them. Two consequences worth knowing:

     - Each piece owns its columns outright, so its collision box is the
       column span, not the drawn width. Narrow pieces get a little invisible
       margin; that is the trade for the cursor and the furniture agreeing.
     - Columns are assigned deliberately, as a plan. Rounding each piece to
       its own nearest column independently put the bed through the bedside
       table and the dresser through the bookshelf, because pieces wider than
       one tile overlap when placed in adjacent columns.

   Rows are NOT snapped. Vertical placement encodes the transparent padding
   measured off each sprite so it stands on the floorboards rather than
   floating; see the door note below for what that costs when you get it
   wrong.
   -------------------------------------------------------------------------- */

export const TILE_W = 32 * ZOOM;        // 44.8

/** How many whole columns a piece needs. Never less than its drawn width. */
const spanFor = (srcW) => Math.max(1, Math.ceil((srcW * ZOOM) / TILE_W));

/** Whole columns the room holds. 680px is 15.18 tiles; the remainder is a
 *  sliver at the right edge that nothing is ever placed in. */
export const ROOM_COLS = Math.floor(ROOM_W / TILE_W);   // 15

/**
 * Place a piece on the grid.
 *
 * @param {object} p        { sheet, px, y }  — art and its vertical position
 * @param {number} col      first column it occupies
 * @param {object} [foot]   { top, height } of the collision box, in room px.
 *                          Omit for pieces you can walk through (wall art).
 * @param {number} [span]   columns to occupy; defaults to the art's width
 */
function place(p, col, foot, span = spanFor(p.px[2] * (p.scale || 1))) {
  const artW = p.px[2] * ZOOM * (p.scale || 1);
  const bandW = span * TILE_W;
  return {
    ...p,
    // Centred in its columns, so the art reads as sitting in the space it owns.
    x: col * TILE_W + (bandW - artW) / 2,
    col,
    span,
    ...(foot ? { solid: [col * TILE_W, foot.top, bandW, foot.height] } : {}),
  };
}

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
/**
 * The window frame, named so the glass behind it can be derived rather than
 * guessed. It was a hardcoded rect, and the moment the frame moved onto the
 * grid the night sky stayed put — 9.6px right of centre and spilling past the
 * right post.
 *
 * Aperture measured off the sprite, not estimated: the posts are source x
 * 0-5 and 64-69, so the opening is x 6..63. A transom crosses it at y 29-34.
 */
export const WINDOW_FRAME = place(
  { id: 'window', sheet: 'memwalls', px: [349, 160, 70, 60], y: 2, scale: 1.0 }, 4,
);

const APERTURE = { x: 6, w: 58 };

export const WINDOW = {
  glass: {
    x: WINDOW_FRAME.x + APERTURE.x * ZOOM,
    y: WINDOW_FRAME.y,
    w: APERTURE.w * ZOOM,
    h: WINDOW_FRAME.px[3] * ZOOM,
  },
};

/**
 * What's out there: art/window/strasbourg-night.png, generated with
 *   node tools/gen-asset.mjs --preset window-strasbourg
 *
 * It replaced a flat navy rect with six hand-placed star pixels. The BOULANGERIE
 * sign in it is load-bearing rather than decoration — Act 2 draws the same
 * image flipped, and script.md's second tell is Chichi reading her own street
 * backwards.
 */

/**
 * The bed, named rather than inlined because Act 1 opens with Chichi asleep
 * on it and that tableau has to be measured off the same rectangle. Move the
 * bed and the sleeping pose follows — see SLEEP below.
 */
export const BED = place(
  { id: 'bed', sheet: 'mem', px: [165, 192, 54, 64], y: 158 },
  1, { top: 172, height: 76 },      // cols 1-2, with a table either side
);

export const BEDROOM = [
  // Window frame only. The source piece is 70x120 — frame on top, curtains
  // below — and the curtain half rendered as a floating white slab, so it's
  // cropped off at h=60. No footprint: it's on the wall.
  WINDOW_FRAME,

  // A table either side of the bed, which is how a double bed is actually
  // laid out — and it fills the corner the bed used to be jammed into.
  place({ id: 'bedsideCorner', sheet: 'mem', px: [161, 97, 20, 30], y: 144 },
    0, { top: 168, height: 18 }),

  // Bed — head to the wall, tucked under the slope. Cols 1-2.
  BED,

  place({ id: 'bedside', sheet: 'mem', px: [161, 97, 20, 30], y: 144 },
    3, { top: 168, height: 18 }),

  // The back wall, left to right. Each of these is wider than one tile, so
  // they take two columns each and cannot be packed side by side.
  place({ id: 'dresser', sheet: 'mem', px: [4, 380, 41, 67], y: 92 }, 7, { top: 162, height: 24 }),   // dresser
  place({ id: 'bookshelf', sheet: 'mem', px: [97, 373, 44, 74], y: 82 }, 9, { top: 162, height: 24 }),  // bookshelf

  // Study desk and its chair — same columns, the chair tucked in front.
  place({ id: 'desk', sheet: 'mem', px: [1, 217, 46, 38], y: 133 }, 11, { top: 166, height: 20 }),
  place({ id: 'chair', sheet: 'mem', px: [70, 152, 36, 39], y: 188 }, 11, { top: 220, height: 20 }, 2),

  // Plant in the far corner, under the door.
  place({ id: 'plant', sheet: 'mem', px: [416, 299, 31, 53], y: 236 }, 14, { top: 292, height: 18 }),

  // Her bedroom door. The Bat changes it later; see DOOR / MAGIC_DOOR below —
  // it is the SAME door in the SAME place, not a second one appearing.
];

/**
 * The door sprite is cropped 69 source px tall, but only the top 60 rows hold
 * artwork — the bottom 9 are transparent padding. Measured, not guessed.
 *
 * Anything that stands a door on a floor must align the ART, never the box:
 *   y = WALL_H - DOOR_ART_H*ZOOM = 168 - 60*1.4 = 84
 *
 * Aligning the box instead leaves the visible door floating ~13px off the
 * floor. That has now happened twice — once here, once in Act 3's corridor —
 * so the number lives here rather than in each act's arithmetic.
 */
export const DOOR_ART_H = 60;

/** Where the door is. Both states are drawn here, one at a time. */
export const DOOR_POS = { x: 13 * TILE_W, y: 84, w: TILE_W, h: DOOR_ART_H * ZOOM };

/**
 * The two states of that one door.
 *
 * The Bat doesn't conjure a new door somewhere else — he changes hers. Same
 * wall, same frame, different door. That's why both use DOOR_POS.
 */
export const DOOR_NORMAL = { sheet: 'memwalls', px: [0, 292, 32, 69] };
export const DOOR_MAGIC = { sheet: 'memwalls', px: [192, 292, 32, 69] };

/* --------------------------------------------------------------------------
   SLEEPING ON THE BED  (Act 1 opening)
   --------------------------------------------------------------------------

   There is no lying-down frame in the LPC set — `hurt.png` ends in a sprawl
   that reads as collapsed, not asleep. So the pose is built the way top-down
   games have always built it: her HEAD rests on a pillow and a copy of the
   duvet is drawn OVER the rest of her. Only head and shoulders show, and it
   reads unmistakably as someone asleep in bed.

   The bands below were measured off the sprite, not guessed:
     source y  0..8   wooden headboard
     source y  9..23  pillows      (two, at source x 6..24 and 29..47)
     source y 24..57  duvet
     source y 58..60  foot of the frame
   -------------------------------------------------------------------------- */

const PILLOW_MID_Y = 16;   // source y, centre of the pillow band
const DUVET_TOP_Y = 24;    // source y, where the duvet begins
const DUVET_H = 34;        // source px, down to the foot of the frame

/** Chichi renders at this scale everywhere, sleeping included. */
export const PLAYER_SCALE = ZOOM * 0.85;

/**
 * In her idle frames the hair starts at frame y=13 and the shoulders at ~29,
 * so her head centre sits 24.5 drawn px below the top of the 64px frame.
 * Placing the frame top there lands the head on the pillow with the shoulder
 * line just above the duvet edge.
 */
const HEAD_CENTRE_OFFSET = 24.5;

export const SLEEP = {
  // Left pillow. The other stays empty, which is the point.
  // +2 corrects for her art sitting 2px left of centre in the frame.
  x: BED.x + 15 * ZOOM + 2,
  top: BED.y + PILLOW_MID_Y * ZOOM - HEAD_CENTRE_OFFSET,

  // An exact copy of the bed's own duvet, laid over her at a higher depth.
  // Identical crop and position, so removing it on waking is seamless.
  duvet: {
    sheet: BED.sheet,
    px: [BED.px[0], BED.px[1] + DUVET_TOP_Y, BED.px[2], DUVET_H],
    x: BED.x,
    y: BED.y + DUVET_TOP_Y * ZOOM,
  },

  // She swings her legs off the foot of the bed, then steps clear of its
  // collision box (which ends at y=248) onto open floor.
  sitAt: { x: BED.x + 40, y: BED.y + 94 },
  standAt: { x: BED.x + 52, y: BED.y + 124 },
};

/** Drawn under the furniture. Scaled up — it's an area rug, not a mat. */
export const BEDROOM_RUGS = [
  // Centred across cols 5-7. A rug that doesn't line up with the boards is
  // the most obvious thing in the room once you start looking.
  place({ sheet: 'mem', px: [451, 195, 58, 58], y: 254, scale: 1.55 }, 5, null, 3),
];

/** The painted world's copy: identical furniture, colder light. */
export const PAINTED_BEDROOM = [...BEDROOM];

/** Interactables. The player must be within RANGE of a spot's centre. */
export const INTERACT_RANGE = 84;

export const BEDROOM_SPOTS = (() => {
  // Derived from the placed furniture, so a piece and the tile you interact
  // with can never drift apart. Indices follow BEDROOM's order.
  // By id, not by index. Adding the corner table shifted every position and
  // silently repointed the spots at the wrong furniture.
  const by = Object.fromEntries(BEDROOM.filter((f) => f.id).map((f) => [f.id, f]));
  const box = (f, label, id) => ({
    id,
    label,
    col: f.col,
    span: f.span,
    x: f.col * TILE_W,
    y: f.y,
    w: f.span * TILE_W,
    h: f.px[3] * ZOOM,
  });
  return [
    box(by.bed, 'Look under the bed', 'bed'),
    box(by.dresser, 'The dresser', 'wardrobe'),
    box(by.desk, 'The desk', 'table'),
  ];
})();

/** Centre point of a spot, for distance checks and prompt placement. */
export const spotCentre = (s) => ({ x: s.x + s.w / 2, y: s.y + s.h / 2 });


/* ==========================================================================
   THE MIRROR ROOM
   ========================================================================== */

/**
 * Flip a layout horizontally about the centre of the room.
 *
 * This is the whole tell of Act 2, and it is deliberately NOT "the copy is
 * perfect and yours is broken". Per script.md:
 *
 *   the mirror world KEEPS every flaw and puts it on the wrong side.
 *
 * So nothing here is redrawn or improved — the same bed, the same chipped
 * everything, reflected. The bed goes right, the desk and wardrobe go left,
 * and the mug ring lands on the side a left-handed person would never put it.
 */
export function mirrorLayout(items, roomWidth = ROOM_W) {
  return items.map((f) => {
    // Grid-placed pieces reflect across the COLUMNS, not across the room's
    // pixel width. ROOM_W is 15.18 tiles, so mirroring about its centre would
    // land every piece a fifth of a tile off the boards on the other side.
    if (f.col !== undefined) {
      const col = ROOM_COLS - f.col - f.span;
      const foot = f.solid ? { top: f.solid[1], height: f.solid[3] } : undefined;
      return { ...place(f, col, foot, f.span), flipX: true };
    }
    const drawnW = f.px[2] * ZOOM * (f.scale || 1);
    const out = { ...f, x: roomWidth - f.x - drawnW, flipX: true };
    if (f.solid) {
      const [sx, sy, sw, sh] = f.solid;
      out.solid = [roomWidth - sx - sw, sy, sw, sh];
    }
    return out;
  });
}

export function mirrorPoint(x, w = 0, roomWidth = ROOM_W) {
  return roomWidth - x - w;
}

/** Her room, reversed. Same furniture, same flaws, wrong side. */
export const MIRROR_BEDROOM = mirrorLayout(BEDROOM);
export const MIRROR_RUGS = mirrorLayout(BEDROOM_RUGS);

/** The door she came in by, reflected. */
export const MIRROR_DOOR_POS = {
  ...DOOR_POS,
  x: (ROOM_COLS - 13 - 1) * TILE_W,     // col 13 reflects to col 1
};

/** The window opening, reflected. */
export const MIRROR_WINDOW_GLASS = {
  ...WINDOW.glass,
  x: mirrorPoint(WINDOW.glass.x, WINDOW.glass.w),
};

/** The attic slope comes down on the other side too. */
export const MIRROR_ATTIC_SLOPE = {
  ...ATTIC_SLOPE,
  points: [
    ROOM_W, 0,
    ROOM_W - 196, 0,
    ROOM_W, WALL_H,
  ],
};

/** Interactables, reflected. */
export const MIRROR_SPOTS = BEDROOM_SPOTS.map((sp) => {
  // By COLUMN, matching mirrorLayout. Pixel-mirroring these while the
  // furniture mirrored by column left every interaction box a fifth of a tile
  // off the thing it belonged to.
  const col = ROOM_COLS - sp.col - sp.span;
  return { ...sp, col, x: col * TILE_W };
});
