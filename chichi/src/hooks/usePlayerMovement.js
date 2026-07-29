/**
 * usePlayerMovement
 *
 * Shared WASD / arrow-key movement for any scene.
 *
 * Why a hook: the original movement loop lived in ActOne and listed
 * `playerPosition` as a dependency, so its setInterval was torn down and
 * rebuilt on every single frame. That makes input feel sticky and drops keys.
 * Here we read position straight off the store inside a requestAnimationFrame
 * loop, so the loop is created once and movement is frame-rate independent.
 */

import { useEffect, useRef } from 'react';
import useGameStore from '../store/useGameStore';

const MOVE_KEYS = new Set([
  'w', 'a', 's', 'd',
  'arrowup', 'arrowdown', 'arrowleft', 'arrowright',
]);

// Pixels per second. Feels right at the 1.2x sprite scale.
const MOVE_SPEED = 190;

/**
 * @param {object}   opts
 * @param {boolean}  opts.enabled  - false freezes the player (e.g. during dialogue)
 * @param {object}   opts.bounds   - { minX, maxX, minY, maxY } walkable box
 * @param {function} opts.blocked  - optional (x, y) => boolean, true = can't stand there
 * @param {function} opts.onMove   - optional (x, y) => void, fired after each successful move
 */
export default function usePlayerMovement({
  enabled = true,
  bounds = { minX: 30, maxX: 530, minY: 280, maxY: 420 },
  blocked,
  onMove,
} = {}) {
  const keysRef = useRef(new Set());
  const rafRef = useRef(null);
  const lastTimeRef = useRef(0);

  // Keep the latest callbacks/config in a ref so the rAF loop never restarts.
  // Written in an effect (not during render) so this stays correct under
  // StrictMode's double-render and concurrent rendering.
  const cfgRef = useRef({ enabled, bounds, blocked, onMove });
  useEffect(() => {
    cfgRef.current = { enabled, bounds, blocked, onMove };
  });

  // --- Key listeners -------------------------------------------------------
  useEffect(() => {
    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (!MOVE_KEYS.has(key)) return;
      e.preventDefault();
      keysRef.current.add(key);
    };

    const handleKeyUp = (e) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    // Dropping keys on blur prevents the "stuck running forever" bug when the
    // player alt-tabs mid-stride.
    const handleBlur = () => keysRef.current.clear();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, []);

  // --- Movement loop -------------------------------------------------------
  useEffect(() => {
    const step = (time) => {
      rafRef.current = requestAnimationFrame(step);

      const last = lastTimeRef.current || time;
      // Clamp dt so a backgrounded tab doesn't teleport the player on return.
      const dt = Math.min((time - last) / 1000, 0.05);
      lastTimeRef.current = time;

      const { enabled: on, bounds: bx, blocked: isBlocked, onMove: moved } = cfgRef.current;
      const store = useGameStore.getState();

      if (!on || keysRef.current.size === 0) {
        if (store.isPlayerMoving) store.stopPlayer();
        return;
      }

      const keys = keysRef.current;
      let dx = 0;
      let dy = 0;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;

      if (dx === 0 && dy === 0) {
        if (store.isPlayerMoving) store.stopPlayer();
        return;
      }

      // Normalise so diagonals aren't ~1.41x faster than cardinals.
      const len = Math.hypot(dx, dy);
      dx = (dx / len) * MOVE_SPEED * dt;
      dy = (dy / len) * MOVE_SPEED * dt;

      const { x, y } = store.playerPosition;

      // Resolve each axis separately so sliding along a wall still works
      // instead of stopping the player dead.
      let nextX = Math.max(bx.minX, Math.min(x + dx, bx.maxX));
      let nextY = Math.max(bx.minY, Math.min(y + dy, bx.maxY));

      if (isBlocked) {
        if (isBlocked(nextX, y)) nextX = x;
        if (isBlocked(nextX, nextY)) nextY = y;
      }

      const actualDx = nextX - x;
      const actualDy = nextY - y;

      if (actualDx === 0 && actualDy === 0) {
        if (store.isPlayerMoving) store.stopPlayer();
        return;
      }

      store.movePlayer(actualDx, actualDy);
      if (moved) moved(nextX, nextY);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = 0;
    };
  }, []);
}
