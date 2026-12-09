import { Link } from 'wouter'
import { CheckIcon, TrophyIcon } from '@phosphor-icons/react'
import { maxHearts } from '../../data/missions'
import { useHearts } from '../../store/useHearts'
import IconBadge from '../ui/IconBadge.jsx'
import HeartAmount from '../ui/HeartAmount.jsx'
import ModePill from './ModePill.jsx'

export default function MissionCard({ mission, index }) {
  const played = useHearts((s) => (s.plays[mission.id] ?? 0) > 0)
  const won = useHearts((s) => (s.wins[mission.id] ?? 0) > 0)

  return (
    <Link
      href={`/mission/${mission.id}`}
      className="game-card pop-in"
      style={{ '--card-color': mission.color, animationDelay: `${index * 30}ms` }}
    >
      {played && (
        <span className={`game-card-won${won ? ' is-won' : ''}`} title={won ? 'Won' : 'Played'}>
          {won ? <TrophyIcon weight="fill" /> : <CheckIcon weight="bold" />}
        </span>
      )}
      <IconBadge icon={mission.icon} color="var(--paper)" />
      <div className="game-card-title">{mission.title}</div>
      <div className="game-card-tagline">{mission.tagline}</div>
      <div className="game-card-foot">
        <ModePill mode={mission.mode} />
        <span className="game-card-reward">
          win <HeartAmount n={maxHearts(mission)} />
        </span>
      </div>
    </Link>
  )
}
