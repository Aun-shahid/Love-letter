/**
 * camperTrap — the act's exit.
 *
 * On the way OUT of town after the third pass, the only oncoming vehicle of
 * the whole night appears: a white camper, headlights on, in its own lane.
 * Then it isn't in its own lane. It cannot be dodged, and that is not a
 * difficulty setting — it is the design. Every exit in this game arrives
 * without asking, and this one arrives at sixty on a road with no lights.
 * The screen goes white and the far side of the white is Act 8.
 *
 * WHY IT TRACKS HER
 *   A camper that drifts to a fixed lane can be avoided by a player who
 *   notices, and then the act has no ending. So once it starts to cross it
 *   steers for wherever she actually IS, lateral and all. A player who swerves
 *   watches it swerve with them, which is worse, and correct.
 *
 * WHY IT IS ARMED ON THE WAY OUT, NOT IN
 *   She has to have said "Wait." first. The realisation and the exit are one
 *   beat with a gap in it, and the gap is the drive back out through a town
 *   she now knows will not let her leave.
 *
 * Owns: the white camper model, its motion, the whiteout. Knows nothing about
 * dialogue or React — it calls two callbacks and stops.
 */

import * as THREE from 'three';
import { buildCamper } from '../world/props/camper.js';
import { LANE_W, CAMPER_DISTANCE, KMH_TO_MS } from '../scale.js';

const SPEC = {
  speed: 58 * KMH_TO_MS,     // m/s toward her. Not fast. It does not need to be.
  crossAt: 95,               // m gap at which it leaves its lane
  crossTime: 2.6,            // s to complete the drift into hers
  impactAt: 6.5,             // m gap that counts as contact
  whiteTime: 0.45,           // s for the frame to go fully white
  headlightRange: 46,
};

const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));
const smooth = (t) => t * t * (3 - 2 * t);

export default class CamperTrap {
  /**
   * @param {THREE.Scene} scene
   * @param {object} cb
   * @param {(alpha:number)=>void} cb.onWhite  0..1, called while the frame whites out
   * @param {()=>void} cb.onImpact             once, when the white is complete
   */
  constructor(scene, { onWhite, onImpact }) {
    this.scene = scene;
    this.cb = { onWhite, onImpact };

    /** 'idle' → 'approach' → 'cross' → 'white' → 'done' */
    this.state = 'idle';

    const built = buildCamper({ variant: 'clean', seed: 906 });
    this.group = built.group;
    this.group.visible = false;
    this.headlights = built.headlights ?? [];

    // Two real lights, so the road ahead of it glows before the van itself
    // resolves out of the fog. The lights are the first thing she sees.
    this.lamps = [-1, 1].map((side) => {
      const l = new THREE.PointLight(0xfff0c8, 0, SPEC.headlightRange, 2);
      l.position.set(side * 0.8, 1.2, 3.6);
      this.group.add(l);
      return l;
    });
    scene.add(this.group);

    this._forward = new THREE.Vector2();
    this._right = new THREE.Vector2();
    /**
     * THE GAP IS THE STATE, not the camper's world position. It is kept as a
     * distance ahead of HER and shrunk every step by both closing speeds, and
     * the model is placed from it. The first version moved the camper through
     * the world and then, once it started to cross, re-placed it relative to
     * the car using the gap it had just measured — which quietly undid the
     * closing move every single step. It hovered ninety-five metres ahead,
     * tracking her sideways, forever. She could not crash if she tried.
     *
     * Car-relative also survives the wrap: when she is teleported a road-length
     * the camper comes with her, because it never had a position of its own.
     */
    this._gap = 0;
    this._crossT = 0;
    this._whiteT = 0;
  }

  get armed() { return this.state !== 'idle'; }

  /**
   * Put the camper on the road ahead, in the oncoming lane, facing her.
   * @param {{x:number,z:number,heading:number}} car
   */
  arm(car) {
    if (this.state !== 'idle') return;
    this.state = 'approach';

    const h = car.heading;
    this._forward.set(Math.sin(h), Math.cos(h));
    // right = forward × up, which for +y up in this convention is (-cos h, sin h)
    this._right.set(-Math.cos(h), Math.sin(h));

    this._gap = CAMPER_DISTANCE;
    this._crossT = 0;
    this._place(car, 0);
    this.group.rotation.y = h + Math.PI;
    this.group.visible = true;
    for (const l of this.lamps) l.intensity = 40;
  }

  /**
   * Put the model `_gap` metres ahead of her, blended from the oncoming lane
   * (t=0) onto her own line (t=1).
   */
  _place(car, t) {
    const laneX = -this._right.x * LANE_W / 2;
    const laneZ = -this._right.y * LANE_W / 2;
    this.group.position.set(
      car.x + this._forward.x * this._gap + laneX * (1 - t),
      0,
      car.z + this._forward.y * this._gap + laneZ * (1 - t),
    );
  }

  /**
   * @param {number} dt
   * @param {{x:number,z:number,heading:number,frozen:boolean}} car
   * @returns {boolean} true when the car should be frozen (impact and after)
   */
  update(dt, car) {
    if (this.state === 'idle' || this.state === 'done') return this.state === 'done';

    if (this.state === 'white') {
      this._whiteT += dt;
      const a = clamp(this._whiteT / SPEC.whiteTime, 0, 1);
      this.cb.onWhite?.(smooth(a));
      if (a >= 1) {
        this.state = 'done';
        this.cb.onImpact?.();
      }
      return true;
    }

    /* Close on her: its speed plus whatever of hers is pointed at it. */
    this._gap -= (SPEC.speed + Math.max(0, car.speed)) * dt;

    if (this.state === 'approach' && this._gap < SPEC.crossAt) {
      this.state = 'cross';
      this._crossT = 0;
    }

    let t = 0;
    if (this.state === 'cross') {
      this._crossT += dt;
      t = smooth(clamp(this._crossT / SPEC.crossTime, 0, 1));
      // Nose toward her as it crosses; small, but a van that slides sideways
      // with its wheels straight reads as a bug rather than a driver.
      this.group.rotation.y = car.heading + Math.PI
        + (this._right.x < 0 ? 1 : -1) * 0.22 * (1 - t) * t * 4;
    }
    this._place(car, t);

    if (this._gap < SPEC.impactAt) {
      this.state = 'white';
      this._whiteT = 0;
      this.cb.onWhite?.(0);
      return true;
    }
    return false;
  }

  destroy() {
    this.scene.remove(this.group);
    this.group.traverse((n) => {
      if (n.isMesh) { n.geometry?.dispose?.(); n.material?.dispose?.(); }
    });
  }
}
