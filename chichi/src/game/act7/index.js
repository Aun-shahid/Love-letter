/**
 * TownDrive3D — Act 7's town, in real 3D.
 *
 * The public face of src/game/act7. Presents the SAME interface the mode-7
 * TownDrive did, so components/Game/DriveCanvas.jsx can mount either one and
 * ActSeven.jsx never learns which is running:
 *
 *     new TownDrive3D(canvas, { seed, onTown, onCrash, onTick })
 *     .start()  .setPaused(bool)  .destroy()
 *
 * WHAT LIVES WHERE
 *   scale.js        every number, in metres
 *   physics/        Rapier: the world and the car
 *   world/          the town: map conversion, palette, models, ground, forest
 *   renderer/       the frame loop and the chase camera
 *   trap/           the thing that makes the road come back
 *
 * Nothing in this file does any of that work. It wires them together, owns the
 * load sequence, and exposes the handful of fields ActSeven poke for debug
 * jumps. If it starts growing logic, that logic belongs in one of the above.
 */

import initRapier from './physics/initRapier.js';
import Vehicle from './physics/Vehicle.js';
import ChaseCamera from './renderer/ChaseCamera.js';
import Renderer3D from './renderer/Renderer3D.js';
import { loadKitPalettes } from './world/palette.js';
import { buildGround } from './world/ground.js';
import { buildRoads } from './world/roads.js';
import { buildForest } from './world/forest.js';
import { buildGroundcover } from './world/groundcover.js';
import { buildBuildings } from './world/buildings.js';
import { loadModel } from './world/models.js';
import CamperTrap from './trap/camperTrap.js';
import * as THREE from 'three';
import * as map from './world/fromMap.js';
import { byKey } from './world/fromMap.js';
import { CAR_LEN, TOWN_ZONE_HALF, EXIT_FROM_MID } from './scale.js';

/**
 * How high the loop road climbs on its way round to Colony House, and how far
 * east that climb is finished. The house's terrace sits at the same height, so
 * these two and colonyHouse.js's moundH have to agree.
 */
const LOOP_SUMMIT = 5.0;
const LOOP_SUMMIT_AT = 30;

/**
 * The diner's forecourt: the patch of ground between the building and the
 * road. Stopping the car here after the third pass is the act's one choice,
 * and it is offered with no prompt — the invitation is the building.
 */
const DINER_FORECOURT = { x: byKey.diner.x + 7, z: byKey.diner.z, r: 22 };
const STOPPED = 1.5;   // m/s, below which she counts as having pulled in

const KEYS = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  Space: 'brake',
};

export default class TownDrive3D {
  constructor(canvas, { seed = 906, onTown, onCrash, onDiner, onWhite, onTick } = {}) {
    this.canvas = canvas;
    this.seed = seed;
    this.cb = { onTown, onCrash, onDiner, onWhite, onTick };

    this.chase = new ChaseCamera(canvas.width / canvas.height);
    this.renderer = new Renderer3D(canvas, { chase: this.chase });

    /* --- the fields ActSeven's debug jumps read and write ---------------
       Kept as plain properties with the same names the mode-7 renderer used,
       so window.__act7 keeps working. `y` is an alias for z because the old
       map was xy and this one is xz; renaming it would break the console
       muscle memory of the only person who will ever use it. */
    this.pass = 0;
    this.inZone = false;
    this.state = 'loading';

    this._loaded = false;
    this._tickAcc = 0;
    this._destroyed = false;
    this._dinerFired = false;
    this.camper = null;

    /* Previous and current physics poses, so rendering can interpolate between
       them. Without this the car steps at 60Hz inside a camera that moves every
       frame, and the whole thing shivers. */
    this._prev = { p: new THREE.Vector3(), q: new THREE.Quaternion(), h: 0 };
    this._curr = { p: new THREE.Vector3(), q: new THREE.Quaternion(), h: 0 };
    this._lerpP = new THREE.Vector3();
    this._lerpQ = new THREE.Quaternion();

    this._onKey = this._onKey.bind(this);
  }

  /* ---------------------------------------------------------------- load -- */

