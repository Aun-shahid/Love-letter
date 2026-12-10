const sum = (map) => Object.values(map).reduce((a, b) => a + b, 0)

/** Her won/lost marks as a head-to-head: every round she lost is one Nienie won. */
export function headToHead(plays, wins) {
  const rounds = sum(plays)
  const her = sum(wins)
  return { her, him: rounds - her, rounds }
}

/** 'fresh' | 'ahead' | 'behind' | 'tied', from her side. */
export function standing({ her, him, rounds }) {
  if (rounds === 0) return 'fresh'
  if (her > him) return 'ahead'
  if (her < him) return 'behind'
  return 'tied'
}
