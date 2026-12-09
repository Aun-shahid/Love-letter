import confetti from 'canvas-confetti'

const COLORS = ['#ff5c8a', '#ffb3c7', '#ffcf5c', '#c9b6ff', '#ffffff']

// a vector heart (from the canvas-confetti docs), not an emoji
const HEART_PATH =
  'M167 72c19,-38 37,-56 75,-56 42,0 76,33 76,75 0,76 -76,151 -151,227 -76,-76 -151,-151 -151,-227 0,-42 33,-75 75,-75 38,0 57,18 76,56z'
let heart

function shapes() {
  heart ??= confetti.shapeFromPath({ path: HEART_PATH })
  return [heart, heart, 'circle']
}

/** Big win: heart confetti from both sides. */
export function celebrate() {
  const base = { particleCount: 60, spread: 70, startVelocity: 45, colors: COLORS, shapes: shapes(), scalar: 1.3 }
  confetti({ ...base, angle: 60, origin: { x: 0, y: 0.8 } })
  confetti({ ...base, angle: 120, origin: { x: 1, y: 0.8 } })
}

/** Small win: a little pop from a point (0–1 screen coords). */
export function sparkle(x = 0.5, y = 0.5) {
  confetti({ particleCount: 25, spread: 50, startVelocity: 25, origin: { x, y }, colors: COLORS, scalar: 0.9 })
}
