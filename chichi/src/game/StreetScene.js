/**
 * StreetScene — Act 4, Indonesia.
 *
 * A beach, with jungle behind it and the sea along the bottom edge.
 *
 * acts.md describes Act 4 as a wet city street — "motorbikes, the smell of wet
 * pavement and frying oil" — and that is what this was first built as. The
 * beach is a deliberate override of the doc, asked for directly.
 *
 * Seen from above like every other act, so the water is the NEAR edge along the
 * bottom of the frame and the jungle is the far edge at the top. She walks the
 * sand between them.
 *
 * THE ACT'S JOB (acts.md, quoted): "she doesn't need rescuing from loneliness.
 * She's already done a year of it and enjoyed most of it." So this street is
 * warm and busy and hers. Nothing in it is wrong.
 *
 * WHAT IT'S BUILT FROM — every rect below was measured off the sheet, never
 * guessed. The packs were audited first and two findings shaped this scene:
 *
 *   - beach-desert.png and giant-plants.png have NO tileable ground between
 *     them. Zero, at every offset, not just grid-aligned. They are object
 *     sheets. So the road and pavement come from lpc-floors.png, where a scan
 *     for dark low-saturation surfaces that tile against themselves turned up
 *     two at seam error 0.0.
 *   - furniture-dark-wood.png is 19th-century European and mostly wrong here —
 *     pipe organs and church pews — but it happens to contain chairs with
 *     woven rattan seats, which are exactly right for a warung.
 *
 * Mimi is the ginger cat from [LPC] Cats and Dogs, used as drawn. That pack
 * was downloaded specifically because it has real 4-direction walk cycles —
 * the CatPackFree sheet Delice uses is idle-only, which is why no cat in this
 * game has ever been able to lead anyone anywhere.
 *
 * ⬜ acts.md describes Mimi as "a tailless green cat". This is a plain ginger
 * one. Swap `mimi` in PhaserGame's ASSETS to cats/grey.png, white.png or
 * brown.png to change her; the green and the missing tail are not in the pack.
 */

import BaseScene, { cropPixels } from './BaseScene';
import { ZOOM, TILE, VIEW_W, VIEW_H, WALL_H, ROW, SHEET_COLS } from './world';

/** Four screens of street. Wide enough that the ends stay implied. */
export const STREET_W = 2720;

/** Where the buildings stop and the road starts. */
const KERB_Y = WALL_H;   // retained: the grid row origin

/* --------------------------------------------------------------------------
   SURFACES — measured out of lpc-floors.png, both seam error 0.0
   -------------------------------------------------------------------------- */

/**
 * Sand: art/act4/sand.png, generated and then made to tile.
 *
 * Two dead ends first, both worth recording. beach-desert.png has ZERO tileable
 * ground despite the name — scanned at every offset, not just grid-aligned; it
 * is an object sheet with a sand-coloured disc on it. lpc-floors.png had a
 * usable warm surface at [672,1696] but it is a generic interior floor, and
 * across a beach this size it read as one flat colour.
 *
 * So this one is generated, then made seamless by rolling it half a tile and
 * feathering the joins that creates. Measured seam error h=2.53 v=3.79, which
 * is invisible at 1.4x — the same check every other surface here had to pass.
 */

/** Jungle trees, bounding boxes measured off viney-trees.png. */
const TREES = [
  { px: [432, 528, 173, 229] },
  { px: [608, 512, 192, 253] },   // the vined one
  { px: [803, 531, 213, 238] },
];

/*
 * THE BEACH IS TALLER THAN THE SCREEN.
 *
 * It used to be a 238px strip between the trees and the sea, which is a
 * corridor, not a place — and Act 3 is already a corridor. The world is now
 * about two viewports deep and the camera follows on both axes, so there is
 * somewhere to wander rather than one line to walk along.
 *
 *   0    .. 170   jungle wall            solid
 *   170  .. 300   shade under the trees  walkable
 *   300  .. 700   open sand              walkable
 *   700  .. 790   wet sand               walkable
 *   790  ..       sea                    solid
 */
