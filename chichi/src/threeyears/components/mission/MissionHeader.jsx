import { maxHearts } from '../../data/missions'
import IconBadge from '../ui/IconBadge.jsx'
import HeartAmount from '../ui/HeartAmount.jsx'
import ModePill from './ModePill.jsx'

export default function MissionHeader({ mission }) {
  return (
    <div className="game-header" style={{ '--card-color': mission.color }}>
      <IconBadge icon={mission.icon} color="var(--paper)" size="lg" />
      <div className="grow stack" style={{ gap: 6 }}>
        <h1 className="game-header-title">{mission.title}</h1>
        <p className="small">{mission.tagline}</p>
        <div className="row small">
          <ModePill mode={mission.mode} />
          <span className="pill pill-gold">
            win <HeartAmount n={maxHearts(mission)} />
          </span>
        </div>
      </div>
    </div>
  )
}
