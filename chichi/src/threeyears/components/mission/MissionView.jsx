import { useState } from 'react'
import { Link } from 'wouter'
import { ArrowLeftIcon } from '@phosphor-icons/react'
import { useHearts } from '../../store/useHearts'
import { celebrate } from '../../lib/celebrate'
import MissionHeader from './MissionHeader.jsx'
import MissionRules from './MissionRules.jsx'
import MarkResult from './MarkResult.jsx'
import ScoreResult from './ScoreResult.jsx'
import ConfirmMark from './ConfirmMark.jsx'
import ResultOverlay from './ResultOverlay.jsx'
import '../../styles/mission.css'

/** One mission: rules, link, then she marks the round. */
export default function MissionView({ mission }) {
  const markMission = useHearts((s) => s.markMission)
  const [pending, setPending] = useState(null)
  const [result, setResult] = useState(null)

  const confirm = () => {
    const payout = markMission(mission.id, pending)
    if (pending.won) celebrate()
    setResult({ won: pending.won, payout })
    setPending(null)
  }

  const Mark = mission.scoring ? ScoreResult : MarkResult

  return (
    <div className="stack-lg">
      <Link href="/missions" className="btn btn-sm" style={{ alignSelf: 'flex-start' }}>
        <ArrowLeftIcon weight="bold" /> Missions
      </Link>
      <MissionHeader mission={mission} />
      <MissionRules mission={mission} />
      <Mark mission={mission} onMark={setPending} />

      {pending && <ConfirmMark round={pending} onYes={confirm} onNo={() => setPending(null)} />}
      {result && <ResultOverlay result={result} onClose={() => setResult(null)} />}
    </div>
  )
}
