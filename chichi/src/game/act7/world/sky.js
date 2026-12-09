/**
 * sky — the weather, which in this act is doing structural work.
 *
 * Alsace in November: flat overcast, no sun, no shadows worth casting. That is
 * an art choice but it is also the trap's alibi — fog is what lets the road
 * end without ever SHOWING you that it ends. She never sees a horizon that
 * would give the game away, and she never sees one that looks deliberately
 * hidden either. It just looks like weather.
 *
 * No lens flare, no god rays, no blue hour. If it ever looks pretty, it is
 * wrong.
 */

import * as THREE from 'three';
import { FOG_NEAR, FOG_FAR } from '../scale.js';

export const COLORS = {
  SKY_TOP: 0x7e8b98,
  SKY_HORIZON: 0xc2c7c5,
  FOG: 0xb0b6b3,
  GROUND_BOUNCE: 0x6e7268,
};

/**
 * A sky that is a big inverted sphere with a vertical gradient painted on it,
 * rather than a cube map. Two colours, no texture file, and it costs one
 * draw call — the whole sky in this act is "grey, slightly less grey lower
 * down", which does not need six 2048px images.
 */
function makeSkyDome(radius) {
  const geo = new THREE.SphereGeometry(radius, 24, 12);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      top: { value: new THREE.Color(COLORS.SKY_TOP) },
      horizon: { value: new THREE.Color(COLORS.SKY_HORIZON) },
    },
    vertexShader: `
      varying float vH;
      void main() {
        vec4 world = modelMatrix * vec4(position, 1.0);
        vH = normalize(world.xyz).y;
        gl_Position = projectionMatrix * viewMatrix * world;
      }
    `,
    fragmentShader: `
      uniform vec3 top;
      uniform vec3 horizon;
      varying float vH;
      void main() {
        // Bias the blend downward so most of the visible sky is the flat
        // upper grey; the lighter band sits low, where fog will eat it anyway.
        float t = clamp(pow(max(vH, 0.0), 0.55), 0.0, 1.0);
        gl_FragColor = vec4(mix(horizon, top, t), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1;
  return mesh;
}

/**
 * Install sky, fog and lights on a scene.
 * @returns {{ dome: THREE.Mesh, update: (camera: THREE.Camera) => void }}
 */
export function installSky(scene, { far }) {
  scene.background = new THREE.Color(COLORS.SKY_HORIZON);
  scene.fog = new THREE.Fog(COLORS.FOG, FOG_NEAR, FOG_FAR);

  const dome = makeSkyDome(far * 0.9);
  scene.add(dome);

  // Overcast is ambient light with a weak vertical bias — a hemisphere light
  // is exactly that and costs nothing. The directional is at 25% purely to
  // keep roof planes from reading as flat as walls; it casts no shadows.
  const hemi = new THREE.HemisphereLight(COLORS.SKY_HORIZON, COLORS.GROUND_BOUNCE, 2.1);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffffff, 0.55);
  key.position.set(-40, 60, -25);
  scene.add(key);

  return {
    dome,
    /** The dome rides with the camera so it can never be driven out of. */
    update(camera) {
      dome.position.copy(camera.position);
    },
  };
}

export default installSky;
