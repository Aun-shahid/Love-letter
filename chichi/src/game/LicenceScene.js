/**
 * LicenceScene — Act 6. A French centre d'examen, from the inside.
 *
 * WHAT IT HAS TO BE
 * The most ordinary room in the game. Every other space here is painted, lit
 * from somewhere impossible, or made out of somebody's memory of a room. This
 * one is lino, strip lighting and stacking chairs, and it is the only room in
 * the whole night that is exactly what it appears to be.
 *
 * So: NO atmosphere effects. No darkness layer, no vignette, no warm rim light,
 * no dust motes. Every previous scene earns its mood with those and this one
 * earns its mood by refusing them. If it looks a bit flat and municipal on the
 * screenshot, it is working.
 *
 * TWO THINGS TO INTERACT WITH
 *   the terminal   sit the code de la route
 *   the door       out to the car park, once she has passed
 * The door is offered from the start and REFUSES rather than hiding, because a
 * door that is not there is a puzzle and a door that says "not yet" is a
 * waiting room.
 */

import BaseScene, { cropPixels } from './BaseScene';
import {
  ZOOM, TILE, WALL_H, VIEW_W, VIEW_H, ROW, SHEET_COLS, PLAYER_SCALE,
} from './world';
import { WALL_TILE, DOOR_NORMAL } from '../data/roomLayouts';

const T = 32;

/** Lino. Pale, slightly green, and laid in squares you could count. */
const FLOOR_TILE = { sheet: 'lpc', px: [12 * T, 53 * T, T, T] };

/** Depths: everything sorts by its own base y, like every other act. */
const D_FLOOR = 0;
const D_WALL_ART = 5;
const D_PROP = 10;      // + base y

/** Where the terminal desk stands. She sits at this to take the test. */
const TERMINAL = { x: 404, y: 250, w: 92, h: 62 };

/**
 * The desk sprite is 46x38 source pixels drawn at DESK_SCALE with its base at
 * TERMINAL.y + 34. Its FLAT TOP is only the first 17 of those 38 rows; the rest
 * is drawer front and legs. Anything meant to stand ON the desk has to have its
 * feet on that surface, so the number is derived rather than eyeballed.
 */
const DESK_SCALE = ZOOM * 1.4;
const DESK_TOP = (250 + 34) - 38 * DESK_SCALE + 17 * DESK_SCALE;

/** Her seat, and where she gets up to. */
const CHAIR_AT = { x: 404, y: 300 };
const STAND_AT = { x: 404, y: 322 };

/** Where he waits. In front of the board, because he was teaching from it. */
const INSTRUCTOR = { x: 214, y: 244 };

/**
 * Solved, not guessed — see tools/build_instructor.py. Keeps his feet on the
 * same line when the 64px idle swaps for the 192px whip.
 */
const WHIP_ORIGIN_Y = 0.6167;

/** The way out. */
const DOOR = { x: 74, y: 72 };

/** Waiting-room chairs, in a row along the wall. The row is the joke. */
const CHAIRS = [
  { x: 118, y: 322 }, { x: 168, y: 322 }, { x: 218, y: 322 },
  { x: 268, y: 322 }, { x: 318, y: 322 },
];

export default class LicenceScene extends BaseScene {
  constructor() {
    super('Licence', {
      worldW: VIEW_W,
      worldH: VIEW_H,
      wallH: WALL_H,
      spawn: { x: 120, y: 200, facing: 'down' },
      follow: false,
      // Cool green, to match the terminal and the exit sign. Every other act
      // uses a warm cursor; this room has no warm light in it to borrow from.
      grid: { color: 0xbfe6d2 },
    });
  }

