/**
 * RoadRenderer — the pseudo-3D road for Act 6.
 *
 * The classic OutRun / Lou's Pseudo-3D Racer projection: the road is a list of
 * flat segments in world space, each projected to a screen trapezoid and drawn
 * back to front. There is no 3D anything. There is one divide per vertex.
 *
 * WHY THIS AND NOT A REAL 3D LIB
 *   Three.js is ~600KB and would look wrong beside 64px LPC sprites. This is
 *   ~450 lines, no dependency, renders into a plain 2D context, and produces
 *   exactly the flat-shaded arcade look that sits next to pixel art.
 *
 * WHAT THIS IS FOR (read design.md before tuning anything)
 *   Act 6 is the practical exam after the code de la route. Everywhere else in
 *   this game the mirror world forges a better copy of her life. This is the
 *   one stretch that is just a road. So it is dry, overcast, two lanes, a
 *   speed she'd actually drive, and there is NO WAY TO FAIL IT.
 *
 * THE FORGIVENESS RULES, which are load-bearing and must not be optimised away:
 *   - Nothing to collide with. No traffic, no cones, no barriers.
 *   - Off the tarmac is a slowdown, never a spin and never a reset.
 *   - The car cannot leave the verge — playerX is hard-clamped inside the view.
 *   - Hands off the keys and it keeps crawling forward (CRAWL). A player who
 *     never touches anything still crosses the line. It only takes longer.
 *   - The clock counts up and is never checked against anything.
 *
 * COORDINATES
 *   z runs into the screen, y is up, x is across. One world unit is 1cm, so
 *   100 units = 1m and the HUD can quote a believable km/h without a fudge.
 */

/* ---------------------------------------------------------------------------
   THE CAMERA AND THE ROAD
   --------------------------------------------------------------------------- */

const WIDTH = 680;             // must match world.js VIEW_W
const HEIGHT = 470;            // must match world.js VIEW_H

const SEGMENT_LENGTH = 200;    // one segment, in world units (2m)
const RUMBLE_LENGTH = 3;       // segments per stripe — also the dash length
const ROAD_WIDTH = 2000;       // half-width of the tarmac (so 40m kerb to kerb)
const LANES = 2;               // one each way, one dashed line down the middle
const DRAW_DISTANCE = 180;     // segments drawn ahead. 180 ≈ 360m of visibility
const FIELD_OF_VIEW = 100;     // degrees
const CAMERA_HEIGHT = 1000;    // eye height above the road (10m — arcade, not sim)
const FOG_DENSITY = 4;         // Alsace in November

const CAMERA_DEPTH = 1 / Math.tan(((FIELD_OF_VIEW / 2) * Math.PI) / 180);
const PLAYER_Z = CAMERA_HEIGHT * CAMERA_DEPTH;   // camera sits this far behind the car

/* ---------------------------------------------------------------------------
   THE CAR
   --------------------------------------------------------------------------- */

const MAX_SPEED = SEGMENT_LENGTH * 18;      // 3600 u/s = 36 m/s ≈ 130 km/h
const ACCEL = MAX_SPEED / 4.0;              // 0 to flat out in four seconds
const BRAKE = -MAX_SPEED / 2.0;
const DECEL = -MAX_SPEED / 8.0;             // coasting, deliberately lazy
const OFF_ROAD_DECEL = -MAX_SPEED / 1.6;
const CENTRIFUGAL = 0.22;                   // Lou's is 0.30; this is a driving test
const STEER_RATE = 2.0;
const PLAYER_X_LIMIT = 1.9;                 // she cannot drive into the void

/**
 * The two floors, and they are the same number on purpose.
 *
 * CRAWL is the speed she keeps with nobody touching the keys; OFF_ROAD_LIMIT
 * is the cap on the grass. Equal means the verge slows down the person
 * flooring it and costs the person who isn't pressing anything nothing at all.
 * That asymmetry is the whole forgiveness design in one constant.
 *
 * At 0.45 the numbers are: a driver who drives ≈ 40s, a passive player who
 * never touches the keyboard ≈ 85s. Lower this and the passive run gets long
 * enough to read as a punishment, which is the one thing it must never be.
 */
const CRAWL = MAX_SPEED * 0.45;
const OFF_ROAD_LIMIT = MAX_SPEED * 0.45;

const STEP = 1 / 60;                        // fixed timestep

/* ---------------------------------------------------------------------------
   PALETTE
   Ordinary on purpose. No arcade red-and-white candy stripe: French rumble
   strips are white, the sky in Strasbourg in exam season is not blue, and the
   whole point of this act is that it looks like a Tuesday.
   --------------------------------------------------------------------------- */

const COLORS = {
  SKY_TOP: '#7e8b98',
  SKY_BOTTOM: '#c2c7c5',
  HILL_FAR: '#78867f',
  HILL_NEAR: '#4f6150',
  FOG: '#b0b6b3',
  LIGHT: { road: '#6f6f78', grass: '#66805a', rumble: '#dedbd2', lane: '#e9e7e0' },
  DARK: { road: '#67676f', grass: '#5d7752', rumble: '#b6b4ab', lane: null },
  START: { road: '#cfcdc4', grass: '#5d7752', rumble: '#cfcdc4', lane: null },
  FINISH: { road: '#e6e3da', grass: '#5d7752', rumble: '#e6e3da', lane: null },
};

/* ---------------------------------------------------------------------------
   MATHS
   --------------------------------------------------------------------------- */

const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
const easeIn = (a, b, p) => a + (b - a) * p * p;
const easeInOut = (a, b, p) => a + (b - a) * (-Math.cos(p * Math.PI) / 2 + 0.5);
const interpolate = (a, b, p) => a + (b - a) * p;
const percentRemaining = (n, total) => (n % total) / total;
const exponentialFog = (d, density) => 1 / Math.pow(Math.E, d * d * density);

/** Deterministic scenery. A retake must look like the same road, not a new one. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * THE ONE PIECE OF MATHS IN THE FILE.
 *
 * Move the point into camera space, then divide by its depth. scale is
 * cameraDepth / cameraZ — everything else is that scale applied to x, y and
 * the road's half-width.
 *
 * Screen coords are rounded to whole pixels on purpose: it is what keeps the
 * road edges crisp instead of shimmering, which is the pixel-art look.
 */
function project(p, cameraX, cameraY, cameraZ) {
  p.camera.x = (p.world.x || 0) - cameraX;
  p.camera.y = (p.world.y || 0) - cameraY;
  p.camera.z = (p.world.z || 0) - cameraZ;
  p.screen.scale = CAMERA_DEPTH / p.camera.z;
  p.screen.x = Math.round(WIDTH / 2 + (p.screen.scale * p.camera.x * WIDTH) / 2);
  p.screen.y = Math.round(HEIGHT / 2 - (p.screen.scale * p.camera.y * HEIGHT) / 2);
  p.screen.w = Math.round((p.screen.scale * ROAD_WIDTH * WIDTH) / 2);
}

function polygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.lineTo(x4, y4);
  ctx.closePath();
  ctx.fill();
}

/* ---------------------------------------------------------------------------
   ROADSIDE SCENERY
   Procedural flat shapes, not images — no new assets, no loading, and it keeps
   the file self-contained. Sizes are in ROAD_WIDTH units.
   --------------------------------------------------------------------------- */

