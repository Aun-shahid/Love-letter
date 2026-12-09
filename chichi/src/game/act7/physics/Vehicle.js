/**
 * Vehicle — the car, on Rapier's raycast vehicle controller.
 *
 * WHY A LIBRARY AND NOT A HAND-ROLLED MODEL
 *   There was a hand-written bicycle model here. It was twenty readable lines
 *   and it had two real bugs that only turned up under test: proportional drag
 *   instead of quadratic (fifty-one seconds to reach 100 km/h) and a turning
 *   circle less than half a real car's. Rapier's controller is the Bullet
 *   raycast vehicle, which has been shipped in games for twenty years, and it
 *   brings suspension, weight transfer and load-dependent grip for free.
 *   It also brings collision against the whole static world, which is the part
 *   that would really have been error-prone to write.
 *
 * THE FORGIVENESS PROBLEM, and it is a real one
 *   This act must have NO FAIL STATES. That is not a preference, it is the
 *   design: she cannot lose, the loop simply outlasts her. A rigid-body car
 *   can flip onto its roof, and a flipped car in a game with no reset button
 *   is the hardest fail state there is.
 *
 *   So the physics is real and the OUTCOMES are fenced:
 *     - the centre of mass is dropped below the axle line, which is a standard
 *       arcade trick and makes a roll nearly impossible to initiate;
 *     - roll and pitch rates are clamped every step, so a kerb cannot launch
 *       her;
 *     - and if she somehow ends up past 50 degrees anyway, she is quietly set
 *       back upright. No animation, no penalty, no comment.
 *   Everything here that looks like a cheat is buying that guarantee.
 *
 * AXES follow three.js and Rapier's defaults: +y up, +z forward.
 */

import {
  CAR_LEN, CAR_W, CAR_H, WHEELBASE, TOP_SPEED, TOP_SPEED_KMH,
} from '../scale.js';

/* ---------------------------------------------------------------------------
   THE CAR — a Clio-sized auto-école hatchback, in SI units.
   --------------------------------------------------------------------------- */

export const SPEC = {
  mass: 1100,               // kg, kerb weight of a small hatchback
  wheelRadius: 0.31,        // m — a 195/65 R15 is 0.316
  wheelHalfTrack: CAR_W / 2 - 0.12,
  wheelBaseHalf: WHEELBASE / 2,

  /** Chassis box. Deliberately shallower than the car is tall: the wheels do
   *  the ground contact, and a box that reaches the tarmac would grind. */
  chassisHalf: { x: CAR_W / 2, y: CAR_H * 0.28, z: CAR_LEN / 2 },

  /** Dropped well below the axles. This is what stops her rolling. */
  centreOfMassY: -0.42,

  suspensionRest: 0.32,     // m
  suspensionTravel: 0.19,   // m
  suspensionStiffness: 22,
  suspensionCompression: 0.86,
  suspensionRelaxation: 0.92,
  /**
   * Per wheel. Was 26000, which is 9.6x the static load on that corner — stiff
   * enough that the body never moved at all and the car read as being welded
   * to the road. 9000 is ~3.3x, which still cannot bottom out but lets the
   * nose dip under braking and the body lean in a corner.
   */
  maxSuspensionForce: 9000,

  /** Higher on the driven axle so she can actually break traction for a donut. */
  frictionFront: 2.2,
  frictionRear: 1.9,

  /**
   * F = ma. Sized so she pulls away briskly and the TOP_SPEED taper, not the
   * damping curve, is what decides her top end.
   */
  engineForce: 3600,
  reverseForce: 1800,

  /**
   * BRAKES ARE IN NEWTON-SECONDS, NOT NEWTONS, and this is the single most
   * confusing thing in this file.
   *
   * Bullet's raycast vehicle — which Rapier inherits — multiplies engineForce
   * by the timestep to get an impulse, but uses `brake` as an impulse
   * DIRECTLY. So the two inputs are in different units despite sitting next
   * to each other in the same API. Feeding it 9000 "newtons" of brake bought
   * 4.5g and stopped the car from 80 km/h in 5.6 metres.
   *
   * These are therefore desiredForce/60. Change STEP and these change with it,
   * which is why brakeImpulse() exists rather than a bare constant.
   */
  brakeNewtons: 8800,        // ~8 m/s^2 on 1100kg, which is what a tyre gives
  handbrakeNewtons: 15000,

  /**
   * 31.5 degrees of lock, which measures a 6.9m circle at walking pace against
   * a real 208's 10.4m. Deliberately tighter than the real car so she can hold
   * a donut on the forecourt, and it only applies at low speed — see the taper
   * below, which opens it out to ~34m at cruise.
   */
  steerMax: 0.55,
  steerRate: 2.6,           // rad/s toward the requested lock
  steerReturn: 3.4,         // rad/s back to centre when she lets go

  /** Above this, steering authority tapers — otherwise 100km/h flicks kill her. */
  steerTaperFrom: 12,       // m/s
  steerTaperTo: 0.42,       // fraction of steerMax remaining at top speed

  maxRollRate: 1.4,         // rad/s, clamped every step
  rightingAngle: 0.87,      // rad (~50 deg) past which she is set back upright
};

