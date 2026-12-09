/**
 * DriveCanvas — mounts Act 7's drive and bridges it to React, the same way
 * PhaserGame does for the Phaser acts: the renderer owns the frame loop and
 * never holds story state, React owns HUD and dialogue.
 *
 * The renderer is game/act7 — three.js and Rapier, real 3D. The mode-7
 * TownDrive it replaced is gone, along with the RoadRenderer rail it was
 * built on; the ?r2d=1 A/B flag went with them once the 3D town had caught
 * up on every count the old one was being kept around to compare against.
 *
 * THE WHITE. The act ends in a whiteout, and that is a plain div over the
 * canvas rather than anything in the scene. The renderer drives its opacity
 * directly through a ref — no React state, because it changes every frame
 * for half a second and a setState per frame is how a fade gets a stutter
 * in it.
 *
 * three.js and Rapier are ~1.2MB between them and they are DYNAMICALLY
 * IMPORTED, because components/Game/GameCanvas.jsx imports every act
 * statically — a plain import here would put the whole physics engine in the
 * chunk the bedroom acts load.
 *
 * THE HUD IS A SPEEDO AND AN ODOMETER AND NOTHING ELSE. No progress bar, no
 * distance-to-go — the road would have to know where it ends to show those.
 * The odometer counting up while the town repeats is the act's one
 * instrument reading, and it does its work without a line of dialogue.
 */

import React, { useEffect, useRef, useState } from 'react';
import './DriveCanvas.css';

const DriveCanvas = ({ onTown, onCrash, onDiner, isFrozen, seed = 906 }) => {
  const canvasRef = useRef(null);
  const whiteRef = useRef(null);
  const roadRef = useRef(null);
  const [hud, setHud] = useState({ speedKmh: 0, odoKm: 0 });
  const [status, setStatus] = useState('loading');

  // Callbacks in a ref so the renderer is constructed exactly once — rebuilding
  // it mid-drive would put her back at the car park on lap one.
  const cbRef = useRef({ onTown, onCrash, onDiner });
  useEffect(() => { cbRef.current = { onTown, onCrash, onDiner }; });

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const { default: TownDrive3D } = await import('../../game/act7/index.js');
      const road = new TownDrive3D(canvasRef.current, {
        seed,
        onTown: (pass) => cbRef.current.onTown?.(pass),
        onCrash: () => cbRef.current.onCrash?.(),
        onDiner: () => cbRef.current.onDiner?.(),
        onWhite: (a) => { if (whiteRef.current) whiteRef.current.style.opacity = a; },
        onTick: setHud,
      });

      if (cancelled) { road.destroy?.(); return; }

      roadRef.current = road;
      road.start();
      setStatus('ready');

      // Same affordance BaseScene gives every Phaser act: a handle on the running
      // thing, so a beat three laps in can be reached in one line from the
      // console instead of by driving there.
      if (import.meta.env.DEV) window.__road = road;
    })().catch((err) => {
      console.error('[act7] renderer failed to start', err);
      if (!cancelled) setStatus('failed');
    });

    return () => {
      cancelled = true;
      roadRef.current?.destroy?.();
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

      {status === 'loading' && (
        <div className="drive-loading">Starting the car…</div>
      )}
      {status === 'failed' && (
        <div className="drive-loading">The car will not start. Check the console.</div>
      )}

      {/* The whiteout. Opacity is written straight onto this by the renderer. */}
      <div ref={whiteRef} className="drive-white" style={{ opacity: 0 }} />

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
