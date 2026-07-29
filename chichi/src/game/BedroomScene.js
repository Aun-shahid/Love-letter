/**
 * BedroomScene — Act 1's room, rendered by Phaser.
 *
 * Why Phaser for the world and React for the UI:
 *   - Phaser owns movement, arcade-physics collision, Y-depth sorting and
 *     the camera. Those are the things DOM/CSS could not do — she used to
 *     walk straight through the furniture and always drew in front of it.
 *   - React keeps the dialogue box, puzzle overlay and letter, because
 *     Phaser is poor at text UI.
 *   - zustand stays the single source of truth. This scene never owns story
 *     state; it emits events and reads flags.
 *
 * Art is the LPC set (see public/tiles/lpc/CREDITS.md) at a 32px grid, and
 * the player is the LPC character in src/assets/chichi.
 */

import Phaser from 'phaser';
import {
  ROOM_W, ROOM_H, WALL_H, ZOOM, BEDROOM, BEDROOM_RUGS, BEDROOM_SPOTS,
  WALL_TILE, FLOOR_TILE, ATTIC_SLOPE, WINDOW, DOOR_POS, DOOR_NORMAL, DOOR_MAGIC,
  INTERACT_RANGE, spotCentre,
} from '../data/roomLayouts';

const T = 32;                 // source tile size
const PX = T * ZOOM;          // on-screen tile size
const SPEED = 190;            // px/sec, matches the old DOM movement feel

/** Delice's spot by the foot of the bed. She does not move. */
const CAT_POS = { x: 186, y: 360 };

/** The Bat's perch. Must sit inside ROOM_W — he was stranded off-screen when
 *  the room shrank from 880 to 680. */
const BAT_POS = { x: 596, y: 330 };

/** Frame layout of the LPC sheets: 13 columns, 4 direction rows. */
const COLS = 13;
const ROW = { up: 0, left: 1, down: 2, right: 3 };
const WALK_FRAMES = 9;
const IDLE_FRAMES = 2;

/**
 * Crop a sub-rectangle out of a loaded sheet into its own texture.
 * Phaser can't draw an arbitrary sub-rect of an image directly, and the LPC
 * furniture pieces span several tiles, so we bake each piece once at boot.
 */
function cropPixels(scene, key, sheetKey, sx, sy, w, h) {
  if (scene.textures.exists(key)) return key;
  const canvas = scene.textures.createCanvas(key, w, h);
  const src = scene.textures.get(sheetKey).getSourceImage();
  const ctx = canvas.getContext();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(src, sx, sy, w, h, 0, 0, w, h);
  canvas.refresh();
  return key;
}

/** Same, addressed in tiles. */
function cropTexture(scene, key, sheetKey, sxTiles, syTiles, wTiles, hTiles) {
  return cropPixels(scene, key, sheetKey, sxTiles * T, syTiles * T, wTiles * T, hTiles * T);
}

export default class BedroomScene extends Phaser.Scene {
  constructor() {
    super('Bedroom');
  }

  init(data) {
    // Asset URLs and the React bridge are injected by PhaserGame.jsx.
    this.assets = data.assets;
    this.bridge = data.bridge;
  }