const BEACH_H = 940;
const TREELINE_H = 170;
const SHADE_Y = 300;
const WET_Y = 700;
const WATER_Y = 790;

/* --------------------------------------------------------------------------
   PLANTS — measured bounding boxes, connected-component scanned
   -------------------------------------------------------------------------- */

const PALMS = [
  { sheet: 'bd', px: [388, 256, 91, 159] },   // large, light
  { sheet: 'bd', px: [481, 256, 91, 159] },   // large, dark
  { sheet: 'bd', px: [192, 256, 84, 121] },   // medium
  { sheet: 'bd', px: [4, 256, 83, 118] },     // small, light
];

const FOLIAGE = [
  { sheet: 'gp', px: [7, 492, 83, 111] },     // monstera, large
  { sheet: 'gp', px: [102, 502, 83, 73] },    // monstera, medium
  { sheet: 'gp', px: [204, 501, 80, 65] },    // fan palm, dense
  { sheet: 'gp', px: [300, 489, 71, 73] },    // fan palm, loose
];

/** The warung's rattan chairs — the one genuinely Indonesian thing in the
 *  European furniture sheet. */
const RATTAN = [
  { sheet: 'fw', px: [387, 608, 24, 32] },
  { sheet: 'fw', px: [420, 614, 24, 26] },
  { sheet: 'fw', px: [389, 641, 20, 31] },
];

/**
 * The three memories, spaced down the street.
 *
 * ⬜ WHICH memories these are is BLOCKED on real details — script.md §3.3 says
 * so three times: "I need real details from you here. This act only works with
 * true things — a street, a dish, a colleague's name." The institute and the
 * warung are named in the docs; the third is marked "(your pick)". The spots
 * are placed and wired; the writing is deliberately placeholder.
 */
export const SPOTS = [
  { id: 'institute', x: 520, label: 'The institute' },
  { id: 'warung', x: 1340, label: 'The warung' },
  { id: 'third', x: 2080, label: '⬜ third memory' },
];

/** Mimi's first appearance: sitting in the way, on a warm seat. */
const MIMI_START = { x: 340, y: 470 };

/** Where Mirror Chichi turns up, and can't render the place. */
const MIRROR_AT = { x: 2480, y: 470 };

/** The way home. */
const EXIT_X = 2600;

export default class StreetScene extends BaseScene {
  constructor() {
    super('Street', {
      worldW: STREET_W,
      worldH: BEACH_H,
      wallH: KERB_Y,
      spawn: { x: 160, y: 430, facing: 'right' },
      follow: true,
      grid: { color: 0xffe0a8 },
    });
  }

