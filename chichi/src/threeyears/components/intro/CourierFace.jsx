const INK = '#3b2232'
const BLUSH = '#ff5c8a'

const line = { fill: 'none', stroke: INK, strokeWidth: 3, strokeLinecap: 'round', strokeLinejoin: 'round' }

function Cheeks({ strong }) {
  return (
    <>
      <ellipse cx="47" cy="92" rx="7" ry="4.5" fill={BLUSH} opacity={strong ? 0.45 : 0.3} />
      <ellipse cx="93" cy="92" rx="7" ry="4.5" fill={BLUSH} opacity={strong ? 0.45 : 0.3} />
    </>
  )
}

/** The courier's face. mood: 'happy' | 'oops' | 'sheepish' */
export default function CourierFace({ mood }) {
  if (mood === 'oops') {
    return (
      <g>
        <path d="M50 67 Q56 62 62 66" {...line} />
        <path d="M78 66 Q84 62 90 67" {...line} />
        <circle cx="57" cy="80" r="6.5" fill="#fff" stroke={INK} strokeWidth="3" />
        <circle cx="83" cy="80" r="6.5" fill="#fff" stroke={INK} strokeWidth="3" />
        <circle cx="57" cy="81" r="3.2" fill={INK} />
        <circle cx="83" cy="81" r="3.2" fill={INK} />
        <ellipse cx="70" cy="97" rx="4.5" ry="5.5" fill={INK} />
        <Cheeks strong />
      </g>
    )
  }

  if (mood === 'sheepish') {
    return (
      <g>
        <path d="M51 82 Q57 75 63 82" {...line} strokeWidth="3.5" />
        <path d="M77 82 Q83 75 89 82" {...line} strokeWidth="3.5" />
        <path d="M61 93 Q65.5 89.5 70 93 Q74.5 96.5 79 93" {...line} />
        <path d="M22 50 q6 9 0 13 q-6 -4 0 -13z" fill="#c7e6ff" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
        <Cheeks strong />
      </g>
    )
  }

  return (
    <g>
      <ellipse className="cr-eye" cx="57" cy="80" rx="3.8" ry="5" fill={INK} />
      <ellipse className="cr-eye" cx="83" cy="80" rx="3.8" ry="5" fill={INK} />
      <circle cx="58.4" cy="78" r="1.3" fill="#fff" />
      <circle cx="84.4" cy="78" r="1.3" fill="#fff" />
      <path d="M64 92 Q70 98 76 92" {...line} />
      <Cheeks />
    </g>
  )
}
