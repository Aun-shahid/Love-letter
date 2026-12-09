/**
 * buildings — stand the town up.
 *
 * Reads the plan from world/fromMap.js, the casting from world/catalogue.js,
 * and the paint from world/palette.js, and produces one Group plus a list of
 * footprints for the physics world to turn into static colliders.
 *
 * Nothing here decides how big anything is: the map says a building is 10.3
 * metres across and models.js makes whatever geometry arrived be that. So
 * recasting a building is a one-line change in the catalogue.
 */

import * as THREE from 'three';
import { loadModel } from './models.js';
import { BUILDINGS, PROPS, MASONRY } from './catalogue.js';
import { buildColonyHouse } from './colonyHouse.js';
import { buildBarn } from './props/barn.js';
import { buildBus } from './props/bus.js';
import { buildCamper } from './props/camper.js';
import { buildSign } from './props/signs.js';

/**
 * Landmarks generated in code rather than loaded from a kit. Everything here
 * exists because no CC0 model of it does, and each one is only ever seen from
 * a moving car — so they model the silhouette and skip the rest.
 */
const PROCEDURAL = {
  colonyHouse: buildColonyHouse,
  barn: buildBarn,
  bus: buildBus,
  camper: buildCamper,
  sign: buildSign,
};

/**
 * Buildings face the road. The map stores that as `face` in radians; models
 * come out of Kenney facing +z, so this is just a pass-through plus whatever
 * per-model correction the catalogue asks for.
 */
function orient(group, mapFace, extraYaw) {
  group.rotation.y = (mapFace ?? 0) + (extraYaw ?? 0);
}

/** Rough footprint for collision: a box, slightly inside the visible walls. */
function footprintOf(holder, x, z, yaw) {
  const size = holder.userData.size ?? new THREE.Vector3(6, 4, 6);
  return {
    x, z, yaw,
    hx: Math.max(0.6, (size.x / 2) * 0.88),
    hz: Math.max(0.6, (size.z / 2) * 0.88),
    hy: Math.max(1.2, size.y / 2),
  };
}

/**
 * @param {object} map       world/fromMap.js
 * @param {{for:(url:string,variant?:number)=>THREE.Texture}} palettes
 *        resolver from world/palette.js — picks the right kit's colormap for
 *        whatever model url it is handed. Passing one shared texture here is
 *        what turned the pines brown.
 * @returns {Promise<{ group: THREE.Group, footprints: Array, missing: string[] }>}
 */
