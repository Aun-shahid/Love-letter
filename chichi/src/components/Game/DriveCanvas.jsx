/**
 * DriveCanvas — mounts TownDrive (the mode-7 free-drive) and bridges it to
 * React, the same way PhaserGame does for the Phaser acts: the renderer owns
 * the frame loop and never holds story state, React owns HUD and dialogue.
 *
 * Deliberately NOT a Phaser scene. The road needs one 2D context and its own
 * fixed-timestep loop; putting it inside Phaser would buy an arcade physics
 * body and a texture manager it has no use for.
 *
 * THE HUD IS A SPEEDO AND AN ODOMETER AND NOTHING ELSE. No progress bar, no
 * distance-to-go — the road would have to know where it ends to show those.
 * The odometer counting up while the town repeats is the act's one
 * instrument reading, and it does its work without a line of dialogue.
 */

import React, { useEffect, useRef, useState } from 'react';
import TownDrive from '../../game/TownDrive';
import './DriveCanvas.css';

const DriveCanvas = ({ onTown, onCrash, isFrozen, seed = 906 }) => {
  const canvasRef = useRef(null);
  const roadRef = useRef(null);
  const [hud, setHud] = useState({ speedKmh: 0, odoKm: 0 });

  // Callbacks in a ref so the renderer is constructed exactly once — rebuilding
  // it mid-drive would put her back at the car park on lap one.
  const cbRef = useRef({ onTown, onCrash });
  useEffect(() => { cbRef.current = { onTown, onCrash }; });

  useEffect(() => {
    // The car. Baked from a CC0 Kenney 3D model (src/assets/car3d) by
    // tools/render_car.py — three yaw angles, picked by steering input. The
    // renderer checks .complete each frame and draws its procedural car until
    // these arrive, so a slow load shows a car either way.
    const carImages = {};
    for (const name of ['straight', 'left', 'right']) {
      const img = new Image();
      img.src = `/art/act6/car-${name}.png`;
      carImages[name] = img;
    }

    const road = new TownDrive(canvasRef.current, {
      seed,
      carImages,
      onTown: (pass) => cbRef.current.onTown?.(pass),
      onCrash: () => cbRef.current.onCrash?.(),
      onTick: setHud,
    });
    roadRef.current = road;
    road.start();

    // Same affordance BaseScene gives every Phaser act: a handle on the running
    // thing, so a beat three laps in can be reached in one line from the
    // console instead of by driving there.
    if (import.meta.env.DEV) window.__road = road;

    return () => {
      road.destroy();
      roadRef.current = null;
      if (import.meta.env.DEV) delete window.__road;
    };
  }, [seed]);

  // Freeze on dialogue. The renderer keeps drawing while paused, so the road
  // sits still behind the box instead of blanking.
  useEffect(() => { roadRef.current?.setPaused(!!isFrozen); }, [isFrozen]);

  return (
    <div className="drive-canvas">
      <canvas ref={canvasRef} className="drive-canvas__surface" width={680} height={470} />

      <div className="drive-hud">
        <div className="drive-hud__speed">
          <b>{hud.speedKmh}</b><span>km/h</span>
        </div>
        <div className="drive-hud__odo">{hud.odoKm.toFixed(1)} km</div>
      </div>
    </div>
  );
};

export default DriveCanvas;
