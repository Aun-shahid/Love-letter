/**
 * DarkRoomScene — Chapter 2.
 *
 * Her bedroom again, and that is the whole horror: same layout file, same
 * furniture, same positions. Only the light and the colour change. If this
 * scene drifts from BedroomScene's geometry the effect dies, so both read
 * data/roomLayouts.js.
 *
 * What's different:
 *   - Almost no light. She carries a small radius of vision and the rest of
 *     the room is only implied.
 *   - Everything is desaturated and cold.
 *   - Pieces are nudged a few pixels out of true — copied from a photograph
 *     rather than remembered.
 *   - A shadow appears three times and retreats before it can finish.
 *   - Then he arrives, and the lights come up, because he wants to be seen.
 */

import Phaser from 'phaser';
import {
  ROOM_W, ROOM_H, WALL_H, ZOOM, BEDROOM, BEDROOM_RUGS, ROOM_BOUNDS,
  WALL_TILE, FLOOR_TILE, DOOR_POS, DOOR_NORMAL, DOOR_MAGIC,
  BEDROOM_SPOTS, INTERACT_RANGE, spotCentre,
} from '../data/roomLayouts';

const T = 32;
const SPEED = 175;
const COLS = 13;
const ROW = { up: 0, left: 1, down: 2, right: 3 };
const WALK_FRAMES = 9;
const IDLE_FRAMES = 2;

/** Where the shadow stands for each of its three attempts. */
const SHADOW_SPOTS = [
  { x: 120, y: 250 },
  { x: 560, y: 300 },
  { x: 300, y: 400 },
];

/** Where he walks in from, and where the second door opens. */
const RESCUER_ENTRY = { x: 640, y: 300 };
const EXIT_DOOR = { x: 300, y: 84 };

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

export default class DarkRoomScene extends Phaser.Scene {
  constructor() {
    super('DarkRoom');
  }

  init(data) {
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
  }

  create() {
    this.cameras.main.setBounds(0, 0, ROOM_W, ROOM_H);
    this.physics.world.setBounds(0, 0, ROOM_W, ROOM_H);

    this.buildRoom();
    this.buildPlayer();
    this.buildShadow();
    this.buildRescuer();
    this.buildDarkness();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E');
    this.input.keyboard.on('keydown-E', () => {
      if (this.nearSpot) this.bridge.onInteract(this.nearSpot.id);
    });

    this.nearSpot = null;

    if (import.meta.env.DEV && typeof window !== 'undefined') {
      window.__scene = this;
    }
  }

  /* ---------------------------------------------------------------- */

  buildRoom() {
    cropPixels(this, 'd_wall', WALL_TILE.sheet, ...WALL_TILE.px);
    cropPixels(this, 'd_floor', FLOOR_TILE.sheet, ...FLOOR_TILE.px);

    // Same surfaces, drained of colour.
    const cold = 0x6a6a7a;
    this.add.tileSprite(0, 0, ROOM_W, WALL_H, 'd_wall')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(0).setTint(cold);
    this.add.tileSprite(0, WALL_H, ROOM_W, ROOM_H - WALL_H, 'd_floor')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(0).setTint(cold);

    // The window shows nothing. Not night — nothing.
    this.add.rectangle(216, 10, 80, 74, 0x000000).setOrigin(0, 0).setDepth(4);

    BEDROOM_RUGS.forEach((r, i) => {
      const [px, py, pw, ph] = r.px;
      const key = cropPixels(this, `d_rug_${i}`, r.sheet, px, py, pw, ph);
      this.add.image(r.x, r.y, key)
        .setOrigin(0, 0).setScale((r.scale || 1) * ZOOM).setDepth(2).setTint(0x55555f);
    });

    this.solids = this.physics.add.staticGroup();

    BEDROOM.forEach((f, i) => {
      const [sx, sy, sw, sh] = f.px;
      const key = cropPixels(this, `d_furn_${i}`, f.sheet, sx, sy, sw, sh);

      // Nudged a few pixels and a fraction of a degree out of true. Copied
      // from a photograph, not remembered.
      const jitterX = ((i * 37) % 7) - 3;
      const jitterY = ((i * 53) % 5) - 2;
      const img = this.add.image(f.x + jitterX, f.y + jitterY, key)
        .setOrigin(0, 0).setScale(ZOOM).setDepth(10 + f.y + sh * ZOOM)
        .setTint(0x4e4e5c);
      img.setAngle(((i * 29) % 3) - 1);

      if (f.solid) {
        const [bx, by, bw, bh] = f.solid;
        const body = this.add.rectangle(bx, by, bw, bh).setOrigin(0, 0);
        this.physics.add.existing(body, true);
        this.solids.add(body);
        body.setVisible(false);
      }
    });

    // Her door, on the wrong side of itself.
    const dn = cropPixels(this, 'd_door', DOOR_NORMAL.sheet, ...DOOR_NORMAL.px);
    this.add.image(DOOR_POS.x, DOOR_POS.y, dn)
      .setOrigin(0, 0).setScale(ZOOM).setDepth(9).setTint(0x3e3e4a);

    // The door he leads her to. Hidden until he offers it.
    const dm = cropPixels(this, 'd_door2', DOOR_MAGIC.sheet, ...DOOR_MAGIC.px);
    this.exitGlow = this.add.rectangle(EXIT_DOOR.x - 6, EXIT_DOOR.y - 6, 57, 96, 0xffd68c, 0.35)
      .setOrigin(0, 0).setDepth(8).setVisible(false);
    this.exitDoor = this.add.image(EXIT_DOOR.x, EXIT_DOOR.y, dm)
      .setOrigin(0, 0).setScale(ZOOM).setDepth(9).setVisible(false);

    const wallBody = this.add.rectangle(0, 0, ROOM_W, WALL_H + 16).setOrigin(0, 0);
    this.physics.add.existing(wallBody, true);
    this.solids.add(wallBody);
    wallBody.setVisible(false);
  }

