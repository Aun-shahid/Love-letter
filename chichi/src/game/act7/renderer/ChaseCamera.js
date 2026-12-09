/**
 * ChaseCamera — rides behind the car.
 *
 * The one rule that makes a chase cam feel like driving rather than like a
 * drone on a string: it follows the car's HEADING, not its velocity. Chase the
 * velocity and the camera swings wide every time the back steps out, which
 * turns a satisfying slide into motion sickness. Following the heading means
 * a drift shows the car sideways across the frame, which is the whole reason
 * anyone does one.
 *
 * Position lags; aim does not. The camera catches up to where it should be
 * over a few frames, but it always looks exactly where the car is going, so
 * the road stays centred while the car moves around inside the shot.
 */

import * as THREE from 'three';
import {
  CAM_HEIGHT, CAM_BACK, CAM_LOOK_AHEAD, CAM_FOV, CAM_LAG,
  NEAR_PLANE, FAR_PLANE, TOP_SPEED,
} from '../scale.js';

/**
 * How much the shot opens up at top speed. Both of these were far too strong.
 *
 * Widening the field of view is the bigger offender: it does sell speed, but
 * it also pushes everything in the frame further away, and in a town this size
 * that made the whole world shrink as she accelerated — houses got small, the
 * road got narrow, and the place stopped feeling like somewhere she was
 * driving THROUGH. Seven degrees plus three metres of dolly-back was enough to
 * read as the camera fleeing the car.
 *
 * Kept small enough to feel and not to notice.
 */
const SPEED_PULLBACK = 1.4;   // metres, at top speed
const SPEED_FOV = 4;          // degrees, at top speed

export default class ChaseCamera {
  constructor(aspect) {
    this.camera = new THREE.PerspectiveCamera(CAM_FOV, aspect, NEAR_PLANE, FAR_PLANE);
    this.position = new THREE.Vector3(0, CAM_HEIGHT, CAM_BACK);
    this.target = new THREE.Vector3();
    this.camera.position.copy(this.position);

    this._want = new THREE.Vector3();
    this._aim = new THREE.Vector3();
  }

  setAspect(aspect) {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  /**
   * Shift the camera by the same delta the car just warped by. Without this
   * the camera stays where it was and spends the next second easing across two
   * and a half kilometres of forest, which is a considerably worse tell than
   * the one the warp was hiding.
   */
  warp(dx, dz) {
    this.position.x += dx;
    this.position.z += dz;
    this.camera.position.copy(this.position);
  }

  /** Snap straight to where it should be — for spawns and debug jumps. */
  snapTo(x, z, heading) {
    this._compute(x, z, heading, 0);
    this.position.copy(this._want);
    this.camera.position.copy(this.position);
    this.camera.lookAt(this._aim);
  }

  _compute(x, z, heading, speed) {
    const t = Math.min(Math.abs(speed) / TOP_SPEED, 1);
    const back = CAM_BACK + SPEED_PULLBACK * t;

    // Heading 0 points along +z, matching Vehicle's forward axis.
    const fx = Math.sin(heading);
    const fz = Math.cos(heading);

    this._want.set(x - fx * back, CAM_HEIGHT, z - fz * back);
    this._aim.set(x + fx * CAM_LOOK_AHEAD, CAM_HEIGHT * 0.52, z + fz * CAM_LOOK_AHEAD);
    return t;
  }

  /**
   * @param {number} dt      seconds
   * @param {object} car     { x, z, heading, speed }
   */
  update(dt, car) {
    const t = this._compute(car.x, car.z, car.heading, car.speed);

    // Exponential catch-up, framerate independent. lerp(dt * k) is NOT — it
    // makes the camera stiffer at high framerates, which is how a chase cam
    // ends up feeling different on two machines.
    const k = 1 - Math.exp(-CAM_LAG * dt);
    this.position.lerp(this._want, k);

    this.camera.position.copy(this.position);
    this.camera.lookAt(this._aim);

    const fov = CAM_FOV + SPEED_FOV * t;
    if (Math.abs(this.camera.fov - fov) > 0.01) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
  }
}
