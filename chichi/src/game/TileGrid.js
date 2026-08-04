/**
 * TileGrid — Stardew-style tile targeting.
 *
 * WHAT CHANGES
 * Interaction used to be radial: anything within INTERACT_RANGE of the player
 * was a candidate and the nearest won. That is forgiving but vague — standing
 * between the desk and the bookshelf picked whichever was a few pixels closer,
 * and there was nothing on screen telling you which.
 *
 * Stardew's answer, and now ours: the player always faces exactly ONE tile,
 * that tile is drawn, and it is the only thing you can act on. Where you're
 * pointing becomes visible and deliberate instead of inferred.
 *
 * THE GRID IS THE ART'S GRID
 * Tiles are the floor tiles: 32 source px at ZOOM, so 44.8 on screen. Not a
 * round number, but rounding it would drift the cursor off the floorboards
 * within a few tiles, which is exactly the thing that makes a grid look wrong.
 *
 * Usage from a scene:
 *   this.grid = new TileGrid(this);
 *   // each frame, after movement:
 *   this.grid.update(this.player, this.facing);
 *   // then ask what's targeted:
 *   const tile = this.grid.facing;      // { col, row, x, y }
 *
 * There are deliberately no grid lines. The grid governs targeting; drawing
 * it over the floorboards makes the room look like a level editor.
 */

import Phaser from 'phaser';
import {
  TILE as WORLD_TILE, GRID_Y0 as DEFAULT_Y0, VIEW_W, VIEW_H,
} from './world';

/**
 * One floor tile, on screen. Re-exported from world.js, which is the single
 * definition — this used to be one of THREE independent declarations of 44.8
 * (here, roomLayouts.TILE_W, and CorridorScene's own local TILE), so changing
 * the grid meant changing three files and hoping.
 */
export const TILE = WORLD_TILE;

/**
 * Rows are measured from the top of the FLOOR, not the top of the room.
 *
 * The floor TileSprite is drawn starting at y = WALL_H, so its tile seams fall
 * on WALL_H + n*TILE. Counting rows from y=0 instead put every row 33.6px out
 * of phase with the boards you can actually see (168 is 3.75 tiles, not 4), so
 * the cursor never sat inside a floorboard square. Columns were always fine —
 * the floor starts at x=0.
 */
export const GRID_Y0 = DEFAULT_Y0;

/** Snap a world coordinate to the nearest half-tile. */
export const snapX = (x) => Math.round(x / (TILE / 2)) * (TILE / 2);

/** Offsets from the player's tile to the tile they're facing. */
const AHEAD = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

export default class TileGrid {
  /**
   * @param {Phaser.Scene} scene
   * @param {object}  [opts]
   * @param {number}  [opts.depth]      draw order for the cursor
   * @param {number}  [opts.color]      cursor tint
   * @param {number}  [opts.maxX]       right edge of the walkable world
   * @param {number}  [opts.maxY]       bottom edge of the walkable world
   * @param {number}  [opts.y0]         y of the floor line (row 0's top)
   */
  constructor(scene, opts = {}) {
    this.scene = scene;
    this.color = opts.color ?? 0xffe6f2;
    this.depth = opts.depth ?? 8000;

    /*
     * The walkable world, per instance.
     *
     * These were the bedroom's constants baked into a shared module. `maxX`
     * clamped to 652 and every door in the 3400px corridor past the first
     * screen silently stopped being reachable — onFloor() just returned false
     * and the cursor vanished, with no error.
     *
     * `maxY` is the same bug one axis over and was still live: it read the
     * bedroom's ROOM_H (470) with no override at all, so any act with a
     * different playable height would quietly lose its bottom rows. Both are
     * now explicit, and default to the viewport rather than to a room.
     *
     * `y0` likewise: rows are indexed from the floor line, and an act whose
     * wall isn't 168 tall needs its own or every row sits out of phase with
     * the floorboards.
     */
    this.maxX = opts.maxX ?? VIEW_W;
    this.maxY = opts.maxY ?? VIEW_H;
    this.y0 = opts.y0 ?? DEFAULT_Y0;

    /** The tile the player is facing. Null when it's outside the floor. */
    this.facing = null;

    /** Whether the targeted tile currently holds something interactable. */
    this.hot = false;

    // Cursor only. NO grid lines — the tiles do their job invisibly and
    // ruled lines over the floorboards look like a level editor, not a room.
    this.cursor = scene.add.graphics().setDepth(this.depth);
  }

  /* ---------------------------------------------------------------- */
  /* Conversions                                                       */
  /* ---------------------------------------------------------------- */

  /**
   * `this.y0`, not the module's GRID_Y0.
   *
   * This read the shared constant while tileToWorld/tilesOf read the instance
   * field, so the moment an act passed its own y0 the two disagreed and every
   * lookup landed a row off. Harmless while every act happened to use the
   * bedroom's 168; silently wrong for the first one that doesn't.
   */
  worldToTile(x, y) {
    return {
      col: Math.floor(x / TILE),
      row: Math.floor((y - this.y0) / TILE),
    };
  }

