import { useState } from 'react'
import { useLocation } from 'wouter'
import {
  ArrowRightIcon, BedIcon, CalendarHeartIcon, GiftIcon, HandshakeIcon, HeartIcon, HoodieIcon, TicketIcon,
  VideoCameraIcon,
} from '@phosphor-icons/react'
import { config } from '../config'
import { useHearts } from '../store/useHearts'
import { celebrate } from '../lib/celebrate'
import FloatingHearts from '../components/FloatingHearts.jsx'
import RunawayButton from '../components/RunawayButton.jsx'
import LetterDrop from '../components/intro/LetterDrop.jsx'
import '../styles/invite.css'

const daysTogether = () =>
  Math.floor((Date.now() - new Date(`${config.startedOn}T00:00:00`).getTime()) / 86_400_000)

function Detail(props) {
  const { icon: Icon, label, children } = props
  return (
    <div>
      <dt className="icon-text">
        <Icon weight="duotone" className="ico" /> {label}
      </dt>
      <dd>{children}</dd>
    </div>
  )
}

function Invitation({ onYes }) {
  const [tries, setTries] = useState(0)
  const c = config.celebration

  return (
    <div className="invite-card card pop-in">
      <p className="invite-kicker">you are cordially invited</p>
      <h1 className="invite-title">{c.title}</h1>
      <p className="hand invite-sub">
        {daysTogether().toLocaleString()} days of us. {c.tagline}
      </p>

      <dl className="invite-details">
        <Detail icon={CalendarHeartIcon} label="When">{c.when}</Detail>
        <Detail icon={BedIcon} label="Where">{c.where}</Detail>
        <Detail icon={HoodieIcon} label="Dress code">{c.dressCode}</Detail>
      </dl>

      <p className="invite-q">Will you come play with me?</p>
      <div className="invite-actions">
        <button
          className="btn btn-primary btn-lg"
          style={{ transform: `scale(${1 + Math.min(tries, 8) * 0.08})` }}
          onClick={onYes}
        >
          Yes, obviously <HeartIcon weight="fill" />
        </button>
        <RunawayButton onDodge={() => setTries((n) => n + 1)} />
      </div>
      <p className="invite-sign hand">— {config.him.name}</p>
    </div>
  )
}

const RULES = [
  { icon: VideoCameraIcon, text: 'Hop on a vid call, you will compete w me to play n win.' },
  { icon: HandshakeIcon, text: 'Honor system, if u cheat u gay.' },
  { icon: GiftIcon, text: 'Spend hearts in the prize shop.' },
  { icon: TicketIcon, text: 'Screenshot the coupons n save them, u can use them anytime.' },
]

function Rules({ onEnter }) {
  const hearts = useHearts((s) => s.hearts)
  return (
    <div className="invite-card card pop-in stack-lg">
      <h2 className="title">How tonight works</h2>
      <ol className="rules">
        {RULES.map((rule) => (
          <li key={rule.text}>
            <rule.icon weight="duotone" className="rules-icon" />
            {rule.text}
          </li>
        ))}
      </ol>
      <p className="muted center">You&apos;re starting with {hearts} hearts. Go get the rest.</p>
      <button className="btn btn-primary btn-lg btn-block" onClick={onEnter}>
        See tonight&apos;s missions <ArrowRightIcon weight="bold" />
      </button>
    </div>
  )
}

export default function Invite() {
  const [stage, setStage] = useState('envelope')
  const acceptInvite = useHearts((s) => s.acceptInvite)
  const [, navigate] = useLocation()

  const sayYes = () => {
    celebrate()
    setStage('rules')
  }

  const enter = () => {
    acceptInvite()
    navigate('/missions')
  }

  return (
    <main className="invite">
      <FloatingHearts />
      {stage === 'envelope' && <LetterDrop onOpen={() => setStage('card')} />}
      {stage === 'card' && <Invitation onYes={sayYes} />}
      {stage === 'rules' && <Rules onEnter={enter} />}
    </main>
  )
}