/**
 * PRINCIPAL ANGULAR INERTIA, and this is the single most load-bearing
 * calculation in the file.
 *
 * It used to be three numbers I picked by eye — {380, 420, 180} — and the
 * yaw figure was FOUR TIMES too small. A car with a quarter of its real
 * resistance to turning spins up from any rounding error the solver makes: with
 * the steering held at exactly zero and the throttle down, she wandered 541
 * metres sideways and through 133 degrees of heading in half a minute. It read
 * as "the driving physics feel bad" rather than as a bug, because the car was
 * otherwise behaving perfectly.
 *
 * These are the solid-box inertias for the real mass and dimensions, so they
 * follow scale.js if the car ever changes. With them, the same test runs 948
 * metres dead straight and ends at exactly 0.00 degrees of yaw.
 *
 * Axes are the body's: x is lateral (so I.x resists PITCH), y is up (yaw),
 * z is longitudinal (roll). Getting that mapping backwards is the obvious way
 * to reintroduce the bug.
 */
const INERTIA = {
  x: SPEC.mass * (CAR_LEN * CAR_LEN + CAR_H * CAR_H) / 12,   // pitch
  y: SPEC.mass * (CAR_W * CAR_W + CAR_LEN * CAR_LEN) / 12,   // yaw
  z: SPEC.mass * (CAR_W * CAR_W + CAR_H * CAR_H) / 12,       // roll
};

/** Wheel order is FL, FR, RL, RR throughout. Front wheels steer; front drives. */
const WHEELS = [
  { front: true, side: -1 },
  { front: true, side: +1 },
  { front: false, side: -1 },
  { front: false, side: +1 },
];

const clamp = (v, lo, hi) => Math.max(lo, Math.min(v, hi));

