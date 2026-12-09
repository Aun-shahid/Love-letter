import CourierFace from './CourierFace.jsx'

const INK = '#3b2232'
const SKIN = '#ffe1cf'
const SHIRT = '#c7e6ff'
const CAP = '#ff5c8a'
const CAP_DARK = '#e23d6f'
const BAG = '#ffcf5c'
const HAIR = '#5b3a44'

const outline = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' }

function Arm({ side }) {
  const x = side === 'l' ? 48 : 92
  return (
    <g className={`cr-arm cr-arm-${side}`}>
      <path d={`M${x} 122 L${x} 158`} stroke={INK} strokeWidth="18" strokeLinecap="round" />
      <path d={`M${x} 122 L${x} 158`} stroke={SHIRT} strokeWidth="12" strokeLinecap="round" />
      <circle cx={x} cy="161" r="8" fill={SKIN} {...outline} />
    </g>
  )
}

function Leg({ side }) {
  const x = side === 'l' ? 52 : 74
  return (
    <g className={`cr-leg cr-leg-${side}`}>
      <rect x={x} y="166" width="14" height="36" rx="7" fill={INK} />
      <ellipse cx={x + (side === 'l' ? 5 : 9)} cy="204" rx="11" ry="7" fill={CAP_DARK} {...outline} />
    </g>
  )
}

/**
 * A little mail courier, drawn in the site's ink-outline sticker style.
 * pose: 'carry' | 'fumble' | 'oops' | 'ready' (drives arm CSS in intro.css)
 * mood: face, see CourierFace
 */
export default function Courier({ pose, mood, walking }) {
  return (
    <svg
      className={`courier${walking ? ' is-walking' : ''}`}
      data-pose={pose}
      viewBox="0 0 140 220"
      width="140"
      height="220"
      aria-hidden="true"
    >
      <ellipse cx="70" cy="212" rx="42" ry="6" fill={INK} opacity="0.12" />

      <Leg side="l" />
      <Leg side="r" />

      {/* body + satchel */}
      <path d="M46 116 Q70 106 94 116 L104 168 Q70 180 36 168 Z" fill={SHIRT} {...outline} strokeWidth="3.5" />
      <path d="M50 118 L98 156" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <path d="M50 118 L98 156" stroke={BAG} strokeWidth="3" strokeLinecap="round" />
      <rect x="86" y="146" width="26" height="22" rx="6" fill={BAG} {...outline} />
      <path d="M86 153 H112" stroke={INK} strokeWidth="2.5" />

      {/* head */}
      <circle cx="33" cy="78" r="7" fill={SKIN} {...outline} />
      <circle cx="107" cy="78" r="7" fill={SKIN} {...outline} />
      <circle cx="70" cy="74" r="38" fill={SKIN} {...outline} strokeWidth="3.5" />
      <path
        d="M33 70 Q32 40 70 36 Q108 40 107 70 Q98 60 88 64 Q80 54 70 62 Q60 54 52 64 Q42 60 33 70 Z"
        fill={HAIR}
        {...outline}
      />

      {/* postal cap with a little heart badge */}
      <path d="M36 54 Q38 22 70 20 Q102 22 104 54 Z" fill={CAP} {...outline} strokeWidth="3.5" />
      <rect x="35" y="47" width="70" height="10" rx="4" fill={CAP_DARK} {...outline} />
      <path d="M64 57 Q94 50 120 62 Q96 68 64 63 Z" fill={CAP_DARK} {...outline} />
      <path
        d="M70 41 c-3 -4 -9 -2 -8 3 c1 4 8 7 8 7 s7 -3 8 -7 c1 -5 -5 -7 -8 -3z"
        fill="#fff"
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />

      <CourierFace mood={mood} />

      <Arm side="l" />
      <Arm side="r" />
    </svg>
  )
}