  preload() {
    const a = this.assets;
    this.load.image('lpc', a.lpc);
    this.load.image('mem', a.mem);
    this.load.image('memwalls', a.memwalls);
    this.load.spritesheet('chichi_walk', a.walk, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('chichi_idle', a.idle, { frameWidth: 64, frameHeight: 64 });
    // Same 13x4 LPC layout as the others. Act 1 uses one static frame of this
    // to sit her up in bed; here it puts her in the chair. See sitAtDesk().
    this.load.spritesheet('chichi_sit', a.sit, { frameWidth: 64, frameHeight: 64 });
    // The instructor. Idle is the usual 64; the whip is 192, because the lash
    // leaves the body box entirely — see whipCrack().
    this.load.spritesheet('inst_idle', a.instructorIdle, { frameWidth: 64, frameHeight: 64 });
    this.load.spritesheet('inst_whip', a.instructorWhip, { frameWidth: 192, frameHeight: 192 });
  }

  buildWorld() {
    this.buildRoom();
    this.buildFurniture();
    this.buildTerminal();
    this.buildDoor();
    this.buildInstructor();
  }

  /* ---------------------------------------------------------------- */
  /* The instructor                                                    */
  /* ---------------------------------------------------------------- */

  /**
   * He stands in front of the blackboard and does not move all act.
   *
   * TWO SPRITES, ONE MAN. The idle frames are 64px and the whip frames are
   * 192px, because the lash swings a full body-length clear of him. A single
   * sprite cannot change frame size, so there are two, stacked in the same
   * place, and exactly one is visible at a time.
   *
   * The origins differ for the same reason, and the whip's is MEASURED rather
   * than guessed: tools/build_instructor.py finds the lowest opaque pixel in
   * each sheet and solves for the origin that keeps his feet on the same floor
   * tile. Eyeballing it makes him hop six inches the instant he draws.
   */
  buildInstructor() {
    const mk = (key, sheet, cols, count, rate, repeat = -1) => {
      if (this.anims.exists(key)) return;
      this.anims.create({
        key,
        frames: this.anims.generateFrameNumbers(sheet, {
          start: ROW.down * cols, end: ROW.down * cols + count - 1,
        }),
        frameRate: rate,
        repeat,
      });
    };
    mk('inst_idle_down', 'inst_idle', 2, 2, 1.4);
    mk('inst_whip_down', 'inst_whip', 8, 8, 12, 0);

    this.instructor = this.add.sprite(INSTRUCTOR.x, INSTRUCTOR.y, 'inst_idle')
      .setOrigin(0.5, 0.85).setScale(PLAYER_SCALE)
      .setDepth(D_PROP + INSTRUCTOR.y);
    this.instructor.anims.play('inst_idle_down');

    this.instructorWhip = this.add.sprite(INSTRUCTOR.x, INSTRUCTOR.y, 'inst_whip')
      .setOrigin(0.5, WHIP_ORIGIN_Y).setScale(PLAYER_SCALE)
      .setDepth(D_PROP + INSTRUCTOR.y)
      .setVisible(false);

    this.add.text(INSTRUCTOR.x, INSTRUCTOR.y + 6, 'Instructeur', {
      fontFamily: 'monospace', fontSize: '11px', color: '#d8bb84',
    }).setOrigin(0.5, 0).setDepth(9999);

    // He is a person, not scenery. She walks around him.
    this.blockRect(INSTRUCTOR.x - 15, INSTRUCTOR.y - 14, 30, 18);
  }

  /**
   * He cracks it once, at nothing.
   *
   * Returns a promise so the act can hold the dialogue until the lash lands
   * rather than guessing at a delay.
   */
  whipCrack() {
    return new Promise((resolve) => {
      this.instructor.setVisible(false);
      this.instructorWhip.setVisible(true);
      this.instructorWhip.anims.play('inst_whip_down');
      this.instructorWhip.once('animationcomplete', () => {
        this.instructorWhip.setVisible(false);
        this.instructor.setVisible(true);
        this.instructor.anims.play('inst_idle_down');
        resolve();
      });
    });
  }

  /* ---------------------------------------------------------------- */

  buildRoom() {
    cropPixels(this, 'lic_wall', WALL_TILE.sheet, ...WALL_TILE.px);
    cropPixels(this, 'lic_floor', FLOOR_TILE.sheet, ...FLOOR_TILE.px);

    this.add.tileSprite(0, 0, VIEW_W, WALL_H, 'lic_wall')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(D_FLOOR)
      .setTint(0xd8dcd2);
    this.add.tileSprite(0, WALL_H, VIEW_W, VIEW_H - WALL_H, 'lic_floor')
      .setOrigin(0, 0).setTileScale(ZOOM, ZOOM).setDepth(D_FLOOR)
      .setTint(0xc9cfc6);

    // Skirting. A hard line where wall meets floor — no soft gradient, because
    // this room has never been lit by anything but a tube in the ceiling.
    const g = this.add.graphics().setDepth(1);
    g.fillStyle(0x8f978c, 1);
    g.fillRect(0, WALL_H - 5, VIEW_W, 5);
    g.fillStyle(0x000000, 0.10);
    g.fillRect(0, WALL_H, VIEW_W, 7);

    this.buildPosters();

    // The wall is solid.
    const wall = this.add.rectangle(0, 0, VIEW_W, WALL_H - 2).setOrigin(0, 0);
    this.physics.add.existing(wall, true);
    this.solids.add(wall);
    wall.setVisible(false);
  }

  /**
   * Laminated posters, curling at one corner — chapter6 opens on one, so it has
   * to actually be there. Drawn rather than cropped: there is no poster in any
   * sheet we ship, and a rectangle with a stripe reads as exactly this from a
   * metre away, which is the only distance she is ever at.
   */
  buildPosters() {
    this.buildBoard();

    const g = this.add.graphics().setDepth(D_WALL_ART);
    // Pushed right to make room for the board. Two, not three — a wall with a
    // blackboard on it does not also need to be papered.
    const posters = [
      { x: 432, y: 34, w: 58, h: 78, tint: 0xf2efe4, bar: 0xc23b3b },
      { x: 508, y: 42, w: 54, h: 68, tint: 0xe9eef2, bar: 0x2f6ea8 },
    ];
    for (const p of posters) {
      g.fillStyle(0x000000, 0.16);
      g.fillRect(p.x + 3, p.y + 4, p.w, p.h);
      g.fillStyle(p.tint, 1);
      g.fillRect(p.x, p.y, p.w, p.h);
      g.fillStyle(p.bar, 1);
      g.fillRect(p.x, p.y, p.w, 13);
      g.fillStyle(0x9aa39a, 1);
      for (let i = 0; i < 4; i += 1) {
        g.fillRect(p.x + 7, p.y + 26 + i * 11, p.w - 14 - (i % 2) * 10, 3);
      }
    }

    // A clock, because every waiting room has one and it is always slightly off.
    const c = this.add.graphics().setDepth(D_WALL_ART);
    c.fillStyle(0xf4f4ee, 1); c.fillCircle(390, 60, 18);
    c.lineStyle(2, 0x5c6058, 1); c.strokeCircle(390, 60, 18);
    c.lineStyle(2, 0x2c2f2a, 1);
    c.beginPath(); c.moveTo(390, 60); c.lineTo(390, 50); c.strokePath();
    c.beginPath(); c.moveTo(390, 60); c.lineTo(398, 64); c.strokePath();
  }

  /**
   * The blackboard, with the last lesson still on it.
   *
   * What is chalked up there is not decoration: it is priorité à droite, drawn
   * as the junction and named underneath, which is one of the things the exam
   * on the other side of the room is about to ask her. Somebody taught this in
   * here an hour ago and did not wipe it off. That is the whole character of
   * the building — it is not withholding anything, it just expects you to have
   * been paying attention.
   */
  buildBoard() {
    const X = 148;
    const Y = 26;
    const W = 196;
    const H = 96;

    const g = this.add.graphics().setDepth(D_WALL_ART);

    g.fillStyle(0x000000, 0.16);
    g.fillRect(X + 4, Y + 5, W, H);

    // Frame, then the slate. Not black — a real board is a dull green-grey and
    // reads as chalk-worn rather than as a hole in the wall.
    g.fillStyle(0x6b5638, 1);
    g.fillRect(X, Y, W, H);
    g.fillStyle(0x2f3a33, 1);
    g.fillRect(X + 6, Y + 6, W - 12, H - 12);

    // Ghosts of a hundred wipes.
    g.fillStyle(0x3c4841, 0.55);
    g.fillEllipse(X + 62, Y + 42, 92, 34);
    g.fillEllipse(X + 140, Y + 66, 76, 28);

    // The junction: a crossroads, with the arm that has priority marked.
    const cx = X + 52;
    const cy = Y + 44;
    g.lineStyle(2, 0xdcd8c8, 0.85);
    g.beginPath(); g.moveTo(cx - 30, cy); g.lineTo(cx + 30, cy); g.strokePath();
    g.beginPath(); g.moveTo(cx, cy - 26); g.lineTo(cx, cy + 26); g.strokePath();
    // the car coming from the right, and the arrow saying it goes first
    g.fillStyle(0xdcd8c8, 0.9);
    g.fillRect(cx + 16, cy - 7, 11, 6);
    g.lineStyle(2, 0xdcd8c8, 0.9);
    g.beginPath(); g.moveTo(cx + 14, cy - 4); g.lineTo(cx + 4, cy - 4); g.strokePath();
    g.beginPath(); g.moveTo(cx + 8, cy - 8); g.lineTo(cx + 3, cy - 4); g.lineTo(cx + 8, cy); g.strokePath();

    // Chalk, in the one font this project already uses everywhere.
    this.add.text(X + 96, Y + 22, 'PRIORITÉ\nÀ DROITE', {
      fontFamily: 'monospace', fontSize: '13px', color: '#ded9c6',
      align: 'left', lineSpacing: 3,
    }).setOrigin(0, 0).setDepth(D_WALL_ART + 1).setAlpha(0.88);

    this.add.text(X + 96, Y + 62, 'à droite = elle passe', {
      fontFamily: 'monospace', fontSize: '9px', color: '#c9c4b0',
    }).setOrigin(0, 0).setDepth(D_WALL_ART + 1).setAlpha(0.7);

    // Chalk tray, with a stub of chalk on it.
    g.fillStyle(0x5c4a30, 1);
    g.fillRect(X + 4, Y + H - 4, W - 8, 5);
    g.fillStyle(0xe8e4d4, 1);
    g.fillRect(X + 28, Y + H - 6, 12, 3);
  }

  buildFurniture() {
    // Stacking chairs. mem-midcentury's office chair, tinted institutional grey
    // and lined up. The row of them is doing all the work here.
    const chair = cropPixels(this, 'lic_chair', 'mem', 70, 152, 36, 39);
    for (const c of CHAIRS) {
      this.add.image(c.x, c.y, chair)
        .setOrigin(0.5, 1).setScale(ZOOM * 0.92).setDepth(D_PROP + c.y)
        .setTint(0x8e9aa2);
    }

    // A plant nobody waters.
    const plant = cropPixels(this, 'lic_plant', 'mem', 416, 299, 31, 53);
    this.add.image(612, 300, plant)
      .setOrigin(0.5, 1).setScale(ZOOM).setDepth(D_PROP + 300)
      .setTint(0xa8b49c);

    // The counter nobody is behind.
    const counter = cropPixels(this, 'lic_counter', 'mem', 65, 217, 46, 38);
    this.add.image(560, 214, counter)
      .setOrigin(0.5, 1).setScale(ZOOM * 1.25).setDepth(D_PROP + 214)
      .setTint(0xb3a891);
    this.blockRect(516, 176, 88, 42);
  }

  /**
   * The terminal. A desk, a chair, and a beige box with a green screen.
   *
   * The monitor is drawn rather than cropped because nothing we ship has a CRT
   * in it, and because this object needs to match "The Screen" in the dialogue —
   * institutional green on grey, the one voice in the game with no feelings
   * about her at all.
   */
  buildTerminal() {
    const deskBase = TERMINAL.y + 34;                      // 284
    const desk = cropPixels(this, 'lic_desk', 'mem', 1, 217, 46, 38);
    this.add.image(TERMINAL.x, deskBase, desk)
      .setOrigin(0.5, 1).setScale(DESK_SCALE).setDepth(D_PROP + deskBase)
      .setTint(0xb9ae97);

    /*
     * THE MONITOR STANDS ON THE DESK, and the number that makes that true is
     * DESK_TOP.
     *
     * The desk sprite is drawn from slightly above, so its flat top is only the
     * upper 17 of its 38 source rows — everything below that is the drawer front
     * and the legs. The monitor used to be centred on the desk's MIDDLE, which
     * put its base a third of the way down the drawers, and a screen with its
     * feet inside a drawer reads as floating in front of the desk rather than
     * sitting on it.
     *
     * It is also about half the size it was. A CRT that fills most of the desk
     * is a CRT nobody could sit at.
     */
    const mx = TERMINAL.x;
    const base = DESK_TOP;                                 // where its feet land

    const g = this.add.graphics().setDepth(D_PROP + deskBase + 1);

    // Contact shadow ON the desk top, not on the floor.
    g.fillStyle(0x000000, 0.2);
    g.fillEllipse(mx, base - 1, 40, 7);

    // Stand, then the beige box.
    g.fillStyle(0xb9b09a, 1);
    g.fillRect(mx - 5, base - 7, 10, 6);
    g.fillRoundedRect(mx - 12, base - 3, 24, 4, 2);

    g.fillStyle(0xcfc7b2, 1);
    g.fillRoundedRect(mx - 17, base - 33, 34, 28, 3);

    // The screen.
    g.fillStyle(0x1b241f, 1);
    g.fillRoundedRect(mx - 14, base - 30, 28, 21, 2);
    g.fillStyle(0x2c4a38, 1);
    g.fillRoundedRect(mx - 12.5, base - 28.5, 25, 18, 2);

    // A few lines of green text that never change.
    g.fillStyle(0x8fbf9f, 1);
    for (let i = 0; i < 3; i += 1) {
      g.fillRect(mx - 9, base - 25 + i * 5, [15, 9, 17][i], 1.6);
    }

    this.terminalGlow = this.add.rectangle(mx, base - 19, 29, 22, 0x8fbf9f, 0.14)
      .setDepth(D_PROP + deskBase + 2);
    this.tweens.add({
      targets: this.terminalGlow,
      fillAlpha: { from: 0.06, to: 0.2 },
      duration: 1900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    /*
     * The chair she sits in, tucked under the near edge of the desk.
     *
     * Depth is one BELOW where she will be, so that when she sits she is drawn
     * in front of it. The sprite is an office chair seen from the front, so
     * with her back to us the backrest reads as the far side of the seat, which
     * is what you want and is why the chair is not simply drawn on top.
     */
    const chair = cropPixels(this, 'lic_deskchair', 'mem', 6, 139, 36, 51);
    this.add.image(TERMINAL.x, CHAIR_AT.y + 16, chair)
      .setOrigin(0.5, 1).setScale(ZOOM * 0.95)
      .setDepth(D_PROP + CHAIR_AT.y - 2)
      .setTint(0x8a8f97);

    // Only the desk blocks. The chair must not, or she cannot stand where she
    // has to stand to be offered it.
    this.blockRect(TERMINAL.x - 46, TERMINAL.y - 4, 92, 40);
  }

  /* ---------------------------------------------------------------- */
  /* Sitting                                                           */
  /* ---------------------------------------------------------------- */

  /**
   * Put her in the chair, facing the screen.
   *
   * ⚠️ `cutscene` is not optional. BaseScene.update() replays `idle_${facing}`
   * on the player EVERY frame while frozen, which would overwrite this static
   * texture on the very next tick — the trap its own header warns about. The
   * cutscene flag is the documented way to take the sprite off the input path.
   */
  sitAtDesk() {
    this.cutscene = true;
    this.facing = 'up';
    this.player.anims.stop();
    this.player.setPosition(CHAIR_AT.x, CHAIR_AT.y);
    this.player.setTexture('chichi_sit', ROW.up * SHEET_COLS + 2);
    this.player.body.setVelocity(0, 0);
  }

  /** Out of the chair and back on her feet, clear of the desk. */
  standUp() {
    if (!this.cutscene) return;
    this.cutscene = false;
    this.facing = 'down';
    this.player.setPosition(STAND_AT.x, STAND_AT.y);
    this.player.anims.play('idle_down', true);
  }

  buildDoor() {
    const d = cropPixels(this, 'lic_door', DOOR_NORMAL.sheet, ...DOOR_NORMAL.px);
    this.doorImg = this.add.image(DOOR.x, DOOR.y, d)
      .setOrigin(0, 0).setScale(ZOOM).setDepth(D_WALL_ART)
      .setTint(0xa9a396);

    // A sign over it. Green, like every French exit sign.
    const g = this.add.graphics().setDepth(D_WALL_ART + 1);
    g.fillStyle(0x2f7a4a, 1);
    g.fillRect(DOOR.x - 4, DOOR.y - 17, DOOR_NORMAL.px[2] * ZOOM + 8, 13);
    g.fillStyle(0xdfeee4, 1);
    g.fillRect(DOOR.x + 6, DOOR.y - 13, 12, 5);
    g.fillRect(DOOR.x + 24, DOOR.y - 13, 14, 5);
  }

  /** A static, invisible body. Used for anything she should walk around. */
  blockRect(x, y, w, h) {
    const r = this.add.rectangle(x, y, w, h).setOrigin(0, 0);
    this.physics.add.existing(r, true);
    this.solids.add(r);
    r.setVisible(false);
    return r;
  }

  /* ---------------------------------------------------------------- */

  /**
   * Every label states where she is in the act, so pressing E is never a
   * gamble. The act's order — talk to him, sit the code, talk to him again — is
   * enforced here rather than by hiding things: an object that refuses tells
   * you there is an order, an object that vanishes tells you nothing.
   *
   * @param {object} world { met:boolean, passed:boolean, debriefed:boolean }
   */
  interactables(world) {
    const doorH = DOOR_NORMAL.px[3] * ZOOM;

    const instructorLabel = () => {
      if (!world.met) return 'Talk to the instructor';
      if (world.passed && !world.debriefed) return 'Tell him';
      if (world.passed) return 'The instructor';
      return 'Ask him again';
    };

    return [
      {
        id: 'instructor',
        label: instructorLabel(),
        c: { x: INSTRUCTOR.x, y: INSTRUCTOR.y },
        rect: [INSTRUCTOR.x - 22, INSTRUCTOR.y - 30, 44, 30 + TILE],
      },
      {
        id: 'terminal',
        label: (() => {
          if (!world.met) return 'The terminal (he has not called you yet)';
          if (world.passed) return 'The terminal. You are done with it.';
          return 'Sit the code';
        })(),
        c: { x: TERMINAL.x, y: TERMINAL.y + 20 },
        rect: [TERMINAL.x - 46, TERMINAL.y - 4, 92, 44 + TILE],
      },
      {
        id: 'exit',
        label: world.debriefed ? 'Out to the car park' : 'The way out (not yet)',
        c: { x: DOOR.x + 22, y: DOOR.y + doorH },
        rect: [DOOR.x, DOOR.y, DOOR_NORMAL.px[2] * ZOOM, doorH + TILE],
      },
    ];
  }
}
