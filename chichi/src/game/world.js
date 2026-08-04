/**
 * world.js — the canvas and the grid. One definition, every act.
 *
 * WHY THIS FILE EXISTS
 * These numbers used to live in data/roomLayouts.js, which is really "Chichi's
 * bedroom" — so every new act imported the bedroom in order to find out how
 * big a tile was. That already caused one silent bug: TileGrid clamped tile
 * targeting to `ROOM_BOUNDS.maxX`, the bedroom's 652px, and every door in the
 * 3400px-wide corridor past the first screen quietly stopped being reachable.
 *
 * So: the canvas and the grid are global and act-agnostic. Acts render OVER
 * them. Nothing in here may ever describe a particular room.
 *
 * THE GRID
 * A tile is one floor tile: 32 source px at ZOOM. That is 44.8 on screen —
 * not a round number, and it must stay unrounded. Rounding to 45 drifts the
 * grid off the drawn floorboards by a whole pixel every nine tiles, which is
 * exactly what makes a tile cursor look broken.
 *
 * Rows are counted from the FLOOR line, not from the top of the canvas. The
 * floor is drawn starting at WALL_H, so its seams fall on WALL_H + n*TILE;
 * counting from 0 instead put every row 33.6px out of phase with the boards
 * (168 is 3.75 tiles, not 4). Columns count from 0 because the floor does.
 */

/* --------------------------------------------------------------------------
   THE CANVAS
   -------------------------------------------------------------------------- */

/**
 * The viewport every act renders into. A scrolling act (the corridor) makes
 * its WORLD wider than this and moves the camera; the canvas stays this size.
 */
export const VIEW_W = 680;
export const VIEW_H = 470;

/**
 * One scale for everything. Source pixels must render at the same size across
 * sheets, or 16px furniture looks lower-resolution than a 32px floor.
 */
export const ZOOM = 1.4;

/** Where the back wall meets the floor. Also the grid's row origin. */
export const WALL_H = 168;

/* --------------------------------------------------------------------------
   THE GRID
   -------------------------------------------------------------------------- */

/** One floor tile, on screen. Deliberately not rounded — see the header. */
export const TILE = 32 * ZOOM;          // 44.8

/** Rows are measured from the floor line. See the header. */
export const GRID_Y0 = WALL_H;

/** Whole columns the default viewport holds. 680 is 15.18 tiles; the
 *  remainder is a sliver at the right edge that nothing is placed in. */
export const VIEW_COLS = Math.floor(VIEW_W / TILE);   // 15

/**
 * Floating point matters here. TILE is 44.800000000000004, so a rect placed
 * at exactly 6 tiles divides back to 5.999999999999999 and Math.floor hands
 * you the column next door. Every edge in this game is meant to land on a
 * boundary, so nudge off it before rounding.
 */
const E = 1e-6;

export function worldToTile(x, y) {
  return {
    col: Math.floor(x / TILE + E),
    row: Math.floor((y - GRID_Y0) / TILE + E),
  };
}

/** Centre of a tile, in world pixels. */
export function tileToWorld(col, row) {
  return {
    x: col * TILE + TILE / 2,
    y: GRID_Y0 + row * TILE + TILE / 2,
  };
}

/** Top-left corner of a tile, in world pixels. */
export function tileOrigin(col, row) {
  return { x: col * TILE, y: GRID_Y0 + row * TILE };
}

/**
 * The tile range a world rect covers. Rows can be negative: row -1 and above
 * is the wall, which is where wall-standing furniture lives, and the player
 * has to be able to face it from the floor.
 *
 * @param {[number,number,number,number]} rect [x, y, w, h]
 */
export function tilesOf([x, y, w, h]) {
  return {
    c0: Math.floor(x / TILE + E),
    c1: Math.ceil((x + w) / TILE - E) - 1,
    r0: Math.floor((y - GRID_Y0) / TILE + E),
    r1: Math.ceil((y + h - GRID_Y0) / TILE - E) - 1,
  };
}

/** Snap a world x to the nearest half-tile — the 16px furniture's own grid. */
export const snapHalf = (x) => Math.round(x / (TILE / 2)) * (TILE / 2);

/** Left edge of a column, and the width of a span of them. */
export const colX = (col) => col * TILE;
export const spanW = (span) => span * TILE;

/**
 * Place art centred inside a span of whole columns.
 * Returns the x to draw at, given the art's on-screen width.
 */
export function centreInSpan(col, span, artW) {
  return col * TILE + (span * TILE - artW) / 2;
}

/* --------------------------------------------------------------------------
   THE CHARACTER SHEETS
   -------------------------------------------------------------------------- */

/**
 * LPC spritesheet layout, shared by Chichi and every monster in
 * src/assets/enemies. 13 columns, four direction rows.
 *
 * Frame COUNTS vary per sheet — the walk cycle is 9, idle is 2, and the
 * monster sheets range from 3 to 11. Read the count from the sheet, never
 * assume; see public/tiles/room/INDEX.md for the per-sheet table.
 */
export const SHEET_COLS = 13;
export const ROW = { up: 0, left: 1, down: 2, right: 3 };
export const WALK_FRAMES = 9;
export const IDLE_FRAMES = 2;

/** Chichi renders at this scale everywhere, sleeping included. */
export const PLAYER_SCALE = ZOOM * 0.85;

/** How fast she walks, px/sec. Matches the feel of the original DOM movement. */
export const PLAYER_SPEED = 190;
