import { useHearts } from '../../store/useHearts'

/** "Played 3× · won 2×" under the mark buttons, once she has played. */
export default function RoundTally({ missionId }) {
  const plays = useHearts((s) => s.plays[missionId] ?? 0)
  const wins = useHearts((s) => s.wins[missionId] ?? 0)
  if (!plays) return null

  return (
    <p className="small center">
      Played {plays}× · won {wins}×
    </p>
  )
}
