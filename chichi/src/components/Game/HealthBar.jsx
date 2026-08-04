/**
 * HealthBar — hearts, in halves.
 *
 * Drawn as pixels rather than a font glyph or a rounded SVG path, because
 * everything else on screen is pixel art and a smooth heart would read as a
 * browser widget sitting on top of the game.
 *
 * Health lives in the store as half-hearts (see useGameStore). This is the
 * only place that converts back to whole hearts.
 */

import React, { useEffect, useRef, useState } from 'react';
import useGameStore from '../../store/useGameStore';
import './HealthBar.css';

/**
 * One heart, 11x10. `o` is the dark outline, `#` the fill, `.` transparent.
 * Editing this changes every heart state at once — the half and empty
 * variants are the same grid with the fill recoloured.
 */
const HEART = [
  '..ooo.ooo..',
  '.o###o###o.',
  'o#########o',
  'o#########o',
  'o#########o',
  '.o#######o.',
  '..o#####o..',
  '...o###o...',
  '....o#o....',
  '.....o.....',
];

const W = HEART[0].length;
const H = HEART.length;

/** The shine, so a full heart reads as glossy rather than a flat blob. */
const SHINE = new Set(['2,2', '3,2', '2,3']);

/**
 * @param {number} fill 0 = empty, 0.5 = half, 1 = full
 */
const Heart = ({ fill }) => {
  const rects = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const ch = HEART[y][x];
      if (ch === '.') continue;

      let cls;
      if (ch === 'o') {
        cls = 'hb-line';
      } else {
        // The half heart fills from the left, which is how the eye reads a
        // draining bar in every game that has ever done this.
        const on = fill === 1 || (fill === 0.5 && x < Math.floor(W / 2));
        cls = on ? (SHINE.has(`${x},${y}`) ? 'hb-shine' : 'hb-fill') : 'hb-empty';
      }
      rects.push(<rect key={`${x},${y}`} x={x} y={y} width="1" height="1" className={cls} />);
    }
  }
  return (
    <svg className="hb-heart" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      {rects}
    </svg>
  );
};

const HealthBar = () => {
  const { health, maxHealth, damageNonce, isDown } = useGameStore();
  const [hit, setHit] = useState(false);
  const seen = useRef(damageNonce);

  // Watch the nonce, not `health` — two hits landing on the same value would
  // otherwise look like nothing happened and the flash would be skipped.
  useEffect(() => {
    if (damageNonce === seen.current) return;
    seen.current = damageNonce;
    setHit(true);
    const t = setTimeout(() => setHit(false), 420);
    return () => clearTimeout(t);
  }, [damageNonce]);

  const hearts = Math.ceil(maxHealth / 2);
  const low = health > 0 && health <= 2;

  return (
    <>
      <div
        className={`health-bar${hit ? ' is-hit' : ''}${low ? ' is-low' : ''}`}
        role="status"
        aria-label={`${health / 2} of ${hearts} hearts`}
      >
        {Array.from({ length: hearts }, (_, i) => {
          const remaining = health - i * 2;
          return <Heart key={i} fill={remaining >= 2 ? 1 : remaining === 1 ? 0.5 : 0} />;
        })}
      </div>

      {/* Red at the edges of the screen on a hit, and held while she's down. */}
      <div className={`hb-vignette${hit ? ' is-hit' : ''}${isDown ? ' is-down' : ''}`} aria-hidden="true" />
    </>
  );
};

export default HealthBar;
