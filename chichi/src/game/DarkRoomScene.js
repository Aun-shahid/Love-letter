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
 *   - Mirror Chichi is waiting in it, and the lights come up when she turns
 *     around — the light is hers, not a rescue.
 *   - Nienie arrives only when Chichi steps toward the bed.
 */

import Phaser from 'phaser';
import TileGrid from './TileGrid';
import {
  ROOM_W, ROOM_H, WALL_H, ZOOM, ROOM_BOUNDS,
  WALL_TILE, FLOOR_TILE, DOOR_NORMAL, DOOR_MAGIC,
  MIRROR_BEDROOM, MIRROR_RUGS, MIRROR_SPOTS, MIRROR_DOOR_POS,
  MIRROR_WINDOW_GLASS, MIRROR_ATTIC_SLOPE,
  INTERACT_RANGE, spotCentre,
} from '../data/roomLayouts';

const T = 32;
const SPEED = 175;
const COLS = 13;
const ROW = { up: 0, left: 1, down: 2, right: 3 };
const WALK_FRAMES = 9;
const IDLE_FRAMES = 2;

/**
 * Where Mirror Chichi is waiting — "standing where the light is best"
 * (script.md §2.2). She has been there a while and won't mention it.
 */
const MIRROR_CHICHI_SPOT = { x: 250, y: 300 };