  async load() {
    const RAPIER = await initRapier();
    if (this._destroyed) return;
    this.RAPIER = RAPIER;

    this.world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
    this.world.timestep = 1 / 60;

    const palettes = await loadKitPalettes();
    if (this._destroyed) return;

    /* Ground: visual plane plus one big flat collider. The town has no
       elevation — the hill Colony House sits on is painted, as it is in the
       source map — so a single cuboid is the entire terrain physics. */
    this.renderer.add(buildGround(map));

    /* The loop climbs, so its surface is handed to physics as a trimesh —
       otherwise she drives up a visibly rising road while staying at y=0. */
    const roads = buildRoads(map, { summit: LOOP_SUMMIT, summitAt: LOOP_SUMMIT_AT });
    this.renderer.add(roads.group);
    if (roads.ramp) {
      const rampBody = this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
      this.world.createCollider(
        RAPIER.ColliderDesc.trimesh(roads.ramp.vertices, roads.ramp.indices)
          .setFriction(1.0),
        rampBody,
      );
    }

    const cover = buildGroundcover(map, this.seed);
    this.renderer.add(cover);
    const groundBody = this.world.createRigidBody(RAPIER.RigidBodyDesc.fixed());
    this.world.createCollider(
      RAPIER.ColliderDesc
        .cuboid(map.extent.width, 0.5, map.extent.depth)
        .setTranslation(0, -0.5, 0)
        .setFriction(1.0),
      groundBody,
    );

    const [{ group: forest, count, isBlocked }, built] = await Promise.all([
      buildForest(map, palettes, this.seed),
      buildBuildings(map, palettes),
    ]);
    if (this._destroyed) return;

    this.renderer.add(forest);
    this.renderer.add(built.group);
    this.treeline = isBlocked;
    if (built.missing.length) {
      console.warn('[act7] buildings not placed:', built.missing);
    }
    console.info(`[act7] ${count} trees, ${cover.userData.count} grass tufts, ${built.group.children.length} placed objects`);

    /* Static colliders: one per building footprint, plus two long walls that
       stand in for the entire forest. Five thousand tree colliders would be
       five thousand colliders; the forest is a boundary, so it gets a
       boundary. */
    for (const f of built.footprints) {
      const body = this.world.createRigidBody(
        RAPIER.RigidBodyDesc.fixed()
          .setTranslation(f.x, f.hy, f.z)
          .setRotation({ w: Math.cos(f.yaw / 2), x: 0, y: Math.sin(f.yaw / 2), z: 0 }),
      );
      this.world.createCollider(
        RAPIER.ColliderDesc.cuboid(f.hx, f.hy, f.hz).setFriction(0.3),
        body,
      );
    }
    this._addTreelineWalls();

    /* The car. */
    this.car = new Vehicle(RAPIER, this.world, { x: map.spawn.x, y: 1.0, z: map.spawn.z }, map.spawn.heading);
    const CAR_URL = '/models/town/car/sedan.glb';
    this.carModel = await loadModel(CAR_URL, {
      width: CAR_LEN, palette: palettes.for(CAR_URL),
    }).catch(() => null);
    if (this.carModel) this.renderer.add(this.carModel);

    /* The exit. Sits invisible until the third pass is done and she is on her
       way back out; then it is the only other thing on the road. */
    this.camper = new CamperTrap(this.renderer.scene, {
      onWhite: (a) => this.cb.onWhite?.(a),
      onImpact: () => { this.state = 'crashed'; this.cb.onCrash?.(); },
    });

    this._readPose(this._curr);
    this._readPose(this._prev);
    this.chase.snapTo(this.car.x, this.car.z, this.car.heading);

    this.renderer.onStep = (dt) => this._step(dt);
    this.renderer.onFrame = (dt, alpha) => this._frame(dt, alpha);

    window.addEventListener('keydown', this._onKey);
    window.addEventListener('keyup', this._onKey);

    this._loaded = true;
    this.state = 'driving';
  }

  /** Two long cuboids either side of the corridor. Cheap, and unclimbable. */
  _addTreelineWalls() {
    const { RAPIER, world } = this;
    const halfDepth = map.extent.depth / 2 + 100;
    for (const side of [-1, 1]) {
      const body = world.createRigidBody(
        RAPIER.RigidBodyDesc.fixed().setTranslation(side * (map.extent.width / 2), 6, 0),
      );
      world.createCollider(
        RAPIER.ColliderDesc.cuboid(1.5, 6, halfDepth).setFriction(0.1),
        body,
      );
    }
  }

  /* ---------------------------------------------------------------- run -- */

  start() {
    this.renderer.start();
    this.load().catch((err) => {
      console.error('[act7] failed to build the town', err);
      this.state = 'failed';
    });
    return this;
  }

  setPaused(p) {
    this.renderer.setPaused(p);
    if (this.car) this.car.frozen = !!p;
  }

  _onKey(e) {
    const slot = KEYS[e.code];
    if (!slot || !this.car) return;
    e.preventDefault();
    this.car.keys[slot] = e.type === 'keydown';
  }

  _step(dt) {
    if (!this._loaded) return;
    this._prev.p.copy(this._curr.p);
    this._prev.q.copy(this._curr.q);
    this._prev.h = this._curr.h;

    this.car.update(dt);
    this.world.step();
    this._trap();

    /* The camper, once armed, closes on her every step. It returns true from
       contact onward, and from contact onward she is not driving anything. */
    if (this.camper?.armed && this.camper.update(dt, this.car)) {
      this.car.frozen = true;
    }

    this._dinerCheck();
    this._readPose(this._curr);
  }

  /**
   * She pulled in. Fires once, only after "Wait.", only if she actually stops
   * on the forecourt rather than rolling past it. No UI, no prompt: a player
   * who wants to see what the town wants has to decide that on their own.
   */
  _dinerCheck() {
    if (this._dinerFired || this.pass < 3) return;
    const car = this.car;
    if (Math.abs(car.speed) > STOPPED) return;
    const dx = car.x - DINER_FORECOURT.x;
    const dz = car.z - DINER_FORECOURT.z;
    if (dx * dx + dz * dz > DINER_FORECOURT.r * DINER_FORECOURT.r) return;
    this._dinerFired = true;
    this.cb.onDiner?.();
  }

