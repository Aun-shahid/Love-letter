/**
 * BaseScene — the canvas, the grid, and the player. Every act renders over it.
 *
 * WHY
 * Three acts had independently reimplemented the same movement loop, player
 * build, depth sorting, label follow, tile-grid wiring and E-key handling —
 * 33 duplicated blocks by count, several of which had already drifted apart
 * from each other. Ten acts of that is not maintainable, and the drift is
 * where the bugs live.
 *
 * WHAT IT OWNS (subclasses should not reimplement any of this)
 *   - world + camera + physics bounds
 *   - the player: sprite, animations, collision body, depth sort, name label
 *   - the movement loop and `this.facing`
 *   - the TileGrid, and its per-frame update
 *   - E-to-interact, and emitting nearSpot changes to React
 *   - cropPixels() / cropTexture()
 *
 * WHAT SUBCLASSES DO
 *   static config or `worldConfig()` — size, spawn, grid bounds
 *   buildWorld()      — draw the act. Called before the player exists.
 *   interactables()   — return the spots the grid can target, each frame.
 *   onUpdate(dt)      — optional per-frame work (creature patrols, darkness).
 *
 * THREE TRAPS THIS DELIBERATELY AVOIDS — each one is a bug that already
 * happened or was one refactor away:
 *
 *   1. It does NOT call bridge.getPlayerStart(). Only Act 1 ever used it; the
 *      other acts hardcode their spawn. A shared buildPlayer() that called it
 *      would drop Acts 2+ at Act 1's last-known bedroom coordinates.
 *
 *   2. It does NOT read named fields off bridge.getWorldState(). The three
 *      acts return three disjoint shapes ({taken,batVisible,doorUnlocked} /
 *      {mirrorChichiVisible,exitOpen,canExamine,offerOpen} / {opened}). Any
 *      base-class code reaching for a field is wrong in two acts out of three,
 *      so the raw object is handed to the subclass and never inspected here.
 *
 *   3. Grid bounds are explicit per act. They used to default to the bedroom's
 *      and the corridor silently lost every door past its first screen.
 *
 * ⬜ STILL TO MIGRATE: BedroomScene and DarkRoomScene. Two things to carry
 * across, both found by diffing the copies rather than reading them:
 *
 *   - DarkRoom runs at SPEED = 175, not 190. Act 2 is deliberately 8% slower
 *     — dark room, carrying a light. The movement block around it is
 *     byte-identical to the other two, so it LOOKS safe to merge and is not.
 *     Pass `speed: 175`, or Act 2 silently gets faster.
 *   - Bedroom is the only scene that calls bridge.getPlayerStart(). Keep that
 *     as an explicit spawn override for Act 1 — see trap 1.
 *
 * Crop keys share Phaser's global texture cache, and the scenes only avoid
 * collision by prefixing ('tile_' / 'd_' / 'c_' / 's_'). Keep doing that: two
 * scenes cropping different rects under one key silently get the first one's
 * texture, with no error.
 */

import Phaser from 'phaser';
import TileGrid from './TileGrid';
import {
  VIEW_W, VIEW_H, ZOOM, WALL_H,
  SHEET_COLS, ROW, WALK_FRAMES, IDLE_FRAMES,
  PLAYER_SCALE, PLAYER_SPEED,
} from './world';

/**
 * Crop a sub-rectangle of a loaded sheet into its own texture.
 * Phaser can't draw an arbitrary sub-rect of an image, and the tile packs put
 * objects at arbitrary pixel offsets, so each piece is baked once at boot.
 */
export function cropPixels(scene, key, sheetKey, sx, sy, w, h) {
  if (scene.textures.exists(key)) return key;
  const canvas = scene.textures.createCanvas(key, w, h);
  const src = scene.textures.get(sheetKey).getSourceImage();
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, sx, sy, w, h, 0, 0, w, h);
  canvas.refresh();
  return key;
}

export default class BaseScene extends Phaser.Scene {
  /**
   * @param {string} key            Phaser scene key
   * @param {object} [cfg]
   * @param {number} [cfg.worldW]   world width  (wider than VIEW_W scrolls)
   * @param {number} [cfg.worldH]   world height
   * @param {number} [cfg.wallH]    y of the floor line; also the grid's row 0
   * @param {object} [cfg.spawn]    { x, y, facing }
   * @param {string} [cfg.label]    name tag over the player, '' for none
   * @param {string} [cfg.labelColor]
   * @param {number} [cfg.speed]
   * @param {object} [cfg.grid]     extra TileGrid options (colour, depth)
   * @param {boolean}[cfg.follow]   camera follows the player
   */
  constructor(key, cfg = {}) {
    super(key);
    this.cfg = {
      worldW: VIEW_W,
      worldH: VIEW_H,
      wallH: WALL_H,
      spawn: { x: 120, y: 330, facing: 'down' },
      label: 'Chichi',
      labelColor: '#ff9ecd',
      speed: PLAYER_SPEED,
      grid: {},
      follow: false,
      ...cfg,
    };
  }

  init(data) {
    // Asset URLs and the React bridge are injected by PhaserGame.jsx.
    this.assets = data.assets;
    this.bridge = data.bridge;
  }

  /* ---------------------------------------------------------------- */
  /* Lifecycle — final. Subclasses hook in, they don't override create. */
  /* ---------------------------------------------------------------- */

