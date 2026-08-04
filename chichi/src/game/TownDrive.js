/**
 * TownDrive — Act 7's town as a free-drive, chase-cam world.
 *
 * WHY THE RAIL DIED
 * RoadRenderer projects ONE segmented road; a junction there is a painting of
 * a road, and paintings cannot be turned onto. The complaint "I can't
 * actually make the turn" is unanswerable on a rail. This renderer is the
 * answer: MODE-7 — the SNES driving-game projection. The whole town is
 * painted onto one big ground canvas (roads, verges, zebra, the lot), the
 * camera flies behind the car, and every screen row samples the ground plane
 * in perspective. A road painted on the ground is a road you can take, so
 * the school street, the loop road up to Colony House and the barn track are
 * simply THERE, drivable, no tricks.
 *
 * THE CAR is a bicycle model with tyre slip: heading (where the nose points)
 * and travel direction (where the car actually goes) are separate, and the
 * travel direction chases the heading at a grip-limited rate. Full lock plus
 * throttle overwhelms the grip — the back end hangs out and she can hold a
 * donut. Slip beyond a threshold stamps tyre marks INTO the ground canvas,
 * so the donut leaves its circle on the tarmac permanently: the world
 * remembering what she did to it is the entire theme of the game, and here
 * it costs two fillRects.
 *
 * EVERYTHING STANDING is a billboard: the baked Kenney buildings (houses,
 * school, post office), and the bespoke landmarks baked at boot from the
 * same draw functions RoadRenderer uses (SPRITES import) — one art source.
 * The forest is a treeline of overlapping pine billboards placed until it is
 * visually SOLID, and physically solid too: outside the map's clearings the
 * world simply does not let her pass.
 *
 * THE TRAP is unchanged in spirit: driving out either end of the main road
 * delivers her to the other end, behind the treeline. Each arrival at the
 * town fires onTown(pass); after the third, the road answers back with the
 * white camper. See update()'s trap section.
 */

import {
  TOWN_W, TOWN_H, ROAD, SPAWN, EXIT_N, EXIT_S, TOWN_ZONE, BUILDINGS,
  SIDE_ROADS, HILL, STAR_MAGIC, BUS, PLAYGROUND, GRAVEYARD, PONDS,
  DEAD_CAMPERS, FALLEN_TREES, SIGNS, CLEARINGS, FIELDS, LOOP_ROADS,
  DOG_AREA, CAVE,
} from '../data/townMap';
import { SPRITES } from './RoadRenderer';

const WIDTH = 680;
const HEIGHT = 470;

/* --------------------------------------------------------------------------
   CAMERA — chase, slightly above, fixed pitch. f is the focal length in px.
   -------------------------------------------------------------------------- */
const HORIZON = Math.round(HEIGHT * 0.40);
const CAM_H = 130;
const CAM_BACK = 190;          // how far the camera trails the car
const F = 300;
const NEAR = 40;
const FAR = 2600;

/* --------------------------------------------------------------------------
   THE CAR — bicycle model with slip. Tuned so full lock + throttle at low
   speed holds a donut of roughly three car lengths.
   -------------------------------------------------------------------------- */
const CAR = {
  accel: 300,
  brake: 460,
  drag: 0.9,                   // per-second proportional
  rolling: 26,                 // flat px/s^2
  maxFwd: 430,
  maxRev: -140,
  lockMax: 0.68,               // rad, front wheel angle at full lock
  lockRate: 3.8,               // rad/s toward the requested lock
  wheelbase: 60,               // px — short on purpose; tight town car
  grip: 5.2,                   // how fast travel direction chases heading
  driftGrip: 1.6,              // grip while sliding (throttle + big yaw)
  scrub: 1.15,                 // speed bled by steered tyres — tightens donuts
  offRoadDrag: 1.6,
};

const STEP = 1 / 60;

