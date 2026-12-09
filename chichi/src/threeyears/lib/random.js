export const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min

export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

/** Fisher–Yates, returns a new array. */
export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