  buildPlayer() {
    const mk = (key, sheet, row, count, rate) => {
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(sheet, {
          start: row * COLS, end: row * COLS + count - 1,
        }),
        frameRate: rate, repeat: -1,
      });
    };
    for (const [dir, row] of Object.entries(ROW)) {
      mk(`walk_${dir}`, 'chichi_walk', row, WALK_FRAMES, 12);
      mk(`idle_${dir}`, 'chichi_idle', row, IDLE_FRAMES, 1.6);
    }

    this.player = this.physics.add.sprite(90, 400, 'chichi_idle', ROW.down * COLS);
    this.player.setScale(ZOOM * 0.85).setOrigin(0.5, 0.85);
    this.player.body.setSize(22, 16);
    this.player.body.setOffset(21, 44);
    this.player.setCollideWorldBounds(true);
    this.facing = 'down';
    this.player.anims.play('idle_down');
    this.physics.add.collider(this.player, this.solids);

    this.playerLabel = this.add.text(90, 406, 'Chichi', {
      fontFamily: 'monospace', fontSize: '11px', color: '#ff9ecd',
    }).setOrigin(0.5, 0).setDepth(9999);
  }

  /** A silhouette of a person. Her own sprite, with the light taken out. */
  buildShadow() {
    this.shadow = this.add.sprite(SHADOW_SPOTS[0].x, SHADOW_SPOTS[0].y, 'chichi_idle', ROW.down * COLS)
      .setScale(ZOOM * 0.85).setOrigin(0.5, 0.85)
      .setTint(0x000000).setAlpha(0.82).setDepth(400).setVisible(false);
    this.shadowIndex = 0;
  }

  /** Him. Her own spritesheet for now — a placeholder, and a fitting one. */
  buildRescuer() {
    this.rescuer = this.add.sprite(RESCUER_ENTRY.x, RESCUER_ENTRY.y, 'chichi_idle', ROW.left * COLS)
      .setScale(ZOOM * 0.9).setOrigin(0.5, 0.85)
      .setTint(0xfff0d0).setDepth(400).setVisible(false);
    this.rescuerLabel = this.add.text(RESCUER_ENTRY.x, RESCUER_ENTRY.y + 6, 'Nienie', {
      fontFamily: 'monospace', fontSize: '11px', color: '#98d4bb',
    }).setOrigin(0.5, 0).setDepth(9999).setVisible(false);
  }

  /**
   * Darkness as ONE pre-baked image that follows her.
   *
   * The obvious approach — a RenderTexture cleared, refilled and `erase`d every
   * frame — is fine on WebGL and catastrophic on the Canvas renderer, where
   * erase is per-pixel compositing over the whole room. Phaser falls back to
   * Canvas on machines without WebGL, and it locked the renderer solid.
   *
   * Instead: bake a single black sheet with a soft hole punched through the
   * middle, sized so the black always overhangs the room no matter where she
   * stands, and just move it. One drawImage per frame. Growing the light when
   * he arrives is a scale tween on the same image.
   */
  buildDarkness() {
    const HOLE = 150;
    const W = ROOM_W * 2;
    const H = ROOM_H * 2;

    if (!this.textures.exists('darkmask')) {
      const c = this.textures.createCanvas('darkmask', W, H);
      const ctx = c.getContext();
      ctx.fillStyle = '#05050c';
      ctx.fillRect(0, 0, W, H);

      // Punch the hole she sees through.
      const grd = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, HOLE);
      grd.addColorStop(0, 'rgba(0,0,0,1)');
      grd.addColorStop(0.55, 'rgba(0,0,0,0.92)');
      grd.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      c.refresh();
    }

    this.darkness = this.add.image(0, 0, 'darkmask')
      .setOrigin(0.5, 0.5).setDepth(900).setAlpha(0.97);
    this.lightScale = 1;
  }

  /* ---------------------------------------------------------------- */
  /* Scene control, driven from React                                  */
  /* ---------------------------------------------------------------- */

  showShadowAt(index) {
    const spot = SHADOW_SPOTS[Math.min(index, SHADOW_SPOTS.length - 1)];
    this.shadow.setPosition(spot.x, spot.y).setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.shadow, alpha: 0.82, duration: 600 });
  }

  hideShadow() {
    this.tweens.add({
      targets: this.shadow, alpha: 0, duration: 350,
      onComplete: () => this.shadow.setVisible(false),
    });
  }

  /** He walks in and the room comes up with him. */
  revealRescuer() {
    this.rescuer.setVisible(true).setAlpha(0);
    this.rescuerLabel.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: [this.rescuer, this.rescuerLabel], alpha: 1, duration: 700 });
    // He turns the room on. The dark pulls back and thins out.
    this.tweens.add({
      targets: this, lightScale: 3.4, duration: 2400, ease: 'Sine.easeOut',
    });
    this.tweens.add({
      targets: this.darkness, alpha: 0.55, duration: 2400, ease: 'Sine.easeOut',
    });
  }

  openExitDoor() {
    this.exitDoor.setVisible(true);
    this.exitGlow.setVisible(true);
    this.tweens.add({
      targets: this.exitGlow, alpha: { from: 0.15, to: 0.5 },
      duration: 1100, yoyo: true, repeat: -1,
    });
  }

  /* ---------------------------------------------------------------- */

  update() {
    if (!this.player) return;

    const world = this.bridge.getWorldState();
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

    // The dark simply follows her. One draw, no compositing.
    this.darkness.setPosition(this.player.x, this.player.y - 10);
    this.darkness.setScale(this.lightScale);

    this.updateProximity(world);
  }

  updateProximity(world) {
    const spots = [];
    if (world.shadowVisible) {
      spots.push({ id: 'shadow', label: 'Something is there', c: { x: this.shadow.x, y: this.shadow.y } });
    }
    if (world.exitOpen) {
      spots.push({ id: 'exit', label: 'Follow him through', c: { x: EXIT_DOOR.x + 22, y: EXIT_DOOR.y + 80 } });
    }
    if (world.canExamine) {
      // Derived from the shared layout, never hardcoded — these drifted out of
      // range the moment the room was resized.
      const byId = Object.fromEntries(BEDROOM_SPOTS.map((sp) => [sp.id, spotCentre(sp)]));
      spots.push(
        { id: 'ex_bed', label: 'The bed', c: byId.bed },
        { id: 'ex_dresser', label: 'The dresser', c: byId.wardrobe },
        { id: 'ex_desk', label: 'The desk', c: byId.table },
        { id: 'ex_window', label: 'The window', c: { x: 255, y: 60 } },
      );
    }

    let best = null;
    let bestD = Infinity;
    for (const s of spots) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, s.c.x, s.c.y);
      if (dist < INTERACT_RANGE && dist < bestD) { best = s; bestD = dist; }
    }
    if (best?.id !== this.nearSpot?.id) {
      this.nearSpot = best;
      this.bridge.onNearChange(best ? { id: best.id, label: best.label } : null);
    }
  }
}
