import { useMemo } from 'react'
import { randInt, pick } from '../lib/random'
import DoodleHeart from './DoodleHeart.jsx'

const COLORS = ['var(--rose)', 'var(--rose-deep)', 'var(--ink-soft)']

/** Hand-drawn outline hearts drifting up the background. */
export default function FloatingHearts({ count = 14 }) {
  const hearts = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        i,
        left: randInt(2, 94),
        size: randInt(18, 44),
        delay: randInt(0, 14),
        duration: randInt(12, 22),
        color: pick(COLORS),
        opacity: randInt(30, 65) / 100,
      })),
    [count],
  )

  return (
    <div className="floating-hearts" aria-hidden="true">
      {hearts.map((h) => (
        <span
          key={h.i}
          style={{
            left: `${h.left}%`,
            width: h.size,
            height: h.size,
            color: h.color,
            animationDelay: `${h.delay}s`,
            animationDuration: `${h.duration}s`,
          }}
        >
          <DoodleHeart style={{ opacity: h.opacity }} />
        </span>
      ))}
    </div>
  )
}
