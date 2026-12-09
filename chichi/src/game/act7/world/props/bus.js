/**
 * bus — the Grand Rapids Runner.
 *
 * An intercity coach that drove into the township and can never leave. It sits
 * parked in the middle of the village, permanently, and it is the most literal
 * statement the place makes: something arrived here with a destination on the
 * front and that destination stopped existing.
 *
 * WHICH IS WHY THE DESTINATION BOARD IS THE POINT. Everything else about this
 * model is a box with a window band; the board above the windscreen is the
 * only part doing narrative work, so it gets a real CanvasTexture with real
 * type on it. Legible at about 25m, a smear beyond — which is right, because
 * she should have to slow down to read it.
 *
 * Derelict, not wrecked. Flat tyres so it sits low, dulled paint, a couple of
 * dark windows. It should look like it could still start, and like nobody has
 * tried in a long time.
 */

import * as THREE from 'three';

const SPEC = {
  len: 11.0,
  width: 2.5,
  bodyH: 2.05,          // waistline up from the floor pan
  floorH: 0.72,         // ground to floor pan — a coach is high off the road
  glassH: 1.05,
  roofCrown: 0.16,      // slight camber, so the roof is not a flat lid

  wheelR: 0.52,
  wheelW: 0.28,
  frontAxle: 0.30,      // fraction of length from the nose
  rearAxle: 0.74,       // twin axle centre
  twinGap: 1.35,

  boardW: 1.7,
  boardH: 0.36,
};

const COLOURS = {
  body: 0xb9b3a4,        // bone, gone grey
  skirt: 0x5d6b74,       // the lower band, a faded municipal blue
  roof: 0xa8a294,
  glass: 0x2c333a,
  glassDead: 0x1a1d21,   // boarded or broken
  rubber: 0x25272a,
  rust: 0x6b4a35,
  chrome: 0x8e9296,
};

const box = (w, h, d, colour, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: colour }),
  );
  m.position.set(x, y + h / 2, z);
  return m;
};

/** The destination board. The one thing on this bus worth reading. */
function boardTexture(text) {
  const W = 512;
  const H = Math.round(W * (SPEC.boardH / SPEC.boardW));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');

  x.fillStyle = '#141619';
  x.fillRect(0, 0, W, H);

  // Split-flap boards are warm white on black, and the warmth is most of what
  // makes it read as a vehicle sign rather than a label.
  x.fillStyle = '#e8d9a8';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  let size = Math.round(H * 0.62);
  do {
    x.font = `700 ${size}px "Segoe UI", Arial, sans-serif`;
    size -= 2;
  } while (x.measureText(text).width > W - 28 && size > 8);
  x.fillText(text, W / 2, H / 2 + 1);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/**
 * The window band. Panes are separate quads with pillars between, because a
 * single dark strip reads as a painted line and a row of discrete windows
 * reads as a bus.
 */
function windowBand(seed) {
  const g = new THREE.Group();
  const panes = 8;
  const pillar = 0.12;
  const usable = SPEC.len * 0.78;
  const paneW = usable / panes - pillar;
  const y = SPEC.floorH + SPEC.bodyH - SPEC.glassH / 2 - 0.1;

  for (let i = 0; i < panes; i += 1) {
    // Deterministic: the same two windows are always out.
    const dead = ((i * 7 + seed) % 11) < 2;
    const mat = new THREE.MeshLambertMaterial({
      color: dead ? COLOURS.glassDead : COLOURS.glass,
    });
    const z = -usable / 2 + i * (paneW + pillar) + paneW / 2;
    for (const side of [-1, 1]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(paneW, SPEC.glassH), mat);
      m.position.set(side * (SPEC.width / 2 + 0.01), y, z);
      m.rotation.y = side * Math.PI / 2;
      g.add(m);
    }
  }
  return g;
}

/**
 * @param {object} opts
 * @param {string} [opts.text]  destination board
 * @param {number} [opts.seed]
 * @returns {{ group: THREE.Group, height: number, radius: number }}
 */
export function buildBus({ text = 'GRAND RAPIDS', seed = 3 } = {}) {
  const group = new THREE.Group();
  group.name = 'bus';
  const s = SPEC;

  /* Flat tyres: the body sits lower than its suspension intends, which is the
     single cheapest way to say "this has not moved in years". */
  const sag = 0.14;
  const floor = s.floorH - sag;

  group.add(box(s.width, s.bodyH, s.len, COLOURS.body, 0, floor));
  group.add(box(s.width + 0.02, 0.55, s.len, COLOURS.skirt, 0, floor - 0.05));
  group.add(box(s.width - 0.12, s.roofCrown, s.len - 0.2, COLOURS.roof, 0, floor + s.bodyH));

  // A rust band along the sills. Suggested, not modelled.
  group.add(box(s.width + 0.03, 0.16, s.len * 0.92, COLOURS.rust, 0, floor - 0.02));

  group.add(windowBand(seed));

  /* The nose. A coach windscreen is one big raked pane, and the rake is what
     distinguishes the front from the back at a glance. */
  const wsH = 1.25;
  const ws = new THREE.Mesh(
    new THREE.PlaneGeometry(s.width - 0.22, wsH),
    new THREE.MeshLambertMaterial({ color: COLOURS.glass }),
  );
  ws.position.set(0, floor + s.bodyH - wsH / 2 - 0.12, s.len / 2 + 0.02);
  ws.rotation.x = -0.16;
  group.add(ws);

  const board = new THREE.Mesh(
    new THREE.PlaneGeometry(s.boardW, s.boardH),
    new THREE.MeshBasicMaterial({ map: boardTexture(text) }),
  );
  board.position.set(0, floor + s.bodyH - 0.16, s.len / 2 + 0.04);
  group.add(board);

  // Rear: flat, with a dark window and two dulled lamps.
  const rear = new THREE.Mesh(
    new THREE.PlaneGeometry(s.width - 0.3, 0.85),
    new THREE.MeshLambertMaterial({ color: COLOURS.glassDead }),
  );
  rear.position.set(0, floor + s.bodyH - 0.62, -s.len / 2 - 0.02);
  rear.rotation.y = Math.PI;
  group.add(rear);
  for (const side of [-1, 1]) {
    group.add(box(0.26, 0.18, 0.06, 0x7a3a32, side * (s.width / 2 - 0.35), floor + 0.35, -s.len / 2 - 0.03));
  }

  /* Six wheels: one axle at the front, twins at the back. Getting the count
     and spacing right is most of what makes a long box read as a coach. */
  const wheelGeo = new THREE.CylinderGeometry(s.wheelR, s.wheelR, s.wheelW, 10);
  const wheelMat = new THREE.MeshLambertMaterial({ color: COLOURS.rubber });
  const zs = [
    s.len / 2 - s.len * s.frontAxle,
    -(s.len * s.rearAxle - s.len / 2) + s.twinGap / 2,
    -(s.len * s.rearAxle - s.len / 2) - s.twinGap / 2,
  ];
  for (const z of zs) {
    for (const side of [-1, 1]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(side * (s.width / 2 - s.wheelW / 2), s.wheelR - sag, z);
      // Squash the flat tyres so they meet the road rather than sink into it.
      w.scale.set(1, 1, 1 - sag / s.wheelR);
      group.add(w);
    }
  }

  return { group, height: floor + s.bodyH + s.roofCrown, radius: s.len / 2 };
}

export default buildBus;
