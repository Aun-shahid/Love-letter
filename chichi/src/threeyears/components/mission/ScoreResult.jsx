import { useState } from 'react'
import { HeartIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { config } from '../../config'
import { scoreRound } from '../../lib/scoreRound'
import HeartAmount from '../ui/HeartAmount.jsx'
import RoundTally from './RoundTally.jsx'

/** For scored missions (the quiz): tap a heart for every right answer. */
export default function ScoreResult({ mission, onMark }) {
  const { of, each } = mission.scoring
  const [correct, setCorrect] = useState(0)
  const round = scoreRound(mission, { correct })

  // tapping the last filled heart again un-fills it
  const tap = (n) => setCorrect((c) => (c === n ? n - 1 : n))

  return (
    <section className="card stack">
      <h2 className="center">How many did you get right?</h2>
      <p className="small muted center">Tap a heart for every right answer. {each} hearts each.</p>

      <div className="score-hearts" role="group" aria-label="Right answers">
        {Array.from({ length: of }, (_, i) => (
          <button
            key={i}
            className={`score-heart${i < correct ? ' is-on' : ''}`}
            onClick={() => tap(i + 1)}
            aria-label={`${i + 1} right`}
            aria-pressed={i < correct}
          >
            <HeartIcon weight={i < correct ? 'fill' : 'duotone'} />
          </button>
        ))}
      </div>

      <p className="center">
        <strong>{correct} / {of}</strong> = <strong><HeartAmount n={round.hearts} /></strong>
        {correct * each < config.consolationHearts && <span className="small muted"> (for trying)</span>}
      </p>

      <button className="btn btn-primary btn-lg btn-block" onClick={() => onMark(round)}>
        <LockSimpleIcon weight="bold" /> Lock it in
      </button>
      <RoundTally missionId={mission.id} />
    </section>
  )
}