export async function buildBuildings(map, palettes) {
  const group = new THREE.Group();
  group.name = 'buildings';
  const footprints = [];
  const missing = [];

  const pick = (url, spec, i) => palettes.for(url, spec.roof ?? i);

  await Promise.all(map.buildings.map(async (b, i) => {
    const spec = BUILDINGS[b.key];
    if (!spec) { missing.push(b.key); return; }

    /* Hand-built landmarks bypass the model pipeline entirely — they already
       know their own size, so the map's footprint width does not apply. */
    if (spec.procedural) {
      const make = PROCEDURAL[spec.procedural];
      if (!make) { missing.push(`${b.key} (no builder ${spec.procedural})`); return; }
      const { group: built, radius } = make();
      const off = spec.offset ?? { x: 0, z: 0 };
      built.position.set(b.x + (off.x ?? 0), 0, b.z + (off.z ?? 0));
      built.rotation.y = (b.face ?? 0) + (spec.yaw ?? 0);
      built.name = b.key;
      group.add(built);
      footprints.push({
        x: built.position.x, z: built.position.z,
        yaw: built.rotation.y, hx: radius, hz: radius, hy: 5,
      });
      return;
    }

    const palette = pick(spec.model, spec, i);

    let holder;
    try {
      holder = await loadModel(spec.model, {
        width: b.width * (spec.widthScale ?? 1),
        maxHeight: spec.maxHeight,
        palette,
      });
    } catch (err) {
      missing.push(`${b.key} (${spec.model})`);
      return;
    }

    holder.position.set(b.x, 0, b.z);
    orient(holder, b.face, spec.yaw);
    holder.name = b.key;
    group.add(holder);
    footprints.push(footprintOf(holder, b.x, b.z, holder.rotation.y));

    /* Awnings, roofs and crosses that ride on the same spot. `stack` puts a
       part on top of the parent; `at` places it in the parent's own units. */
    for (const part of spec.parts ?? []) {
      try {
        const sub = await loadModel(part.model, {
          width: b.width * (part.width ?? 1),
          maxHeight: part.maxHeight,
          palette: pick(part.model, spec, i),
        });
        const size = holder.userData.size ?? new THREE.Vector3();
        const [ax, ay, az] = part.at ?? [0, 0, 0];
        sub.position.set(
          b.x + ax * size.x,
          part.stack ? size.y : ay * size.y,
          b.z + az * size.z,
        );
        orient(sub, b.face, spec.yaw);
        group.add(sub);
      } catch {
        missing.push(`${b.key} part (${part.model})`);
      }
    }

    /* A light, for the one building in town that has any business having one.
       Range is deliberately short: it should pool on the forecourt and die
       before it reaches the road, so the diner glows and the street does not. */
    if (spec.glow) {
      const size = holder.userData.size ?? new THREE.Vector3();
      const [gx, gy, gz] = spec.glow.at ?? [0, 3, 0];
      const lamp = new THREE.PointLight(
        new THREE.Color(spec.glow.colour), spec.glow.intensity, spec.glow.distance, 2,
      );
      lamp.position.set(b.x + gx * size.x, gy, b.z + gz * size.z);
      group.add(lamp);
    }

    /* Broken masonry around the older buildings — the show puts stone ruins
       near the church, and a clean lawn round a 400-year-old chapel is the
       kind of tidiness this town should never have. */
    if (spec.ruin) {
      for (let n = 0; n < 5; n += 1) {
        const angle = (n / 5) * Math.PI * 2 + 0.7;
        const dist = b.width * (0.72 + (n % 3) * 0.16);
        try {
          const rockUrl = MASONRY[n % MASONRY.length];
          const rock = await loadModel(rockUrl, {
            width: 1.4 + (n % 2) * 0.9, palette: palettes.for(rockUrl),
          });
          rock.position.set(b.x + Math.cos(angle) * dist, 0, b.z + Math.sin(angle) * dist);
          rock.rotation.y = angle * 1.7;
          group.add(rock);
        } catch { /* a missing rock is not worth a failed act */ }
      }
    }
  }));

  /* Bus, campers, the graveyard's dead cars, signs, the kennel. */
  await Promise.all(map.props.concat(map.signs).map(async (p, i) => {
    const spec = PROPS[p.art];
    if (!spec) { missing.push(`prop ${p.art}`); return; }

    if (spec.procedural) {
      const make = PROCEDURAL[spec.procedural];
      if (!make) { missing.push(`prop ${p.art} (no builder)`); return; }
      // The map carries per-instance detail — a sign's text and which way it
      // points, a wreck's angle — that the catalogue cannot know.
      const { group: built, radius } = make({
        ...(spec.args ?? {}),
        text: p.text ?? spec.args?.text,
        dir: p.dir ?? spec.args?.dir,
        seed: Math.round(Math.abs(p.x) * 7 + Math.abs(p.z)) % 997,
      });
      built.position.set(p.x, 0, p.z);
      built.rotation.y = p.angle ?? 0;
      built.name = p.art;
      group.add(built);
      if (radius > 1.6) {
        footprints.push({ x: p.x, z: p.z, yaw: built.rotation.y, hx: radius * 0.6, hz: radius * 0.6, hy: 1.6 });
      }
      return;
    }

    try {
      const holder = await loadModel(spec.model, {
        width: spec.width,
        palette: palettes.for(spec.model, i),
      });
      holder.position.set(p.x, 0, p.z);
      holder.rotation.y = p.angle ?? 0;
      holder.name = p.art;
      group.add(holder);
      if (spec.width > 3) footprints.push(footprintOf(holder, p.x, p.z, holder.rotation.y));
    } catch {
      missing.push(`prop ${p.art} (${spec.model})`);
    }
  }));

  return { group, footprints, missing };
}

export default buildBuildings;