  preload() {
    const a = this.assets;
    this.load.image('lpc', a.lpc);
    this.load.image('bd', a.beachDesert);
    this.load.image('gp', a.giantPlants);
    this.load.image('gp2', a.vineyTrees);
    this.load.image('fw', a.furnitureWood);
    this.load.image('memwalls', a.memwalls);
    this.load.image('perahu', a.perahu);
    this.load.image('sand', a.sand);
    this.load.spritesheet('chichi_walk', a.walk, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('chichi_idle', a.idle, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('delice', a.delice, { frameWidth: 32, frameHeight: 32 });
    // 96x128 = 3 frames x 4 direction rows, in the game's own ROW order.
    this.load.spritesheet('mimi', a.mimi, { frameWidth: 32, frameHeight: 32 });
  }

  buildWorld() {
    this.buildGround();
    this.buildPlanting();
    this.buildLandmarks();
    this.buildSpots();
    this.buildCats();
    this.buildMirror();
    this.buildRain();
  }

  /* ---------------------------------------------------------------- */

  buildGround() {
    // Sand over the whole world; jungle and sea are drawn on top.
    // No tint: the generated sand is already the colour it should be.
    this.add.tileSprite(0, 0, STREET_W, BEACH_H, 'sand')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(0);

    // Three bands of sand rather than a gradient — flat colour reads better at
    // this pixel size. Shade under the trees, dry sand, then damp near the sea.
    this.add.rectangle(0, TREELINE_H, STREET_W, SHADE_Y - TREELINE_H, 0x5c4f2e, 0.30)
      .setOrigin(0, 0).setDepth(1);
    this.add.rectangle(0, WET_Y, STREET_W, WATER_Y - WET_Y, 0x6b5a3c, 0.30)
      .setOrigin(0, 0).setDepth(1);

    // The jungle wall behind the beach.
    this.add.rectangle(0, 0, STREET_W, TREELINE_H, 0x14301c).setOrigin(0, 0).setDepth(2);
    TREES.forEach((t, i) => {
      const [sx, sy, w, h] = t.px;
      const key = cropPixels(this, `b_tree${i}`, 'gp2', sx, sy, w, h);
      for (let n = 0; n < 7; n++) {
        const x = -40 + (i * 150) + n * 430;
        if (x > STREET_W) continue;
        const sc = 0.62 + ((i + n) % 3) * 0.07;
        this.add.image(x, TREELINE_H - h * sc * 0.86, key)
          .setOrigin(0, 0).setScale(sc).setDepth(3 + (n % 3));
      }
    });
    this.add.rectangle(0, TREELINE_H - 14, STREET_W, 18, 0x1d3a22, 0.85)
      .setOrigin(0, 0).setDepth(6);

    // Dappled light through the canopy, so the shade band isn't dead space.
    const dap = this.add.graphics().setDepth(7);
    dap.fillStyle(0xffe9a8, 0.05);
    for (let x = 0; x < STREET_W; x += 71) {
      dap.fillEllipse(x + (x % 37), TREELINE_H + 30 + ((x * 3) % 90), 70, 26);
    }

    this.buildSea();

    // Jungle above, water below. Everything between is hers.
    for (const [y, h] of [[0, TREELINE_H + 4], [WATER_Y + 14, BEACH_H]]) {
      const b = this.add.rectangle(0, y, STREET_W, h).setOrigin(0, 0);
      this.physics.add.existing(b, true);
      this.solids.add(b);
      b.setVisible(false);
    }

    // Both ends of the beach fade rather than stopping.
    for (const [x, flip] of [[0, false], [STREET_W - 240, true]]) {
      const g = this.add.graphics().setDepth(760);
      const a0 = flip ? 0 : 0.9;
      const a1 = flip ? 0.9 : 0;
      g.fillGradientStyle(0x0a0710, 0x0a0710, 0x0a0710, 0x0a0710, a0, a1, a0, a1);
      g.fillRect(x, 0, 240, BEACH_H);
    }
  }

  /**
   * The sea, drawn rather than tiled.
   *
   * lpc-floors has no water on it — every blue seamless tile there turned out
   * to be an interior floor. Flat bands plus animated foam read better anyway:
   * a repeating water texture tiles visibly across four screens.
   */
  buildSea() {
    for (const [col, off] of [[0x86b0bd, 0], [0x5d8fae, 30], [0x3f6d97, 74], [0x2b4f7d, 122]]) {
      this.add.rectangle(0, WATER_Y + off, STREET_W, BEACH_H - WATER_Y - off, col)
        .setOrigin(0, 0).setDepth(500);
    }
    this.foam = [0, 1].map((i) => ({
      g: this.add.graphics().setDepth(501 + i),
      phase: i * 140,
      speed: i ? 0.010 : 0.017,
      y: WATER_Y + (i ? 34 : 2),
      alpha: i ? 0.10 : 0.20,
    }));
  }

  /**
   * Things to walk between. A wide empty beach is as much a corridor as a
   * narrow one; these break it into places.
   */
  buildLandmarks() {
    const boat = this.textures.exists('perahu');
    if (boat) {
      for (const [x, y, flip] of [[760, 620, false], [1980, 560, true]]) {
        this.add.image(x, y, 'perahu')
          .setOrigin(0, 0).setScale(ZOOM).setDepth(10 + y).setFlipX(flip);
      }
    }
    // Palms scattered out on the open sand, not just along the treeline.
    PALMS.forEach((pm, i) => {
      const [sx, sy, w, h] = pm.px;
      const key = cropPixels(this, `b_palm${i}`, pm.sheet, sx, sy, w, h);
      for (let n = 0; n < 3; n++) {
        const x = 380 + i * 260 + n * 760;
        const y = SHADE_Y + 40 + ((i + n) % 3) * 120;
        if (x > STREET_W - 140) continue;
        this.add.image(x, y - h * ZOOM * 0.45, key)
          .setOrigin(0, 0).setScale(ZOOM * 0.45).setDepth(10 + y);
      }
    });
  }

  /** Palms leaning over the sand, foliage along the treeline. */
  buildPlanting() {
    PALMS.forEach((p, i) => {
      const [sx, sy, w, h] = p.px;
      const key = cropPixels(this, `s_palm${i}`, p.sheet, sx, sy, w, h);
      for (let n = 0; n < 3; n++) {
        const col = 3 + i * 4 + n * 13;
        const x = col * TILE;
        if (x > STREET_W - 120) continue;
        const y = TREELINE_H - 20;
        this.add.image(x, y - h * ZOOM * 0.5, key)
          .setOrigin(0, 0).setScale(ZOOM * 0.5).setDepth(8 + n);
      }
    });

    FOLIAGE.forEach((p, i) => {
      const [sx, sy, w, h] = p.px;
      const key = cropPixels(this, `s_leaf${i}`, p.sheet, sx, sy, w, h);
      for (let n = 0; n < 4; n++) {
        const x = 240 + i * 190 + n * 640;
        if (x > STREET_W - 100) continue;
        const y = TREELINE_H - 6;
        this.add.image(x, y, key)
          .setOrigin(0, 0).setScale(ZOOM * 0.4).setDepth(10 + y);
      }
    });
  }

  /** The three memory spots. The warung gets its rattan chairs. */
  buildSpots() {
    this.spotMarks = SPOTS.map((s, i) => {
      const y = SHADE_Y - 40;

      if (s.id === 'warung') {
        RATTAN.forEach((c, n) => {
          const [sx, sy, w, h] = c.px;
          const key = cropPixels(this, `s_chair${n}`, c.sheet, sx, sy, w, h);
          this.add.image(s.x + 20 + n * 34, y + 44, key)
            .setOrigin(0, 0).setScale(ZOOM * 0.9).setDepth(10 + y + 44 + h);
        });
      }

      // A warm patch of light marking each one, rather than a floating icon.
      const glow = this.add.ellipse(s.x + 44, y + 74, 132, 54, 0xffcf8a, 0.14).setDepth(4);
      this.tweens.add({
        targets: glow, fillAlpha: { from: 0.09, to: 0.2 },
        duration: 1900 + i * 240, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
      });
      return { ...s, y, glow };
    });

    // The way home.
    this.exitGlow = this.add.rectangle(EXIT_X, SHADE_Y - 70, 52, 96, 0xffe6b0, 0.4)
      .setOrigin(0, 0).setDepth(5);
    this.tweens.add({
      targets: this.exitGlow, alpha: { from: 0.22, to: 0.55 },
      duration: 1400, yoyo: true, repeat: -1,
    });
  }

  buildCats() {
    // One walk cycle per direction. The sheet is 3 columns, so a row is
    // row*3 .. row*3+2 — not row*SHEET_COLS; this is a cat sheet, not LPC's
    // 13-wide character layout.
    const MIMI_COLS = 3;
    for (const [dir, row] of Object.entries(ROW)) {
      const key = `mimi_${dir}`;
      if (this.anims.exists(key)) continue;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers('mimi', {
          start: row * MIMI_COLS, end: row * MIMI_COLS + MIMI_COLS - 1,
        }),
        frameRate: 6, repeat: -1,
      });
    }
    this.mimi = this.add.sprite(MIMI_START.x, MIMI_START.y, 'mimi', 0)
      .setScale(ZOOM * 1.1).setOrigin(0.5, 0.9).setDepth(10 + MIMI_START.y);
    this.mimi.anims.play('mimi_down');
    this.mimiLabel = this.add.text(MIMI_START.x, MIMI_START.y + 6, 'Mimi', {
      fontFamily: 'monospace', fontSize: '11px', color: '#8fd67f',
    }).setOrigin(0.5, 0).setDepth(9999);
  }