  preload() {
    const a = this.assets;
    this.load.image('lpc', a.lpc);
    this.load.image('mem', a.mem);
    this.load.image('memwalls', a.memwalls);
    this.load.spritesheet('chichi_walk', a.walk, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('chichi_idle', a.idle, { frameWidth: 64, frameHeight: 64 });
    // 320x32 sheet of 32px frames — must be a spritesheet, not an image,
    // or the whole strip renders and the crop fights the origin.
    this.load.spritesheet('delice', a.delice, { frameWidth: 32, frameHeight: 32 });
    // 128x128 = 4x4 frames of 32px.
    //   row 0,2 = facing camera   row 1 = facing right   row 3 = facing LEFT
    this.load.spritesheet('bat', a.bat, { frameWidth: 32, frameHeight: 32 });
  }

  create() {
    this.cameras.main.setBounds(0, 0, ROOM_W, ROOM_H);
    this.physics.world.setBounds(0, 0, ROOM_W, ROOM_H);

    this.buildRoom();
    this.buildFurniture();
    this.buildPlayer();
    this.buildInteractables();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E');

    this.input.keyboard.on('keydown-E', () => {
      if (this.nearSpot) this.bridge.onInteract(this.nearSpot.id);
    });

    this.nearSpot = null;

    // Dev handle for testing from the console:
    //   __scene.player.x, __scene.solids.getChildren().length
    if (import.meta.env.DEV && typeof window !== 'undefined') {
      window.__scene = this;
    }
  }

  /* ---------------------------------------------------------------- */
  /* Room                                                              */
  /* ---------------------------------------------------------------- */

  buildRoom() {
    // Wall and floor are single repeating tiles, so a TileSprite is both
    // cheaper and crisper than hundreds of Image objects.
    cropPixels(this, 'tile_wall', WALL_TILE.sheet, ...WALL_TILE.px);
    cropPixels(this, 'tile_floor', FLOOR_TILE.sheet, ...FLOOR_TILE.px);

    const wall = this.add.tileSprite(0, 0, ROOM_W, WALL_H, 'tile_wall')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(0);
    const floor = this.add.tileSprite(0, WALL_H, ROOM_W, ROOM_H - WALL_H, 'tile_floor')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(0);
    this.wallSprite = wall;
    this.floorSprite = floor;

    // Skirting board + contact shadow where wall meets floor.
    this.add.rectangle(0, WALL_H - 6, ROOM_W, 6, 0x261a14, 0.55).setOrigin(0, 0).setDepth(1);
    const shade = this.add.graphics().setDepth(1);
    shade.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0.34, 0.34, 0, 0);
    shade.fillRect(0, WALL_H, ROOM_W, 26);

    // Night sky behind the window. The sheet's window piece is a frame and
    // curtains on transparency — without this it's drapes hanging over nothing.
    const gl = WINDOW.glass;
    this.add.rectangle(gl.x, gl.y, gl.w, gl.h, WINDOW.sky).setOrigin(0, 0).setDepth(4);
    // Stars only. There was a soft glow ellipse under the glass here; with the
    // curtains cropped off it had nothing to sit behind and read as a smudge
    // on the wall.
    const sky = this.add.graphics().setDepth(5);
    sky.fillStyle(0xffffff, 0.9);
    for (const [sxp, syp] of WINDOW.stars) {
      sky.fillRect(gl.x + sxp, gl.y + syp, 2, 2);
    }

    // The attic slope. Her room is under the roof, so the ceiling comes down
    // on the window side; the hypotenuse reads as the rafter line.
    const slope = this.add.graphics().setDepth(6);
    slope.fillStyle(ATTIC_SLOPE.fill, ATTIC_SLOPE.alpha);
    slope.fillPoints(
      ATTIC_SLOPE.points.reduce((acc, v, i) => {
        if (i % 2 === 0) acc.push({ x: v, y: ATTIC_SLOPE.points[i + 1] });
        return acc;
      }, []),
      true,
    );
    // Rafter beam along the slope edge
    slope.lineStyle(4, ATTIC_SLOPE.beamColor, 0.85);
    slope.lineBetween(
      ATTIC_SLOPE.points[2], ATTIC_SLOPE.points[3],
      ATTIC_SLOPE.points[4], ATTIC_SLOPE.points[5],
    );

    // Rugs are complete standalone images at pixel offsets on the sheet, so
    // they're cropped by pixel rect and drawn whole — no autotiling.
    BEDROOM_RUGS.forEach((r, i) => {
      const [px, py, pw, ph] = r.px;
      const key = cropPixels(this, `rug_${i}`, r.sheet, px, py, pw, ph);
      this.add.image(r.x, r.y, key)
        .setOrigin(0, 0).setScale((r.scale || 1) * ZOOM).setDepth(2);
    });
  }