export default class Vehicle {
  /**
   * @param {object} RAPIER  the initialised namespace from initRapier()
   * @param {object} world   a RAPIER.World
   * @param {{x:number,y:number,z:number}} at  where to drop it
   * @param {number} heading  radians about +y
   */
  constructor(RAPIER, world, at, heading = 0) {
    this.RAPIER = RAPIER;
    this.world = world;

    const body = world.createRigidBody(
      RAPIER.RigidBodyDesc.dynamic()
        .setTranslation(at.x, at.y, at.z)
        .setRotation(yawQuat(heading))
        // Without this she can bounce along at 5cm of travel forever, which
        // reads as the car idling rather than stopped. Kept low: this stands
        // in for aerodynamic drag, and at 0.12 it was quietly capping her at
        // 98 km/h so the TOP_SPEED contract was a lie.
        .setLinearDamping(0.05)
        .setAngularDamping(0.6)
        .setCanSleep(false),
    );

    const h = SPEC.chassisHalf;
    world.createCollider(
      RAPIER.ColliderDesc.cuboid(h.x, h.y, h.z)
        // MASSLESS ON PURPOSE. All the mass arrives via
        // setAdditionalMassProperties below, because that is the only call
        // that also lets us place the centre of mass. Giving the collider a
        // mass as well does not override it, it ADDS to it — the car ended up
        // at 2200kg and topped out at 54 km/h, and the arithmetic was clean
        // enough that it looked like a tuning problem rather than a bug.
        .setDensity(0)
        // Slippery so a graze along a wall slides instead of catching.
        .setFriction(0.22)
        .setRestitution(0.05),
      body,
    );
    body.setAdditionalMassProperties(
      SPEC.mass,
      { x: 0, y: SPEC.centreOfMassY, z: 0 },
      INERTIA,
      { w: 1, x: 0, y: 0, z: 0 },
      true,
    );

    this.body = body;
    this.controller = world.createVehicleController(body);
    this.controller.indexUpAxis = 1;
    // Their type definition names this setter `setIndexForwardAxis`, which is
    // a typo upstream rather than a different property. Guard both spellings
    // so a fixed release does not silently change the car's forward direction.
    if ('setIndexForwardAxis' in this.controller) this.controller.setIndexForwardAxis = 2;
    else this.controller.indexForwardAxis = 2;

    const down = { x: 0, y: -1, z: 0 };
    const axle = { x: -1, y: 0, z: 0 };
    for (const w of WHEELS) {
      this.controller.addWheel(
        {
          x: SPEC.wheelHalfTrack * w.side,
          y: 0,
          z: SPEC.wheelBaseHalf * (w.front ? 1 : -1),
        },
        down, axle, SPEC.suspensionRest, SPEC.wheelRadius,
      );
    }
    for (let i = 0; i < WHEELS.length; i += 1) {
      const c = this.controller;
      c.setWheelSuspensionStiffness(i, SPEC.suspensionStiffness);
      c.setWheelSuspensionCompression(i, SPEC.suspensionCompression);
      c.setWheelSuspensionRelaxation(i, SPEC.suspensionRelaxation);
      c.setWheelMaxSuspensionTravel(i, SPEC.suspensionTravel);
      c.setWheelMaxSuspensionForce(i, SPEC.maxSuspensionForce);
      c.setWheelFrictionSlip(i, WHEELS[i].front ? SPEC.frictionFront : SPEC.frictionRear);
    }

    this.steer = 0;
    this.odometer = 0;
    this.keys = { up: false, down: false, left: false, right: false, brake: false };
    /** Story code freezes her by setting this; the world keeps stepping. */
    this.frozen = false;
  }

  /* -------------------------------------------------------------- state -- */

  get position() { return this.body.translation(); }
  get x() { return this.body.translation().x; }
  get z() { return this.body.translation().z; }

  /** Radians about +y, matching the map's heading convention. */
  get heading() {
    const q = this.body.rotation();
    return Math.atan2(2 * (q.w * q.y + q.x * q.z), 1 - 2 * (q.y * q.y + q.z * q.z));
  }

  /** Signed, m/s. Positive is forwards. */
  get speed() { return this.controller.currentVehicleSpeed(); }
  get speedKmh() { return Math.abs(this.speed) * 3.6; }
  get odometerKm() { return this.odometer / 1000; }

  /** True when a driven wheel is spinning up faster than the car is moving. */
  get sliding() {
    return Math.abs(this.steer) > 0.28 && Math.abs(this.speed) > 4 && this.keys.up;
  }

  /**
   * Move her without touching anything else — same speed, same steering, same
   * attitude, same suspension state.
   *
   * THIS IS WHAT MAKES THE LOOP SEAMLESS. The trap used to reuse placeAt(),
   * which zeroes the velocities, so every wrap stopped the car dead at 100km/h
   * and then let it pull away again. That full stop IS the "the road ends and
   * it resets" everyone could feel; the teleport itself was never the tell.
   */
  warp(dx, dz) {
    const t = this.body.translation();
    this.body.setTranslation({ x: t.x + dx, y: t.y, z: t.z + dz }, true);
  }

