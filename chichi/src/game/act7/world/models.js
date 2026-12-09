/**
 * models — load Kenney glTF, palette it, and size it in METRES.
 *
 * THE SIZING PROBLEM, and why nothing here hardcodes a scale factor.
 *   Kenney authors these kits at roughly one unit per floor tile, so a house
 *   arrives 1.3 units wide and a diner 1.6. Those numbers are not metres and
 *   they are not consistent between kits. Writing `scale: 7.8` next to each
 *   entry in the catalogue would work exactly until someone swapped a model.
 *
 *   So the catalogue states what a thing IS — "the diner is 15.3m across" —
 *   and this module measures whatever geometry actually arrived and scales it
 *   to fit. Swap the model, the size stays right.
 *
 * Everything is also dropped so its base sits on y=0, because the map is a
 * plan: it says where a building stands, not how far off the ground it floats.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { applyPalette } from './palette.js';

const loader = new GLTFLoader();

/** url -> Promise<THREE.Group>, so twenty houses share one network fetch. */
const cache = new Map();

/** Fetch a glb once. The returned prototype is never added to a scene. */
function loadPrototype(url) {
  let p = cache.get(url);
  if (!p) {
    p = loader.loadAsync(url).then((gltf) => gltf.scene);
    cache.set(url, p);
  }
  return p;
}

/**
 * Measure a model and return the transform that makes it `targetWidth` metres
 * across its longest horizontal axis, standing on the ground, centred on its
 * footprint.
 */
function fit(object3d, targetWidth, maxHeight) {
  object3d.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(object3d);
  const size = box.getSize(new THREE.Vector3());
  const centre = box.getCenter(new THREE.Vector3());

  const widest = Math.max(size.x, size.z) || 1;
  let scale = targetWidth / widest;

  // A HEIGHT CEILING, because width alone does not describe a building.
  // Kenney's commercial kit is a city: `building-g` is 1.7 units tall against
  // 1.0 wide, so fitting it to a 13.5m frontage produced a 23-metre tower in
  // a village of cottages. Where a catalogue entry says how tall a thing may
  // be, that wins and the footprint comes out smaller.
  if (maxHeight && size.y * scale > maxHeight) {
    scale = maxHeight / (size.y || 1);
  }

  return {
    scale,
    // Recentre on x/z, and lift so the lowest vertex lands on y=0.
    offset: new THREE.Vector3(-centre.x, -box.min.y, -centre.z),
    size: size.multiplyScalar(scale),
  };
}

/**
 * Load one instance, sized and palletted, wrapped in a Group whose origin is
 * the point the map named. Callers position and rotate the Group and never
 * have to think about the model's own pivot, which Kenney places wherever.
 *
 * @param {string} url
 * @param {object} opts
 * @param {number} opts.width      target metres across
 * @param {THREE.Texture} [opts.palette]
 * @returns {Promise<THREE.Group>}
 */
export async function loadModel(url, { width, maxHeight, palette } = {}) {
  const proto = await loadPrototype(url);
  const inner = proto.clone(true);

  const { scale, offset, size } = fit(inner, width ?? 1, maxHeight);
  inner.position.copy(offset);
  inner.scale.setScalar(1);

  const holder = new THREE.Group();
  holder.add(inner);
  holder.scale.setScalar(scale);

  if (palette) applyPalette(inner, palette);

  // Handy for collision and for anyone who wants to know how tall it came out.
  holder.userData.size = size;
  return holder;
}

/**
 * Load a model's raw geometry+material, merged, for InstancedMesh use.
 * The forest needs one mesh drawn ten thousand times, not ten thousand Groups.
 *
 * @returns {Promise<{geometry: THREE.BufferGeometry, material: THREE.Material, height: number}>}
 */
export async function loadInstanceSource(url, { height, palette } = {}) {
  const proto = await loadPrototype(url);
  const src = proto.clone(true);

  src.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(src);
  const size = box.getSize(new THREE.Vector3());
  const scale = (height ?? 1) / (size.y || 1);

  // Pose the CLONE — scaled, and dropped so its base sits on y=0 — then read
  // each mesh's world matrix back off it. Composing the matrices by hand is
  // where the order goes wrong: it has to be scale ∘ drop ∘ modelTransform,
  // and letting three compose it removes the chance of getting that backwards.
  src.scale.setScalar(scale);
  src.position.y = -box.min.y * scale;
  src.updateMatrixWorld(true);

  const parts = [];
  let material = null;
  src.traverse((n) => {
    if (!n.isMesh) return;
    parts.push(n.geometry.clone().applyMatrix4(n.matrixWorld));
    // Kenney models share one colormap material across the whole kit, so the
    // first one is the only one. A model that genuinely needed two would have
    // to become two InstancedMeshes; nothing in this town does.
    if (!material) material = Array.isArray(n.material) ? n.material[0] : n.material;
  });
  if (!parts.length) throw new Error(`models: no mesh in ${url}`);

  const geometry = parts.length === 1 ? parts[0] : mergeGeometries(parts, false);
  if (!geometry) throw new Error(`models: cannot merge ${url}`);

  material = material.clone();
  if (palette) {
    material.map = palette;
    if ('roughness' in material) material.roughness = 0.94;
    if ('metalness' in material) material.metalness = 0;
    material.needsUpdate = true;
  }

  return { geometry, material, height: size.y * scale };
}

export default { loadModel, loadInstanceSource };
