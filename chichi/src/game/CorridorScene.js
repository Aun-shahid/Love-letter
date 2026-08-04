/**
 * CorridorScene — Act 3, The Corridor of Days.
 *
 * acts.md: "906 doors in a hallway that shouldn't fit. One per day they've
 * been counting." The backstage of the mirror world, cut out of rock and left
 * unfinished, because nobody was meant to be back here.
 *
 * ⚠️ acts.md calls this "a corridor, not a level", five minutes long. What is
 * built here is wider than that brief: the cave climbs and drops instead of
 * running flat, and the doors are scattered through it rather than ranked
 * along one wall. It is still a single unbranching route with no dead ends and
 * nothing to solve — a walk, not a maze — but it is a bigger walk than the
 * document asks for. Noted so the next person doesn't think it drifted by
 * accident.
 *
 * HOW THE SPACE IS BUILT
 * The world is a grid of cells that starts as solid rock. `CAVERN` carves the
 * route out of it and `PILLARS` puts lumps of rock back in. Everything else —
 * the walls, the boulders she can't walk through, their collision, the lit
 * edge where rock meets floor — is derived from that one grid, so there is no
 * way for the art and the collision to disagree.
 *
 * That also means a free-standing boulder and a cave wall are the same object
 * at different sizes. They read as the same rock because they are.
 *
 * DEPTH
 * Rock is depth-sorted by the BOTTOM of each row, exactly like every sprite in
 * the game. Rock south of her is between her and the camera and draws over
 * her; rock north of her draws behind. Flat stones are scenery on the ground
 * and sit below everything — she walks over those.
 *
 * THE DOORS
 * Every reachable door is a day: some real, some Mirror Chichi's copies, and
 * the copies are always slightly better than the day was. That is both the
 * tell and the wound. Carrying the chipped earrings makes real doors catch
 * the light — see `revealReal()`. Without them she opens doors and finds out.
 *
 * The seven she can open are not the only doors drawn. Every rock face in the
 * cave is studded with shut ones, because seven doors reads as "a few doors in
 * a tunnel", and the number the act needs to land is nine hundred and six.
 *
 * THE THINGS IN HERE
 * Bats, an eyeball, a slime, a worm. They aren't hunting her and there is no
 * fail state — acts.md is explicit that nothing in this act is a hard lock.
 * They cost half a heart on contact and the store's own invulnerability window
 * keeps a brush past one from emptying the bar.
 */

import Phaser from 'phaser';
import BaseScene, { cropPixels } from './BaseScene';
import useGameStore from '../store/useGameStore';
import { ZOOM, TILE, ROW, SHEET_COLS, VIEW_W, VIEW_H } from './world';
import { DOOR_NORMAL, DOOR_MAGIC, DOOR_ART_H } from '../data/roomLayouts';

const T = 32;

/** The cave, in cells. 76 x 22 at TILE = 3405 x 986 — five screens by two. */
export const COLS = 76;
export const ROWS = 22;
export const CAVE_W = COLS * TILE;
export const CAVE_H = ROWS * TILE;

/**
 * The route, carved out of solid rock. Each entry is [col, row, w, h] in cells.
 *
 * It climbs and drops rather than running flat, but it is still ONE route:
 * consecutive entries overlap, nothing branches, and there are no dead ends to
 * walk into and back out of. Act 3 is five minutes and it is not a puzzle.
 *
 * Each pair overlaps by at least two cells — a corridor that meets the next
 * one on a single cell reads as a doorway she has to line herself up with.
 */
const CAVERN = [
  [1, 8, 12, 4],    // she arrives here
  [10, 8, 4, 7],    //   down
  [10, 13, 14, 4],
  [21, 5, 4, 12],   //   up, the long climb
  [21, 5, 13, 4],
  [31, 5, 4, 8],    //   down
  [31, 10, 14, 4],
  [42, 10, 4, 8],   //   down again
  [42, 15, 13, 4],
  [52, 6, 4, 13],   //   up
  [52, 6, 12, 4],
  [61, 6, 4, 7],    //   down
  [61, 10, 14, 4],  // and out
];

/**
 * Rock put back INTO the route: the boulders she can't walk through.
 *
 * Two cells tall inside a four-cell lane, so there is a clear cell above and
 * below each one. That gap is 44.8px against a 19px collision body — tight
 * enough to have to steer, wide enough that it never reads as a wall.
 */
const PILLARS = [
  [5, 9, 1, 2],
  [17, 14, 2, 2],
  [27, 6, 1, 2],
  [36, 11, 2, 2],
  [48, 16, 1, 2],
  [57, 7, 2, 2],
  [66, 11, 1, 2],
];

