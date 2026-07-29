/**
 * ItemArt — the three keepsakes, drawn as inline SVG.
 *
 * Shared between the inventory (Act 1) and the "find the broken one" puzzle
 * (Act 2) so an item looks identical wherever it appears. That matters for
 * the puzzle: she has to recognise HER earring, and she can only do that if
 * the one in her inventory is the same drawing.
 *
 * `flawed` renders the real, damaged original — the chipped tooth, the
 * seven-legged spider, the cracked macaron. The Other One copies flawlessly
 * and cannot reproduce a flaw, so the damaged one is always hers.
 */

import React from 'react';
import './ItemArt.css';

/** A tooth earring. `flawed` chips the lower-right cusp. */
export const ToothEarring = ({ flawed, className = 'pz-art' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <path d="M30 8 h12 a6 6 0 0 1 6 6 v4 h4 v-4 a6 6 0 0 1 6-6 h12" className="pz-hook" />
    <path
      d={
        flawed
          ? 'M28 34 q22-12 44 0 q6 20-2 34 q-5 9-10 2 l-4-9 l-6 14 q-4 7-9-1 q-2-4-4-10 q-6-16-9-30 z'
          : 'M28 34 q22-12 44 0 q6 22-3 38 q-5 9-10 1 l-5-11 l-5 11 q-5 8-10-1 q-9-16-11-38 z'
      }
      className="pz-tooth"
    />
  </svg>
);

/** Jonas. `flawed` gives him seven legs instead of eight. */
export const Spider = ({ flawed, className = 'pz-art' }) => {
  const legs = [
    { d: 'M38 46 L14 34 L6 40' },
    { d: 'M37 52 L11 50 L3 57' },
    { d: 'M38 58 L13 65 L7 73' },
    { d: 'M40 63 L20 78 L16 87', missing: true },
    { d: 'M62 46 L86 34 L94 40' },
    { d: 'M63 52 L89 50 L97 57' },
    { d: 'M62 58 L87 65 L93 73' },
    { d: 'M60 63 L80 78 L84 87' },
  ];

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {legs
        .filter((leg) => !(flawed && leg.missing))
        .map((leg, i) => <path key={i} d={leg.d} className="pz-leg" />)}
      <ellipse cx="50" cy="56" rx="16" ry="18" className="pz-body" />
      <circle cx="50" cy="36" r="11" className="pz-body" />
      <circle cx="46" cy="34" r="2.4" className="pz-eye" />
      <circle cx="54" cy="34" r="2.4" className="pz-eye" />
    </svg>
  );
};

/** A macaron. `flawed` cracks the top shell down the middle. */
export const Macaron = ({ flawed, className = 'pz-art' }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <path d="M18 44 a32 20 0 0 1 64 0 v3 a32 14 0 0 1-64 0 z" className="pz-shell" />
    <rect x="17" y="46" width="66" height="13" rx="6" className="pz-filling" />
    <path d="M18 60 a32 20 0 0 0 64 0 v-2 a32 14 0 0 0-64 0 z" className="pz-shell" />
    {flawed && <path d="M50 26 l-4 8 l5 5 l-4 7" className="pz-crack" />}
  </svg>
);

/**
 * The three keepsakes, keyed by the store's `collectibles` field names so the
 * inventory can map straight over them.
 */
export const KEEPSAKES = [
  { key: 'toothEarrings', name: 'Tooth earrings', note: 'One of them is chipped.', Art: ToothEarring },
  { key: 'jonaSpider', name: 'Jonas', note: 'Seven legs. He is fine about it.', Art: Spider },
  { key: 'macaron', name: 'Macaron', note: 'Cracked down the middle.', Art: Macaron },
];