  /** Snapshot the car's pose out of Rapier. */
  _readPose(into) {
    const t = this.car.body.translation();
    const q = this.car.body.rotation();
    into.p.set(t.x, t.y, t.z);
    into.q.set(q.x, q.y, q.z, q.w);
    into.h = this.car.heading;
  }

  _frame(dt, alpha = 1) {
    if (!this._loaded) return;
    const car = this.car;

    /* Interpolate between the last two physics poses. The camera follows the
       INTERPOLATED car, not the raw one — chasing the raw pose would just move
       the judder from the car to the whole world. */
    const a = Math.max(0, Math.min(1, alpha));
    this._lerpP.copy(this._prev.p).lerp(this._curr.p, a);
    this._lerpQ.copy(this._prev.q).slerp(this._curr.q, a);

    /* HEADING HAS TO BE INTERPOLATED TOO, and missing it is why the picture
       still shivered after the position was smoothed. The camera derives BOTH
       where it sits and where it looks from the heading, so feeding it the raw
       60Hz value swung the entire view in steps while the car slid smoothly
       underneath — the world juddering around a steady car, which reads
       exactly like the car juddering. Wrapped, because lerping across the
       -PI/+PI seam spins the camera the long way round. */
    let dh = this._curr.h - this._prev.h;
    while (dh > Math.PI) dh -= Math.PI * 2;
    while (dh < -Math.PI) dh += Math.PI * 2;
    const heading = this._prev.h + dh * a;

    this.chase.update(dt, {
      x: this._lerpP.x,
      z: this._lerpP.z,
      heading,
      speed: car.speed,
    });

    if (this.carModel) {
      this.carModel.position.copy(this._lerpP);
      this.carModel.quaternion.copy(this._lerpQ);
    }

    /* HUD at ~10Hz. React does not need sixty setStates a second to show a
       speedometer, and at sixty it is measurably the most expensive thing
       in the act. */
    this._tickAcc += dt;
    if (this._tickAcc > 0.1) {
      this._tickAcc = 0;
      this.cb.onTick?.({
        speedKmh: Math.round(car.speedKmh),
        odoKm: car.odometerKm,
      });
    }
  }

  /**
   * The From engine. Drive off either end and you are quietly put at the
   * other, behind the treeline, still pointing the same way. Each entry into
   * the town band counts as a pass; after the third, the road answers.
   */
  _trap() {
    const car = this.car;
    const z = car.z;

    /* The wrap. A pure translation of one road-length, so speed, steering,
       suspension and attitude all survive it untouched — and the previous
       interpolation pose moves with her, or the very next frame draws the car
       smeared halfway down the map between where she was and where she is. */
    const span = EXIT_FROM_MID * 2 - 4;
    if (z < -EXIT_FROM_MID || z > EXIT_FROM_MID) {
      const dz = z < 0 ? span : -span;
      car.warp(0, dz);
      this.chase.warp(0, dz);
      this._prev.p.z += dz;
      this._curr.p.z += dz;
    }

    const inside = Math.abs(z) < TOWN_ZONE_HALF;
    if (inside && !this.inZone) {
      this.inZone = true;
      this.pass += 1;
      this.cb.onTown?.(this.pass);
    } else if (!inside && this.inZone) {
      this.inZone = false;
      // Leaving town for the third time is the cue. Everything before this
      // moment is hers; everything after it is the road's.
      if (this.pass >= 3) this.camper?.arm(car);
    }
  }

  /* ------------------------------------------------------------ debug -- */

  /** Semantic jumps, so ActSeven does not have to poke coordinates. */
  jumpToPass(n) {
    if (!this._loaded) return;
    this.pass = n - 1;
    this.inZone = false;
    this.car.placeAt(0, TOWN_ZONE_HALF + 60, Math.PI);
    this.chase.snapTo(this.car.x, this.car.z, this.car.heading);
  }

  jumpToCamper() {
    if (!this._loaded) return;
    this.pass = 3;
    this.inZone = false;
    this.car.placeAt(0, -TOWN_ZONE_HALF - 40, Math.PI);
    this.chase.snapTo(this.car.x, this.car.z, this.car.heading);
    // She is placed OUTSIDE the zone, so the exit cue that normally arms the
    // camper never fires. Arm it by hand: this jump exists to test the crash.
    this.camper?.arm(this.car);
  }

  /** Straight to the forecourt, third pass done, for testing the diner beat. */
  jumpToDiner() {
    if (!this._loaded) return;
    this.pass = 3;
    this.inZone = true;
    this._dinerFired = false;
    this.car.placeAt(DINER_FORECOURT.x, DINER_FORECOURT.z + 6, Math.PI);
    this.chase.snapTo(this.car.x, this.car.z, this.car.heading);
  }

  destroy() {
    this._destroyed = true;
    window.removeEventListener('keydown', this._onKey);
    window.removeEventListener('keyup', this._onKey);
    this.camper?.destroy();
    this.renderer.destroy();
    this.world?.free?.();
  }
}
