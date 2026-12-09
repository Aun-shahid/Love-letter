import { useState } from 'react'
import { CheckCircleIcon, TrophyIcon } from '@phosphor-icons/react'
import { config } from '../config'
import { missions, MODES } from '../data/missions'
import { useHearts } from '../store/useHearts'
import MissionCard from '../components/mission/MissionCard.jsx'

const FILTERS = [
  { id: 'all', label: 'All' },
  ...Object.entries(MODES).map(([id, m]) => ({ id, label: m.label, icon: m.icon })),
  { id: 'todo', label: 'Not played' },
]

export default function Missions() {
  const [filter, setFilter] = useState('all')
  const plays = useHearts((s) => s.plays)
  const wins = useHearts((s) => s.wins)

  const played = missions.filter((m) => plays[m.id]).length
  const won = missions.filter((m) => wins[m.id]).length
  const shown = missions.filter((m) =>
    filter === 'all' ? true : filter === 'todo' ? !plays[m.id] : m.mode === filter,
  )

  return (
    <main className="page stack-lg">
      <section className="stack">
        <h1 className="title">Hi {config.her.name}</h1>
        <p className="subtitle">Tonight&apos;s missions. We play them on our call, you mark how it went.</p>
        <div className="progress card-soft">
          <div className="row-between small">
            <span className="icon-text">
              <CheckCircleIcon weight="duotone" className="ico" /> {played} / {missions.length} played
            </span>
            <span className="icon-text">
              <TrophyIcon weight="duotone" className="ico" /> {won} won
            </span>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${(played / missions.length) * 100}%` }} />
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>
            Win and you get the hearts on the card. Lose and you still get {config.consolationHearts}.
          </p>
        </div>
      </section>

      <div className="row filters">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            className={`btn btn-sm${filter === f.id ? ' btn-primary' : ''}`}
            onClick={() => setFilter(f.id)}
          >
            {f.icon && <f.icon weight="bold" />}
            {f.label}
          </button>
        ))}
      </div>

      <section className="game-grid">
        {shown.map((m, i) => (
          <MissionCard key={m.id} mission={m} index={i} />
        ))}
        {shown.length === 0 && <p className="muted">All played. Look at you go.</p>}
      </section>
    </main>
  )
}