/**
 * The doors she can reach. `real` days are unimproved and true; the rest are
 * copies, and each copy is better than the day it's pretending to be.
 *
 * `col`/`row` address the ROCK cell the door is set into; she stands on the
 * cell below it and faces up. The door art is exactly one cell wide and 1.9
 * cells tall, so the host rock must be at least two cells deep or the door
 * pokes out of the top of it.
 *
 * The last one is the way out and is always real.
 */
const DOORS = [
  { col: 4, row: 7, real: false, copy: 0 },
  { col: 16, row: 12, real: true, copy: null },
  { col: 28, row: 4, real: false, copy: 1 },
  { col: 38, row: 9, real: false, copy: 2 },
  { col: 49, row: 14, real: true, copy: null },
  { col: 58, row: 5, real: false, copy: 0 },
  { col: 71, row: 9, real: true, copy: null, exit: true },
];

/** What lives back here, and where it patrols. One per stretch of the route. */
const CREATURES = [
  { key: 'bat', sheet: 'e_bat', frames: 4, x: 400, y: 430, range: 150, speed: 55, bob: 24, scale: 1.15 },
  { key: 'slime', sheet: 'e_slime', frames: 5, x: 800, y: 660, range: 140, speed: 34, bob: 0, scale: 1.0 },
  { key: 'eyeball', sheet: 'e_eye', frames: 5, x: 1250, y: 290, range: 180, speed: 44, bob: 14, scale: 1.0 },
  { key: 'bat2', sheet: 'e_bat', frames: 4, x: 1700, y: 510, range: 200, speed: 62, bob: 28, scale: 1.15 },
  { key: 'worm', sheet: 'e_worm', frames: 5, x: 2150, y: 745, range: 130, speed: 30, bob: 0, scale: 1.0 },
  { key: 'bat3', sheet: 'e_bat', frames: 4, x: 2550, y: 330, range: 160, speed: 58, bob: 22, scale: 1.15 },
  { key: 'eye2', sheet: 'e_eye', frames: 5, x: 2950, y: 515, range: 140, speed: 40, bob: 12, scale: 1.0 },
];

/**
 * Cave tiles, chosen by measuring the sheet rather than picking by eye. Each
 * number below is the mean per-channel error, out of 255, between a tile's
 * edge and the edge it would butt against when repeated.
 *
 *   ROCK (1,3)  seam 4.5 / 1.4   striated rock face — the wall body
 *   RIM  (1,2)  seam 8.1 / 41.9  its lit top edge; tiles across, not down
 *   FLOOR(9,3)  seam 2.0 / 2.4   cobble, the centre of the sheet's floor blob
 *
 * The wall used to be (6,1). That tile scores a perfect 0.0/0.0 — because it
 * is the flat unlit void inside the sheet's cave-mouth arch, with no rock in
 * it at all. A seam test alone will happily recommend an empty tile; check
 * what you picked actually has texture. Mean luminance is the quick tell:
 * (6,1) is 37.7, the rock face is 79.1.
 */
const CAVE_ROCK = [1 * T, 3 * T, T, T];
const CAVE_RIM = [1 * T, 2 * T, T, T];
const CAVE_FLOOR = [9 * T, 3 * T, T, T];

/*
 * ⬜ NO LOOSE STONES ON THE FLOOR.
 *
 * There were: a scatter across a third of the walkable cells, plus rubble piled
 * along every rock face, cropped from the sheet's boulder column. They read as
 * clutter — pale blobs strewn over a dark floor rather than stone lying on it.
 * The sheet's boulders are lit from above for a side-on rock face and there is
 * nothing on the floor for them to cast against, so they never sat down.
 *
 * The rects, if this is ever revisited with better art:
 *   [256,19,23,10] [265,41,14,9] [269,3,10,9] [258,0,10,5] [263,12,11,4]
 */

/**
 * Depths.
 *
 * Rock and the player interleave by y below D_DARK; everything flat sits below
 * that again. Above D_DARK is the short list of things that are meant to be
 * visible from across a black cave — see buildDarkness().
 */
const D_FLOOR = 0;
const D_CONTACT = 3;
const D_ROCK = 10;      // + the bottom y of the row, like every sprite

/**
 * The dark has to clear the DEEPEST thing that sorts by y, not a round number
 * that looks safely large.
 *
 * Rock's depth is D_ROCK + (row+1)*TILE, so the bottom row of a 22-row world
 * sits at 995.6 — and a hand-picked D_DARK of 900 put the last three rows of
 * rock ON TOP of the darkness, where they showed as lit slabs floating in the
 * black at the bottom of the map. Derive it instead, and it cannot drift when
 * ROWS or TILE change.
 */
const D_DARK = D_ROCK + (ROWS + 1) * TILE;
const D_DOORLIT = D_DARK + 3;
const D_GLINT = D_DARK + 5;
const D_EYES = D_DARK + 8;
const D_TORCH = D_DARK + 10;

/** How far she can see. The radius of the hole in the darkness, in px. */
const SIGHT = 165;