const SPRITES = {
  tree: {
    w: 0.42,
    h: 1.05,
    draw(ctx, x, y, w, h) {
      const tw = Math.max(2, Math.round(w * 0.16));
      ctx.fillStyle = '#3b2f2a';
      ctx.fillRect(Math.round(x + w / 2 - tw / 2), Math.round(y + h * 0.60), tw, Math.round(h * 0.42));
      const bands = [
        ['#42603f', 0.00, 0.28, 0.44],
        ['#3a563a', 0.24, 0.28, 0.74],
        ['#31492f', 0.46, 0.24, 1.00],
      ];
      for (const [fill, ys, hf, wf] of bands) {
        ctx.fillStyle = fill;
        const bw = Math.max(2, Math.round(w * wf));
        ctx.fillRect(
          Math.round(x + w / 2 - bw / 2),
          Math.round(y + h * ys),
          bw,
          Math.max(2, Math.round(h * hf)),
        );
      }
    },
  },
  // A balise — the white roadside marker post with the red band. Chichi would
  // know what it is called. That is the joke.
  post: {
    w: 0.045,
    h: 0.17,
    draw(ctx, x, y, w, h) {
      const pw = Math.max(1, Math.round(w));
      ctx.fillStyle = '#e8e6df';
      ctx.fillRect(Math.round(x), Math.round(y), pw, Math.max(2, Math.round(h)));
      ctx.fillStyle = '#a33b33';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.12), pw, Math.max(1, Math.round(h * 0.22)));
    },
  },

  /* -- things that can be hit ------------------------------------------- */

  cone: {
    w: 0.09,
    h: 0.12,
    centered: true,
    collide: 0.09,
    draw(ctx, x, y, w, h) {
      const cx = x + w / 2;
      // base
      ctx.fillStyle = '#b3502e';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.82), Math.max(2, Math.round(w)), Math.max(1, Math.round(h * 0.18)));
      // body, tapering
      ctx.fillStyle = '#d96334';
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(x + w * 0.86, y + h * 0.86);
      ctx.lineTo(x + w * 0.14, y + h * 0.86);
      ctx.closePath();
      ctx.fill();
      // the reflective band
      ctx.fillStyle = '#f0ede2';
      ctx.fillRect(Math.round(x + w * 0.22), Math.round(y + h * 0.42), Math.max(1, Math.round(w * 0.56)), Math.max(1, Math.round(h * 0.16)));
    },
  },

  // Red-and-white roadworks barrier on two feet.
  barrier: {
    w: 0.5,
    h: 0.16,
    centered: true,
    collide: 0.5,
    draw(ctx, x, y, w, h) {
      const legW = Math.max(1, Math.round(w * 0.05));
      ctx.fillStyle = '#5a5348';
      ctx.fillRect(Math.round(x + w * 0.08), Math.round(y + h * 0.4), legW, Math.round(h * 0.6));
      ctx.fillRect(Math.round(x + w * 0.87), Math.round(y + h * 0.4), legW, Math.round(h * 0.6));
      const bh = Math.max(2, Math.round(h * 0.42));
      ctx.fillStyle = '#e8e4d8';
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), bh);
      ctx.fillStyle = '#b8352e';
      const stripes = 5;
      for (let i = 0; i < stripes; i += 2) {
        ctx.fillRect(Math.round(x + (w / stripes) * i), Math.round(y), Math.ceil(w / stripes), bh);
      }
    },
  },

  /**
   * The chevron board on the outside of a sharp bend — white arrows on a red
   * panel, France's way of saying the road is about to disagree with you.
   */
  chevron: {
    w: 0.34,
    h: 0.22,
    centered: true,
    draw(ctx, x, y, w, h, sprite) {
      const ph = Math.max(2, Math.round(h * 0.62));
      ctx.fillStyle = '#5a5348';
      ctx.fillRect(Math.round(x + w / 2 - Math.max(1, w * 0.03)), Math.round(y + ph), Math.max(2, Math.round(w * 0.06)), Math.round(h - ph));
      ctx.fillStyle = '#b8352e';
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), ph);
      // three white chevrons pointing the way the road goes
      const dir = sprite.dir || 1;
      ctx.strokeStyle = '#f0ede2';
      ctx.lineWidth = Math.max(1, w * 0.055);
      for (let i = 0; i < 3; i += 1) {
        const cx = x + w * (0.22 + i * 0.28);
        const tip = cx + dir * w * 0.1;
        ctx.beginPath();
        ctx.moveTo(tip - dir * w * 0.1, y + ph * 0.18);
        ctx.lineTo(tip, y + ph * 0.5);
        ctx.lineTo(tip - dir * w * 0.1, y + ph * 0.82);
        ctx.stroke();
      }
    },
  },

  // A roadside 50, because the one thing this act will not do is show her a
  // speed limit sign that is drawn wrong.
  sign50: {
    w: 0.14,
    h: 0.3,
    centered: true,
    draw(ctx, x, y, w, h) {
      const r = w / 2;
      const cx = x + r;
      const cy = y + r;
      ctx.fillStyle = '#8a8578';
      ctx.fillRect(Math.round(cx - Math.max(1, w * 0.05)), Math.round(y + w * 0.9), Math.max(2, Math.round(w * 0.1)), Math.round(h - w * 0.9));
      ctx.fillStyle = '#c8362e';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#f2efe6';
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.68, 0, Math.PI * 2); ctx.fill();
      if (w >= 13) {
        ctx.fillStyle = '#22242a';
        ctx.font = `700 ${Math.max(6, Math.round(r * 0.9))}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('50', cx, cy + 1);
      }
    },
  },

  /**
   * A conifer. The map's single loudest fact is that the town is a clearing
   * in an ocean of these — so outside town they get packed shoulder to
   * shoulder, where the broadleaf 'tree' stays a roadside occasional.
   */
  pine: {
    w: 0.3,
    h: 1.25,
    draw(ctx, x, y, w, h) {
      const tw = Math.max(1, Math.round(w * 0.12));
      ctx.fillStyle = '#3b2f2a';
      ctx.fillRect(Math.round(x + w / 2 - tw / 2), Math.round(y + h * 0.86), tw, Math.round(h * 0.14));
      const bands = [[0.0, 0.34, 0.4], [0.22, 0.36, 0.66], [0.48, 0.4, 0.92]];
      for (let i = 0; i < bands.length; i += 1) {
        const [ys, hf, wf] = bands[i];
        ctx.fillStyle = i % 2 ? '#2c3f2c' : '#334733';
        const bw = Math.max(2, w * wf);
        ctx.beginPath();
        ctx.moveTo(x + w / 2, y + h * ys);
        ctx.lineTo(x + w / 2 + bw / 2, y + h * (ys + hf));
        ctx.lineTo(x + w / 2 - bw / 2, y + h * (ys + hf));
        ctx.closePath();
        ctx.fill();
      }
    },
  },

  /**
   * The fallen tree by the road out. In the show a fallen tree IS the town's
   * front door, so one lies rotting at each end of the main street — never
   * blocking the tarmac, just lying there being understood.
   */
  fallenTree: {
    w: 0.9,
    h: 0.18,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.fillStyle = '#4a3b30';
      ctx.fillRect(Math.round(x + w * 0.12), Math.round(y + h * 0.45), Math.round(w * 0.88), Math.round(h * 0.3));
      // the torn root disc
      ctx.fillStyle = '#3b2f26';
      ctx.beginPath();
      ctx.arc(x + w * 0.12, y + h * 0.58, Math.max(2, h * 0.5), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#5d4b3c';
      ctx.fillRect(Math.round(x + w * 0.3), Math.round(y + h * 0.5), Math.round(w * 0.06), Math.round(h * 0.2));
      ctx.fillRect(Math.round(x + w * 0.62), Math.round(y + h * 0.5), Math.round(w * 0.05), Math.round(h * 0.2));
    },
  },

  /**
   * A side road, mouth-on: a trapezoid of tarmac leaving the main road at the
   * kerb. The map is full of little streets off the main drag, and drawing
   * their mouths is what stops the town feeling like one row of façades —
   * the world implies itself sideways. `sprite.dirt` swaps it to a farm track.
   */
  /**
   * A junction: a whole street leaving the main road, drawn as its own
   * one-point perspective — wide asphalt mouth narrowing to a vanishing
   * point out at the side, with verges, its own centre dashes, and a give-way
   * mouth line. `sprite.dir` mirrors it; the offset's sign should match, so
   * the street recedes AWAY from the main road.
   */
  sideRoad: {
    w: 3.2,
    h: 0.44,
    maxW: 400,
    centered: true,
    draw(ctx, x, y, w, h, sprite) {
      const left = (sprite.offset || 1) < 0;
      // road mouth at the main-road side, vanishing toward the far side
      const mx = left ? x + w : x;              // mouth x (kerb of main road)
      const vx = left ? x : x + w;              // vanishing x
      const vy = y + h * 0.52;                  // vanishing height
      const asphalt = sprite.dirt ? '#6d6152' : '#5f5f67';

      // verge: a grass shoulder either side of the wedge, slightly darker
      ctx.fillStyle = 'rgba(0,0,0,0.10)';
      ctx.beginPath();
      ctx.moveTo(mx, y + h * 0.98);
      ctx.lineTo(vx, vy + h * 0.06);
      ctx.lineTo(vx, vy - h * 0.1);
      ctx.lineTo(mx, y + h * 0.28);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = asphalt;
      ctx.beginPath();
      ctx.moveTo(mx, y + h * 0.92);
      ctx.lineTo(vx, vy + h * 0.03);
      ctx.lineTo(vx, vy - h * 0.05);
      ctx.lineTo(mx, y + h * 0.36);
      ctx.closePath();
      ctx.fill();

      if (!sprite.dirt) {
        // centre dashes marching toward the vanishing point
        ctx.fillStyle = '#b6b4ab';
        for (const [f, len] of [[0.12, 0.1], [0.34, 0.08], [0.56, 0.06], [0.76, 0.045]]) {
          const dx0 = mx + (vx - mx) * f;
          const dx1 = mx + (vx - mx) * (f + len);
          const dy0 = (y + h * 0.64) + (vy - (y + h * 0.64)) * f;
          const dy1 = (y + h * 0.64) + (vy - (y + h * 0.64)) * (f + len);
          const th = Math.max(1, h * 0.045 * (1 - f));
          ctx.beginPath();
          ctx.moveTo(dx0, dy0 - th);
          ctx.lineTo(dx1, dy1 - th * 0.7);
          ctx.lineTo(dx1, dy1 + th * 0.7);
          ctx.lineTo(dx0, dy0 + th);
          ctx.closePath();
          ctx.fill();
        }
        // the give-way line across the mouth
        ctx.fillStyle = '#d8d6cc';
        ctx.fillRect(Math.round(left ? mx - w * 0.03 : mx), Math.round(y + h * 0.4), Math.max(2, Math.round(w * 0.03)), Math.round(h * 0.5));
      }
    },
  },

  /**
   * A fingerpost at the junction mouth, naming where the street goes. In a
   * town with no people, signs that still expect readers are the loudest
   * thing on the road.
   */
  fingerpost: {
    w: 0.5,
    h: 0.3,
    maxW: 110,
    centered: true,
    draw(ctx, x, y, w, h, sprite) {
      const px = x + w * 0.5;
      ctx.fillStyle = '#6a6660';
      ctx.fillRect(Math.round(px - w * 0.02), Math.round(y + h * 0.24), Math.max(1, Math.round(w * 0.04)), Math.round(h * 0.76));
      const dir = sprite.dir || 1;
      ctx.fillStyle = '#e8e4d6';
      ctx.beginPath();
      const by = y + h * 0.06;
      const bh = h * 0.3;
      const bw = w * 0.94;
      const tip = w * 0.12;
      if (dir > 0) {
        ctx.moveTo(px - bw / 2, by);
        ctx.lineTo(px + bw / 2 - tip, by);
        ctx.lineTo(px + bw / 2, by + bh / 2);
        ctx.lineTo(px + bw / 2 - tip, by + bh);
        ctx.lineTo(px - bw / 2, by + bh);
      } else {
        ctx.moveTo(px + bw / 2, by);
        ctx.lineTo(px - bw / 2 + tip, by);
        ctx.lineTo(px - bw / 2, by + bh / 2);
        ctx.lineTo(px - bw / 2 + tip, by + bh);
        ctx.lineTo(px + bw / 2, by + bh);
      }
      ctx.closePath();
      ctx.fill();
      if (w > 46 && sprite.text) {
        ctx.fillStyle = '#3a362e';
        ctx.font = `700 ${Math.max(6, Math.round(h * 0.16))}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(sprite.text, px - dir * w * 0.04, by + bh / 2);
      }
    },
  },

  /** The school. Long, low, one flag pole, no ambition — a country school. */
  school: {
    w: 1.9,
    h: 0.55,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.fillStyle = '#c8bfa4';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.4), Math.round(w), Math.round(h * 0.52));
      ctx.fillStyle = '#5d554e';
      ctx.fillRect(Math.round(x - w * 0.01), Math.round(y + h * 0.28), Math.round(w * 1.02), Math.round(h * 0.14));
      // a rank of identical windows, lit
      ctx.fillStyle = '#e0b060';
      for (let i = 0; i < 6; i += 1) {
        ctx.fillRect(Math.round(x + w * (0.06 + i * 0.155)), Math.round(y + h * 0.52), Math.round(w * 0.1), Math.round(h * 0.22));
      }
      ctx.fillStyle = '#3a342e';
      ctx.fillRect(Math.round(x + w * 0.46), Math.round(y + h * 0.6), Math.round(w * 0.09), Math.round(h * 0.32));
      // flag pole
      ctx.fillStyle = '#8a8578';
      ctx.fillRect(Math.round(x + w * 0.06), Math.round(y - h * 0.15), Math.max(1, Math.round(w * 0.012)), Math.round(h * 0.55));
    },
  },

  /** A pond, lying flat in a field. */
  pond: {
    w: 1.6,
    h: 0.22,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.fillStyle = '#5d7368';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h * 0.62, w * 0.5, h * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6f8a90';
      ctx.beginPath();
      ctx.ellipse(x + w / 2, y + h * 0.6, w * 0.44, h * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      // reeds
      ctx.fillStyle = '#4a5d42';
      ctx.fillRect(Math.round(x + w * 0.12), Math.round(y + h * 0.3), Math.max(1, Math.round(w * 0.01)), Math.round(h * 0.4));
      ctx.fillRect(Math.round(x + w * 0.16), Math.round(y + h * 0.24), Math.max(1, Math.round(w * 0.01)), Math.round(h * 0.46));
      ctx.fillRect(Math.round(x + w * 0.85), Math.round(y + h * 0.34), Math.max(1, Math.round(w * 0.01)), Math.round(h * 0.36));
    },
  },

  /** The crashed camper. Tilted into the ditch, door open, long since quiet. */
  camper: {
    w: 0.7,
    h: 0.3,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.save();
      ctx.translate(x + w / 2, y + h * 0.7);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#cfc9bc';
      ctx.fillRect(Math.round(-w * 0.48), Math.round(-h * 0.55), Math.round(w * 0.96), Math.round(h * 0.6));
      ctx.fillStyle = '#8a5a4a';
      ctx.fillRect(Math.round(-w * 0.48), Math.round(-h * 0.24), Math.round(w * 0.96), Math.round(h * 0.09));
      ctx.fillStyle = '#2b2f36';
      ctx.fillRect(Math.round(-w * 0.32), Math.round(-h * 0.46), Math.round(w * 0.2), Math.round(h * 0.2));
      // the open door, hanging
      ctx.fillStyle = '#a8a294';
      ctx.fillRect(Math.round(w * 0.16), Math.round(-h * 0.4), Math.round(w * 0.14), Math.round(h * 0.44));
      ctx.fillStyle = '#14161b';
      ctx.fillRect(Math.round(w * 0.02), Math.round(-h * 0.42), Math.round(w * 0.13), Math.round(h * 0.42));
      ctx.fillStyle = '#3a342e';
      ctx.fillRect(Math.round(-w * 0.4), Math.round(0), Math.round(w * 0.14), Math.round(h * 0.16));
      ctx.restore();
    },
  },

  /**
   * The Grand Rapids bus, parked for good between the post office and the
   * playground. Side-on: long, pale, a green stripe, the destination board
   * long since blank.
   */
  bus: {
    w: 1.15,
    h: 0.3,
    centered: true,
    collide: 1.0,
    draw(ctx, x, y, w, h) {
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(Math.round(x + w * 0.03), Math.round(y + h * 0.9), Math.round(w * 0.94), Math.max(1, Math.round(h * 0.1)));
      ctx.fillStyle = '#cfc9ba';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.12), Math.round(w), Math.round(h * 0.72));
      ctx.fillStyle = '#4a6a52';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.58), Math.round(w), Math.round(h * 0.12));
      // windows
      ctx.fillStyle = '#2b2f36';
      for (let i = 0; i < 6; i += 1) {
        ctx.fillRect(Math.round(x + w * (0.06 + i * 0.15)), Math.round(y + h * 0.22), Math.round(w * 0.11), Math.round(h * 0.26));
      }
      // blank destination board
      ctx.fillStyle = '#3a3e46';
      ctx.fillRect(Math.round(x + w * 0.04), Math.round(y), Math.round(w * 0.3), Math.round(h * 0.12));
      // wheels
      ctx.fillStyle = '#14161b';
      ctx.fillRect(Math.round(x + w * 0.12), Math.round(y + h * 0.78), Math.round(w * 0.1), Math.round(h * 0.2));
      ctx.fillRect(Math.round(x + w * 0.74), Math.round(y + h * 0.78), Math.round(w * 0.1), Math.round(h * 0.2));
    },
  },

  /**
   * The Star Magic Motel. There is no motel — a ruined empty pool, and the
   * neon sign still advertising it, flickering. The town was assembled from
   * somebody's fragments and this is the seam it forgot to hide, which makes
   * it the most honest landmark on the loop.
   */
  starMagic: {
    w: 1.7,
    h: 0.62,
    centered: true,
    draw(ctx, x, y, w, h) {
      // the empty pool, sunk into the grass
      const py = y + h * 0.68;
      ctx.fillStyle = '#8a9490';
      ctx.fillRect(Math.round(x + w * 0.3), Math.round(py), Math.round(w * 0.66), Math.round(h * 0.28));
      ctx.fillStyle = '#adc4c2';
      ctx.fillRect(Math.round(x + w * 0.34), Math.round(py + h * 0.04), Math.round(w * 0.58), Math.round(h * 0.2));
      // the stain where water used to sit, and the crack
      ctx.fillStyle = '#7d9490';
      ctx.fillRect(Math.round(x + w * 0.36), Math.round(py + h * 0.13), Math.round(w * 0.54), Math.round(h * 0.1));
      ctx.strokeStyle = '#5d6a66';
      ctx.lineWidth = Math.max(1, w * 0.008);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.5, py + h * 0.05);
      ctx.lineTo(x + w * 0.58, py + h * 0.16);
      ctx.lineTo(x + w * 0.55, py + h * 0.22);
      ctx.stroke();
      // pool ladder
      ctx.strokeStyle = '#b8bdb8';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.9, py - h * 0.03);
      ctx.lineTo(x + w * 0.9, py + h * 0.16);
      ctx.moveTo(x + w * 0.93, py - h * 0.03);
      ctx.lineTo(x + w * 0.93, py + h * 0.16);
      ctx.stroke();

      // the sign: pole, panel, star — and the flicker. Math.random in a draw
      // is normally a crime against determinism; here the crime is the point.
      ctx.fillStyle = '#6a6660';
      ctx.fillRect(Math.round(x + w * 0.08), Math.round(y + h * 0.18), Math.max(1, Math.round(w * 0.02)), Math.round(h * 0.78));
      const lit = Math.random() > 0.12;
      ctx.fillStyle = '#2b2326';
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w * 0.24), Math.round(h * 0.3));
      if (lit) {
        ctx.fillStyle = 'rgba(255,120,160,0.25)';
        ctx.fillRect(Math.round(x - w * 0.015), Math.round(y - h * 0.02), Math.round(w * 0.27), Math.round(h * 0.34));
      }
      if (w * 0.24 > 30) {
        ctx.fillStyle = lit ? '#ff8ab4' : '#5d3a4a';
        ctx.font = `700 ${Math.max(5, Math.round(h * 0.085))}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('STAR MAGIC', Math.round(x + w * 0.12), Math.round(y + h * 0.1));
        ctx.fillText('MOTEL', Math.round(x + w * 0.12), Math.round(y + h * 0.2));
      } else {
        ctx.fillStyle = lit ? '#ff8ab4' : '#5d3a4a';
        ctx.fillRect(Math.round(x + w * 0.03), Math.round(y + h * 0.07), Math.round(w * 0.18), Math.max(1, Math.round(h * 0.05)));
        ctx.fillRect(Math.round(x + w * 0.05), Math.round(y + h * 0.17), Math.round(w * 0.14), Math.max(1, Math.round(h * 0.05)));
      }
      // the star on top, always lit. Of course it is.
      ctx.fillStyle = '#ffd28a';
      const sx = x + w * 0.12;
      const sy = y - h * 0.05;
      ctx.beginPath();
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const r1 = h * 0.06;
        const r2 = h * 0.025;
        ctx.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
        const a2 = a + Math.PI / 5;
        ctx.lineTo(sx + Math.cos(a2) * r2, sy + Math.sin(a2) * r2);
      }
      ctx.closePath();
      ctx.fill();
    },
  },

  /** Swings and a slide. Nobody on them, which is the town in one image. */
  playground: {
    w: 0.8,
    h: 0.3,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.strokeStyle = '#7d6a52';
      ctx.lineWidth = Math.max(1, w * 0.035);
      // swing A-frame
      ctx.beginPath();
      ctx.moveTo(x + w * 0.06, y + h);
      ctx.lineTo(x + w * 0.16, y + h * 0.15);
      ctx.lineTo(x + w * 0.26, y + h);
      ctx.moveTo(x + w * 0.44, y + h);
      ctx.lineTo(x + w * 0.34, y + h * 0.15);
      ctx.moveTo(x + w * 0.16, y + h * 0.15);
      ctx.lineTo(x + w * 0.34, y + h * 0.15);
      ctx.stroke();
      // the swings, hanging still
      ctx.strokeStyle = '#4a4440';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.21, y + h * 0.16); ctx.lineTo(x + w * 0.21, y + h * 0.66);
      ctx.moveTo(x + w * 0.29, y + h * 0.16); ctx.lineTo(x + w * 0.29, y + h * 0.66);
      ctx.stroke();
      ctx.fillStyle = '#4a4440';
      ctx.fillRect(Math.round(x + w * 0.185), Math.round(y + h * 0.66), Math.round(w * 0.13), Math.max(1, Math.round(h * 0.06)));
      // slide
      ctx.fillStyle = '#8a6a4a';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.66, y + h * 0.2);
      ctx.lineTo(x + w * 0.7, y + h * 0.2);
      ctx.lineTo(x + w * 0.94, y + h);
      ctx.lineTo(x + w * 0.86, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(Math.round(x + w * 0.64), Math.round(y + h * 0.2), Math.round(w * 0.04), Math.round(h * 0.8));
    },
  },

  /* -- the town -------------------------------------------------------- *
   *
   * Built to the fan map of the show the act is stealing its engine from: a
   * main street with the diner at its heart, chapel, petrol station, post
   * office, houses — and Colony House alone on the hill outside town. All
   * flat-colour rectangles in the same grammar as everything else here; the
   * neon is layered translucent rects, not shadowBlur, so it stays pixel.
   */

  diner: {
    w: 2.6,
    h: 0.62,
    centered: true,
    draw(ctx, x, y, w, h) {
      const bodyTop = y + h * 0.42;
      const bodyH = h * 0.5;
      // long low body, pale teal-grey
      ctx.fillStyle = '#9fb0ac';
      ctx.fillRect(Math.round(x), Math.round(bodyTop), Math.round(w), Math.round(bodyH));
      // corrugated skirt
      ctx.fillStyle = '#7d8c88';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.78), Math.round(w), Math.round(h * 0.14));
      // window band, lit warm from inside
      ctx.fillStyle = '#e8b46a';
      ctx.fillRect(Math.round(x + w * 0.04), Math.round(bodyTop + bodyH * 0.14), Math.round(w * 0.92), Math.round(bodyH * 0.4));
      // mullions
      ctx.fillStyle = '#5d6a66';
      for (let i = 1; i < 8; i += 1) {
        ctx.fillRect(Math.round(x + w * (0.04 + i * 0.115)), Math.round(bodyTop + bodyH * 0.14), Math.max(1, Math.round(w * 0.012)), Math.round(bodyH * 0.4));
      }
      // entry vestibule with a lit door, off-centre like the reference
      ctx.fillStyle = '#8a9a96';
      ctx.fillRect(Math.round(x + w * 0.62), Math.round(bodyTop - h * 0.04), Math.round(w * 0.13), Math.round(h * 0.52));
      ctx.fillStyle = '#f0c070';
      ctx.fillRect(Math.round(x + w * 0.655), Math.round(bodyTop + bodyH * 0.1), Math.round(w * 0.06), Math.round(bodyH * 0.62));
      // steps
      ctx.fillStyle = '#6d7a76';
      ctx.fillRect(Math.round(x + w * 0.6), Math.round(y + h * 0.92), Math.round(w * 0.17), Math.round(h * 0.08));
      // fascia + the red neon line along the whole roof edge
      ctx.fillStyle = '#4a5450';
      ctx.fillRect(Math.round(x), Math.round(bodyTop - h * 0.09), Math.round(w), Math.round(h * 0.09));
      ctx.fillStyle = 'rgba(255,80,90,0.35)';
      ctx.fillRect(Math.round(x - w * 0.01), Math.round(bodyTop - h * 0.13), Math.round(w * 1.02), Math.round(h * 0.1));
      ctx.fillStyle = '#ff5a64';
      ctx.fillRect(Math.round(x), Math.round(bodyTop - h * 0.1), Math.round(w), Math.max(1, Math.round(h * 0.03)));
      // the roof-mounted DINER neon
      const sw = w * 0.44;
      const sx = x + w * 0.5 - sw / 2;
      const sTop = y + h * 0.02;
      ctx.fillStyle = 'rgba(255,80,90,0.28)';
      ctx.fillRect(Math.round(sx - sw * 0.06), Math.round(sTop - h * 0.03), Math.round(sw * 1.12), Math.round(h * 0.32));
      ctx.fillStyle = '#2b2326';
      ctx.fillRect(Math.round(sx), Math.round(sTop), Math.round(sw), Math.round(h * 0.26));
      if (sw > 30) {
        ctx.fillStyle = '#ff6a74';
        ctx.font = `700 ${Math.max(7, Math.round(h * 0.2))}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('DINER', Math.round(sx + sw / 2), Math.round(sTop + h * 0.13));
      } else if (sw > 8) {
        ctx.fillStyle = '#ff6a74';
        ctx.fillRect(Math.round(sx + sw * 0.1), Math.round(sTop + h * 0.08), Math.round(sw * 0.8), Math.max(1, Math.round(h * 0.1)));
      }
    },
  },

  chapel: {
    w: 0.9,
    h: 1.1,
    centered: true,
    draw(ctx, x, y, w, h) {
      const bodyTop = y + h * 0.45;
      ctx.fillStyle = '#e7e4da';
      ctx.fillRect(Math.round(x + w * 0.14), Math.round(bodyTop), Math.round(w * 0.72), Math.round(h * 0.55));
      // pitched roof
      ctx.fillStyle = '#4e4a46';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.08, bodyTop);
      ctx.lineTo(x + w * 0.5, y + h * 0.26);
      ctx.lineTo(x + w * 0.92, bodyTop);
      ctx.closePath();
      ctx.fill();
      // steeple + cross
      ctx.fillStyle = '#e7e4da';
      ctx.fillRect(Math.round(x + w * 0.44), Math.round(y + h * 0.1), Math.round(w * 0.12), Math.round(h * 0.2));
      ctx.fillStyle = '#4e4a46';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.41, y + h * 0.1);
      ctx.lineTo(x + w * 0.5, y + h * 0.02);
      ctx.lineTo(x + w * 0.59, y + h * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillRect(Math.round(x + w * 0.485), Math.round(y - h * 0.04), Math.max(1, Math.round(w * 0.03)), Math.round(h * 0.07));
      ctx.fillRect(Math.round(x + w * 0.455), Math.round(y - h * 0.02), Math.round(w * 0.09), Math.max(1, Math.round(h * 0.018)));
      // arched door + windows
      ctx.fillStyle = '#6d5f4e';
      ctx.fillRect(Math.round(x + w * 0.44), Math.round(y + h * 0.78), Math.round(w * 0.12), Math.round(h * 0.22));
      ctx.fillStyle = '#b8ad8f';
      ctx.fillRect(Math.round(x + w * 0.24), Math.round(y + h * 0.58), Math.round(w * 0.09), Math.round(h * 0.16));
      ctx.fillRect(Math.round(x + w * 0.67), Math.round(y + h * 0.58), Math.round(w * 0.09), Math.round(h * 0.16));
    },
  },

  gasStation: {
    w: 1.5,
    h: 0.62,
    centered: true,
    draw(ctx, x, y, w, h) {
      // canopy on posts
      ctx.fillStyle = '#d8d4c8';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.18), Math.round(w * 0.7), Math.round(h * 0.12));
      ctx.fillStyle = '#b8352e';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.28), Math.round(w * 0.7), Math.round(h * 0.05));
      ctx.fillStyle = '#8a8578';
      ctx.fillRect(Math.round(x + w * 0.08), Math.round(y + h * 0.33), Math.max(1, Math.round(w * 0.025)), Math.round(h * 0.6));
      ctx.fillRect(Math.round(x + w * 0.6), Math.round(y + h * 0.33), Math.max(1, Math.round(w * 0.025)), Math.round(h * 0.6));
      // pumps
      ctx.fillStyle = '#c8362e';
      ctx.fillRect(Math.round(x + w * 0.2), Math.round(y + h * 0.62), Math.round(w * 0.07), Math.round(h * 0.3));
      ctx.fillRect(Math.round(x + w * 0.38), Math.round(y + h * 0.62), Math.round(w * 0.07), Math.round(h * 0.3));
      // kiosk
      ctx.fillStyle = '#9aa39a';
      ctx.fillRect(Math.round(x + w * 0.76), Math.round(y + h * 0.4), Math.round(w * 0.24), Math.round(h * 0.53));
      ctx.fillStyle = '#e8b46a';
      ctx.fillRect(Math.round(x + w * 0.8), Math.round(y + h * 0.5), Math.round(w * 0.16), Math.round(h * 0.2));
      // the price sign, blank. That is the town telling the truth for once.
      ctx.fillStyle = '#e8e4d8';
      ctx.fillRect(Math.round(x + w * 0.9), Math.round(y + h * 0.05), Math.round(w * 0.1), Math.round(h * 0.3));
    },
  },

  postOffice: {
    w: 1.0,
    h: 0.55,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.fillStyle = '#9a6a52';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.2), Math.round(w), Math.round(h * 0.73));
      ctx.fillStyle = '#7d5340';
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.12), Math.round(w), Math.round(h * 0.1));
      ctx.fillStyle = '#e8e4d8';
      ctx.fillRect(Math.round(x + w * 0.08), Math.round(y + h * 0.3), Math.round(w * 0.84), Math.round(h * 0.14));
      if (w > 26) {
        ctx.fillStyle = '#4a4440';
        ctx.font = `700 ${Math.max(6, Math.round(h * 0.12))}px monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('POST', Math.round(x + w / 2), Math.round(y + h * 0.37));
      }
      ctx.fillStyle = '#5d554e';
      ctx.fillRect(Math.round(x + w * 0.42), Math.round(y + h * 0.62), Math.round(w * 0.16), Math.round(h * 0.31));
      ctx.fillStyle = '#c8c2b2';
      ctx.fillRect(Math.round(x + w * 0.12), Math.round(y + h * 0.55), Math.round(w * 0.18), Math.round(h * 0.25));
      ctx.fillRect(Math.round(x + w * 0.7), Math.round(y + h * 0.55), Math.round(w * 0.18), Math.round(h * 0.25));
    },
  },

  house: {
    w: 0.85,
    h: 0.8,
    centered: true,
    draw(ctx, x, y, w, h, sprite) {
      const wall = sprite.variant ? '#8d9aa8' : '#c2bda8';
      const roof = sprite.variant ? '#4a4440' : '#5d554e';
      ctx.fillStyle = wall;
      ctx.fillRect(Math.round(x + w * 0.08), Math.round(y + h * 0.36), Math.round(w * 0.84), Math.round(h * 0.58));
      ctx.fillStyle = roof;
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.38);
      ctx.lineTo(x + w * 0.5, y + h * 0.06);
      ctx.lineTo(x + w, y + h * 0.38);
      ctx.closePath();
      ctx.fill();
      // porch
      ctx.fillStyle = roof;
      ctx.fillRect(Math.round(x + w * 0.08), Math.round(y + h * 0.62), Math.round(w * 0.84), Math.round(h * 0.04));
      // lit windows, dark door. Every house lit, nobody home.
      ctx.fillStyle = '#e0b060';
      ctx.fillRect(Math.round(x + w * 0.18), Math.round(y + h * 0.44), Math.round(w * 0.16), Math.round(h * 0.14));
      ctx.fillRect(Math.round(x + w * 0.66), Math.round(y + h * 0.44), Math.round(w * 0.16), Math.round(h * 0.14));
      ctx.fillRect(Math.round(x + w * 0.18), Math.round(y + h * 0.7), Math.round(w * 0.16), Math.round(h * 0.16));
      ctx.fillStyle = '#3a342e';
      ctx.fillRect(Math.round(x + w * 0.44), Math.round(y + h * 0.68), Math.round(w * 0.13), Math.round(h * 0.26));
    },
  },

  colonyHouse: {
    w: 2.0,
    h: 1.5,
    centered: true,
    draw(ctx, x, y, w, h) {
      // the big house on the hill, alone
      ctx.fillStyle = '#7d3b34';
      ctx.fillRect(Math.round(x + w * 0.1), Math.round(y + h * 0.3), Math.round(w * 0.8), Math.round(h * 0.62));
      ctx.fillStyle = '#4a2a26';
      ctx.beginPath();
      ctx.moveTo(x + w * 0.04, y + h * 0.32);
      ctx.lineTo(x + w * 0.5, y + h * 0.04);
      ctx.lineTo(x + w * 0.96, y + h * 0.32);
      ctx.closePath();
      ctx.fill();
      // white trim porch, two floors of windows — some lit
      ctx.fillStyle = '#d8d4c8';
      ctx.fillRect(Math.round(x + w * 0.1), Math.round(y + h * 0.58), Math.round(w * 0.8), Math.round(h * 0.04));
      ctx.fillRect(Math.round(x + w * 0.1), Math.round(y + h * 0.88), Math.round(w * 0.8), Math.round(h * 0.04));
      const lit = [1, 4, 6];
      for (let i = 0; i < 7; i += 1) {
        ctx.fillStyle = lit.includes(i) ? '#e0b060' : '#3a2a28';
        ctx.fillRect(Math.round(x + w * (0.14 + i * 0.105)), Math.round(y + h * 0.38), Math.round(w * 0.07), Math.round(h * 0.14));
        ctx.fillStyle = lit.includes(6 - i) ? '#e0b060' : '#3a2a28';
        ctx.fillRect(Math.round(x + w * (0.14 + i * 0.105)), Math.round(y + h * 0.66), Math.round(w * 0.07), Math.round(h * 0.16));
      }
    },
  },

  barn: {
    w: 1.1,
    h: 0.75,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.fillStyle = '#8d4038';
      ctx.fillRect(Math.round(x + w * 0.08), Math.round(y + h * 0.34), Math.round(w * 0.84), Math.round(h * 0.6));
      ctx.fillStyle = '#5d5048';
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.4);
      ctx.lineTo(x + w * 0.14, y + h * 0.14);
      ctx.lineTo(x + w * 0.5, y + h * 0.02);
      ctx.lineTo(x + w * 0.86, y + h * 0.14);
      ctx.lineTo(x + w, y + h * 0.4);
      ctx.closePath();
      ctx.fill();
      // white X doors
      ctx.fillStyle = '#d8d4c8';
      ctx.fillRect(Math.round(x + w * 0.38), Math.round(y + h * 0.55), Math.round(w * 0.24), Math.round(h * 0.39));
      ctx.strokeStyle = '#8d4038';
      ctx.lineWidth = Math.max(1, w * 0.02);
      ctx.beginPath();
      ctx.moveTo(x + w * 0.38, y + h * 0.55); ctx.lineTo(x + w * 0.62, y + h * 0.94);
      ctx.moveTo(x + w * 0.62, y + h * 0.55); ctx.lineTo(x + w * 0.38, y + h * 0.94);
      ctx.stroke();
    },
  },

  parkedCar: {
    w: 0.42,
    h: 0.16,
    centered: true,
    collide: 0.4,
    draw(ctx, x, y, w, h, sprite) {
      const col = sprite.hue || '#5d6a78';
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(Math.round(x + w * 0.04), Math.round(y + h * 0.88), Math.round(w * 0.92), Math.max(1, Math.round(h * 0.12)));
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y + h * 0.38), Math.round(w), Math.round(h * 0.42));
      ctx.fillRect(Math.round(x + w * 0.22), Math.round(y + h * 0.1), Math.round(w * 0.5), Math.round(h * 0.34));
      ctx.fillStyle = '#2b2f36';
      ctx.fillRect(Math.round(x + w * 0.26), Math.round(y + h * 0.16), Math.round(w * 0.42), Math.round(h * 0.24));
      ctx.fillStyle = '#14161b';
      ctx.fillRect(Math.round(x + w * 0.12), Math.round(y + h * 0.74), Math.round(w * 0.16), Math.round(h * 0.24));
      ctx.fillRect(Math.round(x + w * 0.7), Math.round(y + h * 0.74), Math.round(w * 0.16), Math.round(h * 0.24));
    },
  },

  kennel: {
    w: 0.5,
    h: 0.3,
    centered: true,
    draw(ctx, x, y, w, h) {
      ctx.fillStyle = '#7d3b34';
      ctx.fillRect(Math.round(x + w * 0.1), Math.round(y + h * 0.3), Math.round(w * 0.8), Math.round(h * 0.64));
      ctx.fillStyle = '#4a2a26';
      ctx.beginPath();
      ctx.moveTo(x, y + h * 0.34);
      ctx.lineTo(x + w * 0.5, y);
      ctx.lineTo(x + w, y + h * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1d1512';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + h * 0.78, w * 0.16, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(Math.round(x + w * 0.34), Math.round(y + h * 0.78), Math.round(w * 0.32), Math.round(h * 0.16));
    },
  },

  /**
   * Someone crossing. Their `offset` is mutated every frame by updatePeds() —
   * the renderer just draws whatever x they have reached. Legs alternate on
   * sprite.phase, which advances only while they walk, so someone waiting at
   * the kerb stands still instead of jogging on the spot.
   */
  ped: {
    w: 0.11,
    h: 0.30,
    centered: true,
    collide: 0.16,
    draw(ctx, x, y, w, h, sprite) {
      const step = Math.sin((sprite.phase || 0) * Math.PI * 2);
      const cx = x + w / 2;
      const skin = '#c9a184';
      const coat = sprite.coat || '#7d4646';
      const legs = '#33363e';
      // head
      ctx.fillStyle = skin;
      ctx.fillRect(Math.round(cx - w * 0.18), Math.round(y), Math.max(2, Math.round(w * 0.36)), Math.max(2, Math.round(h * 0.16)));
      // coat
      ctx.fillStyle = coat;
      ctx.fillRect(Math.round(cx - w * 0.3), Math.round(y + h * 0.16), Math.max(2, Math.round(w * 0.6)), Math.max(2, Math.round(h * 0.42)));
      // legs, scissoring as they walk
      ctx.fillStyle = legs;
      const lh = h * 0.42;
      const spread = w * 0.16 * step;
      ctx.fillRect(Math.round(cx - w * 0.2 - spread), Math.round(y + h * 0.58), Math.max(1, Math.round(w * 0.16)), Math.round(lh));
      ctx.fillRect(Math.round(cx + w * 0.04 + spread), Math.round(y + h * 0.58), Math.max(1, Math.round(w * 0.16)), Math.round(lh));
    },
  },
};

/* ---------------------------------------------------------------------------
   THE RENDERER
   --------------------------------------------------------------------------- */

export default class RoadRenderer {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object}   opts
   * @param {function} opts.onTown        (pass) fired each time she reaches the
   *                                      town, with which pass this is (1-based)
   * @param {function} opts.onCrash      fired once, just after the camper —
   *                                      the far side of the white is Act 8
   * @param {function} opts.onTick        ({ speedKmh, odoKm }) ~10/s
   * @param {object}   opts.carImages     { straight, left, right } HTMLImages
   * @param {number}   opts.seed          scenery seed; same seed, same road
   */
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.opts = opts;

    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    this.ctx = canvas.getContext('2d', { alpha: false });
    this.ctx.imageSmoothingEnabled = false;

    this.rand = mulberry32(opts.seed ?? 1337);

    // Billboard images baked from Kenney's CC0 suburban kit by
    // tools/build_town.py — real assets for the buildings that appear most.
    // Each is checked for .complete at draw time; until it arrives nothing is
    // drawn, which at worst means a house pops in a frame late on first load.
    this.images = {};
    for (const key of ['house-a', 'house-b', 'house-c', 'house-d', 'house-e',
      'post-office', 'school']) {
      const img = new Image();
      img.src = `/art/act7/${key}.png`;
      this.images[key] = img;
    }

    this.segments = [];
    this.trackLength = 0;
    this.townZ = 0;
    this.dinerZ = 0;

    this.reset();
    this.buildTrack();

    this.keys = { left: false, right: false, accel: false, brake: false };
    this.onKey = this.onKey.bind(this);
    this.loop = this.loop.bind(this);
  }

  /* -- lifecycle -------------------------------------------------------- */

  reset() {
    this.position = 0;
    this.speed = 0;
    this.playerX = 0;
    this.state = 'driving';        // driving → arriving → done
    this.lap = 1;
    this.townPassFired = 0;
    this.runaway = null;
    this.crashT = 0;
    this.didCrash = false;
    this.odometer = 0;
    this.elapsed = 0;
    this.offRoadTime = 0;
    this.skyOffset = 0;
    this.hillOffset = 0;
    this.paused = false;
    this.accumulator = 0;
    this.lastFrame = 0;
    this.tickAccum = 0;
    this.frameId = 0;
    this.motionFrame = 0;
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

  /** Dialogue is up. Keep drawing — a black rectangle mid-act reads as a bug. */
  setPaused(p) {
    this.paused = p;
    if (!p) this.keys = { left: false, right: false, accel: false, brake: false };
  }

  onKey(e) {
    const down = e.type === 'keydown';
    switch (e.key) {
      case 'ArrowLeft': case 'a': case 'A': case 'q': case 'Q':
        this.keys.left = down; break;                       // q for an AZERTY keyboard
      case 'ArrowRight': case 'd': case 'D':
        this.keys.right = down; break;
      case 'ArrowUp': case 'w': case 'W': case 'z': case 'Z':
        this.keys.accel = down; break;
      case 'ArrowDown': case 's': case 'S':
        this.keys.brake = down; break;
      default: return;
    }
    e.preventDefault();
  }

  /* -- building the road ------------------------------------------------ */

  lastY() {
    return this.segments.length === 0 ? 0 : this.segments[this.segments.length - 1].p2.world.y;
  }

  addSegment(curve, y) {
    const n = this.segments.length;
    this.segments.push({
      index: n,
      p1: { world: { x: 0, y: this.lastY(), z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
      p2: { world: { x: 0, y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
      curve,
      sprites: [],
      color: Math.floor(n / RUMBLE_LENGTH) % 2 ? COLORS.DARK : COLORS.LIGHT,
      fog: 1,
      clip: HEIGHT,
    });
  }

  /**
   * enter/hold/leave are segment counts; the curve eases in and out so the
   * wheel never has to be yanked. y is the height change in segment lengths.
   */
  addRoad(enter, hold, leave, curve, y) {
    const startY = this.lastY();
    const endY = startY + y * SEGMENT_LENGTH;
    const total = enter + hold + leave;
    for (let n = 0; n < enter; n++) this.addSegment(easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total));
    for (let n = 0; n < hold; n++) this.addSegment(curve, easeInOut(startY, endY, (enter + n) / total));
    for (let n = 0; n < leave; n++) this.addSegment(easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
  }

  addStraight(n) { this.addRoad(n, n, n, 0, 0); }
  addCurve(n, curve, height) { this.addRoad(n, n, n, curve, height); }
  addHill(n, height) { this.addRoad(n, n, n, 0, height); }
  addSCurves(n, c) {
    this.addRoad(n, n, n, -c, 0);
    this.addRoad(n, n, n, c, 0);
  }

  addSprite(n, kind, offset) {
    const sprite = { kind, offset };
    if (this.segments[n]) this.segments[n].sprites.push(sprite);
    return sprite;
  }

  /**
   * The route. ~950 segments = 1.9km: about a minute driven properly, and
   * something happening — a crossing, a chevron bend, the roadworks — every
   * fifteen seconds or so of it. Shorten by trimming this list — it is plain
   * data and nothing else in the file depends on how long it is.
   *
   * HEIGHTS ARE GRADIENTS, NOT ALTITUDES. `y` in addRoad is measured in
   * segment lengths, so a rise of 12 over a 105-segment section is 2400 units
   * up per 21000 along — 11%, steep but drivable. The first draft used 40 over
   * the same distance, which is a 38% wall: the road rears up, the hidden-
   * surface test throws away everything behind it, and it looks broken.
   */
  /**
   * The track is a CIRCUIT and nothing on it says so.
   *
   * She spawns on open road, drives through forest, over the hill past the
   * big house, and arrives at a town. Then the road takes her out the far
   * side, through more forest — and delivers her back to the same town, with
   * the same dent in the same awning. No finish line exists. The only
   * instrumentation is an odometer, counting kilometres the town refuses to
   * honour.
   *
   * Heights MUST sum to zero over the lap or the seam shows as a cliff when
   * the draw distance wraps: +ROLL +HILL −HILL −ROLL = 0.
   */
  buildTrack() {
    const EASY = 1.8, MED = 3.4, HARD = 5.0;
    const ROLL = 3.5;
    const HILL = 12;

    this.segments = [];
    this.peds = [];

    this.addStraight(14);                 // the car park, and out
    this.addRoad(15, 15, 15, 0, ROLL);    // fields
    this.addCurve(20, MED, 0);
    this.addSCurves(12, EASY);            // into the forest
    this.addCurve(25, -HARD, 0);          // sharp left — chevrons
    this.addHill(25, HILL);               // the climb
    this.addRoad(15, 15, 15, EASY, -HILL);
    this.addStraight(6);
    // Colony House, on the hill above town, where the climb crests — set
    // well off the road, reached only by its own loop road. It watches the
    // whole main street arrive.
    this.addSprite(this.segments.length - 66, 'colonyHouse', -3.3);
    this.addSprite(this.segments.length - 62, 'sideRoad', -1.9).dirt = true;

    const townStart = this.segments.length;
    this.addStraight(46);                 // ---- the main street ----
    this.addCurve(20, -EASY, -ROLL);      // out the far side
    this.addCurve(22, MED, 0);
    this.addStraight(10);                 // and the seam, back to the start

    this.trackLength = this.segments.length * SEGMENT_LENGTH;
    this.townZ = townStart * SEGMENT_LENGTH;

    /* ---- the town, from the map and the town bible ------------------- *
     *
     * South entrance to north exit, with ROOM BETWEEN THINGS — a country
     * town is mostly gaps, and the buildings sit well back from the kerb.
     *
     * From the notes: the car graveyard south of town; the fallen tree at
     * the entrance; the clinic in the old school, set back; the sheriff's
     * station sharing the post office; the Grand Rapids bus parked for good
     * between the post office and the playground; the diner mid-street; the
     * church; the Liu, blue and grey houses; the gas station; Colony House
     * off on its hill road; the barn at the edge; and the Star Magic Motel,
     * which is a pool and a neon sign and no motel at all.
     */

    const t = (n) => townStart + n;

    // the car graveyard, south of town — generations of arrivals, rusting
    for (const [n, off, hue] of [
      [t(-44), -2.8, '#6a5548'], [t(-42), 3.1, '#5d5a48'],
      [t(-38), -3.4, '#705248'], [t(-36), -2.5, '#5a4a42'],
      [t(-33), 2.7, '#66594e'],
    ]) {
      this.addSprite(n, 'parkedCar', off).hue = hue;
    }
    this.addSprite(t(-40), 'camper', 2.4);

    // the approach
    this.addSprite(t(-20), 'pond', 3.2);
    this.addSprite(t(-8), 'fallenTree', -1.8);
    this.addSprite(t(-4), 'sign50', 1.35);

    // the clinic, in the old school, set back off the road
    Object.assign(this.addSprite(t(4), 'img', -3.0), { img: 'school', w: 1.5 });
    this.addSprite(t(8), 'sideRoad', -1.9);
    Object.assign(this.addSprite(t(10), 'fingerpost', -1.5), { dir: -1, text: 'ÉCOLE' });

    // Sara's house, then the sheriff's station in the old post office,
    // with the bus parked just past it
    Object.assign(this.addSprite(t(16), 'img', -2.6), { img: 'house-a', w: 1.2 });
    Object.assign(this.addSprite(t(22), 'img', 2.4), { img: 'post-office', w: 1.6 });
    this.addSprite(t(26), 'bus', 1.5);

    const dinerSeg = t(32);
    this.addSprite(dinerSeg, 'diner', -2.7);
    this.dinerZ = dinerSeg * SEGMENT_LENGTH;

    this.addSprite(t(38), 'playground', 2.6);
    this.addCrossing(t(42));

    // the church, and the houses with talismans on their doors
    this.addSprite(t(52), 'chapel', -2.5);
    Object.assign(this.addSprite(t(58), 'img', 2.7), { img: 'house-b', w: 1.25 });   // the Liu home
    Object.assign(this.addSprite(t(62), 'img', -2.9), { img: 'house-e', w: 1.1 });
    Object.assign(this.addSprite(t(66), 'img', -2.7), { img: 'house-c', w: 1.2 });    // the blue house
    Object.assign(this.addSprite(t(72), 'img', 2.8), { img: 'house-d', w: 1.25 });    // the grey house
    this.addSprite(t(80), 'gasStation', 2.5);

    // the loop road that leads up to Colony House
    this.addSprite(t(86), 'sideRoad', 1.9);
    Object.assign(this.addSprite(t(84), 'fingerpost', 1.5), { dir: 1, text: 'COLONY HOUSE' });
    this.addSprite(t(90), 'sideRoad', -1.9);

    // the Star Magic Motel: a pool, a sign, no motel
    this.addSprite(t(104), 'starMagic', 2.6);

    // the barn on its farm track, and the way out
    this.addSprite(t(112), 'sideRoad', 1.9).dirt = true;
    Object.assign(this.addSprite(t(110), 'fingerpost', 1.5), { dir: 1, text: 'FERME' });
    this.addSprite(t(116), 'barn', 3.0);
    this.addSprite(t(122), 'fallenTree', 1.8);
    this.addSprite(t(130), 'pond', -3.1);

    // parked cars at the kerb — one right outside the diner, like the still
    for (const [n, off, hue] of [
      [t(14), 1.3, '#5d6a78'], [t(31), -1.3, '#6a5d4a'],
      [t(33), -1.28, '#7a4a44'], [t(56), 1.28, '#4a5d52'],
    ]) {
      this.addSprite(n, 'parkedCar', off).hue = hue;
    }

    /* ---- outside town ------------------------------------------------ */

    this.addChevrons();

    // The forest. Dense pines everywhere the town isn't — the map's whole
    // argument is that the clearing is small and the woods are not.
    const townEnd = townStart + 136;
    for (let n = 6; n < this.segments.length - 4; n += 2) {
      if (n >= townStart - 50 && n <= townEnd) continue;
      if (this.rand() < 0.8) this.addSprite(n, 'pine', -(1.7 + this.rand() * 2.2));
      if (this.rand() < 0.8) this.addSprite(n, 'pine', 1.7 + this.rand() * 2.2);
      // second rank, further back, so the wall has depth
      if (this.rand() < 0.5) this.addSprite(n, 'pine', -(3.4 + this.rand() * 1.8));
      if (this.rand() < 0.5) this.addSprite(n, 'pine', 3.4 + this.rand() * 1.8);
    }
    for (let n = 10; n < this.segments.length - 8; n += 14) {
      if (n >= townStart - 50 && n <= townEnd) continue;
      this.addSprite(n, 'post', -1.12);
      this.addSprite(n, 'post', 1.12);
    }

    // No moving traffic. Parked cars only — in this town nobody drives
    // anywhere, which she is not expected to notice on pass one.
    this.cars = [];
  }

  /**
   * A passage piéton: three zebra segments, a 50 ahead of it, and one person
   * forever crossing. The sprite object is shared with this.peds, so
   * updatePeds() moving them moves what the renderer draws — there is no
   * second copy of their position to fall out of sync.
   */
  addCrossing(n) {
    if (!this.segments[n + 2]) return;
    for (let i = 0; i < 3; i += 1) this.segments[n + i].crossing = true;
    this.addSprite(n - 16, 'sign50', -1.28);

    const sprite = {
      kind: 'ped',
      offset: -1.3,
      phase: 0,
      coat: this.rand() < 0.5 ? '#7d4646' : '#4e5a70',
    };
    this.segments[n + 1].sprites.push(sprite);
    this.peds.push({
      sprite,
      x: -1.3 - this.rand() * 0.6,
      dir: 1,
      speed: 0.22 + this.rand() * 0.08,
      wait: this.rand() * 2,
      panic: 0,
      seg: n + 1,
    });
  }

  /*
   * ⬜ NO ROADWORKS IN THE LOOP. The chantier from the exam-drive version is
   * gone on purpose: cones and barriers imply workers, and workers imply a
   * world outside that sent them. This town has neither. The cone and barrier
   * sprites are kept above in case a future act wants a chantier.
   */

  /** Chevron boards on the outside of every bend sharp enough to need them. */
  addChevrons() {
    for (let n = 0; n < this.segments.length; n += 8) {
      const seg = this.segments[n];
      if (!seg || Math.abs(seg.curve) < 4.2) continue;
      // Outside of the bend: a left-hander pushes you right, so the boards
      // stand on the right — and their arrows point INTO the curve.
      const side = seg.curve < 0 ? 1.3 : -1.3;
      this.addSprite(n, 'chevron', side).dir = seg.curve < 0 ? -1 : 1;
    }
  }

  findSegment(z) {
    // Wraps, because the track does. z is always >= 0 here; the camera-ahead
    // offset can carry it past the seam, which used to clamp to the last
    // segment and pin the "player" a lap behind the camera for four segments.
    return this.segments[Math.floor(z / SEGMENT_LENGTH) % this.segments.length];
  }

  /* -- simulation ------------------------------------------------------- */

  update(dt) {
    const playerSegment = this.findSegment(this.position + PLAYER_Z);
    const speedPercent = this.speed / MAX_SPEED;
    const dx = dt * STEER_RATE * speedPercent;

    if (this.state === 'driving') {
      this.elapsed += dt;

      // No auto-centre. The car goes where she points it and stays where she
      // leaves it — a wheel that quietly steers itself back to the middle
      // feels like the game driving, and this act is about her driving.
      if (this.keys.left) this.playerX -= dx;
      else if (this.keys.right) this.playerX += dx;

      // The curve pushes her wide. Gently — this is the only thing in the act
      // that fights the player, and it must never win.
      this.playerX -= dx * speedPercent * playerSegment.curve * CENTRIFUGAL;

      if (this.keys.accel) this.speed += ACCEL * dt;
      else if (this.keys.brake) this.speed += BRAKE * dt;
      else this.speed += DECEL * dt;
    } else if (this.state === 'crashed') {
      // Impact. The world holds still, the white comes up — see render() —
      // and after a beat the act is handed the wreck.
      this.crashT += dt;
      if (this.crashT > 0.85) {
        this.state = 'done';
        this.didCrash = true;
        this.opts.onCrash?.();
      }
      return;
    } else {
      this.speed += DECEL * 1.8 * dt;
    }

    const offRoad = Math.abs(this.playerX) > 1;
    if (offRoad) {
      this.offRoadTime += dt;
      if (this.speed > OFF_ROAD_LIMIT) this.speed += OFF_ROAD_DECEL * dt;
    }

    this.playerX = clamp(this.playerX, -PLAYER_X_LIMIT, PLAYER_X_LIMIT);
    this.speed = clamp(this.speed, 0, MAX_SPEED);

    this.updatePeds(dt);
    if (this.state === 'driving') this.collide(playerSegment);

    // No speed floor. The exam-drive had one so nobody could stall the act;
    // here the act is a loop with no finish line, so a car that rolls to a
    // genuine stop when she lifts off is both honest and hers. The bump timer
    // still meters collision slowdowns.
    this.bump = Math.max(0, (this.bump || 0) - dt);

    const step = this.speed * dt;
    const prev = this.position;
    this.position += step;
    this.odometer += step;

    // The seam. Position wraps and the lap counter is the only witness —
    // there is no line on the road, because there is no line in the fiction.
    if (this.position >= this.trackLength) {
      this.position -= this.trackLength;
      this.lap += 1;
    }

    // Reaching the town, once per pass. Fired a little BEFORE the buildings so
    // the dialogue plays over the approach, with the town growing in the
    // windscreen behind it.
    const gateZ = this.townZ - 24 * SEGMENT_LENGTH;
    if (prev < gateZ && this.position >= gateZ && this.townPassFired < this.lap) {
      this.townPassFired = this.lap;
      this.opts.onTown?.(this.lap);

      // Pass three is the last one the road lets her finish. The camper is
      // seeded on the far side of town, coming the other way — see
      // updateRunaway() for why it cannot be dodged.
      if (this.lap >= 3 && !this.runaway) {
        this.runaway = {
          z: (this.townZ + 170 * SEGMENT_LENGTH) % this.trackLength,
          x: -0.5,
          speed: MAX_SPEED * 0.62,
        };
      }
    }

    this.updateRunaway(dt);
    this.updateCars(dt);

    // Background parallax, driven by how much road has bent underneath her.
    this.skyOffset += 0.0008 * playerSegment.curve * (this.speed * dt) / SEGMENT_LENGTH;
    this.hillOffset += 0.0025 * playerSegment.curve * (this.speed * dt) / SEGMENT_LENGTH;
  }

  /**
   * The camper, when its time comes.
   *
   * It comes the OTHER way — the only oncoming vehicle in the act, which is
   * itself the tell that something has changed. It closes at motorway speed
   * and drifts across into whatever lane she is in: this collision is not a
   * hazard to be dodged, it is the act's exit, the same way the door out of
   * every other act is. The white-out and the waking up in a room belong to
   * Act 8.
   */
  updateRunaway(dt) {
    if (!this.runaway || this.state !== 'driving') return;
    const r = this.runaway;
    r.z = (r.z - r.speed * dt + this.trackLength) % this.trackLength;

    let dz = r.z - (this.position + PLAYER_Z);
    if (dz < -this.trackLength / 2) dz += this.trackLength;
    if (dz > this.trackLength / 2) dz -= this.trackLength;

    // Inside two seconds of impact it stops keeping its side of the road and
    // eases across to her x. Whatever she does with the wheel, it follows.
    const closing = (r.speed + this.speed) || 1;
    const eta = dz / closing;
    if (eta < 2.0 && eta > 0) {
      r.x += (this.playerX - r.x) * Math.min(1, dt * 2.4);
    }

    if (dz > 0 && dz < SEGMENT_LENGTH * 1.1) {
      this.state = 'crashed';
      this.crashT = 0;
      this.speed = 0;
    }
  }

  /**
   * The other cars. They drive the same loop at their own pace and never stop
   * anywhere, which the player is not expected to notice and the act is not
   * going to point out.
   *
   * Rear-ending one is the same law as every collision here: costs speed,
   * never progress. She is slowed to just under their pace so she pops out
   * from behind rather than riding inside them.
   */
  updateCars(dt) {
    for (const car of this.cars) {
      car.z = (car.z + car.speed * dt) % this.trackLength;

      if (this.state !== 'driving') continue;
      // z gap, shortest way round the loop
      let dz = car.z - this.position - PLAYER_Z;
      if (dz < -this.trackLength / 2) dz += this.trackLength;
      if (Math.abs(dz) < SEGMENT_LENGTH * 1.4
        && Math.abs(this.playerX - car.offset) < 0.42
        && this.speed > car.speed) {
        this.speed = car.speed * 0.9;
        this.bump = 0.9;
      }
    }
  }

  /**
   * The people at the crossings, walking their loop: cross, wait on the far
   * kerb, cross back. The phase only advances while they move, so a person
   * waiting at the kerb stands, rather than jogging on the spot.
   */
  updatePeds(dt) {
    for (const p of this.peds) {
      p.panic = Math.max(0, p.panic - dt);
      if (p.wait > 0 && !p.panic) { p.wait -= dt; continue; }

      const v = p.speed * (p.panic ? 3.2 : 1);
      p.x += p.dir * v * dt;
      p.sprite.phase = (p.sprite.phase + v * dt * 3.4) % 1;

      if (Math.abs(p.x) > 1.35) {
        p.x = clamp(p.x, -1.4, 1.4);
        p.dir *= -1;
        p.panic = 0;
        p.wait = 1.5 + this.rand() * 3;
      }
      p.sprite.offset = p.x;
    }
  }

  /**
   * Hitting things costs SPEED, never progress — same law as the rest of the
   * game. The z window is one segment either side of the car; x is compared in
   * road-half-width units, the same units offsets are placed in.
   *
   * A pedestrian is different in exactly one way: they also flinch and hurry
   * off the road, so the mistake reads on them and not just on the speedo.
   */
  collide(playerSegment) {
    if (this.speed < CRAWL * 0.3) return;
    const CAR_W = 0.3;

    for (let i = -1; i <= 1; i += 1) {
      const seg = this.segments[(playerSegment.index + i + this.segments.length) % this.segments.length];
      if (!seg) continue;
      for (const sprite of seg.sprites) {
        const spec = SPRITES[sprite.kind];
        if (!spec?.collide) continue;
        if (Math.abs(this.playerX - sprite.offset) > (spec.collide + CAR_W) / 2) continue;

        this.speed = Math.min(this.speed, MAX_SPEED * 0.08);
        this.bump = 1.1;

        if (sprite.kind === 'ped') {
          const p = this.peds.find((q) => q.sprite === sprite);
          if (p) {
            p.panic = 1.4;
            p.wait = 0;
            // Away from the car, or to the nearest kerb from the middle.
            p.dir = sprite.offset > this.playerX ? 1 : -1;
          }
        }
      }
    }
  }

  loop(now) {
    const dt = Math.min(0.25, (now - this.lastFrame) / 1000);
    this.lastFrame = now;

    if (!this.paused) {
      this.accumulator += dt;
      while (this.accumulator >= STEP) {
        this.update(STEP);
        this.accumulator -= STEP;
      }

      this.motionFrame += 1;
      this.tickAccum += dt;
      if (this.tickAccum > 0.1) {
        this.tickAccum = 0;
        // No progress bar and no distance-to-go: the road would have to know
        // where it ends to report that, and it doesn't. The odometer is the
        // whole dashboard — kilometres that keep accruing while the town
        // declines to honour them. 100 world units = 1 m.
        this.opts.onTick?.({
          speedKmh: Math.round((this.speed / 100) * 3.6),
          odoKm: this.odometer / 100 / 1000,
        });
      }
    }

    this.render();
    this.raf = requestAnimationFrame(this.loop);
  }

  /* -- drawing ---------------------------------------------------------- */

  render() {
    const ctx = this.ctx;
    const baseSegment = this.findSegment(this.position);
    const basePercent = percentRemaining(this.position, SEGMENT_LENGTH);
    const playerSegment = this.findSegment(this.position + PLAYER_Z);
    const playerPercent = percentRemaining(this.position + PLAYER_Z, SEGMENT_LENGTH);
    const playerY = interpolate(playerSegment.p1.world.y, playerSegment.p2.world.y, playerPercent);
    const speedPercent = this.speed / MAX_SPEED;

    let maxy = HEIGHT;
    let x = 0;
    let dx = -(baseSegment.curve * basePercent);

    this.renderBackground(ctx);
    this.frameId += 1;
    const N = this.segments.length;

    // Front to back: project, then draw only what is above everything already
    // drawn. That `maxy` test is the entire hidden-surface algorithm.
    //
    // THE WRAP. Indices go modulo N, and a wrapped segment's world-z is small
    // again — projecting it against the camera's large z would put it behind
    // us. Lou's fix, used verbatim: pretend the camera is a lap back for those
    // segments by subtracting trackLength from its position.
    for (let n = 0; n < DRAW_DISTANCE; n++) {
      const seg = this.segments[(baseSegment.index + n) % N];
      if (!seg) break;
      const looped = seg.index < baseSegment.index;
      const camZ = this.position - (looped ? this.trackLength : 0);

      seg.fog = exponentialFog(n / DRAW_DISTANCE, FOG_DENSITY);
      seg.clip = maxy;
      seg.frame = this.frameId;

      project(seg.p1, this.playerX * ROAD_WIDTH - x, playerY + CAMERA_HEIGHT, camZ);
      project(seg.p2, this.playerX * ROAD_WIDTH - x - dx, playerY + CAMERA_HEIGHT, camZ);

      x += dx;
      dx += seg.curve;

      if (seg.p1.camera.z <= CAMERA_DEPTH) continue;   // behind the camera
      if (seg.p2.screen.y >= seg.p1.screen.y) continue; // over a crest, facing away
      if (seg.p2.screen.y >= maxy) continue;            // already hidden by a hill

      this.renderSegment(ctx, seg);
      maxy = seg.p2.screen.y;
    }

    // Back to front for the scenery, so near trees overlap far ones.
    for (let n = DRAW_DISTANCE - 1; n > 0; n--) {
      const seg = this.segments[(baseSegment.index + n) % N];
      if (!seg || !seg.p1.screen.scale || seg.frame !== this.frameId) continue;


      // A moving car on this segment this frame? Slot it in with the scenery
      // so nearer sprites still draw over it.
      for (const car of this.cars) {
        if (Math.floor(car.z / SEGMENT_LENGTH) !== seg.index) continue;
        const scale = seg.p1.screen.scale;
        const sx = seg.p1.screen.x + (scale * car.offset * ROAD_WIDTH * WIDTH) / 2;
        this.renderNpcCar(ctx, car, scale, sx, seg.p1.screen.y, seg.clip, seg.fog);
      }

      // The camper, if it is on this segment and on its way to her.
      if (this.runaway && Math.floor(this.runaway.z / SEGMENT_LENGTH) === seg.index) {
        const scale = seg.p1.screen.scale;
        const sx = seg.p1.screen.x + (scale * this.runaway.x * ROAD_WIDTH * WIDTH) / 2;
        this.renderRunaway(ctx, scale, sx, seg.p1.screen.y, seg.clip);
      }

      for (const sprite of seg.sprites) {
        const scale = seg.p1.screen.scale;
        const sx = seg.p1.screen.x + (scale * sprite.offset * ROAD_WIDTH * WIDTH) / 2;
        this.renderSprite(ctx, sprite, scale, sx, seg.p1.screen.y, seg.clip, seg.fog);
      }
    }

    this.renderSpeedLines(ctx, speedPercent);
    this.renderCar(ctx, playerSegment, speedPercent);

    // The white. It starts at the instant of impact and it does not go back
    // down — whatever is on the other side of it is Act 8's problem.
    if (this.state === 'crashed' || this.didCrash) {
      const a = this.didCrash ? 1 : Math.min(1, (this.crashT || 0) / 0.7);
      ctx.fillStyle = `rgba(244, 242, 236, ${a})`;
      ctx.fillRect(0, 0, WIDTH, HEIGHT);
    }
  }

  /**
   * The sense of speed, which the projection alone undersells: streaks that
   * radiate from the vanishing point, out at the edges where peripheral
   * vision lives, fading in above ~40% throttle and getting longer and
   * brighter the harder she goes.
   *
   * Deliberately deterministic per frame (mulberry off frameId, not
   * Math.random) so pausing for dialogue freezes the streaks mid-air instead
   * of leaving them boiling over a stopped road.
   */
  renderSpeedLines(ctx, speedPercent) {
    const f = (speedPercent - 0.4) / 0.6;
    if (f <= 0) return;
    const cx = WIDTH / 2;
    const cy = HEIGHT * 0.42;
    const rnd = mulberry32(this.motionFrame * 7919 + 17);

    ctx.save();
    ctx.strokeStyle = '#f2f0ea';
    for (let i = 0; i < 14; i += 1) {
      const a = rnd() * Math.PI * 2;
      // keep them out of the middle: min radius well past the road centre
      const r0 = (0.42 + rnd() * 0.5) * WIDTH * 0.5;
      const len = (14 + rnd() * 46) * f;
      const x0 = cx + Math.cos(a) * r0;
      const y0 = cy + Math.sin(a) * r0 * 0.72;
      if (y0 < 0 || y0 > HEIGHT || x0 < -30 || x0 > WIDTH + 30) continue;
      ctx.globalAlpha = (0.05 + rnd() * 0.1) * f;
      ctx.lineWidth = 1 + rnd() * 1.4;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(cx + Math.cos(a) * (r0 + len), cy + Math.sin(a) * (r0 + len) * 0.72);
      ctx.stroke();
    }
    ctx.restore();
  }

  /** The camper head-on: white box, black windscreen, headlights full on. */
  renderRunaway(ctx, scale, destX, destY, clipY) {
    const w = (scale * 0.72 * ROAD_WIDTH * WIDTH) / 2;
    const h = w * 0.78;
    if (w < 2) return;
    const x = destX - w / 2;
    const y = destY - h;
    if (y > HEIGHT || x + w < 0 || x > WIDTH) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, Math.max(0, clipY));
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(Math.round(x + w * 0.05), Math.round(destY - h * 0.05), Math.round(w * 0.9), Math.max(1, Math.round(h * 0.07)));
    ctx.fillStyle = '#d8d2c4';
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h * 0.92));
    ctx.fillStyle = '#8a5a4a';
    ctx.fillRect(Math.round(x), Math.round(y + h * 0.52), Math.round(w), Math.round(h * 0.08));
    ctx.fillStyle = '#1b1f26';
    ctx.fillRect(Math.round(x + w * 0.12), Math.round(y + h * 0.1), Math.round(w * 0.76), Math.round(h * 0.3));
    // headlights, and the bloom around them — the first thing she sees
    ctx.fillStyle = 'rgba(255,244,200,0.35)';
    ctx.fillRect(Math.round(x - w * 0.06), Math.round(y + h * 0.6), Math.round(w * 0.36), Math.round(h * 0.3));
    ctx.fillRect(Math.round(x + w * 0.7), Math.round(y + h * 0.6), Math.round(w * 0.36), Math.round(h * 0.3));
    ctx.fillStyle = '#fff2c0';
    ctx.fillRect(Math.round(x + w * 0.06), Math.round(y + h * 0.68), Math.round(w * 0.16), Math.round(h * 0.14));
    ctx.fillRect(Math.round(x + w * 0.78), Math.round(y + h * 0.68), Math.round(w * 0.16), Math.round(h * 0.14));
    ctx.restore();
  }

  /** One of the town's cars, from behind: body, cabin, taillights. */
  renderNpcCar(ctx, car, scale, destX, destY, clipY, fog) {
    const w = (scale * 0.58 * ROAD_WIDTH * WIDTH) / 2;
    const h = w * 0.62;
    if (w < 2) return;
    const x = destX - w / 2;
    const y = destY - h;
    if (y > HEIGHT || x + w < 0 || x > WIDTH) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, Math.max(0, clipY));
    ctx.clip();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(Math.round(x + w * 0.06), Math.round(destY - h * 0.06), Math.round(w * 0.88), Math.max(1, Math.round(h * 0.08)));
    ctx.fillStyle = car.hue;
    ctx.fillRect(Math.round(x), Math.round(y + h * 0.35), Math.round(w), Math.round(h * 0.55));
    ctx.fillRect(Math.round(x + w * 0.16), Math.round(y), Math.round(w * 0.68), Math.round(h * 0.4));
    ctx.fillStyle = '#2b2f36';
    ctx.fillRect(Math.round(x + w * 0.22), Math.round(y + h * 0.08), Math.round(w * 0.56), Math.round(h * 0.28));
    ctx.fillStyle = '#a63028';
    ctx.fillRect(Math.round(x + w * 0.06), Math.round(y + h * 0.48), Math.round(w * 0.14), Math.round(h * 0.14));
    ctx.fillRect(Math.round(x + w * 0.8), Math.round(y + h * 0.48), Math.round(w * 0.14), Math.round(h * 0.14));
    if (fog < 1) {
      ctx.globalAlpha = 1 - fog;
      ctx.fillStyle = COLORS.FOG;
      ctx.fillRect(x, y, w, h);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  renderBackground(ctx) {
    const horizon = HEIGHT / 2;

    const sky = ctx.createLinearGradient(0, 0, 0, horizon);
    sky.addColorStop(0, COLORS.SKY_TOP);
    sky.addColorStop(1, COLORS.SKY_BOTTOM);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, horizon + 1);

    // Two sine ridges. Not the Vosges, but they move when the road bends and
    // that is the only job a background has here.
    const ridge = (amp, period, phase, top, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(0, horizon + 1);
      for (let px = 0; px <= WIDTH; px += 4) {
        const y = top + Math.sin((px + phase) / period) * amp + Math.sin((px + phase) / (period * 0.37)) * (amp * 0.35);
        ctx.lineTo(px, Math.round(y));
      }
      ctx.lineTo(WIDTH, horizon + 1);
      ctx.closePath();
      ctx.fill();
    };

    ridge(16, 210, this.skyOffset * WIDTH, horizon - 26, COLORS.HILL_FAR);
    ridge(9, 84, this.hillOffset * WIDTH, horizon - 8, COLORS.HILL_NEAR);

    // The ground below the horizon, so the first drawn segment has something
    // to sit on when the road crests away.
    ctx.fillStyle = COLORS.DARK.grass;
    ctx.fillRect(0, horizon, WIDTH, HEIGHT - horizon);
  }

  renderSegment(ctx, seg) {
    const { color } = seg;
    const x1 = seg.p1.screen.x, y1 = seg.p1.screen.y, w1 = seg.p1.screen.w;
    const x2 = seg.p2.screen.x, y2 = seg.p2.screen.y, w2 = seg.p2.screen.w;

    const r1 = w1 / Math.max(6, 2 * LANES);
    const r2 = w2 / Math.max(6, 2 * LANES);
    const l1 = w1 / Math.max(32, 8 * LANES);
    const l2 = w2 / Math.max(32, 8 * LANES);

    ctx.fillStyle = color.grass;
    ctx.fillRect(0, y2, WIDTH, y1 - y2);

    polygon(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, color.rumble);
    polygon(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, color.rumble);
    polygon(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, color.road);

    // A passage piéton: bands of white laid ACROSS the road. Drawn from the
    // same four projected corners as the tarmac, so they bend and foreshorten
    // with it instead of floating on top.
    if (seg.crossing) {
      const stripes = 7;
      for (let i = 0; i < stripes; i += 1) {
        const t0 = -1 + (i + 0.18) * (2 / stripes);
        const t1 = -1 + (i + 0.82) * (2 / stripes);
        polygon(
          ctx,
          x1 + t0 * w1, y1, x1 + t1 * w1, y1,
          x2 + t1 * w2, y2, x2 + t0 * w2, y2,
          '#e4e1d6',
        );
      }
    }

    // The centre line dashes because only the LIGHT palette carries `lane`,
    // and the palette alternates every RUMBLE_LENGTH segments.
    if (color.lane) {
      const lw1 = (w1 * 2) / LANES;
      const lw2 = (w2 * 2) / LANES;
      let lx1 = x1 - w1 + lw1;
      let lx2 = x2 - w2 + lw2;
      for (let lane = 1; lane < LANES; lane++, lx1 += lw1, lx2 += lw2) {
        polygon(ctx, lx1 - l1 / 2, y1, lx1 + l1 / 2, y1, lx2 + l2 / 2, y2, lx2 - l2 / 2, y2, color.lane);
      }
    }

    if (seg.fog < 1) {
      ctx.globalAlpha = 1 - seg.fog;
      ctx.fillStyle = COLORS.FOG;
      ctx.fillRect(0, y2, WIDTH, y1 - y2);
      ctx.globalAlpha = 1;
    }
  }

  renderSprite(ctx, sprite, scale, destX, destY, clipY, fog) {
    // Distant sprites are drawn TRANSLUCENT, not just washed over: a fog rect
    // on top cannot stop hundreds of stacked far pines summing into a solid
    // block at the vanishing point, but alpha on the sprites themselves can.
    const bodyAlpha = Math.min(1, fog * 1.8);
    if (bodyAlpha < 0.08) return;

    // Image billboards: a baked render instead of a draw function. Same
    // projection, same clip, same fog wash.
    if (sprite.img) {
      const img = this.images[sprite.img];
      if (!img?.complete || !img.naturalWidth) return;
      const w = (scale * (sprite.w || 1) * ROAD_WIDTH * WIDTH) / 2;
      const h = w * (img.naturalHeight / img.naturalWidth);
      if (w < 1) return;
      const x = destX - w / 2;
      const y = destY - h;
      if (y > HEIGHT || x + w < 0 || x > WIDTH) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, WIDTH, Math.max(0, clipY));
      ctx.clip();
      ctx.globalAlpha = bodyAlpha;
      ctx.drawImage(img, Math.round(x), Math.round(y), Math.round(w), Math.round(h));
      if (fog < 1) {
        ctx.globalAlpha = (1 - fog) * bodyAlpha;
        ctx.fillStyle = COLORS.FOG;
        ctx.fillRect(x, y, w, h);
      }
      ctx.restore();
      return;
    }

    const spec = SPRITES[sprite.kind];
    if (!spec) return;

    let w = (scale * spec.w * ROAD_WIDTH * WIDTH) / 2;
    // Ground-hugging fakes (junction wedges, fingerposts) stop growing past
    // their readable size: a billboard that outgrows the viewport at close
    // range reads as a wall, and a junction is the one sprite whose fake
    // perspective must never be examined that closely.
    if (spec.maxW) w = Math.min(w, spec.maxW);
    const h = w * (spec.h / spec.w);
    if (w < 1 || h < 1) return;

    // Roadside scenery hangs off its own x so a tree's trunk stays put as it
    // scales; anything ON the road (cones, people) is centred on its offset,
    // because its offset is also its collision x and the two must agree.
    const x = spec.centered
      ? destX - w / 2
      : destX + (sprite.offset < 0 ? -w : 0);
    const y = destY - h;
    if (y > HEIGHT || x + w < 0 || x > WIDTH) return;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, Math.max(0, clipY));
    ctx.clip();
    ctx.globalAlpha = bodyAlpha;
    spec.draw(ctx, x, y, w, h, sprite);
    if (fog < 1) {
      ctx.globalAlpha = (1 - fog) * bodyAlpha;
      ctx.fillStyle = COLORS.FOG;
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
  }

  /**
   * The car, drawn from behind in flat colour. No asset, no sheet — swap in a
   * pixel sprite later by giving the constructor `carImage` and drawing it
   * here instead. The roof box is the auto-école sign; it is the only joke
   * in the renderer and it does not need a line of dialogue to land.
   */
  renderCar(ctx, playerSegment, speedPercent) {
    const w = 132;
    const h = 66;
    const bounce = (1.4 * Math.random() * speedPercent * (Math.abs(this.playerX) > 1 ? 2.6 : 0.45))
      * (Math.random() < 0.5 ? -1 : 1);
    const updown = playerSegment.p2.world.y - playerSegment.p1.world.y;

    const cx = Math.round(WIDTH / 2);
    const cy = Math.round(HEIGHT - 34 + bounce - updown * 0.012);
    const x = Math.round(cx - w / 2);
    const y = Math.round(cy - h);
    const lean = Math.round((this.keys.right ? 3 : 0) - (this.keys.left ? 3 : 0));

    /*
     * The baked 3D car, when its images have arrived. Three yaw renders, picked
     * by steering — the whole car turns rather than sliding sideways, which is
     * most of what makes it read as a body instead of a decal.
     *
     * The auto-école roof sign, her plate and the brake glow are still drawn on
     * top: they are the personal details, and baking them into the renders
     * would mean re-running the bake to change a joke.
     */
    const imgs = this.opts.carImages;
    const pick = this.keys.left ? imgs?.left : this.keys.right ? imgs?.right : imgs?.straight;
    if (pick?.complete && pick.naturalWidth) {
      const iw = 112;
      const ih = Math.round(iw * (pick.naturalHeight / pick.naturalWidth));
      const ix = Math.round(cx - iw / 2);
      const iy = Math.round(cy - ih);

      ctx.fillStyle = 'rgba(0,0,0,0.30)';
      ctx.fillRect(ix + 8, cy - 5, iw - 16, 7);
      ctx.drawImage(pick, ix, iy, iw, ih);

      // roof sign, riding the cabin
      ctx.fillStyle = '#e6e3da';
      ctx.fillRect(cx - 20 + lean * 2, iy - 8, 40, 11);
      ctx.fillStyle = '#22242a';
      ctx.font = '700 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('AUTO-ÉCOLE', cx + lean * 2, iy - 2);

      // her plate, over the model's blank one
      ctx.fillStyle = '#dcd8cc';
      ctx.fillRect(cx - 16, cy - 16, 32, 10);
      ctx.fillStyle = '#22242a';
      ctx.font = '700 7px monospace';
      ctx.fillText('CHI-906', cx, cy - 11);

      // brake glow over the model's own taillights
      if (this.keys.brake) {
        ctx.fillStyle = 'rgba(255,96,72,0.85)';
        ctx.fillRect(ix + Math.round(iw * 0.10), iy + Math.round(ih * 0.60), Math.round(iw * 0.16), Math.round(ih * 0.09));
        ctx.fillRect(ix + Math.round(iw * 0.74), iy + Math.round(ih * 0.60), Math.round(iw * 0.16), Math.round(ih * 0.09));
      }

      // THE dent — passenger side, never explained. See chapter6.toTheCar.
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.fillRect(ix + Math.round(iw * 0.72), iy + Math.round(ih * 0.76), 11, 5);
      return;
    }

    if (this.opts.carImage) {
      ctx.drawImage(this.opts.carImage, x + lean, y, w, h);
      return;
    }

    /*
     * A small old hatchback, seen from behind. The proportions carry it: a
     * body two-thirds the width of the wheel track reads as a cardboard box,
     * so the wheels sit INSIDE the body's silhouette and only poke below it,
     * and the cabin tapers — roof narrower than shoulders, shoulders narrower
     * than bumper. The roof leans into the steer a little more than the body,
     * which is all "weight transfer" needs to mean at this size.
     */
    const L = lean;
    const L2 = lean * 2;                     // the roof leans harder
    const cw = w;                            // bumper width
    const bw = Math.round(w * 0.9);          // shoulders
    const rw = Math.round(w * 0.64);         // roof

    // ground shadow
    ctx.fillStyle = 'rgba(0,0,0,0.30)';
    ctx.fillRect(x + 6, y + h - 5, cw - 12, 7);

    // wheels — under the body, poking out below the sill
    ctx.fillStyle = '#14161b';
    ctx.fillRect(x + 6 + L, y + h - 12, 20, 12);
    ctx.fillRect(x + cw - 26 + L, y + h - 12, 20, 12);

    // bumper, then body, then shoulders — darker as it steps down
    ctx.fillStyle = '#701f26';                                     // bumper
    ctx.fillRect(x + L, y + h - 22, cw, 14);
    ctx.fillStyle = '#8f2f34';                                     // body
    ctx.fillRect(x + Math.round((cw - bw) / 2) + L, y + 22, bw, h - 38);
    ctx.fillStyle = '#9d3a3d';                                     // shoulder highlight
    ctx.fillRect(x + Math.round((cw - bw) / 2) + L, y + 22, bw, 5);

    // cabin: C-pillars and the rear screen between them
    const rx = x + Math.round((cw - rw) / 2);
    ctx.fillStyle = '#7d262c';                                     // pillars
    ctx.fillRect(rx + L2, y + 4, rw, 20);
    ctx.fillStyle = '#262b34';                                     // glass
    ctx.fillRect(rx + 5 + L2, y + 7, rw - 10, 15);
    ctx.fillStyle = '#3a4250';                                     // glass glint
    ctx.fillRect(rx + 5 + L2, y + 7, Math.round((rw - 10) * 0.35), 15);
    ctx.fillStyle = '#9d3a3d';                                     // roof line
    ctx.fillRect(rx + L2, y + 2, rw, 4);

    // the auto-école roof sign, riding on the roof lean
    ctx.fillStyle = '#e6e3da';
    ctx.fillRect(x + cw / 2 - 20 + L2, y - 9, 40, 11);
    ctx.fillStyle = '#22242a';
    ctx.font = '700 8px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('AUTO-ÉCOLE', x + cw / 2 + L2, y - 3);

    // light clusters — tall, at the corners, bright under braking
    ctx.fillStyle = this.keys.brake ? '#ff6a55' : '#a63028';
    ctx.fillRect(x + 4 + L, y + 26, 13, 14);
    ctx.fillRect(x + cw - 17 + L, y + 26, 13, 14);
    ctx.fillStyle = '#d8892f';                                     // indicators
    ctx.fillRect(x + 17 + L, y + 26, 5, 6);
    ctx.fillRect(x + cw - 22 + L, y + 26, 5, 6);

    // plate, dent, badge
    ctx.fillStyle = '#dcd8cc';
    ctx.fillRect(x + cw / 2 - 16 + L, y + 44, 32, 10);
    ctx.fillStyle = '#22242a';
    ctx.font = '700 7px monospace';
    ctx.fillText('CHI-906', x + cw / 2 + L, y + 49);
    // THE dent — passenger side, never explained. See chapter6.toTheCar.
    ctx.fillStyle = '#701f26';
    ctx.fillRect(x + cw - 30 + L, y + 47, 12, 6);
    ctx.fillStyle = '#5c161c';
    ctx.fillRect(x + cw - 27 + L, y + 49, 7, 3);

    // wing mirrors
    ctx.fillStyle = '#7d262c';
    ctx.fillRect(x - 5 + L, y + 24, 7, 6);
    ctx.fillRect(x + cw - 2 + L, y + 24, 7, 6);
  }
}

// SPRITES is exported for TownDrive, which bakes these same draw functions
// into billboard textures — one art source, two renderers.
export { WIDTH as ROAD_VIEW_W, HEIGHT as ROAD_VIEW_H, MAX_SPEED, SPRITES };