  /** Centre of a tile, in world pixels. */
  tileToWorld(col, row) {
    return { x: col * TILE + TILE / 2, y: this.y0 + row * TILE + TILE / 2 };
  }

  /** Top-left corner of a tile, in world pixels. */
  tileOrigin(col, row) {
    return { x: col * TILE, y: this.y0 + row * TILE };
  }

  /** Does this tile fall inside the walkable floor? */
  onFloor(col, row) {
    const { x, y } = this.tileToWorld(col, row);
    // One row above the floor line is allowed: that's where the wall-standing
    // furniture sits, and she has to be able to face it.
    return x >= 0 && x <= this.maxX + TILE
      && row >= -1 && y <= this.maxY;
  }

  /* ---------------------------------------------------------------- */
  /* Per-frame                                                         */
  /* ---------------------------------------------------------------- */

  /**
   * Work out which tile the player is pointing at and draw the cursor there.
   *
   * @param {Phaser.GameObjects.Sprite} player
   * @param {'up'|'down'|'left'|'right'} facing
   * @param {boolean} [hot]  true if the targeted tile holds something usable
   */
  update(player, facing, hot = false) {
    // Anchor on her FEET, not the sprite centre. Her origin sits at 0.85 of a
    // 64px frame, so the sprite's middle is up around her chest and the cursor
    // would sit a tile too high.
    const feetY = player.y - 4;
    const here = this.worldToTile(player.x, feetY);
    const [dc, dr] = AHEAD[facing] || AHEAD.down;
    const col = here.col + dc;
    const row = here.row + dr;

    if (!this.onFloor(col, row)) {
      this.facing = null;
      this.hot = false;
      this.cursor.clear();
      return;
    }

    this.facing = { col, row, ...this.tileToWorld(col, row) };
    this.hot = hot;

    // Nothing to act on means nothing drawn. A box that follows her across
    // empty floor is just a grid line you can't switch off.
    if (!hot) { this.cursor.clear(); return; }
    this.drawCursor();
  }

  drawCursor() {
    const g = this.cursor;
    const { col, row } = this.facing;
    const { x, y } = this.tileOrigin(col, row);

    g.clear();
    g.fillStyle(this.color, 0.14);
    g.fillRect(x, y, TILE, TILE);
    g.lineStyle(2, this.color, 0.9);
    g.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);

    // Corner ticks. They read as a reticle rather than a plain box, which
    // matters when the cursor is sitting on a busy floor texture.
    const t = Math.round(TILE * 0.24);
    g.lineStyle(2, this.color, 1);
    for (const [cx, cy, sx, sy] of [
      [x, y, 1, 1], [x + TILE, y, -1, 1],
      [x, y + TILE, 1, -1], [x + TILE, y + TILE, -1, -1],
    ]) {
      g.beginPath();
      g.moveTo(cx + sx * t, cy);
      g.lineTo(cx, cy);
      g.lineTo(cx, cy + sy * t);
      g.strokePath();
    }
  }

  /**
   * The tiles a world rect covers. Rows can be negative — see onFloor.
   *
   * The epsilon matters. TILE is 44.800000000000004, so a rect placed at
   * exactly 6 tiles divides back to 5.999999999999999 and floor() hands you
   * the column next door — which made the wardrobe answer to the tile beside
   * it. Every edge here is meant to land on a boundary, so nudge off it.
   */
  tilesOf([x, y, w, h]) {
    const E = 1e-6;
    return {
      c0: Math.floor(x / TILE + E),
      c1: Math.ceil((x + w) / TILE - E) - 1,
      r0: Math.floor((y - this.y0) / TILE + E),
      r1: Math.ceil((y + h - this.y0) / TILE - E) - 1,
    };
  }

  /**
   * Which of these spots is on the targeted tile?
   *
   * Spots with a `rect` are matched by TILE OVERLAP, not by distance to their
   * centre. Distance failed badly on tall wall furniture: the dresser's art
   * runs from y=92 to y=186, so its centre sits up on the wall, more than a
   * tile away from the floor tile you have to stand on to face it.
   *
   * Spots without a rect (people, the door) fall back to a point test.
   *
   * @param {Array<{id, label, c:{x,y}, rect?:[x,y,w,h]}>} spots
   */
  pick(spots) {
    if (!this.facing) return null;
    const { col, row } = this.facing;
    const reach = TILE * 1.15;

    let best = null;
    let bestD = Infinity;

    for (const s of spots) {
      if (s.rect) {
        const t = this.tilesOf(s.rect);
        if (col < t.c0 || col > t.c1 || row < t.r0 || row > t.r1) continue;
        // Ties broken by horizontal closeness — the desk and its chair share
        // columns, and she should get whichever she's actually standing at.
        const d = Math.abs(this.facing.x - (s.rect[0] + s.rect[2] / 2));
        if (d < bestD) { best = s; bestD = d; }
        continue;
      }
      const d = Phaser.Math.Distance.Between(this.facing.x, this.facing.y, s.c.x, s.c.y);
      if (d < reach && d < bestD) { best = s; bestD = d; }
    }
    return best;
  }

  destroy() {
    this.cursor.destroy();
  }
}