/** The shadow where a rock face meets the floor: [offset, height, alpha]. */
const CONTACT_BANDS = [[0, 8, 0.55], [8, 8, 0.38], [16, 8, 0.22], [24, 8, 0.10]];

/** What she can see on arrival, before the dark closes in. See closeIn(). */
const WIDE_SCALE = 3.4;
const WIDE_ALPHA = 0.62;

export default class CorridorScene extends BaseScene {
  constructor() {
    super('Corridor', {
      worldW: CAVE_W,
      worldH: CAVE_H,
      // Rows count from the top of the world: this act has no single wall
      // line to measure from, the rock is everywhere.
      wallH: 0,
      spawn: { x: 2.5 * TILE, y: 10.4 * TILE, facing: 'right' },
      follow: true,
      grid: { color: 0xffd9a0, maxY: CAVE_H },
    });
  }

  preload() {
    const a = this.assets;
    this.load.image('cave', a.cave);
    this.load.image('memwalls', a.memwalls);
    this.load.spritesheet('chichi_walk', a.walk, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('chichi_idle', a.idle, { frameWidth: 64, frameHeight: 64 });
    // LPC monsters, same 64px four-row format as Chichi. Frame counts differ
    // per sheet — see public/tiles/room/INDEX.md.
    this.load.spritesheet('e_bat', a.eBat, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('e_slime', a.eSlime, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('e_eye', a.eEye, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('e_worm', a.eWorm, { frameWidth: 64, frameHeight: 64 });
  }

  buildWorld() {
    /*
     * Seeded, so it is the same cave every run. An unseeded Math.random() here
     * would reshuffle every stone and every shadow on each reload, which makes
     * any visual bug impossible to reproduce.
     */
    this.rng = new Phaser.Math.RandomDataGenerator(['corridor-of-days']);

    this.carve();
    this.buildFloor();
    this.buildRock();
    this.buildDoors();
    this.buildDarkness();
    this.buildTorches();
  }

  /**
   * Creatures wait for afterCreate, not buildWorld.
   *
   * buildWorld() runs BEFORE buildPlayer(), so `this.player` is undefined
   * there. physics.add.overlap() accepts that without complaint and builds
   * the Collider anyway; the undefined only surfaces later, inside the physics
   * step, where World.collideObjects reads `object1.isParent`. Either way the
   * act loses its only hazard. afterCreate() is the hook that runs once the
   * player exists.
   */
  afterCreate() {
    this.buildCreatures();
    // buildWorld() runs before the player exists, so the sheet is still parked
    // at the world origin. Place it now or the first frame shows the cave lit.
    this.darkness.setPosition(this.player.x, this.player.y - 10);
  }

  /* ---------------------------------------------------------------- */
  /* The grid                                                          */
  /* ---------------------------------------------------------------- */

  /** Solid everywhere, then cut the route out, then put the boulders back. */
  carve() {
    this.solid = Array.from({ length: ROWS }, () => new Array(COLS).fill(true));

    const fill = (rects, value) => {
      for (const [c0, r0, w, h] of rects) {
        for (let r = r0; r < r0 + h; r += 1) {
          for (let c = c0; c < c0 + w; c += 1) {
            if (r >= 0 && r < ROWS && c >= 0 && c < COLS) this.solid[r][c] = value;
          }
        }
      }
    };
    fill(CAVERN, false);
    fill(PILLARS, true);
    this.roughen();
  }

  /**
   * Eat irregular bites out of the rock, so the cave stops reading as a set of
   * rectangles. Two rules keep this safe without needing any repair step:
   *
   *   CARVE ONLY. Cells go solid → open and never back. Opening a cell cannot
   *   disconnect anything, so the route survives by construction and there is
   *   no "verify, then patch it up" pass that could quietly fail.
   *
   *   THICK ROCK ONLY. A cell is eligible only if at least five of its eight
   *   neighbours are solid. That is what stops the roughening from breaching a
   *   one-cell wall between two lanes and melting the whole cave into one open
   *   blob — and it protects the free-standing PILLARS for free, since a 1x2
   *   boulder's cells have at most three solid neighbours and can never be
   *   eligible.
   *
   * The obvious alternative — seed noise, run cellular-automata smoothing, then
   * re-stamp CAVERN to guarantee the route — has a trap in it: re-stamping the
   * authored rectangles puts the straight edges back exactly where you can see
   * them, so the walls bordering the route end up as rectangular as they
   * started while the code looks like it did something.
   */
  roughen(passes = 3, chance = 0.42) {
    const keep = new Set();
    for (const d of DOORS) {
      // The host rock a door needs, plus a margin. Chewing into this is what
      // would leave a door hanging in mid-air over nothing.
      for (let dr = -3; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) keep.add(`${d.col + dc},${d.row + dr}`);
      }
    }

    for (let pass = 0; pass < passes; pass += 1) {
      const next = this.solid.map((row) => row.slice());
      for (let r = 0; r < ROWS; r += 1) {
        for (let c = 0; c < COLS; c += 1) {
          if (!this.solid[r][c] || keep.has(`${c},${r}`)) continue;

          const onFace = !this.isSolid(c - 1, r) || !this.isSolid(c + 1, r)
            || !this.isSolid(c, r - 1) || !this.isSolid(c, r + 1);
          if (!onFace) continue;

          let n = 0;
          for (let dr = -1; dr <= 1; dr += 1) {
            for (let dc = -1; dc <= 1; dc += 1) {
              if (dr === 0 && dc === 0) continue;
              if (this.isSolid(c + dc, r + dr)) n += 1;
            }
          }
          if (n < 5) continue;

          if (this.rng.frac() < chance) next[r][c] = false;
        }
      }
      this.solid = next;
    }
  }

  isSolid(c, r) {
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return true;
    return this.solid[r][c];
  }

  /** Every maximal horizontal run of solid cells, row by row. */
  * solidRuns() {
    for (let r = 0; r < ROWS; r += 1) {
      let c = 0;
      while (c < COLS) {
        if (!this.solid[r][c]) { c += 1; continue; }
        const start = c;
        while (c < COLS && this.solid[r][c]) c += 1;
        yield { r, c0: start, c1: c - 1 };
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Rendering                                                         */
  /* ---------------------------------------------------------------- */

  /**
   * One floor across the whole world. The rock is opaque and drawn over it, so
   * there is nothing to be gained by masking the floor to the walkable cells.
   */
  buildFloor() {
    cropPixels(this, 'c_floor', 'cave', ...CAVE_FLOOR);
    this.add.tileSprite(0, 0, CAVE_W, CAVE_H, 'c_floor')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(D_FLOOR).setTint(0x8d8496);

    /*
     * ⬜ NO FLOOR LIGHT POOLS.
     *
     * There was a grid of fillGradientStyle rects here, varying the floor by
     * light rather than by swapping in the sheet's other floor tiles (those
     * carry dark cracked centres and cluster into what read as stains).
     *
     * fillGradientStyle is a silent no-op on Phaser's Canvas renderer:
     * GraphicsCanvasRenderer.js:227 skips GRADIENT_FILL_STYLE without touching
     * ctx.fillStyle, so the FILL_RECT that follows paints with whatever was set
     * last — which defaults to OPAQUE BLACK. On the Canvas fallback this
     * covered all 3.4 megapixels of floor in solid black, including inside her
     * sight radius.
     *
     * It is gone rather than converted because the act is dark now: with a
     * 165px sight radius, floor lighting variation was contributing nothing
     * that justified a full-world Graphics object. Anything reinstated here
     * must use flat fillStyle, which Canvas honours (see the contact shadows
     * in buildRock).
     */
  }

  /**
   * The rock: one tileSprite and one static body per horizontal run, the lit
   * edge on every face that has floor above it, and a contact shadow on every
   * floor cell that has rock above it.
   *
   * Depth is the bottom of the run. A run below her is between her and the
   * camera and draws over her; a run above her draws behind.
   */
  buildRock() {
    cropPixels(this, 'c_rock', 'cave', ...CAVE_ROCK);
    cropPixels(this, 'c_rim', 'cave', ...CAVE_RIM);

    const shade = this.add.graphics().setDepth(D_CONTACT);

    for (const { r, c0, c1 } of this.solidRuns()) {
      const x = c0 * TILE;
      const y = r * TILE;
      const w = (c1 - c0 + 1) * TILE;
      const depth = D_ROCK + (r + 1) * TILE;

      /*
       * A pixel taller than the cell it fills.
       *
       * TILE is 44.800000000000004, so stacked row sprites land on fractional
       * pixel boundaries and the gap between two of them samples through to
       * whatever is behind — a hairline seam ruled across every rock face at
       * exactly one tile intervals. The overlap is covered by the row below,
       * which has the higher depth, so nothing else changes.
       */
      this.add.tileSprite(x, y, w, TILE + 1, 'c_rock')
        .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(depth);

      const body = this.add.rectangle(x, y, w, TILE).setOrigin(0, 0).setVisible(false);
      this.physics.add.existing(body, true);
      this.solids.add(body);

      for (let c = c0; c <= c1; c += 1) {
        // Floor above this cell: we are looking at the rock's lit upper edge.
        if (!this.isSolid(c, r - 1)) {
          this.add.image(c * TILE, y, 'c_rim')
            .setOrigin(0, 0).setScale(ZOOM).setDepth(depth + 0.1)
            .setFlipX((c + r) % 2 === 0);
        }
        // Floor below: the rock face ends and meets the ground.
        if (!this.isSolid(c, r + 1)) {
          // Stepped flat bands, NOT fillGradientStyle. The gradient command is
          // skipped entirely by the Canvas renderer and the rect that follows
          // paints opaque black — so on that path these seated the rock with a
          // solid bar instead of a shadow. Flat fillStyle carries its alpha on
          // both renderers (GraphicsCanvasRenderer.js:84).
          for (const [dy, h, a] of CONTACT_BANDS) {
            shade.fillStyle(0x000000, a);
            shade.fillRect(c * TILE, y + TILE + dy, TILE, h);
          }
        }
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* The dark                                                          */
  /* ---------------------------------------------------------------- */

  /**
   * She carries a small radius of vision and the rest of the cave is black.
   * Same trick as Act 2's DarkRoomScene, and for the same reason: ONE pre-baked
   * sheet with a soft hole punched through it, repositioned each frame. A
   * RenderTexture cleared and `erase`d per frame is fine on WebGL and locks the
   * Canvas renderer solid — see DarkRoomScene.buildDarkness().
   *
   * WHY THE DARK, AND NOT MORE ROCK DETAIL
   * The cave is carved from a cell grid, so every wall it draws is made of
   * straight runs and right angles. Roughening the grid softens that but never
   * removes it. Not drawing the walls at all does, and it is also the truer
   * picture: acts.md calls this the back of the mirror world, the side nobody
   * was meant to see. You should not be able to see it.
   *
   * WHAT STAYS VISIBLE THROUGH IT — everything above D_DARK, and the list is
   * deliberately short, because each item is a thing the player is allowed to
   * navigate by from across a black cave:
   *   torches       where the doors she can open are
   *   the glint     which of those are real, if she kept the earrings
   *   creature eyes what is moving, and roughly where
   * The tile cursor (depth 8000) also stays up, so she can still see what she
   * is about to press E on.
   *
   * ⚠️ ONE MOVING HOLE ONLY. Two black sheets each with a hole do not union
   * their holes, they multiply their opacity — each one re-darkens the other's
   * hole. That is why the torches are drawn OVER the dark rather than punched
   * through it: a torch is a light you can see, not a light that reveals.
   */
  buildDarkness() {
    // Big enough that the sheet still overhangs the viewport when the camera
    // is clamped at a world edge and she is standing in the far corner of it.
    const W = Math.ceil(VIEW_W * 2.2);
    const H = Math.ceil(VIEW_H * 2.2);

    if (!this.textures.exists('cavedark')) {
      const c = this.textures.createCanvas('cavedark', W, H);
      const ctx = c.getContext();
      ctx.fillStyle = '#04030a';
      ctx.fillRect(0, 0, W, H);

      const grd = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, SIGHT);
      grd.addColorStop(0, 'rgba(0,0,0,1)');
      grd.addColorStop(0.5, 'rgba(0,0,0,0.94)');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      c.refresh();
    }

    // Starts wide. See closeIn().
    this.darkness = this.add.image(0, 0, 'cavedark')
      .setOrigin(0.5, 0.5).setDepth(D_DARK).setAlpha(WIDE_ALPHA).setScale(WIDE_SCALE);
  }

  /**
   * The dark closes in, once she has seen where she is.
   *
   * Her first two lines are "There are doors" and "There are so many doors",
   * and both land on a black screen if the sight radius is already small. So
   * the act opens with the hole wide enough to show the passage and the rank
   * of doors going off in both directions, and only shuts down to a lamp's
   * worth once the narration has finished counting them.
   *
   * It is also the exact inverse of Act 2, where the dark pulls BACK when
   * Mirror Chichi is seen. There the light arriving is her being seen; here
   * the light leaving is her understanding where she has been let out.
   */
  closeIn(instant = false) {
    this.tweens.killTweensOf(this.darkness);
    if (instant) {
      this.darkness.setScale(1).setAlpha(0.98);
      return;
    }
    this.tweens.add({
      targets: this.darkness,
      scale: 1,
      alpha: 0.98,
      duration: 2800,
      ease: 'Sine.easeIn',
    });
  }

  /** Back to the arrival state. Only used by the dev act-jumps. */
  openWide() {
    this.tweens.killTweensOf(this.darkness);
    this.darkness.setScale(WIDE_SCALE).setAlpha(WIDE_ALPHA);
  }

  /**
   * A soft warm disc, baked once and shared by every torch. Additive, so over
   * near-black it reads as light rather than as a grey patch.
   *
   * Forced to LINEAR. PhaserGame sets `pixelArt: true`, which makes every
   * texture — including ones built here at runtime — default to NEAREST. That
   * is right for the tile art and wrong for a gradient: a nearest-sampled
   * radial falloff drawn at any scale but 1 shows as concentric rings.
   */
  glowTexture() {
    const key = 'torchglow';
    if (this.textures.exists(key)) return key;
    const R = 128;
    const c = this.textures.createCanvas(key, R * 2, R * 2);
    const ctx = c.getContext();
    const grd = ctx.createRadialGradient(R, R, 0, R, R, R);
    grd.addColorStop(0, 'rgba(255,196,110,0.95)');
    grd.addColorStop(0.35, 'rgba(255,150,60,0.45)');
    grd.addColorStop(0.7, 'rgba(180,80,30,0.14)');
    grd.addColorStop(1, 'rgba(120,50,20,0)');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, R * 2, R * 2);
    c.refresh();
    this.textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
    return key;
  }

  /**
   * The door's silhouette, flooded flat with a cold pale light.
   *
   * `source-atop` keeps the source alpha and replaces the colour, so what comes
   * out is the door SHAPE in one colour rather than the door's own palette
   * pushed around. That is the read the tell wants: not a brighter door, a
   * door-shaped gleam.
   */
  glintTexture(srcKey) {
    const key = `c_glint_${srcKey}`;
    if (this.textures.exists(key)) return key;
    const src = this.textures.get(srcKey).getSourceImage();
    const c = this.textures.createCanvas(key, src.width, src.height);
    const ctx = c.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = 'rgba(206,232,255,1)';
    ctx.fillRect(0, 0, src.width, src.height);
    ctx.globalCompositeOperation = 'source-over';
    c.refresh();
    return key;
  }

  /**
   * Two torches flanking every door she can open.
   *
   * They do the job the door's brighter tint used to do and can no longer do in
   * the dark: mark which of the hundreds of doors are openable at all. The
   * earring glint then sits on top of that as the second layer — which of the
   * openable ones are real. Torchlight is orange and steady-ish; the glint is
   * pale and pulses. Keeping those two signals visually distinct is the whole
   * reason the torches are not pale gold.
   *
   * Shut doors get nothing, which is what makes a torch mean something.
   */
  buildTorches() {
    const glow = this.glowTexture();
    this.flames = [];

    for (const d of this.doors) {
      /*
       * The torchlight actually falling on the door.
       *
       * Without this the flames light the air and nothing else: two floating
       * points in an orange haze with a door-shaped hole of black between
       * them, because the door itself lives far below the darkness. This is
       * the same art blended additively above the dark, so what you see from
       * across the cave is a lit door between two flames — and up close it
       * just reads as the door being warm, which it is.
       */
      this.add.image(d.x, d.y, d.img.texture.key)
        .setOrigin(0, 0).setScale(ZOOM).setDepth(D_DOORLIT)
        .setTint(0xffb877).setAlpha(0.4)
        .setBlendMode(Phaser.BlendModes.ADD);

      for (const side of [-1, 1]) {
        const x = side < 0 ? d.x - 9 : d.x + d.w + 9;
        const y = d.y + d.h * 0.34;

        // The way out burns harder than the days do. chapter3.theEnd has warm
        // air coming off it and the afternoon on the other side, so this is
        // more of the same light rather than a different colour — it should
        // read as somewhere to get to, not as a second kind of marker.
        this.add.image(x, y, glow)
          .setDepth(D_TORCH - 1)
          .setScale(d.exit ? 1.05 : 0.62)
          .setAlpha(d.exit ? 0.72 : 0.5)
          .setBlendMode(Phaser.BlendModes.ADD);

        // The bracket. Dim on purpose — it is the flame you are meant to see.
        this.add.rectangle(x, y + 9, 4, 15, 0x241a14).setDepth(D_TORCH);

        const flame = this.add.ellipse(x, y, 9, 15, 0xffd28a)
          .setDepth(D_TORCH).setBlendMode(Phaser.BlendModes.ADD);
        const core = this.add.ellipse(x, y + 2, 5, 8, 0xfff3d0)
          .setDepth(D_TORCH).setBlendMode(Phaser.BlendModes.ADD);

        // Flicker. Durations are deliberately co-prime-ish per torch so a wall
        // of them never pulses in unison, which reads as a UI animation.
        const t = 260 + this.rng.between(0, 180);
        this.tweens.add({
          targets: [flame, core],
          scaleY: { from: 0.82, to: 1.18 },
          scaleX: { from: 1.06, to: 0.9 },
          alpha: { from: 0.78, to: 1 },
          duration: t,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
        this.flames.push(flame);
      }
    }
  }

  /* ---------------------------------------------------------------- */
  /* Doors                                                             */
  /* ---------------------------------------------------------------- */

  /**
   * Doors set into the rock, wherever a rock face meets floor below it.
   *
   * 💍 y aligns the door's ARTWORK to that floor line, not its crop box — the
   * sprite carries 9 rows of transparent padding underneath. See DOOR_ART_H.
   * Aligning the box left every door in this act floating 13px off the ground.
   */
  buildDoors() {
    const px = [...DOOR_NORMAL.px.slice(0, 3), DOOR_ART_H];
    const mpx = [...DOOR_MAGIC.px.slice(0, 3), DOOR_ART_H];
    const dn = cropPixels(this, 'c_door', DOOR_NORMAL.sheet, ...px);
    const dm = cropPixels(this, 'c_door_real', DOOR_MAGIC.sheet, ...mpx);

    const w = DOOR_NORMAL.px[2] * ZOOM;
    const h = DOOR_ART_H * ZOOM;

    const taken = new Set(DOORS.map((d) => `${d.col},${d.row}`));
    const near = (c, r) => DOORS.some((d) => d.row === r && Math.abs(d.col - c) <= 1);

    /*
     * The days she can't reach: the same door, shut and gone dark in the rock.
     * Every rock face in the cave carries them. Seven doors reads as a few
     * doors in a tunnel; the line she has just heard is "nine hundred and six".
     *
     * Varied by mirroring and by jittering the tint — at this darkness only the
     * panel relief shows, which is enough to stop a face reading as one stamp
     * repeated. NOT varied by cropping the art: every version of that eats the
     * door's top frame first. And NOT varied by mixing in the magic door —
     * tint is a multiply, so it scales each channel rather than converging
     * them: the orange door goes genuinely dark while the magic door's blue
     * survives almost intact and reads as a lit teal door in a row of dead ones.
     */
    for (let r = 0; r < ROWS; r += 1) {
      for (let c = 0; c < COLS; c += 1) {
        if (c % 2 !== 0) continue;
        if (!this.isSolid(c, r) || this.isSolid(c, r + 1)) continue;
        // Three cells deep, not two. Two is all the art needs, but it also
        // matches a free-standing PILLAR — and a door set into a boulder she
        // can walk right around reads as a mistake, because it is one.
        if (!this.isSolid(c, r - 1) || !this.isSolid(c, r - 2)) continue;
        if (taken.has(`${c},${r}`) || near(c, r)) continue;
        const shade = [0x1a1622, 0x211c2b, 0x151220][(c + r) % 3];
        this.add.image(c * TILE, (r + 1) * TILE - h, dn)
          .setOrigin(0, 0).setScale(ZOOM).setDepth(D_ROCK + (r + 1) * TILE + 0.2)
          .setTint(shade).setFlipX((c + r) % 3 === 1);
      }
    }

    this.doors = DOORS.map((d, i) => {
      const x = d.col * TILE;
      const y = (d.row + 1) * TILE - h;
      const depth = D_ROCK + (d.row + 1) * TILE + 0.3;

      // Set into the rock, not pasted on it.
      const recess = this.add.graphics().setDepth(depth);
      recess.fillStyle(0x000000, 0.5);
      recess.fillRect(x - 5, y - 5, w + 10, h + 10);

      /*
       * The glint. Hidden until she's shown to be carrying the earrings.
       *
       * It is the door's own art, one step larger, warm-tinted and blended
       * additively — so the light comes off it in the door's shape rather than
       * in a box. As a plain rectangle 4px bigger than the door, which is what
       * it used to be, it was an outline nobody could see.
       *
       * It sits ABOVE the darkness. That is the point of it: the tell has to
       * work from across a black cave, or she has to walk to every door to use
       * it and the earrings have bought her nothing.
       *
       * COLD, and baked rather than tinted. Two separate reasons:
       *   - Every openable door is now lit by two orange torches. A warm-gold
       *     additive glint lands in the same channels torchlight has already
       *     pushed towards saturation, so it adds almost nothing you can see.
       *     Cold light survives, because orange leaves the blue channel free.
       *   - setTint is a WebGL-only path; Phaser's Canvas sprite renderer never
       *     reads it. Tinted, the glint would fall back to the raw orange door
       *     art on Canvas — the exact colour of the torches beside it. Baking
       *     the colour into pixels renders identically on both.
       */
      const glint = this.add.image(x - w * 0.05, y - h * 0.05, this.glintTexture(d.exit ? dm : dn))
        .setOrigin(0, 0).setScale(ZOOM * 1.1).setDepth(D_GLINT)
        .setAlpha(0)
        .setBlendMode(Phaser.BlendModes.ADD);

      const img = this.add.image(x, y, d.exit ? dm : dn)
        .setOrigin(0, 0).setScale(ZOOM).setDepth(depth + 0.1).setTint(0x8a829c);

      return { ...d, i, x, y, w, h, img, glint };
    });
  }

  /**
   * The chip catches the light on real doors. Called from React once, when
   * the act confirms she kept the earrings.
   */
  revealReal() {
    this.doors.filter((d) => d.real).forEach((d, n) => {
      this.tweens.add({
        targets: d.glint,
        // Kept below the torches' brightness. Up close this lies over the door
        // rather than behind it, and a hotter range washes the art out.
        alpha: { from: 0.08, to: 0.42 },
        duration: 1300 + n * 90,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    });
  }

  /* ---------------------------------------------------------------- */
  /* What lives here                                                   */
  /* ---------------------------------------------------------------- */

  /**
   * They patrol a stretch and turn around. No pursuit — they aren't hunting
   * her, they live here, and making them chase would turn a five-minute walk
   * into a combat level.
   */
  buildCreatures() {
    this.creatures = CREATURES.map((c) => {
      const animKey = `cr_${c.key}`;
      if (!this.anims.exists(animKey)) {
        this.anims.create({
          key: animKey,
          frames: this.anims.generateFrameNumbers(c.sheet, {
            start: ROW.down * SHEET_COLS, end: ROW.down * SHEET_COLS + c.frames - 1,
          }),
          frameRate: 7, repeat: -1,
        });
      }
      const spr = this.physics.add.sprite(c.x, c.y, c.sheet)
        .setScale(ZOOM * c.scale).setOrigin(0.5, 0.85);
      spr.anims.play(animKey);
      spr.body.setAllowGravity(false);
      spr.body.setSize(26, 22);
      spr.body.setOffset(19, 34);

      /*
       * Eyes, drawn above the darkness.
       *
       * Without them a patrolling creature is invisible until it is already
       * touching her, which is not a hazard, it is a tax. A pair of cold dots
       * moving in the black is enough to be dodged and is the right amount of
       * information: you know something is there and roughly where, not what.
       */
      const eyes = this.add.ellipse(c.x, c.y, 9, 4, 0xff9ec4)
        .setDepth(D_EYES).setAlpha(0.85)
        .setBlendMode(Phaser.BlendModes.ADD);
      this.tweens.add({
        targets: eyes,
        alpha: { from: 0.5, to: 0.95 },
        duration: 700 + this.rng.between(0, 500),
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });

      this.physics.add.overlap(this.player, spr, () => this.touched());
      return { ...c, spr, eyes, home: c.x, dir: 1, t: Math.abs(c.x) % 100 };
    });
  }

  /**
   * Contact. The store owns the invulnerability window, so brushing past one
   * costs half a heart and not the whole bar.
   */
  touched() {
    const landed = useGameStore.getState().damage(1);
    if (!landed) return;

    this.cameras.main.shake(160, 0.005);
    this.player.setTint(0xff6a8a);
    this.time.delayedCall(260, () => this.player.clearTint());
    this.bridge.onInteract('hurt');
  }

  /* ---------------------------------------------------------------- */

  onUpdate(dt) {
    this.moveCreatures(dt);
    // The dark simply follows her. One draw, no compositing.
    this.darkness.setPosition(this.player.x, this.player.y - 10);
  }

  moveCreatures(dt) {
    const step = dt / 1000;
    for (const c of this.creatures) {
      c.t += step;
      const nx = c.spr.x + c.dir * c.speed * step;
      if (nx > c.home + c.range || nx < c.home - c.range) c.dir *= -1;
      c.spr.x += c.dir * c.speed * step;
      if (c.bob) c.spr.y = c.y + Math.sin(c.t * 2.2) * c.bob;
      c.spr.setFlipX(c.dir < 0);
      c.spr.setDepth(D_ROCK + c.spr.y);
      c.eyes.setPosition(c.spr.x, c.spr.y - 22);
    }

    /*
     * Eyes are drawn above the darkness, so without this they shine straight
     * through solid rock — and an eye glowing from inside a wall reads as a
     * hazard in the passage ahead, which is worse than no warning at all.
     *
     * Only the eyes get this. The torches are deliberately left to glow
     * through: they are beacons marking where the doors are, and a beacon you
     * can only see once you are already there is not doing anything.
     *
     * Quarter rate. The check is a handful of cell lookups per creature and
     * nothing here moves fast enough to need it every frame.
     */
    this.losTick = (this.losTick || 0) + 1;
    if (this.losTick % 4 === 0) {
      for (const c of this.creatures) {
        c.eyes.setVisible(this.canSee(c.spr.x, c.spr.y - 22));
      }
    }
  }

  /** Does the straight line from the player to here cross solid rock? */
  canSee(x, y) {
    const px = this.player.x;
    const py = this.player.y - 10;
    const dist = Math.hypot(x - px, y - py);
    const steps = Math.ceil(dist / (TILE * 0.5));
    for (let i = 1; i < steps; i += 1) {
      const t = i / steps;
      const c = Math.floor((px + (x - px) * t) / TILE);
      const r = Math.floor((py + (y - py) * t) / TILE);
      if (this.isSolid(c, r)) return false;
    }
    return true;
  }

  interactables(world) {
    return this.doors
      .filter((d) => !world.opened.includes(d.i))
      .map((d) => ({
        id: `door_${d.i}`,
        label: d.exit ? 'The way out' : 'A day',
        c: { x: d.x + d.w / 2, y: d.y + d.h },
        // Exactly the rock cell the door is set into. She stands on the cell
        // below and faces up, which targets this one.
        rect: [d.col * TILE, d.row * TILE, TILE, TILE],
      }));
  }
}
