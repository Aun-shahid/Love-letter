import { useState } from 'react'
import { Link } from 'wouter'
import { ArrowRightIcon, CheckCircleIcon, GiftIcon, HeartIcon, TicketIcon } from '@phosphor-icons/react'
import { config } from '../config'
import { missions } from '../data/missions'
import { scoreLines } from '../data/cheers'
import { useHearts } from '../store/useHearts'
import { daysTogether } from '../lib/days'
import { pick } from '../lib/random'
import { headToHead, standing } from '../lib/score'
import FloatingHearts from '../components/FloatingHearts.jsx'
import Courier from '../components/intro/Courier.jsx'
import SpeechBubble from '../components/intro/SpeechBubble.jsx'
import Scoreboard from '../components/Scoreboard.jsx'
import DetailRow from '../components/ui/DetailRow.jsx'
import HeartAmount from '../components/ui/HeartAmount.jsx'
import '../styles/intro.css'
import '../styles/invite.css'
import '../styles/welcome.css'

/** First screen on every visit after she accepted the invite. */
export default function WelcomeBack() {
  const hearts = useHearts((s) => s.hearts)
  const plays = useHearts((s) => s.plays)
  const wins = useHearts((s) => s.wins)
  const couponsReady = useHearts((s) => s.redeemed.filter((r) => !r.used).length)

  const score = headToHead(plays, wins)
  const [line] = useState(() => pick(scoreLines[standing(score)]))
  const played = missions.filter((m) => plays[m.id]).length

  return (
    <main className="invite">
      <FloatingHearts />
      <div className="welcome">
        <div className="welcome-stage">
          <SpeechBubble>{config.intro.welcomeLine}</SpeechBubble>
          <div className="courier-wrap">
            <Courier pose="ready" mood="happy" />
          </div>
        </div>

        <div className="invite-card card pop-in">
          <p className="invite-kicker">look who&apos;s back</p>
          <h1 className="invite-title">Welcome back, {config.her.name}</h1>
          <p className="hand invite-sub">
            {daysTogether().toLocaleString()} days of us. {line}
          </p>

          <Scoreboard her={score.her} him={score.him} />

          <dl className="invite-details">
            <DetailRow icon={HeartIcon} label="Your hearts"><HeartAmount n={hearts} /></DetailRow>
            <DetailRow icon={CheckCircleIcon} label="Missions played">{played} / {missions.length}</DetailRow>
            <DetailRow icon={TicketIcon} label="Coupons ready">{couponsReady}</DetailRow>
          </dl>

          <div className="stack">
            <Link href="/missions" className="btn btn-primary btn-lg btn-block">
              Back to the missions <ArrowRightIcon weight="bold" />
            </Link>
            <Link href="/shop" className="btn btn-block">
              <GiftIcon weight="bold" /> Prize shop
            </Link>
          </div>
        </div>
      </div>
    </main>
  )
}
