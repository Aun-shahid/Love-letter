import { useState } from 'react'
import { randInt } from '../lib/random'

const LINES = ['No', 'Are you sure?', 'Really sure?', 'Think again', 'Nope, wrong button', 'Try the pink one', 'Nice try', 'Not an option']

/** A "No" button that jumps away whenever she tries to press it. */
export default function RunawayButton({ onDodge }) {
  const [n, setN] = useState(0)
  const [pos, setPos] = useState(null)

  const dodge = (e) => {
    e.preventDefault()
    setN((v) => v + 1)
    setPos({ x: randInt(-120, 120), y: randInt(-140, 60) })
    onDodge?.()
  }

  return (
    <button
      className="btn runaway"
      style={pos ? { transform: `translate(${pos.x}px, ${pos.y}px)` } : undefined}
      onPointerEnter={dodge}
      onPointerDown={dodge}
      onClick={(e) => e.preventDefault()}
    >
      {LINES[n % LINES.length]}
    </button>
  )
}
