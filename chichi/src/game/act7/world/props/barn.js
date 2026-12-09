/**
 * barn — one of the oldest things in the township.
 *
 * The show is explicit that the houses and the diner are mid-century while the
 * Church and the Barn are far older, with stone ruins nearby. So this is not a
 * farm outbuilding, it is the thing that was here first, still standing at the
 * end of a dirt track east of town with the livestock in it.
 *
 * THE GAMBREL ROOF IS THE ENTIRE POINT, and it is the one decision in this
 * file worth defending. A big shed with a simple triangular roof reads as a
 * warehouse; the double pitch — steep lower slope, shallow upper — is what
 * the eye recognises as a barn from a hundred metres, which is the only range
 * anyone will ever see this from. It is built here as four roof slabs rather
 * than an extruded profile, because four boxes are easier to reason about than
 * a Shape and the silhouette is identical at this distance.
 *
 * Faded timber, not postcard red. The palette is November.
 */

import * as THREE from 'three';
import { SCHEME } from '../palette.js';

const SPEC = {
  width: 18,
  depth: 11,
  wallH: 5.2,
  ridgeH: 9.0,

  /** Where the gambrel breaks, as a fraction of the way from eaves to ridge. */
  kneeUp: 0.52,
  /** How far in from the wall the knee sits, as a fraction of half-width. */
  kneeIn: 0.46,

  doorW: 4.6,
  doorH: 4.2,
  hayDoorW: 1.9,
  hayDoorH: 1.8,
  cupola: { w: 1.3, h: 1.5, spire: 1.1 },
};

const COLOURS = {
  timber: 0x6d6154,
  timberDark: 0x584e44,
  roof: 0x4a4a4c,
  door: 0x5f5347,
  doorBrace: 0x7a6c5c,
  dark: 0x1c1e20,
  track: 0x8e8b82,
};

const box = (w, h, d, colour, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshLambertMaterial({ color: colour }),
  );
  m.position.set(x, y + h / 2, z);
  return m;
};

/**
 * One side of the gambrel, as two slabs meeting at the knee. Each slab is a
 * rotated box, sized to span exactly from its start point to its end point so
 * the two meet cleanly without a visible seam.
 */
function roofSlab(fromX, fromY, toX, toY, depth, thickness, colour) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const len = Math.hypot(dx, dy);
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(len, thickness, depth),
    new THREE.MeshLambertMaterial({ color: colour }),
  );
  m.position.set((fromX + toX) / 2, (fromY + toY) / 2, 0);
  m.rotation.z = Math.atan2(dy, dx);
  return m;
}

/** Vertical board siding, suggested with a few proud strips rather than planks. */
function siding(s) {
  const g = new THREE.Group();
  const count = 9;
  for (let i = 0; i < count; i += 1) {
    const x = (i / (count - 1) - 0.5) * (s.width - 0.6);
    for (const side of [-1, 1]) {
      g.add(box(0.14, s.wallH, 0.06, COLOURS.timberDark, x, 0, side * (s.depth / 2 + 0.03)));
    }
  }
  const dcount = 6;
  for (let i = 0; i < dcount; i += 1) {
    const z = (i / (dcount - 1) - 0.5) * (s.depth - 0.5);
    for (const side of [-1, 1]) {
      g.add(box(0.06, s.wallH, 0.14, COLOURS.timberDark, side * (s.width / 2 + 0.03), 0, z));
    }
  }
  return g;
}

/**
 * @param {object} opts
 * @param {boolean} [opts.hayBales]
 * @returns {{ group: THREE.Group, height: number, radius: number }}
 */