  /** Put her somewhere, stopped and pointing where you asked. */
  placeAt(x, z, heading, y = 1.0) {
    this.body.setTranslation({ x, y, z }, true);
    this.body.setRotation(yawQuat(heading), true);
    this.body.setLinvel({ x: 0, y: 0, z: 0 }, true);
    this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    this.steer = 0;
  }

  /* --------------------------------------------------------------- step -- */

  /** Call once per physics step, BEFORE world.step(). */
  update(dt) {
    const c = this.controller;
    const speed = this.speed;

    /* steering, with authority tapering off as she gets quicker */
    const taper = 1 - (1 - SPEC.steerTaperTo)
      * clamp((Math.abs(speed) - SPEC.steerTaperFrom) / (TOP_SPEED - SPEC.steerTaperFrom), 0, 1);
    const limit = SPEC.steerMax * taper;
    const want = (this.keys.left ? limit : 0) - (this.keys.right ? limit : 0);
    const rate = (want === 0 ? SPEC.steerReturn : SPEC.steerRate) * dt;
    this.steer += clamp(want - this.steer, -rate, rate);

    /* Brakes are impulses; see SPEC. Converting here keeps the unit quirk in
       one expression instead of smeared across every call site. */
    const brakeImpulse = (newtons) => newtons * dt;

    /* throttle and brake — front-wheel drive, because it is a hatchback */
    let engine = 0;
    let brake = 0;
    if (this.frozen) {
      brake = brakeImpulse(SPEC.handbrakeNewtons);
    } else if (this.keys.up) {
      // Taper off over the last 15% rather than cutting out, so the top end
      // arrives as the engine running out of puff and not as a wall.
      const room = clamp((TOP_SPEED - Math.abs(speed)) / (TOP_SPEED * 0.15), 0, 1);
      engine = SPEC.engineForce * room;
    } else if (this.keys.down) {
      // One key does brake-then-reverse, which is what everyone expects
      // from a keyboard and saves her hunting for a separate reverse.
      if (speed > 0.6) brake = brakeImpulse(SPEC.brakeNewtons);
      else engine = -SPEC.reverseForce;
    }
    if (this.keys.brake) brake = brakeImpulse(SPEC.handbrakeNewtons);

    for (let i = 0; i < 4; i += 1) {
      c.setWheelSteering(i, WHEELS[i].front ? this.steer : 0);
      c.setWheelEngineForce(i, WHEELS[i].front ? engine / 2 : 0);
      c.setWheelBrake(i, brake / 4);
    }

    c.updateVehicle(dt);

    this.odometer += Math.abs(speed) * dt;
    this.#keepHerUpright(dt);
  }

  /**
   * The no-fail-state guarantee, enforced. See the header — none of this is
   * simulation, all of it is the promise that she cannot lose.
   */
  #keepHerUpright() {
    const av = this.body.angvel();
    if (Math.abs(av.x) > SPEC.maxRollRate || Math.abs(av.z) > SPEC.maxRollRate) {
      this.body.setAngvel({
        x: clamp(av.x, -SPEC.maxRollRate, SPEC.maxRollRate),
        y: av.y,
        z: clamp(av.z, -SPEC.maxRollRate, SPEC.maxRollRate),
      }, true);
    }

    // Up-vector tilt: the y component of the body's local +y in world space.
    const q = this.body.rotation();
    const upY = 1 - 2 * (q.x * q.x + q.z * q.z);
    if (upY < Math.cos(SPEC.rightingAngle)) {
      const t = this.body.translation();
      this.body.setRotation(yawQuat(this.heading), true);
      this.body.setTranslation({ x: t.x, y: t.y + 0.35, z: t.z }, true);
      this.body.setAngvel({ x: 0, y: 0, z: 0 }, true);
    }
  }

  destroy() {
    this.world.removeVehicleController(this.controller);
    this.world.removeRigidBody(this.body);
    this.controller = null;
    this.body = null;
  }
}

/** Quaternion for a yaw about +y. */
function yawQuat(a) {
  return { w: Math.cos(a / 2), x: 0, y: Math.sin(a / 2), z: 0 };
}

export { TOP_SPEED_KMH };
