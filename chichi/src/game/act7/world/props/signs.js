/**
 * signs — the only words in Act 7.
 *
 * Everything else in this town is shape and colour. These four objects are the
 * only things carrying LANGUAGE, which makes them worth more care than their
 * triangle count suggests: the fingerpost reading COLONY HOUSE is a story
 * beat, not set dressing. Until now every sign in the map was rendered as a
 * lamppost, which said nothing at all.
 *
 * TWO KINDS, both French:
 *   FINGERPOST  a long pale plank with a pointed end, dark text, single post.
 *               The point faces the way it sends you.
 *   SPEED       a white disc with a thick red ring and black numerals.
 *
 * TEXT IS A CanvasTexture, and the resolution matters more than it looks. She
 * passes these at 80km/h; a sign that is a grey smear at 30m has failed, and
 * one rendered at 2048px has wasted memory on something that is off screen a
 * second later. The numbers below are picked so the text resolves at roughly
 * 30 metres and dissolves gracefully after that.
 */

import * as THREE from 'three';
import { SCHEME } from '../palette.js';

const SPEC = {
  /** Sign centre off the ground. French posts put the plate at about here. */
  centreH: 2.15,
  postR: 0.045,
  postColour: 0x6a6d70,

  plank: { len: 2.1, tall: 0.42, thick: 0.07, point: 0.34 },
  disc: { r: 0.34, thick: 0.06, ring: 0.16 },   // ring as a fraction of r
};

const COLOURS = {
  plankFace: '#d9d5c8',
  plankText: '#26282c',
  discFace: '#f2efe6',
  discRing: '#b03028',
  discText: '#1d1f22',
};

/** A post, from the ground to just above the sign. */
function post(height) {
  const m = new THREE.Mesh(
    new THREE.CylinderGeometry(SPEC.postR, SPEC.postR * 1.15, height, 6),
    new THREE.MeshLambertMaterial({ color: SPEC.postColour }),
  );
  m.position.y = height / 2;
  return m;
}

/**
 * Draw the fingerpost face: pale ground, dark text, and the arrow point cut
 * into one end. Drawn on a canvas whose aspect matches the plank so the text
 * is never stretched.
 */
function plankTexture(text, dir) {
  const W = 512;
  const H = Math.round(W * (SPEC.plank.tall / SPEC.plank.len));
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');

  const pointPx = (SPEC.plank.point / SPEC.plank.len) * W;
  x.fillStyle = COLOURS.plankFace;
  x.beginPath();
  if (dir < 0) {
    x.moveTo(0, H / 2); x.lineTo(pointPx, 0); x.lineTo(W, 0);
    x.lineTo(W, H); x.lineTo(pointPx, H);
  } else {
    x.moveTo(W, H / 2); x.lineTo(W - pointPx, 0); x.lineTo(0, 0);
    x.lineTo(0, H); x.lineTo(W - pointPx, H);
  }
  x.closePath();
  x.fill();

  // A thin inset keyline. Real fingerposts have one, and it stops the plank
  // reading as a floating rectangle once fog desaturates it.
  x.strokeStyle = 'rgba(40,42,46,0.55)';
  x.lineWidth = 3;
  x.stroke();

  /* Shrink to fit rather than clip. 'COLONY HOUSE' is twice the length of
     'FERME' and both have to sit on the same plank. */
  const avail = W - pointPx - 40;
  let size = Math.round(H * 0.52);
  x.fillStyle = COLOURS.plankText;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  do {
    // The accents matter: ÉCOLE loses its meaning without one, and not every
    // default font has it. A named stack keeps it on Windows and mac.
    x.font = `600 ${size}px "Segoe UI", "Helvetica Neue", Arial, sans-serif`;
    size -= 2;
  } while (x.measureText(text).width > avail && size > 10);

  x.fillText(text, (dir < 0 ? pointPx + avail / 2 + 12 : avail / 2 + 28), H / 2 + 1);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** The 50 disc: white field, thick red annulus, black numerals. */
function discTexture(text) {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const x = c.getContext('2d');
  const r = S / 2;

  x.clearRect(0, 0, S, S);
  x.fillStyle = COLOURS.discRing;
  x.beginPath(); x.arc(r, r, r - 2, 0, Math.PI * 2); x.fill();

  x.fillStyle = COLOURS.discFace;
  x.beginPath(); x.arc(r, r, r * (1 - SPEC.disc.ring), 0, Math.PI * 2); x.fill();

  x.fillStyle = COLOURS.discText;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `700 ${Math.round(S * 0.52)}px "Segoe UI", Arial, sans-serif`;
  x.fillText(text, r, r + S * 0.03);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Both faces of a flat sign, so it is not invisible from behind. */
function plate(geometry, texture, backColour) {
  const g = new THREE.Group();
  const front = new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
    map: texture, transparent: true,
  }));
  const back = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({
    color: backColour, transparent: true, opacity: 1,
  }));
  back.rotation.y = Math.PI;
  back.position.z = -0.01;
  g.add(front, back);
  return g;
}

/**
 * @param {object} opts
 * @param {'fingerpost'|'speed'} opts.kind
 * @param {string} opts.text
 * @param {-1|1} [opts.dir]   which way a fingerpost points
 * @returns {{ group: THREE.Group, height: number, radius: number }}
 */
export function buildSign({ kind = 'fingerpost', text = '', dir = 1 } = {}) {
  const group = new THREE.Group();
  group.name = `sign-${kind}`;

  if (kind === 'speed') {
    const d = SPEC.disc;
    group.add(post(SPEC.centreH + d.r));
    const face = plate(
      new THREE.CircleGeometry(d.r, 20),
      discTexture(text || '50'),
      0xbdb9ad,
    );
    face.position.set(0, SPEC.centreH, SPEC.postR + d.thick);
    group.add(face);
    return { group, height: SPEC.centreH + d.r, radius: d.r };
  }

  const p = SPEC.plank;
  group.add(post(SPEC.centreH + p.tall / 2));
  const face = plate(
    new THREE.PlaneGeometry(p.len, p.tall),
    plankTexture(text, dir),
    0xbdb9ad,
  );
  // Offset along the plank so the POST sits at the blunt end, not the middle —
  // a fingerpost is cantilevered out toward what it points at.
  face.position.set(dir * p.len * 0.28, SPEC.centreH, SPEC.postR + p.thick);
  group.add(face);

  return { group, height: SPEC.centreH + p.tall / 2, radius: p.len * 0.5 };
}

export default buildSign;
