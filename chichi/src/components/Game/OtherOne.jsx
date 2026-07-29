/**
 * OtherOne — the thing wearing his face.
 *
 * Deliberately NOT an LPC sprite. There is no Nienie spritesheet, and tinting
 * Chichi's would read as a palette swap rather than a threat. A silhouette
 * whose only rendered detail is the buttons is both cheaper and scarier: the
 * eyes are the whole horror, so the eyes are the only thing drawn.
 *
 * He never runs. He doesn't need to.
 */

import React from 'react';
import './OtherOne.css';

/**
 * @param {object}  position - { x, y } in room coordinates
 * @param {boolean} visible
 * @param {number}  dread    - 0..100, drives how much he "resolves" into focus
 * @param {boolean} smaller  - final act: he loses his stature
 */
const OtherOne = ({ position, visible = true, dread = 0, smaller = false }) => {
  if (!visible) return null;

  // The closer he gets, the more solid he becomes.
  const presence = Math.min(1, dread / 100);

  return (
    <div
      className={`other-one ${smaller ? 'smaller' : ''}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        '--presence': presence,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 96" className="other-one-figure">
        {/* Long thin body — an apron shape, because he was cooking for you */}
        <path
          d="M32 26
             c-9 0-14 5-15 12
             l-4 40 c-.5 5 2 8 6 8
             h26 c4 0 6.5-3 6-8
             l-4-40 c-1-7-6-12-15-12 z"
          className="oo-body"
        />
        {/* Apron strings */}
        <path d="M20 40 q12 6 24 0" className="oo-apron" />
        {/* Arms, slightly too long */}
        <path d="M17 40 l-6 30" className="oo-arm" />
        <path d="M47 40 l6 30" className="oo-arm" />
        {/* Head */}
        <ellipse cx="32" cy="17" rx="13" ry="15" className="oo-head" />

        {/* The buttons */}
        <g className="oo-buttons">
          <circle cx="26" cy="16" r="4.6" className="oo-button" />
          <circle cx="38" cy="16" r="4.6" className="oo-button" />
          {/* Thread holes */}
          <circle cx="24.6" cy="14.6" r="0.8" className="oo-hole" />
          <circle cx="27.4" cy="14.6" r="0.8" className="oo-hole" />
          <circle cx="24.6" cy="17.4" r="0.8" className="oo-hole" />
          <circle cx="27.4" cy="17.4" r="0.8" className="oo-hole" />
          <circle cx="36.6" cy="14.6" r="0.8" className="oo-hole" />
          <circle cx="39.4" cy="14.6" r="0.8" className="oo-hole" />
          <circle cx="36.6" cy="17.4" r="0.8" className="oo-hole" />
          <circle cx="39.4" cy="17.4" r="0.8" className="oo-hole" />
          {/* Crosses of thread */}
          <path d="M24.6 14.6 L27.4 17.4 M27.4 14.6 L24.6 17.4" className="oo-thread" />
          <path d="M36.6 14.6 L39.4 17.4 M39.4 14.6 L36.6 17.4" className="oo-thread" />
        </g>

        {/* A smile, but only once he's close */}
        <path d="M27 24 q5 3.5 10 0" className="oo-smile" />
      </svg>
    </div>
  );
};

export default OtherOne;