export function buildBarn({ hayBales = true } = {}) {
  const s = SPEC;
  const group = new THREE.Group();
  group.name = 'barn';

  group.add(box(s.width, s.wallH, s.depth, COLOURS.timber));
  group.add(siding(s));

  /* The gambrel. Knee point, then eaves->knee and knee->ridge on each side. */
  const half = s.width / 2;
  const kneeX = half * s.kneeIn;
  const kneeY = s.wallH + (s.ridgeH - s.wallH) * s.kneeUp;
  const over = 0.45;   // eaves overhang

  const roof = new THREE.Group();
  for (const side of [-1, 1]) {
    roof.add(roofSlab(
      side * (half + over), s.wallH - over * 0.35,
      side * kneeX, kneeY,
      s.depth + over * 2, 0.26, COLOURS.roof,
    ));
    roof.add(roofSlab(
      side * kneeX, kneeY,
      0, s.ridgeH,
      s.depth + over * 2, 0.26, COLOURS.roof,
    ));
  }
  group.add(roof);

  /* Gable infill: the triangle-ish wall between the eaves and the roof on the
     two ends. Without it you can see straight through the barn. */
  for (const side of [-1, 1]) {
    const gable = new THREE.Shape();
    gable.moveTo(-half, 0);
    gable.lineTo(-kneeX, kneeY - s.wallH);
    gable.lineTo(0, s.ridgeH - s.wallH);
    gable.lineTo(kneeX, kneeY - s.wallH);
    gable.lineTo(half, 0);
    gable.closePath();
    const m = new THREE.Mesh(
      new THREE.ShapeGeometry(gable),
      new THREE.MeshLambertMaterial({ color: COLOURS.timber, side: THREE.DoubleSide }),
    );
    m.position.set(0, s.wallH, side * (s.depth / 2 + 0.01));
    group.add(m);
  }

  /* The big sliding door, on the gable end facing the track. The rail above it
     and the cross-brace on the panel are what make it a barn door rather than
     a dark rectangle. */
  const dz = s.depth / 2 + 0.06;
  group.add(box(s.doorW, s.doorH, 0.1, COLOURS.door, 0, 0, dz));
  group.add(box(s.doorW + 1.3, 0.16, 0.16, COLOURS.timberDark, 0, s.doorH + 0.05, dz));
  const brace = new THREE.Mesh(
    new THREE.BoxGeometry(Math.hypot(s.doorW, s.doorH) * 0.96, 0.16, 0.05),
    new THREE.MeshLambertMaterial({ color: COLOURS.doorBrace }),
  );
  brace.position.set(0, s.doorH / 2, dz + 0.06);
  brace.rotation.z = Math.atan2(s.doorH, s.doorW);
  group.add(brace);
  const brace2 = brace.clone();
  brace2.rotation.z = -brace.rotation.z;
  group.add(brace2);

  /* Hay door in the upper gable, open onto the dark. */
  group.add(box(s.hayDoorW, s.hayDoorH, 0.08, COLOURS.dark,
    0, s.wallH + 1.5, dz));

  /* Ridge cupola — a small vent that breaks the ridge line. Barns have them
     and the silhouette is noticeably duller without one. */
  const cu = s.cupola;
  group.add(box(cu.w, cu.h, cu.w, COLOURS.timber, 0, s.ridgeH - 0.1, 0));
  const spire = new THREE.Mesh(
    new THREE.ConeGeometry(cu.w * 0.8, cu.spire, 4),
    new THREE.MeshLambertMaterial({ color: COLOURS.roof }),
  );
  spire.rotation.y = Math.PI / 4;
  spire.position.set(0, s.ridgeH - 0.1 + cu.h + cu.spire / 2, 0);
  group.add(spire);

  if (hayBales) {
    const baleMat = new THREE.MeshLambertMaterial({
      color: new THREE.Color(SCHEME.wall).multiplyScalar(0.72),
    });
    for (const [bx, bz, rot] of [[-half - 2.4, 1.6, 0.3], [-half - 2.2, 3.1, -0.5], [half + 2.1, -2.2, 0.9]]) {
      const bale = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 1.3, 10), baleMat);
      bale.rotation.set(Math.PI / 2, 0, rot);
      bale.position.set(bx, 0.75, bz);
      group.add(bale);
    }
  }

  return {
    group,
    height: s.ridgeH + cu.h + cu.spire,
    radius: Math.max(s.width, s.depth) * 0.55,
  };
}

export default buildBarn;