const COLORS = {
  SKY_TOP: '#7e8b98',
  SKY_BOTTOM: '#c2c7c5',
  RIDGE: '#5d7060',
  FOGLINE: 'rgba(178,186,182,0.65)',
  GRASS: '#5d7a52',
  GRASS_DARK: '#54704b',
  ASPHALT: '#55565c',
  ASPHALT_EDGE: '#494a50',
  DIRT: '#7a6a52',
  LINE: '#e8e6dc',
  WATER: '#4a6a72',
  WATER_LIT: '#5d8088',
  HILL: '#6a8a5c',
  HILL_TOP: '#76965f',
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

/** Deterministic scatter — same town every run. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export default class TownDrive {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object}   opts
   * @param {function} opts.onTown    (pass) 1-based, each arrival at the town
   * @param {function} opts.onCrash   the camper found her
   * @param {function} opts.onTick    ({ speedKmh, odoKm }) ~10/s
   * @param {object}   opts.carImages { straight, left, right }
   * @param {number}   opts.seed
   */
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.opts = opts;
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    this.rand = mulberry32(opts.seed ?? 906);

    this.paintGround();
    this.bakeBillboards();
    this.plantWorld();

    this.reset();

    this.onKey = this.onKey.bind(this);
    this.loop = this.loop.bind(this);
  }

  reset() {
    this.x = SPAWN.x;
    this.y = SPAWN.y;
    this.heading = SPAWN.heading;
    this.travel = SPAWN.heading;   // where the velocity points; lags heading
    this.speed = 0;
    this.lock = 0;                 // current front-wheel angle
    this.camX = this.x - Math.cos(this.heading) * CAM_BACK;
    this.camY = this.y - Math.sin(this.heading) * CAM_BACK;
    this.camHeading = this.heading;
    this.odometer = 0;
    this.pass = 0;
    this.inZone = false;
    this.camper = null;
    this.crashT = 0;
    this.state = 'driving';        // driving → crashing → done
    this.paused = false;
    this.keys = { up: false, down: false, left: false, right: false };
    this.accumulator = 0;
    this.lastFrame = 0;
    this.tickAccum = 0;
  }

  start() {
    window.addEventListener('keydown', this.onKey, { passive: false });
    window.addEventListener('keyup', this.onKey, { passive: false });
    this.lastFrame = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('keyup', this.onKey);
  }

  setPaused(p) {
    this.paused = p;
    if (!p) this.keys = { up: false, down: false, left: false, right: false };
  }

  onKey(e) {
    const down = e.type === 'keydown';
    switch (e.key) {
      case 'ArrowUp': case 'w': case 'W': case 'z': case 'Z':
        this.keys.up = down; break;
      case 'ArrowDown': case 's': case 'S':
        this.keys.down = down; break;
      case 'ArrowLeft': case 'a': case 'A': case 'q': case 'Q':
        this.keys.left = down; break;
      case 'ArrowRight': case 'd': case 'D':
        this.keys.right = down; break;
      default: return;
    }
    if (e.key.startsWith('Arrow')) e.preventDefault();
  }

  /* ------------------------------------------------------------------ */
  /* The ground                                                          */
  /* ------------------------------------------------------------------ */

  /**
   * Paint the whole town once. This canvas IS the world: the mode-7 pass
   * samples it, the skid marks write into it, the minimap is a photo of it.
   */
  paintGround() {
    const g = document.createElement('canvas');
    g.width = TOWN_W;
    g.height = TOWN_H;
    const c = g.getContext('2d');

    // grass, mottled so motion is visible on it
    c.fillStyle = COLORS.GRASS;
    c.fillRect(0, 0, TOWN_W, TOWN_H);
    for (let i = 0; i < 5200; i += 1) {
      c.fillStyle = this.rand() < 0.5 ? COLORS.GRASS_DARK : '#628055';
      c.fillRect(this.rand() * TOWN_W, this.rand() * TOWN_H, 14 + this.rand() * 26, 8 + this.rand() * 16);
    }

    // the hill, before roads so the loop road paints over it
    c.fillStyle = COLORS.HILL;
    c.beginPath();
    c.ellipse(HILL.x + HILL.w / 2, HILL.y + HILL.h / 2, HILL.w / 2, HILL.h / 2, 0, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = COLORS.HILL_TOP;
    c.beginPath();
    c.ellipse(HILL.x + HILL.w / 2, HILL.y + HILL.h / 2 - 10, HILL.w * 0.38, HILL.h * 0.34, 0, 0, Math.PI * 2);
    c.fill();

    // ponds
    for (const p of PONDS) {
      c.fillStyle = '#4f5d50';
      c.beginPath(); c.ellipse(p.x, p.y + 4, p.rx + 10, p.ry + 8, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = COLORS.WATER;
      c.beginPath(); c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = COLORS.WATER_LIT;
      c.beginPath(); c.ellipse(p.x - p.rx * 0.15, p.y - p.ry * 0.2, p.rx * 0.6, p.ry * 0.5, 0, 0, Math.PI * 2); c.fill();
    }

    // FARMLAND. Tilled rows with headlands — the wilderness half of the
    // drive is countryside, and countryside is worked land, not just trees.
    for (const f of FIELDS) {
      c.fillStyle = '#7d6c50';
      c.fillRect(f.x, f.y, f.w, f.h);
      for (let ry = f.y + 10; ry < f.y + f.h - 10; ry += 16) {
        c.fillStyle = (ry / 16) % 2 < 1 ? '#8a7a5c' : '#70614a';
        c.fillRect(f.x + 8, ry, f.w - 16, 7);
      }
      // headland strip and a worn edge
      c.fillStyle = '#6a7a52';
      c.fillRect(f.x, f.y, f.w, 8);
      c.fillRect(f.x, f.y + f.h - 8, f.w, 8);
    }

    // graveyard dirt
    c.fillStyle = '#6d6152';
    c.beginPath(); c.ellipse(985, 2760, 200, 220, 0, 0, Math.PI * 2); c.fill();

    const road = (x1, y1, x2, y2, w, dirt) => {
      const horiz = y1 === y2;
      const diagonal = x1 !== x2 && y1 !== y2;
      // shoulder
      c.strokeStyle = dirt ? '#6a5a46' : COLORS.ASPHALT_EDGE;
      c.lineWidth = w + 14;
      c.lineCap = 'round';
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      // surface
      c.strokeStyle = dirt ? COLORS.DIRT : COLORS.ASPHALT;
      c.lineWidth = w;
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      if (!dirt && !diagonal) {
        // edge lines
        c.strokeStyle = 'rgba(232,230,220,0.55)';
        c.lineWidth = 3;
        const off = w / 2 - 5;
        const ox = horiz ? 0 : off;
        const oy = horiz ? off : 0;
        c.beginPath(); c.moveTo(x1 - ox, y1 - oy); c.lineTo(x2 - ox, y2 - oy); c.stroke();
        c.beginPath(); c.moveTo(x1 + ox, y1 + oy); c.lineTo(x2 + ox, y2 + oy); c.stroke();
        // centre dashes
        c.strokeStyle = COLORS.LINE;
        c.lineWidth = 4;
        c.setLineDash([26, 30]);
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        c.setLineDash([]);
      } else if (diagonal && !dirt) {
        // centre dashes only — the loop's charm is its curve, not its paint
        c.strokeStyle = COLORS.LINE;
        c.lineWidth = 4;
        c.setLineDash([26, 30]);
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
        c.setLineDash([]);
      } else if (!diagonal) {
        // wheel ruts
        c.strokeStyle = 'rgba(90,76,58,0.8)';
        c.lineWidth = 6;
        const off = w * 0.22;
        const ox = horiz ? 0 : off;
        const oy = horiz ? off : 0;
        c.beginPath(); c.moveTo(x1 - ox, y1 - oy); c.lineTo(x2 - ox, y2 - oy); c.stroke();
        c.beginPath(); c.moveTo(x1 + ox, y1 + oy); c.lineTo(x2 + ox, y2 + oy); c.stroke();
      }
    };

    for (const r of SIDE_ROADS) road(r.x1, r.y1, r.x2, r.y2, r.w, r.dirt);
    for (const r of LOOP_ROADS) road(r.x1, r.y1, r.x2, r.y2, r.w, false);
    road(ROAD.x, -80, ROAD.x, TOWN_H + 80, ROAD.w, false);

    // the dog area: a worn ring of ground at the end of the barn track
    c.fillStyle = '#6d6152';
    c.beginPath(); c.ellipse(DOG_AREA.x, DOG_AREA.y, 130, 100, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(90,76,58,0.9)';
    c.lineWidth = 8;
    c.beginPath(); c.ellipse(DOG_AREA.x, DOG_AREA.y, 90, 66, 0, 0, Math.PI * 2); c.stroke();

    // the cave path, walked not driven, winding SE to a dark mouth
    c.strokeStyle = 'rgba(122,106,82,0.85)';
    c.lineWidth = 16;
    c.beginPath();
    c.moveTo(DOG_AREA.x - 40, DOG_AREA.y + 80);
    c.quadraticCurveTo(2000, 2470, CAVE.x + 40, CAVE.y - 120);
    c.quadraticCurveTo(CAVE.x + 70, CAVE.y - 60, CAVE.x, CAVE.y);
    c.stroke();
    c.fillStyle = '#3a352e';
    c.beginPath(); c.ellipse(CAVE.x, CAVE.y + 6, 64, 40, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#14110d';
    c.beginPath(); c.ellipse(CAVE.x, CAVE.y, 42, 26, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#55504a';
    c.fillRect(CAVE.x - 66, CAVE.y - 18, 18, 14);
    c.fillRect(CAVE.x + 50, CAVE.y - 8, 16, 12);

    // asphalt speckle on the main road, for motion
    for (let i = 0; i < 1800; i += 1) {
      c.fillStyle = this.rand() < 0.5 ? 'rgba(0,0,0,0.10)' : 'rgba(255,255,255,0.05)';
      c.fillRect(ROAD.x - ROAD.w / 2 + this.rand() * ROAD.w, this.rand() * TOWN_H, 3 + this.rand() * 5, 3 + this.rand() * 5);
    }

    // the zebra by the playground, spanning the full carriageway
    c.fillStyle = COLORS.LINE;
    const zebraN = Math.floor((ROAD.w - 16) / 18);
    for (let i = 0; i < zebraN; i += 1) {
      c.fillRect(ROAD.x - ROAD.w / 2 + 10 + i * 18, 1720, 12, 52);
    }

    // yards under the yard-flagged buildings: worn grass aprons
    for (const b of BUILDINGS) {
      if (!b.yard) continue;
      c.fillStyle = 'rgba(120,110,80,0.30)';
      c.beginPath();
      c.ellipse(b.x + b.w / 2, b.y + 60, b.w * 0.72, 54, 0, 0, Math.PI * 2);
      c.fill();
    }

    // diner forecourt
    c.fillStyle = 'rgba(90,90,96,0.55)';
    c.fillRect(760, 1600, 320, 90);

    this.ground = g;
    this.gctx = c;


  }

  /* ------------------------------------------------------------------ */
  /* Billboards                                                          */
  /* ------------------------------------------------------------------ */

  /** Render a RoadRenderer sprite draw-fn into its own canvas, once. */
  bakeSprite(kind, wPx, spriteProps = {}) {
    const spec = SPRITES[kind];
    const h = Math.round(wPx * (spec.h / spec.w));
    const cv = document.createElement('canvas');
    cv.width = wPx;
    cv.height = h;
    const cx = cv.getContext('2d');
    cx.imageSmoothingEnabled = false;
    spec.draw(cx, 0, 0, wPx, h, { offset: 1, ...spriteProps });
    return cv;
  }

  bakeBillboards() {
    this.bill = {};
    const bake = (k, w, props) => { this.bill[k] = this.bakeSprite(k, w, props); };
    bake('diner', 360);
    bake('chapel', 240);
    bake('gasStation', 320);
    bake('colonyHouse', 420);
    bake('barn', 300);
    bake('starMagic', 300);
    bake('bus', 260);
    bake('camper', 220);
    bake('playground', 220);
    bake('fallenTree', 200);
    bake('parkedCar', 130);
    bake('pine', 110);
    this.bill.pineB = this.bakeSprite('pine', 84);   // smaller variant
    bake('sign50', 70);
    bake('kennel', 120);
    for (const sn of SIGNS) {
      if (sn.speed) continue;
      this.bill[`post_${sn.text}`] = this.bakeSprite('fingerpost', 170, { dir: sn.dir, text: sn.text });
    }

    // Eight views per building, baked by tools/build_town.py: view k is the
    // model seen from azimuth (facing + k*45deg). renderThings picks the one
    // the camera's bearing calls for, which is what stops buildings swivelling
    // to face the car.
    this.images = {};
    for (const key of ['house-a', 'house-b', 'house-c', 'house-d', 'house-e',
      'post-office', 'school', 'colony-house']) {
      this.images[key] = [];
      for (let k = 0; k < 8; k += 1) {
        const img = new Image();
        img.src = `/art/act7/${key}-${k}.png`;
        this.images[key].push(img);
      }
    }
  }

  /**
   * Everything that stands in the world, with a position, a texture and a
   * footprint width. Sorted per frame by camera depth.
   */
  plantWorld() {
    this.things = [];
    const add = (x, y, tex, w, extra = {}) => {
      this.things.push({ x, y, tex, w, solid: extra.solid ?? true, r: extra.r ?? w * 0.3, ...extra });
    };

    for (const b of BUILDINGS) {
      const tex = b.img ? { img: b.img } : { bill: b.draw };
      add(b.x + b.w / 2, b.y + 90, tex, b.w, { r: b.w * 0.42, face: b.face ?? 0 });
    }
    add(BUS.x, BUS.y, { bill: 'bus' }, 190, { r: 70 });
    add(PLAYGROUND.x + 60, PLAYGROUND.y, { bill: 'playground' }, 180, { solid: false });
    add(STAR_MAGIC.x + 60, STAR_MAGIC.y, { bill: 'starMagic' }, 280, { r: 68 });
    for (const cmp of DEAD_CAMPERS) add(cmp.x, cmp.y, { bill: 'camper' }, 170, { r: 60 });
    for (const f of FALLEN_TREES) add(f.x, f.y, { bill: 'fallenTree' }, 160, { r: 50 });
    for (const w of GRAVEYARD) add(w.x, w.y, { bill: 'parkedCar' }, 110, { r: 40, tint: 0.55 });
    for (const sn of SIGNS) {
      add(sn.x, sn.y, { bill: sn.speed ? 'sign50' : `post_${sn.text}` }, sn.speed ? 42 : 110, { solid: false });
    }
    add(DOG_AREA.x + 30, DOG_AREA.y - 20, { bill: 'kennel' }, 120, { r: 45 });

    // THE FOREST. Two offset ranks per grid cell plus a third rank of big
    // ones, so from every angle a tree hides behind a tree — the treeline is
    // a wall, not a colander.
    const clear = (x, y) => CLEARINGS.some((cl) =>
      x > cl.x - 26 && x < cl.x + cl.w + 26 && y > cl.y - 26 && y < cl.y + cl.h + 26);
    for (let gy = 0; gy < TOWN_H; gy += 66) {
      for (let gx = 0; gx < TOWN_W; gx += 58) {
        const jx = gx + this.rand() * 30 - 15;
        const jy = gy + this.rand() * 30 - 15;
        if (clear(jx, jy)) continue;
        add(jx, jy, { bill: this.rand() < 0.6 ? 'pine' : 'pineB' },
          95 + this.rand() * 55, { solid: false, tree: true });
        if (this.rand() < 0.75) {
          add(jx + 24 + this.rand() * 18, jy + 20 + this.rand() * 16,
            { bill: 'pineB' }, 80 + this.rand() * 40, { solid: false, tree: true });
        }
      }
    }
    this.clearTest = clear;
  }

  /* ------------------------------------------------------------------ */
  /* Physics                                                             */
  /* ------------------------------------------------------------------ */

  update(dt) {
    if (this.state === 'done') return;

    /* steering lock eases toward request */
    const want = (this.keys.left ? -CAR.lockMax : 0) + (this.keys.right ? CAR.lockMax : 0);
    this.lock += clamp(want - this.lock, -CAR.lockRate * dt, CAR.lockRate * dt);

    /* throttle / brake */
    if (this.state === 'driving') {
      if (this.keys.up) this.speed += CAR.accel * dt;
      else if (this.keys.down) this.speed -= CAR.brake * dt;
    }
    // drag, rolling resistance, and tyre scrub: steered wheels bleed speed,
    // which is what makes a held donut settle into a tight circle instead of
    // spiralling outward until the trees end it.
    this.speed -= this.speed * CAR.drag * dt;
    this.speed -= this.speed * Math.abs(Math.sin(this.lock)) * CAR.scrub * dt;
    this.speed -= Math.sign(this.speed) * Math.min(Math.abs(this.speed), CAR.rolling * dt);

    const offRoad = !this.onAnyRoad(this.x, this.y);
    if (offRoad) this.speed -= this.speed * CAR.offRoadDrag * dt;
    this.speed = clamp(this.speed, CAR.maxRev, CAR.maxFwd);

    /* bicycle model: yaw rate from speed and wheel angle */
    const yaw = (this.speed / CAR.wheelbase) * Math.tan(this.lock);
    this.heading += yaw * dt;

    /* tyre slip: travel direction chases heading at grip rate. Throttle plus
       a big yaw demand overwhelms grip — that lag IS the drift. */
    let diff = this.heading - this.travel;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const sliding = Math.abs(diff) > 0.22 && Math.abs(this.speed) > 40;
    const grip = (sliding && this.keys.up) ? CAR.driftGrip : CAR.grip;
    this.travel += clamp(diff, -grip * dt * Math.abs(diff), grip * dt * Math.abs(diff));

    /* move */
    const nx = this.x + Math.cos(this.travel) * this.speed * dt;
    const ny = this.y + Math.sin(this.travel) * this.speed * dt;
    this.odometer += Math.abs(this.speed) * dt;

    if (this.blocked(nx, ny)) {
      this.speed *= -0.2;       // a soft bounce off whatever she found
    } else {
      this.x = nx;
      this.y = ny;
    }

    /* skid marks, written into the world */
    if (sliding && Math.abs(this.speed) > 60) {
      const bx = this.x - Math.cos(this.heading) * 20;
      const by = this.y - Math.sin(this.heading) * 20;
      const px = Math.cos(this.heading + Math.PI / 2) * 9;
      const py = Math.sin(this.heading + Math.PI / 2) * 9;
      this.gctx.fillStyle = 'rgba(28,28,32,0.4)';
      this.gctx.fillRect(bx + px - 2, by + py - 2, 4, 4);
      this.gctx.fillRect(bx - px - 2, by - py - 2, 4, 4);
    }

    /* camera chases */
    const tx = this.x - Math.cos(this.heading) * CAM_BACK;
    const ty = this.y - Math.sin(this.heading) * CAM_BACK;
    this.camX += (tx - this.camX) * Math.min(1, dt * 4.2);
    this.camY += (ty - this.camY) * Math.min(1, dt * 4.2);
    let hd = this.heading - this.camHeading;
    while (hd > Math.PI) hd -= Math.PI * 2;
    while (hd < -Math.PI) hd += Math.PI * 2;
    this.camHeading += hd * Math.min(1, dt * 4.6);

    this.trap(dt);
  }

  /** The road-shaped hole in the forest is the only exit, and it lies. */
  trap(dt) {
    const onMain = Math.abs(this.x - ROAD.x) < ROAD.w;
    if (onMain && this.y < EXIT_N && Math.sin(this.travel) < 0) {
      this.y = EXIT_S - 4;
      this.camY += EXIT_S - EXIT_N;
    } else if (onMain && this.y > EXIT_S && Math.sin(this.travel) > 0) {
      this.y = EXIT_N + 4;
      this.camY -= EXIT_S - EXIT_N;
    }

    const inZone = this.y > TOWN_ZONE.y0 && this.y < TOWN_ZONE.y1;
    if (inZone && !this.inZone) {
      this.pass += 1;
      if (this.pass <= 3) this.opts.onTown?.(this.pass);
    }
    this.inZone = inZone;

    // after the third pass, leaving town on the road wakes the camper
    if (this.pass >= 3 && !this.camper && !inZone && onMain
      && Math.abs(this.y - (TOWN_ZONE.y0 + TOWN_ZONE.y1) / 2) > 800) {
      const ahead = Math.sin(this.travel) > 0 ? 1 : -1;
      this.camper = {
        x: ROAD.x - 48,
        y: this.y + ahead * 760,
        vy: -ahead * 300,
      };
    }

    if (this.camper && this.state === 'driving') {
      this.camper.y += this.camper.vy * dt;
      this.camper.x += clamp(this.x - this.camper.x, -70 * dt, 70 * dt);
      if (Math.hypot(this.camper.x - this.x, this.camper.y - this.y) < 55) {
        this.state = 'crashing';
      }
    }

    if (this.state === 'crashing') {
      this.crashT += dt;
      this.speed *= 0.9;
      if (this.crashT > 0.55) {
        this.state = 'done';
        this.opts.onCrash?.();
      }
    }
  }

  onAnyRoad(x, y) {
    if (Math.abs(x - ROAD.x) < ROAD.w / 2 + 8) return true;
    for (const r of [...SIDE_ROADS, ...LOOP_ROADS]) {
      const minX = Math.min(r.x1, r.x2) - r.w / 2;
      const maxX = Math.max(r.x1, r.x2) + r.w / 2;
      const minY = Math.min(r.y1, r.y2) - r.w / 2;
      const maxY = Math.max(r.y1, r.y2) + r.w / 2;
      if (x > minX && x < maxX && y > minY && y < maxY) return true;
    }
    return false;
  }

  blocked(x, y) {
    // the forest: solid everywhere outside the clearings
    if (!this.clearTest(x, y)) return true;
    if (x < 30 || x > TOWN_W - 30) return true;
    for (const t of this.things) {
      if (!t.solid) continue;
      const dx = x - t.x;
      const dy = y - t.y;
      if (dx * dx + dy * dy < t.r * t.r) return true;
    }
    for (const p of PONDS) {
      const dx = (x - p.x) / p.rx;
      const dy = (y - p.y) / p.ry;
      if (dx * dx + dy * dy < 1) return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------ */
  /* Rendering                                                           */
  /* ------------------------------------------------------------------ */

  loop(now) {
    const dt = Math.min(0.25, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (!this.paused) {
      this.accumulator += dt;
      while (this.accumulator >= STEP) {
        this.update(STEP);
        this.accumulator -= STEP;
      }
      this.tickAccum += dt;
      if (this.tickAccum > 0.1) {
        this.tickAccum = 0;
        this.opts.onTick?.({
          speedKmh: Math.round(Math.abs(this.speed) * 0.36),
          odoKm: Math.round(this.odometer / 100) / 10,
        });
      }
    }

    this.render();
    this.raf = requestAnimationFrame(this.loop);
  }

  render() {
    const ctx = this.ctx;
    const cosH = Math.cos(this.camHeading);
    const sinH = Math.sin(this.camHeading);

    /* sky */
    const sky = ctx.createLinearGradient(0, 0, 0, HORIZON);
    sky.addColorStop(0, COLORS.SKY_TOP);
    sky.addColorStop(1, COLORS.SKY_BOTTOM);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HORIZON + 2);
    // treeline ridge on the horizon, so the world never shows its edge
    ctx.fillStyle = COLORS.RIDGE;
    ctx.fillRect(0, HORIZON - 14, WIDTH, 16);
    ctx.fillStyle = COLORS.FOGLINE;
    ctx.fillRect(0, HORIZON - 4, WIDTH, 10);

    this.renderGroundRows(ctx, cosH, sinH);
    this.renderThings(ctx, cosH, sinH);
    this.renderCamper(ctx, cosH, sinH);
    this.renderCar(ctx);

    if (this.state !== 'driving') {
      const alpha = this.state === 'done' ? 1 : Math.min(1, this.crashT / 0.55);
      ctx.fillStyle = `rgba(244,242,236,${alpha})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
  }

  /**
   * The mode-7 core. For each screen row below the horizon, the visible
   * ground is a straight strip of the ground canvas; an affine transform maps
   * that strip onto the row, clipped to one pixel of height. ~280 clipped
   * draws per frame, well inside canvas budget.
   */
  renderGroundRows(ctx, cosH, sinH) {
    // Screen-right in world space: forward (cosH,sinH) rotated a quarter turn.
    const rX = -sinH;
    const rY = cosH;

    for (let sy = HORIZON + 1; sy < HEIGHT; sy += 1) {
      const z = (CAM_H * F) / (sy - HORIZON);
      if (z > FAR) {
        ctx.fillStyle = COLORS.RIDGE;
        ctx.fillRect(0, sy, WIDTH, 1);
        continue;
      }
      const lat = (WIDTH / 2) * z / F;         // half row width, world px
      const cxw = this.camX + cosH * z;        // row centre in the world
      const cyw = this.camY + sinH * z;
      const x0 = cxw - rX * lat;               // world point at screen x=0
      const y0 = cyw - rY * lat;
      const stepX = (2 * rX * lat) / WIDTH;    // world step per screen px
      const stepY = (2 * rY * lat) / WIDTH;

      /*
       * Affine (ground → screen) for this row: screen_x = A·wx + C·wy + E.
       * A,C project a world point onto the strip in units of screen px:
       * P0 → 0 and P0 + k·step → k by construction. screen_y uses the same
       * projection scaled by eps — enough to keep the matrix invertible,
       * small enough that the 1px clip swallows the error.
       */
      const L2 = stepX * stepX + stepY * stepY;
      const A = stepX / L2;
      const C = stepY / L2;
      const E = -(A * x0 + C * y0);
      const eps = 0.0005;
      const B = (-stepY / L2) * eps;
      const D = (stepX / L2) * eps;
      const Fy = sy + 0.5 - (B * x0 + D * y0);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, sy, WIDTH, 1.02);
      ctx.clip();
      ctx.setTransform(A, B, C, D, E, Fy);
      ctx.drawImage(this.ground, 0, 0);
      ctx.restore();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /** Project a world point. Returns null when behind the camera. */
  project(wx, wy, cosH, sinH) {
    const dx = wx - this.camX;
    const dy = wy - this.camY;
    const rz = dx * cosH + dy * sinH;
    if (rz < NEAR || rz > FAR + 400) return null;
    const rx = -dx * sinH + dy * cosH;
    return {
      x: WIDTH / 2 + (rx * F) / rz,
      y: HORIZON + (CAM_H * F) / rz,
      s: F / rz,
      z: rz,
    };
  }

  renderThings(ctx, cosH, sinH) {
    const drawList = [];
    for (const t of this.things) {
      const p = this.project(t.x, t.y, cosH, sinH);
      if (!p) continue;
      if (p.x < -300 || p.x > WIDTH + 300) continue;
      drawList.push([p, t]);
    }
    drawList.sort((m, n) => n[0].z - m[0].z);

    for (const [p, t] of drawList) {
      let tex = null;
      if (t.tex.bill) tex = this.bill[t.tex.bill];
      else if (t.tex.img) {
        const views = this.images[t.tex.img];
        if (views) {
          // bearing from the building to the camera, relative to its facing
          const bearing = Math.atan2(this.camY - t.y, this.camX - t.x);
          const rel = bearing - (t.face || 0);
          const k = ((Math.round(rel / (Math.PI / 4)) % 8) + 8) % 8;
          const im = views[k];
          if (im?.complete && im.naturalWidth) tex = im;
        }
      }
      if (!tex) continue;
      const w = t.w * p.s;
      const h = w * (tex.height / tex.width);
      if (w < 2) continue;
      const fade = clamp((FAR - p.z) / 500, 0, 1);
      ctx.globalAlpha = 0.25 + fade * 0.75;
      ctx.drawImage(tex, Math.round(p.x - w / 2), Math.round(p.y - h), Math.round(w), Math.round(h));
      ctx.globalAlpha = 1;
    }
  }

  renderCamper(ctx, cosH, sinH) {
    if (!this.camper) return;
    const p = this.project(this.camper.x, this.camper.y, cosH, sinH);
    if (!p) return;
    const tex = this.bill.camper;
    const w = 210 * p.s;
    const h = w * (tex.height / tex.width);
    ctx.drawImage(tex, Math.round(p.x - w / 2), Math.round(p.y - h), Math.round(w), Math.round(h));
    // headlights, the only ones all night
    ctx.fillStyle = 'rgba(255,244,200,0.9)';
    ctx.beginPath();
    ctx.arc(p.x - w * 0.26, p.y - h * 0.24, Math.max(2, w * 0.06), 0, Math.PI * 2);
    ctx.arc(p.x + w * 0.26, p.y - h * 0.24, Math.max(2, w * 0.06), 0, Math.PI * 2);
    ctx.fill();
  }

  renderCar(ctx) {
    const imgs = this.opts.carImages;
    const pick = this.lock < -0.12 ? imgs?.left : this.lock > 0.12 ? imgs?.right : imgs?.straight;
    const cx = WIDTH / 2;
    const cy = HEIGHT - 36;
    const lean = this.lock * 14;

    if (pick?.complete && pick.naturalWidth) {
      const iw = 106;
      const ih = Math.round(iw * (pick.naturalHeight / pick.naturalWidth));
      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      ctx.fillRect(cx - iw / 2 + 8, cy - 5, iw - 16, 7);
      ctx.drawImage(pick, Math.round(cx - iw / 2 + lean * 0.4), cy - ih, iw, ih);
      ctx.fillStyle = '#e6e3da';
      ctx.fillRect(cx - 20 + lean, cy - ih - 8, 40, 11);
      ctx.fillStyle = '#22242a';
      ctx.font = '700 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AUTO-ÉCOLE', cx + lean, cy - ih - 2);
      ctx.fillStyle = '#dcd8cc';
      ctx.fillRect(cx - 16, cy - 16, 32, 10);
      ctx.fillStyle = '#22242a';
      ctx.font = '700 7px monospace';
      ctx.fillText('CHI-906', cx, cy - 11);
      if (this.keys.down) {
        ctx.fillStyle = 'rgba(255,96,72,0.85)';
        ctx.fillRect(Math.round(cx - iw / 2 + iw * 0.10), Math.round(cy - ih * 0.42), Math.round(iw * 0.16), Math.round(ih * 0.1));
        ctx.fillRect(Math.round(cx - iw / 2 + iw * 0.74), Math.round(cy - ih * 0.42), Math.round(iw * 0.16), Math.round(ih * 0.1));
      }
    }
  }


}

export { WIDTH as DRIVE_VIEW_W, HEIGHT as DRIVE_VIEW_H };
