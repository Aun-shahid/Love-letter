/**
 * Renderer3D — owns the WebGL context, the scene and the frame loop.
 *
 * Deliberately knows nothing about the town, the car or the story. It is
 * handed a scene and something with an update(dt), and it runs them at a fixed
 * timestep. That split is what lets the town be rebuilt, the physics be
 * swapped, or the act be reloaded without any of it touching this file.
 *
 * FIXED TIMESTEP, with an accumulator. Rapier's solver and the car's slip
 * model both misbehave on variable dt — the same input produces a different
 * drift on a 144Hz machine than on a 60Hz one. So simulation always advances
 * in 1/60 slices and rendering happens whenever it happens.
 *
 * WHICH MEANS RENDERING MUST INTERPOLATE, and this is not optional polish.
 * A display that is not exactly 60Hz gets frames where zero physics steps ran
 * and frames where two did, so the car's pose arrives in uneven jumps. The
 * camera, meanwhile, smooths every single frame. Smooth camera plus stepping
 * car reads as the car VIBRATING in the middle of the screen — which is
 * exactly what it did, while the simulation itself was steady to five decimal
 * places. onFrame therefore receives `alpha`, the fraction of the way from the
 * previous physics step to the current one, and whoever draws the car is
 * expected to use it.
 */

import * as THREE from 'three';
import { installSky } from '../world/sky.js';
import { FAR_PLANE } from '../scale.js';

const STEP = 1 / 60;
/** Never simulate more than this in one frame; a backgrounded tab must not
 *  come back and run four hundred steps of physics in one go. */
const MAX_FRAME = 0.25;

export default class Renderer3D {
  /**
   * @param {HTMLCanvasElement} canvas
   * @param {object} opts
   * @param {ChaseCamera} opts.chase
   */
  constructor(canvas, { chase }) {
    this.canvas = canvas;
    this.chase = chase;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(canvas.width, canvas.height, false);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    // No shadow maps. It is overcast; there is nothing to cast one.
    this.renderer.shadowMap.enabled = false;

    this.scene = new THREE.Scene();
    this.sky = installSky(this.scene, { far: FAR_PLANE });

    this.paused = false;
    this.running = false;
    this._accum = 0;
    this._last = 0;
    this._raf = 0;
    /** Set by the owner: called once per fixed step while unpaused. */
    this.onStep = null;
    /** Called every rendered frame, paused or not, as (dt, alpha). */
    this.onFrame = null;

    this._loop = this._loop.bind(this);
  }

  add(object3d) { this.scene.add(object3d); }

  setPaused(p) { this.paused = !!p; }

  resize(width, height) {
    this.renderer.setSize(width, height, false);
    this.chase.setAspect(width / height);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this._last = performance.now();
    this._raf = requestAnimationFrame(this._loop);
  }

  _loop(now) {
    if (!this.running) return;
    this._raf = requestAnimationFrame(this._loop);

    const elapsed = Math.min((now - this._last) / 1000, MAX_FRAME);
    this._last = now;

    if (!this.paused) {
      this._accum += elapsed;
      while (this._accum >= STEP) {
        this.onStep?.(STEP);
        this._accum -= STEP;
      }
    }

    // The camera keeps updating while paused so a dialogue box does not
    // freeze mid-swing; it just has nothing new to follow.
    this.onFrame?.(elapsed, this._accum / STEP);
    this.sky.update(this.chase.camera);
    this.renderer.render(this.scene, this.chase.camera);
  }

  destroy() {
    this.running = false;
    cancelAnimationFrame(this._raf);
    this.scene.traverse((n) => {
      if (n.isMesh || n.isInstancedMesh) {
        n.geometry?.dispose?.();
        const mats = Array.isArray(n.material) ? n.material : [n.material];
        mats.forEach((m) => m?.dispose?.());
      }
    });
    this.renderer.dispose();
  }
}