  buildFurniture() {
    this.solids = this.physics.add.staticGroup();

    BEDROOM.forEach((f, i) => {
      const [sx, sy, sw, sh] = f.px;
      const key = cropPixels(this, `furn_${i}`, f.sheet, sx, sy, sw, sh);

      const img = this.add.image(f.x, f.y, key).setOrigin(0, 0).setScale(ZOOM);
      // Depth by baseline: pieces lower on screen draw in front, so she can
      // walk behind a wardrobe's top and in front of its base.
      img.setDepth(10 + f.y + sh * ZOOM);

      if (f.solid) {
        const [sx, sy, sw, sh] = f.solid;
        const body = this.add.rectangle(sx, sy, sw, sh).setOrigin(0, 0);
        this.physics.add.existing(body, true);
        this.solids.add(body);
        body.setVisible(false);
      }
    });

    // ONE door, two states, same place. The Bat changes her door; he does not
    // conjure a second one somewhere else.
    const dn = cropPixels(this, 'door_normal', DOOR_NORMAL.sheet, ...DOOR_NORMAL.px);
    const dm = cropPixels(this, 'door_magic', DOOR_MAGIC.sheet, ...DOOR_MAGIC.px);

    this.magicGlow = this.add.rectangle(
      DOOR_POS.x - 6, DOOR_POS.y - 6, DOOR_POS.w + 12, DOOR_POS.h + 12, 0xff9ecd, 0.5,
    ).setOrigin(0, 0).setDepth(8).setVisible(false);

    this.doorNormal = this.add.image(DOOR_POS.x, DOOR_POS.y, dn)
      .setOrigin(0, 0).setScale(ZOOM).setDepth(9);
    this.doorMagic = this.add.image(DOOR_POS.x, DOOR_POS.y, dm)
      .setOrigin(0, 0).setScale(ZOOM).setDepth(9).setVisible(false);

    this.tweens.add({
      targets: this.magicGlow,
      alpha: { from: 0.18, to: 0.6 },
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // The wall itself is solid — she can't walk up into it.
    const wallBody = this.add.rectangle(0, 0, ROOM_W, WALL_H + 16).setOrigin(0, 0);
    this.physics.add.existing(wallBody, true);
    this.solids.add(wallBody);
    wallBody.setVisible(false);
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
          start: row * COLS,
          end: row * COLS + count - 1,
        }),
        frameRate: rate,
        repeat: -1,
      });
    };

    for (const [dir, row] of Object.entries(ROW)) {
      mk(`walk_${dir}`, 'chichi_walk', row, WALK_FRAMES, 12);
      mk(`idle_${dir}`, 'chichi_idle', row, IDLE_FRAMES, 1.6);
    }

    const start = this.bridge.getPlayerStart();
    this.player = this.physics.add.sprite(start.x, start.y, 'chichi_idle', ROW.down * COLS);
    this.player.setScale(ZOOM * 0.85);
    this.player.setOrigin(0.5, 0.85); // anchor near her feet

    // Body is a small box at her feet, not the whole 64px frame — otherwise
    // she collides with furniture while her head is still a tile away.
    this.player.body.setSize(22, 16);
    this.player.body.setOffset(21, 44);
    this.player.setCollideWorldBounds(true);

    this.facing = 'down';
    this.player.anims.play('idle_down');

    this.playerLabel = this.add.text(start.x, start.y + 6, 'Chichi', {
      fontFamily: 'monospace', fontSize: '11px', color: '#ff69b4',
    }).setOrigin(0.5, 0).setDepth(9999);

    this.physics.add.collider(this.player, this.solids);

    // Delice stays put. Her spritesheet is idle-only (no walk cycle), so
    // making her follow just slid a sitting cat across the floor.
    this.cat = this.add.sprite(CAT_POS.x, CAT_POS.y, 'delice', 0).setScale(ZOOM * 1.1);
    this.cat.setOrigin(0.5, 0.9);
    this.cat.setDepth(10 + CAT_POS.y);
    if (!this.anims.exists('cat_idle')) {
      this.anims.create({
        key: 'cat_idle',
        frames: this.anims.generateFrameNumbers('delice', { start: 0, end: 3 }),
        frameRate: 4,
        repeat: -1,
      });
    }
    this.cat.anims.play('cat_idle');

    this.catLabel = this.add.text(CAT_POS.x, CAT_POS.y + 12, 'Delice', {
      fontFamily: 'monospace', fontSize: '11px', color: '#7fffd4',
    }).setOrigin(0.5, 0).setDepth(9999);
  }

  buildInteractables() {
    // The Bat guards the exit. He perches on the RIGHT of the room, so he
    // uses the left-facing row (row 3, frames 12-15) to look back into it.
    if (!this.anims.exists('bat_fly')) {
      this.anims.create({
        key: 'bat_fly',
        frames: this.anims.generateFrameNumbers('bat', { start: 12, end: 15 }),
        frameRate: 8,
        repeat: -1,
      });
    }
    this.bat = this.add.sprite(BAT_POS.x, BAT_POS.y, 'bat', 12)
      .setOrigin(0.5, 0.5).setScale(ZOOM * 1.75).setDepth(10 + BAT_POS.y);
    this.bat.anims.play('bat_fly');
    this.batLabel = this.add.text(BAT_POS.x, BAT_POS.y + 22, 'Bat', {
      fontFamily: 'monospace', fontSize: '11px', color: '#9370db',
    }).setOrigin(0.5, 0).setDepth(9999);

    this.tweens.add({
      targets: this.bat, y: BAT_POS.y - 8, duration: 900,
      yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });

    /**
     * Everything you can press E on. NPCs are interactables too rather than
     * auto-triggering on proximity — auto-trigger is what caused the dialogue
     * to reopen the instant it closed while she stood next to the Bat.
     */
    this.spots = [
      ...BEDROOM_SPOTS.map((s) => ({ ...s, centre: spotCentre(s) })),
      { id: 'bat', label: 'Talk to the Bat', centre: { ...BAT_POS } },
      { id: 'delice', label: 'Delice', centre: { ...CAT_POS } },
      {
        id: 'door',
        label: 'The door',
        centre: { x: DOOR_POS.x + DOOR_POS.w / 2, y: DOOR_POS.y + DOOR_POS.h - 10 },
      },
    ];
  }

  /* ---------------------------------------------------------------- */
  /* Loop                                                              */
  /* ---------------------------------------------------------------- */

  update() {
    if (!this.player) return;

    const frozen = this.bridge.isFrozen();
    const body = this.player.body;

    if (frozen) {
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
        body.setVelocity((vx / len) * SPEED, (vy / len) * SPEED);
        this.facing = Math.abs(vx) >= Math.abs(vy)
          ? (vx > 0 ? 'right' : 'left')
          : (vy > 0 ? 'down' : 'up');
        this.player.anims.play(`walk_${this.facing}`, true);
      } else {
        body.setVelocity(0, 0);
        this.player.anims.play(`idle_${this.facing}`, true);
      }
    }

    this.player.setDepth(10 + this.player.y);
    this.playerLabel.setPosition(this.player.x, this.player.y + 6);

    this.updateProximity();
  }

  updateProximity() {
    const world = this.bridge.getWorldState();

    // The Bat leaves once he's satisfied — and the painted door appears.
    this.bat.setVisible(world.batVisible);
    this.batLabel.setVisible(world.batVisible);
    // Her door becomes the other door.
    this.doorNormal.setVisible(!world.doorUnlocked);
    this.doorMagic.setVisible(world.doorUnlocked);
    this.magicGlow.setVisible(world.doorUnlocked);

    let best = null;
    let bestD = Infinity;
    for (const s of this.spots) {
      if (world.taken[s.id]) continue;
      if (s.id === 'bat' && !world.batVisible) continue;


      const c = s.centre;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, c.x, c.y);
      if (d < INTERACT_RANGE && d < bestD) { best = { ...s, centre: c }; bestD = d; }
    }

    if (best?.id !== this.nearSpot?.id) {
      this.nearSpot = best;
      this.bridge.onNearChange(
        best ? { id: best.id, label: best.label, x: best.centre.x, y: best.centre.y - 46 } : null,
      );
    }
  }
}
