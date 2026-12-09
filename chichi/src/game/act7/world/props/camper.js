/**
 * camper — a Class-C motorhome, in two states, doing two very different jobs.
 *
 *   'wreck'  rusting at both ends of the road. People who drove in before her
 *            and did not get out. Scenery, and a warning she will not read.
 *   'clean'  THE WHITE CAMPER. The act's only oncoming vehicle. On the third
 *            pass it crosses the centre line and the screen goes white. It is
 *            the exit from Act 7 and the last thing she sees here.
 *
 * The two variants are the same geometry with different paint, and that is
 * deliberate: the wrecks have to be recognisably the SAME VEHICLE as the one
 * that eventually comes for her, so that on a replay the roadside is obviously
 * a queue she was always going to join.
 *
 * THE OVER-CAB POD is the whole silhouette. A Class C is a van cab with a
 * house on the back and a sleeping box hanging over the windscreen; get that
 * overhang right and it reads as a motorhome from any distance, with or
 * without any other detail.
 */

import * as THREE from 'three';

const SPEC = {
  len: 7.0,
  width: 2.4,
  bodyH: 2.35,          // the box, from floor pan up
  floorH: 0.62,
  cabLen: 2.0,
  cabW: 2.15,
  cabH: 1.5,
  podDrop: 0.72,        // how far the over-cab pod hangs below the box roof
  podOver: 1.35,        // how far it juts forward over the windscreen
  wheelR: 0.42,
  wheelW: 0.26,
};

const PAINT = {
  clean: {
    body: 0xf4f2ec, stripe: 0xc8ccd2, cab: 0xf4f2ec,
    glass: 0x39424b, trim: 0xb9bcc0, rubber: 0x26282b,
  },
  wreck: {
    body: 0x9a9484, stripe: 0x6d5a49, cab: 0x8e8878,
    glass: 0x1b1e21, trim: 0x6a6255, rubber: 0x232426,
  },
};

const box = (w, h, d, colour, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: colour }),
  );
  m.position.set(x, y + h / 2, z);
  return m;
};

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * @param {object} opts
 * @param {'clean'|'wreck'} [opts.variant]
 * @param {number} [opts.seed]
 * @returns {{ group, height, radius, headlights: THREE.Mesh[]|null }}
 */