/** Where Nienie bursts in from, and where the second door opens. */
const NIENIE_ENTRY = { x: 640, y: 300 };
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
    this.load.image('street', a.street);
    this.load.spritesheet('chichi_walk', a.walk, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('chichi_idle', a.idle, { frameWidth: 64, frameHeight: 64 });
  }

  create() {
    this.cameras.main.setBounds(0, 0, ROOM_W, ROOM_H);
    this.physics.world.setBounds(0, 0, ROOM_W, ROOM_H);

    this.buildRoom();
    this.buildPlayer();
    this.buildMirrorChichi();
    this.buildNienie();
    this.buildDarkness();

    // Same tile targeting as Act 1. The cursor is dimmer here — it has to sit
    // under the darkness mask without becoming the brightest thing in a dark
    // room, which would give away where things are.
    this.grid = new TileGrid(this, { color: 0xa8c4e0, depth: 880 });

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

    // Her street, on the wrong side and read backwards. This used to be a
    // black rectangle — "the window shows nothing" — but script.md's second
    // tell is Chichi recognising Strasbourg and then noticing every sign is
    // reversed, and chapter2.js says so out loud. The view has to be there
    // and it has to be flipped, or the line lands on an empty pane.
    const gl = MIRROR_WINDOW_GLASS;
    this.add.image(gl.x, gl.y, 'street')
      .setOrigin(0, 0).setDisplaySize(gl.w, gl.h).setDepth(4)
      .setFlipX(true).setTint(0x7d86a0);

    // Colder glass than Act 1's.
    this.add.rectangle(gl.x, gl.y, gl.w, gl.h, 0x1a2338, 0.35)
      .setOrigin(0, 0).setDepth(5);

    // The roof comes down on the opposite side too.
    const slope = this.add.graphics().setDepth(6);
    slope.fillStyle(MIRROR_ATTIC_SLOPE.fill, MIRROR_ATTIC_SLOPE.alpha);
    const pts = MIRROR_ATTIC_SLOPE.points;
    slope.fillPoints([
      { x: pts[0], y: pts[1] }, { x: pts[2], y: pts[3] }, { x: pts[4], y: pts[5] },
    ], true);
    slope.lineStyle(4, MIRROR_ATTIC_SLOPE.beamColor, 0.85);
    slope.lineBetween(pts[2], pts[3], pts[4], pts[5]);

    MIRROR_RUGS.forEach((r, i) => {
      const [px, py, pw, ph] = r.px;
      const key = cropPixels(this, `d_rug_${i}`, r.sheet, px, py, pw, ph);
      this.add.image(r.x, r.y, key)
        .setOrigin(0, 0).setScale((r.scale || 1) * ZOOM).setDepth(2)
        .setTint(0x55555f).setFlipX(true);
    });

    this.solids = this.physics.add.staticGroup();

    MIRROR_BEDROOM.forEach((f, i) => {
      const [sx, sy, sw, sh] = f.px;
      const key = cropPixels(this, `d_furn_${i}`, f.sheet, sx, sy, sw, sh);

      // Nudged a few pixels and a fraction of a degree out of true. Copied
      // from a photograph, not remembered.
      const jitterX = ((i * 37) % 7) - 3;
      const jitterY = ((i * 53) % 5) - 2;
      const img = this.add.image(f.x + jitterX, f.y + jitterY, key)
        .setOrigin(0, 0).setScale(ZOOM).setDepth(10 + f.y + sh * ZOOM)
        .setTint(0x4e4e5c);
      // Reflected, not just relocated — the piece itself faces the other way.
      if (f.flipX) img.setFlipX(true);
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
    this.add.image(MIRROR_DOOR_POS.x, MIRROR_DOOR_POS.y, dn)
      .setOrigin(0, 0).setScale(ZOOM).setDepth(9).setTint(0x3e3e4a).setFlipX(true);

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

    this.player = this.physics.add.sprite(ROOM_W - 90, 400, 'chichi_idle', ROW.down * COLS);
    this.player.setScale(ZOOM * 0.85).setOrigin(0.5, 0.85);
    this.player.body.setSize(22, 16);
    this.player.body.setOffset(21, 44);
    this.player.setCollideWorldBounds(true);
    this.facing = 'down';
    this.player.anims.play('idle_down');
    this.physics.add.collider(this.player, this.solids);

    this.playerLabel = this.add.text(ROOM_W - 90, 406, 'Chichi', {
      fontFamily: 'monospace', fontSize: '11px', color: '#ff9ecd',
    }).setOrigin(0.5, 0).setDepth(9999);
  }

  /**
   * Mirror Chichi. Her own sprite, untinted — that is the point. She is not a
   * monster and must never be lit like one; she is Chichi, warmer, standing
   * on the wrong side of the room.
   *
   * She faces away until revealMirrorChichi() turns her round.
   */
  buildMirrorChichi() {
    this.mirrorChichi = this.add
      .sprite(MIRROR_CHICHI_SPOT.x, MIRROR_CHICHI_SPOT.y, 'chichi_idle', ROW.up * COLS)
      .setScale(ZOOM * 0.85).setOrigin(0.5, 0.85)
      .setDepth(400).setVisible(false);
    this.mirrorChichiLabel = this.add.text(
      MIRROR_CHICHI_SPOT.x, MIRROR_CHICHI_SPOT.y + 6, '???', {
        fontFamily: 'monospace', fontSize: '11px', color: '#ff9ecd',
      },
    ).setOrigin(0.5, 0).setDepth(9999).setVisible(false);
  }

  /** Him. Her own spritesheet for now — a placeholder, and a fitting one. */
  buildNienie() {
    this.nienie = this.add.sprite(NIENIE_ENTRY.x, NIENIE_ENTRY.y, 'chichi_idle', ROW.left * COLS)
      .setScale(ZOOM * 0.9).setOrigin(0.5, 0.85)
      .setTint(0x9fe6c4).setDepth(400).setVisible(false);
    this.nienieLabel = this.add.text(NIENIE_ENTRY.x, NIENIE_ENTRY.y + 6, 'Nienie', {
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

  /**
   * She turns around, and the room comes up with her.
   *
   * The light is hers, not his — script.md has her "standing where the light
   * is best" before Chichi ever notices her. The dark pulling back is her
   * being seen, not a rescue.
   */
  revealMirrorChichi() {
    this.mirrorChichi.setVisible(true).setAlpha(0);
    this.tweens.add({ targets: this.mirrorChichi, alpha: 1, duration: 700 });

    // Facing away, then round. A beat of back-of-head first sells the turn.
    this.time.delayedCall(700, () => {
      this.mirrorChichi.setFrame(ROW.down * COLS);
      this.mirrorChichiLabel.setVisible(true).setAlpha(0);
      this.tweens.add({ targets: this.mirrorChichiLabel, alpha: 1, duration: 400 });
    });

    this.tweens.add({ targets: this, lightScale: 3.4, duration: 2400, ease: 'Sine.easeOut' });
    this.tweens.add({ targets: this.darkness, alpha: 0.55, duration: 2400, ease: 'Sine.easeOut' });
  }

  /** Once she knows the name, the tag stops saying ???. */
  nameMirrorChichi() {
    this.mirrorChichiLabel.setText('Chichi');
  }

  /**
   * He arrives at the moment she steps toward the bed. A hard interrupt —
   * no fade, he is simply there and already shouting.
   */
  nienieArrives() {
    this.nienie.setVisible(true).setAlpha(1);
    this.nienieLabel.setVisible(true).setAlpha(1);
    // He came through the door at speed and stops short.
    this.nienie.setPosition(NIENIE_ENTRY.x + 40, NIENIE_ENTRY.y);
    this.tweens.add({
      targets: this.nienie, x: NIENIE_ENTRY.x, duration: 260, ease: 'Quad.easeOut',
    });
    this.cameras.main.shake(220, 0.006);
  }

  /**
   * The chase. She doesn't run — she walks, and she is always closer than she
   * should be (script.md §2.4).
   */
  mirrorChichiAdvances() {
    if (!this.mirrorChichi.visible) return;
    this.tweens.add({
      targets: this.mirrorChichi,
      x: this.player.x, y: this.player.y - 40,
      duration: 5200, ease: 'Linear',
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
    // Derived from the shared layout, never hardcoded — these drifted out of
    // range the moment the room was resized.
    const byId = Object.fromEntries(MIRROR_SPOTS.map((sp) => [sp.id, spotCentre(sp)]));
    const rectOf = Object.fromEntries(MIRROR_SPOTS.map((sp) => [sp.id, [sp.x, sp.y, sp.w, sp.h]]));
    const spots = [];

    if (world.mirrorChichiVisible) {
      spots.push({
        id: 'mirrorChichi', label: 'Talk to her',
        c: { x: this.mirrorChichi.x, y: this.mirrorChichi.y },
      });
    }
    if (world.exitOpen) {
      spots.push({ id: 'exit', label: 'Go', c: { x: EXIT_DOOR.x + 22, y: EXIT_DOOR.y + 80 } });
    }
    if (world.canExamine) {
      spots.push(
        // The three tells, in script.md's order of subtlety. The mirror is
        // the wardrobe's mirrored door — the room has no separate mirror.
        { id: 'ex_desk', label: 'The desk', c: byId.table, rect: rectOf.table },
        { id: 'ex_window', label: 'The window', c: { x: MIRROR_WINDOW_GLASS.x + 40, y: 60 } },
        { id: 'ex_mirror', label: 'The wardrobe mirror', c: byId.wardrobe, rect: rectOf.wardrobe },
        { id: 'ex_bed', label: 'The bed', c: byId.bed, rect: rectOf.bed },
      );
    }
    if (world.offerOpen) {
      // Never disabled once offered. No timer, no confirmation, no red glow —
      // it has to keep feeling like a rest. See script.md §2.3.
      spots.push({ id: 'lieDown', label: 'Lie down', c: byId.bed, rect: rectOf.bed });
    }

    this.grid.update(this.player, this.facing, false);
    const best = this.grid.pick(spots);
    this.grid.update(this.player, this.facing, !!best);
    if (best?.id !== this.nearSpot?.id) {
      this.nearSpot = best;
      this.bridge.onNearChange(best ? { id: best.id, label: best.label } : null);
    }
  }
}
