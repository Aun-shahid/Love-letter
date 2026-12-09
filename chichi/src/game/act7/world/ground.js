/**
 * ground — the field the town stands in, and the tarmac laid across it.
 *
 * WHY THE ROADS ARE GEOMETRY AND NOT A TEXTURE
 *   The mode-7 renderer painted the entire town onto one enormous canvas and
 *   sampled it per screen row. At the corrected scale that canvas would be
 *   108m x 2368m; at any resolution where a lane line was not a smear it
 *   exceeded what a GPU will hold as a single texture.
 *
 *   Real ribbons cost a few hundred triangles, stay crisp at any distance, and
 *   let the road have a camber and a kerb. The only thing lost is the ability
 *   to stamp tyre marks straight into the world, which moves to its own small
 *   decal texture over the town — see skidmarks.js.
 *
 * All coordinates are metres, x across and z along, per scale.js.
 */

import * as THREE from 'three';
import { ROAD_W, SHOULDER_W } from '../scale.js';

export const COLORS = {
  GRASS: 0x5c6b4f,
  GRASS_DRY: 0x6a7355,
  TARMAC: 0x4b4d52,
  TARMAC_WORN: 0x565a5f,
  SHOULDER: 0x6b6459,
  DIRT: 0x6d5f49,
  LINE: 0xd8d4c6,
};

/**
 * Build a flat ribbon following a polyline, `width` metres across, lying at
 * height y. Returns geometry in world space — these are static, so baking the
 * transform in is cheaper than a Group per segment.
 *
 * @param {Array<{ax:number,az:number,bx:number,bz:number}>} segments
 */
export function ribbonGeometry(segments, width, y) {
  const pos = [];
  const uv = [];
  const idx = [];
  const half = width / 2;
  let v = 0;

  for (const s of segments) {
    const dx = s.bx - s.ax;
    const dz = s.bz - s.az;
    const len = Math.hypot(dx, dz) || 1;
    // Normal in the ground plane.
    const nx = (-dz / len) * half;
    const nz = (dx / len) * half;

    pos.push(
      s.ax + nx, y, s.az + nz,
      s.ax - nx, y, s.az - nz,
      s.bx + nx, y, s.bz + nz,
      s.bx - nx, y, s.bz - nz,
    );
    // v runs along the road so a dash texture repeats by distance, not by
    // segment — otherwise a short segment gets the same number of dashes as
    // a long one and the line visibly bunches at junctions.
    const vLen = len / width;
    uv.push(0, 0, 1, 0, 0, vLen, 1, vLen);
    idx.push(v, v + 2, v + 1, v + 1, v + 2, v + 3);
    v += 4;
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/**
 * A solid white line, for the road's two edges. French rural roads carry
 * `bandes de rive` down both sides and they do a lot of work at speed: the
 * centre line alone tells you where the middle is but nothing about where the
 * road ENDS, so the tarmac bled into the verge and the road read as narrower
 * and vaguer than it is.
 */
function solidLineTexture() {
  const c = document.createElement('canvas');
  c.width = 4; c.height = 4;
  const x = c.getContext('2d');
  x.fillStyle = '#cfcabc';
  x.fillRect(0, 0, 4, 4);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** A dashed centre line, as a texture that repeats along the ribbon's v axis. */
function centreLineTexture() {
  const c = document.createElement('canvas');
  c.width = 8; c.height = 64;
  const x = c.getContext('2d');
  x.clearRect(0, 0, 8, 64);
  x.fillStyle = '#d8d4c6';
  // 3m mark, 6m gap is roughly the French rural pattern.
  x.fillRect(2, 0, 4, 22);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  return t;
}

/**
 * Road surfaces sit a couple of centimetres above a ground plane that is 172m
 * by 2723m. That is coplanar enough, at a shallow enough angle, for the depth
 * buffer to lose: from the chase cam the tarmac Z-FOUGHT with the field and
 * simply vanished, while from sixty metres up — a steeper angle, more depth
 * resolution to spare — it drew perfectly. It looked for all the world like
 * the road had failed to build.
 *
 * polygonOffset is the fix decals have always used: it biases the depth value
 * without moving the geometry, so the road stays flat on the ground and still
 * wins the test. Raising the y separation instead would work too, right up
 * until the car's wheels dropped through the visible surface.
 */
const decal = (material, order) => {
  material.polygonOffset = true;
  material.polygonOffsetFactor = -order;
  material.polygonOffsetUnits = -order * 2;
  return material;
};

/**
 * Assemble the ground: field, main road, side roads, verges, centre line.
 *
 * @param {object} map  world/fromMap.js
 * @returns {THREE.Group}
 */
export function buildGround(map) {
  const group = new THREE.Group();
  group.name = 'ground';

  /* The field. One quad, big enough that its edge is always past the fog. */
  const field = new THREE.Mesh(
    new THREE.PlaneGeometry(map.extent.width * 1.6, map.extent.depth * 1.15),
    new THREE.MeshLambertMaterial({ color: COLORS.GRASS }),
  );
  field.rotation.x = -Math.PI / 2;
  field.position.set(0, 0, 0);
  field.receiveShadow = false;
  group.add(field);

  /* The main road, as one long segment. */
  const main = [{
    ax: map.mainRoad.x, az: map.mainRoad.zNorth,
    bx: map.mainRoad.x, bz: map.mainRoad.zSouth,
  }];

  const shoulder = new THREE.Mesh(
    ribbonGeometry(main, ROAD_W + SHOULDER_W * 2, 0.01),
    decal(new THREE.MeshLambertMaterial({ color: COLORS.SHOULDER }), 1),
  );
  group.add(shoulder);

  const tarmac = new THREE.Mesh(
    ribbonGeometry(main, ROAD_W, 0.02),
    decal(new THREE.MeshLambertMaterial({ color: COLORS.TARMAC }), 2),
  );
  group.add(tarmac);

  /* Side roads, the loop and every junction now live in world/roads.js —
     they need mitred joins, flares and a height profile, and none of that
     belongs in the module that draws one straight carriageway. */

  /* Edge lines, inset from the kerb by the width of the line itself, which is
     where they actually sit on a real road. */
  const edgeTex = solidLineTexture();
  const edgeInset = ROAD_W / 2 - 0.30;
  for (const side of [-1, 1]) {
    const edge = new THREE.Mesh(
      ribbonGeometry([{
        ax: side * edgeInset, az: map.mainRoad.zNorth,
        bx: side * edgeInset, bz: map.mainRoad.zSouth,
      }], 0.16, 0.03),
      decal(new THREE.MeshBasicMaterial({ map: edgeTex }), 3),
    );
    group.add(edge);
  }

  /* The dashed centre line, floating a hair above the tarmac. */
  const lineTex = centreLineTexture();
  lineTex.repeat.set(1, 1);
  const line = new THREE.Mesh(
    ribbonGeometry(main, 0.16, 0.03),
    decal(new THREE.MeshBasicMaterial({
      map: lineTex, transparent: true, depthWrite: false,
    }), 3),
  );
  group.add(line);

  return group;
}

export default buildGround;