  /**
   * She leads. She can actually walk now — the old cat sheet was idle-only,
   * so "following" was a sitting cat sliding across the floor.
   */
  mimiLeadTo(x) {
    const target = x + 70;
    const dir = target > this.mimi.x ? 'right' : 'left';
    this.mimi.anims.play(`mimi_${dir}`, true);
    this.tweens.add({
      targets: [this.mimi, this.mimiLabel],
      x: target,
      duration: Math.min(2600, Math.abs(target - this.mimi.x) * 6),
      ease: 'Sine.easeInOut',
      onUpdate: () => this.mimi.setDepth(10 + this.mimi.y),
      // Back to facing the room once she arrives, so she reads as waiting.
      onComplete: () => this.mimi.anims.play('mimi_down', true),
    });
  }

  buildMirror() {
    this.mirror = this.add.sprite(MIRROR_AT.x, MIRROR_AT.y, 'chichi_idle', ROW.left * SHEET_COLS)
      .setScale(ZOOM * 0.85).setOrigin(0.5, 0.85).setDepth(400).setVisible(false);
    this.mirrorLabel = this.add.text(MIRROR_AT.x, MIRROR_AT.y + 6, 'Chichi', {
      fontFamily: 'monospace', fontSize: '11px', color: '#e08aa8',
    }).setOrigin(0.5, 0).setDepth(9999).setVisible(false);

    /**
     * "She can't render this place. The street behind her is unfinished; she is
     * standing in a Strasbourg-shaped hole in the middle of Java."
     * So the hole is literal: a bite taken out of the street around her.
     */
    this.hole = this.add.graphics().setDepth(390).setVisible(false);
    this.hole.fillStyle(0x0b0810, 0.94);
    this.hole.fillRect(MIRROR_AT.x - 150, 0, 300, BEACH_H);
    this.hole.fillStyle(0x1a1420, 1);
    this.hole.fillRect(MIRROR_AT.x - 120, TREELINE_H - 60, 240, 60);
  }

