import { SmileySadIcon, TrophyIcon } from '@phosphor-icons/react'
import { config } from '../../config'
import { scoreRound } from '../../lib/scoreRound'
import HeartAmount from '../ui/HeartAmount.jsx'
import RoundTally from './RoundTally.jsx'

/** "I won" / "I lost". Honor system: she marks it, it pays. */
export default function MarkResult({ mission, onMark }) {
  const mark = (won) => onMark(scoreRound(mission, { won }))

  return (
    <section className="card stack">
      <h2 className="center">How did it go?</h2>
      <div className="mark-buttons">
        <button className="btn btn-primary mark-btn" onClick={() => mark(true)}>
          <TrophyIcon weight="duotone" className="mark-icon" />
          <span>I won</span>
          <span className="mark-hearts">
            <HeartAmount n={mission.reward} sign="+" />
          </span>
        </button>
        <button className="btn mark-btn" onClick={() => mark(false)}>
          <SmileySadIcon weight="duotone" className="mark-icon" />
          <span>I lost</span>
          <span className="mark-hearts">
            <HeartAmount n={config.consolationHearts} sign="+" />
          </span>
        </button>
      </div>
      <RoundTally missionId={mission.id} />
      <p className="small muted center">Honor system. Mark every round you play.</p>
    </section>
  )
}