  create() {
    const { worldW, worldH } = this.cfg;
    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.physics.world.setBounds(0, 0, worldW, worldH);

    /** Static bodies the player collides with. Subclasses add to this. */
    this.solids = this.physics.add.staticGroup();

    this.buildWorld();
    this.buildPlayer();

    // Bounds are explicit — see trap 3 in the header.
    this.grid = new TileGrid(this, {
      maxX: worldW,
      maxY: worldH,
      y0: this.cfg.wallH,
      ...this.cfg.grid,
    });

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E');
    this.input.keyboard.on('keydown-E', () => {
      if (this.nearSpot) this.bridge.onInteract(this.nearSpot.id);
    });

    this.nearSpot = null;
    if (this.cfg.follow) this.cameras.main.startFollow(this.player, true, 0.1, 0.1);

    this.afterCreate?.();

    if (import.meta.env.DEV && typeof window !== 'undefined') {
      window.__scene = this;
    }
  }

  /** Cropping, addressed in tiles rather than pixels. */
  cropPixels(key, sheetKey, sx, sy, w, h) {
    return cropPixels(this, key, sheetKey, sx, sy, w, h);
  }

  /* ---------------------------------------------------------------- */
  /* Player                                                            */
  /* ---------------------------------------------------------------- */

  buildPlayer() {
    const mk = (key, sheet, row, count, rate) => {
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(sheet, {
          start: row * SHEET_COLS, end: row * SHEET_COLS + count - 1,
        }),
        frameRate: rate, repeat: -1,
      });
    };
    for (const [dir, row] of Object.entries(ROW)) {
      mk(`walk_${dir}`, 'chichi_walk', row, WALK_FRAMES, 12);
      mk(`idle_${dir}`, 'chichi_idle', row, IDLE_FRAMES, 1.6);
    }

    const { spawn } = this.cfg;
    this.player = this.physics.add.sprite(spawn.x, spawn.y, 'chichi_idle', ROW.down * SHEET_COLS);
    this.player.setScale(PLAYER_SCALE).setOrigin(0.5, 0.85);

    // A small box at her feet, not the whole 64px frame — otherwise she
    // collides with furniture while her head is still a tile away.
    this.player.body.setSize(22, 16);
    this.player.body.setOffset(21, 44);
    this.player.setCollideWorldBounds(true);

    this.facing = spawn.facing || 'down';
    this.player.anims.play(`idle_${this.facing}`);
    this.physics.add.collider(this.player, this.solids);

    if (this.cfg.label) {
      this.playerLabel = this.add.text(spawn.x, spawn.y + 6, this.cfg.label, {
        fontFamily: 'monospace', fontSize: '11px', color: this.cfg.labelColor,
      }).setOrigin(0.5, 0).setDepth(9999);
    }
  }

  /* ---------------------------------------------------------------- */
  /* Loop                                                              */
  /* ---------------------------------------------------------------- */

  update(time, dt) {
    if (!this.player) return;

    // A scripted sequence (Act 1's wake-up) drives the sprite itself. Without
    // this the input branch below replays idle_* every frame and overwrites
    // whatever pose the cutscene set, on the very next tick.
    if (this.cutscene) {
      this.syncPlayerChrome();
      this.onUpdate?.(dt || 16);
      return;
    }

    const body = this.player.body;
    if (this.bridge.isFrozen()) {
      body.setVelocity(0, 0);
      this.player.anims.play(`idle_${this.facing}`, true);
    } else {
      const k = this.keys;
      const c = this.cursors;
      let vx = 0;
      let vy = 0;
      if (c.left.isDown || k.A.isDown) vx -= 1;
      if (c.right.isDown || k.D.isDown) vx += 1;
      if (c.up.isDown || k.W.isDown) vy -= 1;
      if (c.down.isDown || k.S.isDown) vy += 1;

      if (vx || vy) {
        const len = Math.hypot(vx, vy);
        body.setVelocity((vx / len) * this.cfg.speed, (vy / len) * this.cfg.speed);
        this.facing = Math.abs(vx) >= Math.abs(vy)
          ? (vx > 0 ? 'right' : 'left')
          : (vy > 0 ? 'down' : 'up');
        this.player.anims.play(`walk_${this.facing}`, true);
      } else {
        body.setVelocity(0, 0);
        this.player.anims.play(`idle_${this.facing}`, true);
      }
    }

    this.syncPlayerChrome();
    this.onUpdate?.(dt || 16);
    this.updateProximity();
  }

  syncPlayerChrome() {
    this.player.setDepth(10 + this.player.y);
    this.playerLabel?.setPosition(this.player.x, this.player.y + 6);
  }

  /**
   * Ask the act what's targetable, let the grid decide which one she's facing.
   *
   * The world state is passed through untouched — see trap 2 in the header.
   */
  updateProximity() {
    const world = this.bridge.getWorldState();
    const spots = this.interactables?.(world) || [];

    // Two passes: the first works out which tile she's on, the second redraws
    // the cursor now that we know whether that tile holds anything.
    this.grid.update(this.player, this.facing, false);
    const best = this.grid.pick(spots);
    this.grid.update(this.player, this.facing, !!best);

    if (best?.id !== this.nearSpot?.id) {
      this.nearSpot = best;
      const c = best?.c || (best ? { x: best.rect[0], y: best.rect[1] } : null);
      this.bridge.onNearChange(
        best ? { id: best.id, label: best.label, x: c.x, y: c.y - 46 } : null,
      );
    }
  }

  /* ---------------------------------------------------------------- */
  /* Hooks                                                             */
  /* ---------------------------------------------------------------- */

  /** Draw the act. Called before the player exists; add solids to this.solids. */
  buildWorld() {}

  /**
   * What the grid may target this frame.
   * @param {object} world whatever this act's getWorldState() returns
   * @returns {Array<{id,label,c:{x,y},rect?:[x,y,w,h]}>}
   */
  interactables() { return []; }
}

export { ROW, SHEET_COLS, ZOOM };