  revealMirror() {
    this.hole.setVisible(true).setAlpha(0);
    this.mirror.setVisible(true).setAlpha(0);
    this.mirrorLabel.setVisible(true).setAlpha(0);
    this.tweens.add({
      targets: [this.hole, this.mirror, this.mirrorLabel],
      alpha: 1, duration: 900, ease: 'Sine.easeOut',
    });
  }

  buildRain() { /* no rain on the beach — the sea moves instead */ }

  onUpdate() {
    // Foam rolling along the waterline.
    const t = this.time.now;
    const cam = this.cameras.main.scrollX;
    for (const f of this.foam) {
      f.g.clear();
      f.g.fillStyle(0xffffff, f.alpha);
      for (let x = cam - 40; x < cam + VIEW_W + 40; x += 4) {
        const y = f.y + Math.sin((x + f.phase) * 0.018 + t * f.speed) * 5;
        f.g.fillRect(x, y, 4, 3);
      }
    }
  }

  /* ---------------------------------------------------------------- */

  interactables(world) {
    const spots = [];
    const visited = world.visited || [];

    for (const s of this.spotMarks) {
      if (visited.includes(s.id)) continue;
      spots.push({
        id: `mem_${s.id}`,
        label: s.label,
        c: { x: s.x + 44, y: s.y + 60 },
        rect: [s.x, s.y, 5 * TILE, 3 * TILE],
      });
    }

    if (world.mimiHere !== false) {
      spots.push({
        id: 'mimi',
        label: 'Mimi',
        c: { x: this.mimi.x, y: this.mimi.y },
      });
    }

    if (world.exitOpen) {
      spots.push({
        id: 'exit',
        label: 'The way home',
        c: { x: EXIT_X + 26, y: SHADE_Y - 20 },
        rect: [EXIT_X, SHADE_Y - 70, 52, 96 + TILE],
      });
    }
    return spots;
  }
}