export function buildCamper({ variant = 'wreck', seed = 1 } = {}) {
  const s = SPEC;
  const c = PAINT[variant] ?? PAINT.wreck;
  const rand = mulberry32(seed);
  const wreck = variant === 'wreck';
  const group = new THREE.Group();
  group.name = `camper-${variant}`;

  /* A wreck sits on its rims and lists to one side; the clean one sits level.
     The list is worth more than any amount of rust texture. */
  const sag = wreck ? 0.22 : 0;
  const floor = s.floorH - sag;
  const bodyZ = -(s.len / 2) + (s.len - s.cabLen) / 2;

  group.add(box(s.width, s.bodyH, s.len - s.cabLen, c.body, 0, floor, bodyZ));
  group.add(box(s.width + 0.02, 0.34, s.len - s.cabLen, c.stripe, 0, floor + s.bodyH * 0.42, bodyZ));

  /* The cab: lower and narrower than the box behind it. That step is the
     other half of the Class-C read. */
  const cabZ = s.len / 2 - s.cabLen / 2;
  group.add(box(s.cabW, s.cabH, s.cabLen, c.cab, 0, floor, cabZ));

  /* The over-cab sleeping pod. */
  group.add(box(
    s.width, s.podDrop, s.podOver, c.body,
    0, floor + s.bodyH - s.podDrop, s.len / 2 - s.podOver / 2 + 0.15,
  ));
  // Its little forward window, which is the detail everyone recognises.
  const podWin = new THREE.Mesh(
    new THREE.PlaneGeometry(s.width * 0.5, s.podDrop * 0.44),
    new THREE.MeshLambertMaterial({ color: c.glass }),
  );
  podWin.position.set(0, floor + s.bodyH - s.podDrop * 0.5, s.len / 2 + 0.17);
  group.add(podWin);

  /* Windscreen and cab side glass. */
  const ws = new THREE.Mesh(
    new THREE.PlaneGeometry(s.cabW - 0.2, s.cabH * 0.62),
    new THREE.MeshLambertMaterial({ color: c.glass }),
  );
  ws.position.set(0, floor + s.cabH * 0.66, s.len / 2 - 0.02);
  ws.rotation.x = -0.2;
  group.add(ws);

  for (const side of [-1, 1]) {
    const w = new THREE.Mesh(
      new THREE.PlaneGeometry(s.cabLen * 0.6, s.cabH * 0.4),
      new THREE.MeshLambertMaterial({ color: c.glass }),
    );
    w.position.set(side * (s.cabW / 2 + 0.01), floor + s.cabH * 0.62, cabZ);
    w.rotation.y = side * Math.PI / 2;
    group.add(w);
  }

  /* Habitation windows and the door. On the wreck, some are dark. */
  for (const side of [-1, 1]) {
    for (let i = 0; i < 2; i += 1) {
      const dark = wreck && rand() < 0.5;
      const w = new THREE.Mesh(
        new THREE.PlaneGeometry(1.0, 0.62),
        new THREE.MeshLambertMaterial({ color: dark ? 0x14171a : c.glass }),
      );
      w.position.set(
        side * (s.width / 2 + 0.01),
        floor + s.bodyH * 0.66,
        bodyZ + (i === 0 ? 1.15 : -1.15),
      );
      w.rotation.y = side * Math.PI / 2;
      group.add(w);
    }
  }
  const door = box(0.06, 1.55, 0.8, c.trim, s.width / 2, floor + 0.05, bodyZ + 0.1);
  if (wreck) door.rotation.y = -0.9;   // hanging open
  group.add(door);

  // Awning rail down the door side.
  group.add(box(0.09, 0.09, s.len - s.cabLen - 0.6, c.trim,
    s.width / 2 + 0.05, floor + s.bodyH - 0.18, bodyZ));

  /* The face. On the clean one this is the last thing she sees, so it gets a
     grille, a bumper and two lamps that the act can switch on. */
  const noseY = floor + s.cabH * 0.28;
  group.add(box(s.cabW - 0.1, 0.34, 0.08, c.trim, 0, noseY, s.len / 2 + 0.03));
  group.add(box(s.cabW, 0.22, 0.14, c.trim, 0, floor - 0.02, s.len / 2 + 0.02));

  const headlights = [];
  if (!wreck) {
    for (const side of [-1, 1]) {
      const lamp = new THREE.Mesh(
        new THREE.BoxGeometry(0.34, 0.2, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xfff3d0 }),
      );
      lamp.position.set(side * (s.cabW / 2 - 0.32), noseY + 0.4, s.len / 2 + 0.05);
      group.add(lamp);
      headlights.push(lamp);
    }
  } else {
    for (const side of [-1, 1]) {
      group.add(box(0.34, 0.2, 0.06, 0x3a3a38,
        side * (s.cabW / 2 - 0.32), noseY + 0.4, s.len / 2 + 0.05));
    }
  }

  /* Wheels. A wreck is missing one, which is the fastest way to say it will
     never be moved rather than merely parked. */
  const wheelGeo = new THREE.CylinderGeometry(s.wheelR, s.wheelR, s.wheelW, 9);
  const wheelMat = new THREE.MeshLambertMaterial({ color: c.rubber });
  const missing = wreck ? Math.floor(rand() * 4) : -1;
  let n = 0;
  for (const z of [s.len / 2 - 1.3, -s.len / 2 + 1.5]) {
    for (const side of [-1, 1]) {
      if (n++ === missing) continue;
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.rotation.z = Math.PI / 2;
      w.position.set(side * (s.width / 2 - s.wheelW / 2), s.wheelR - sag, z);
      w.scale.set(1, 1, Math.max(0.4, 1 - sag / s.wheelR));
      group.add(w);
    }
  }

  if (wreck) {
    // The list. Small — enough to read as settled, not as crashed.
    group.rotation.z = (rand() - 0.5) * 0.09;
    group.rotation.x = (rand() - 0.5) * 0.05;
  }

  return {
    group,
    height: floor + s.bodyH,
    radius: s.len / 2,
    headlights: headlights.length ? headlights : null,
  };
}

export default buildCamper;
