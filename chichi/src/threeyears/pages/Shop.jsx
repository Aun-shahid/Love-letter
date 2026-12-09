import { useState } from 'react'
import { Link } from 'wouter'
import { CheckIcon, LockSimpleIcon } from '@phosphor-icons/react'
import { redeems, tiers } from '../data/redeems'
import { useHearts } from '../store/useHearts'
import { celebrate } from '../lib/celebrate'
import Modal from '../components/Modal.jsx'
import Coupon from '../components/Coupon.jsx'
import IconBadge from '../components/ui/IconBadge.jsx'
import HeartAmount from '../components/ui/HeartAmount.jsx'

function PrizeAction({ item, soldOut, short }) {
  if (item.comingSoon) return <><LockSimpleIcon weight="bold" /> Coming soon</>
  if (soldOut) return <><CheckIcon weight="bold" /> Redeemed</>
  if (short > 0) return <><LockSimpleIcon weight="bold" /> <HeartAmount n={item.price} /> · need {short} more</>
  return <>Redeem · <HeartAmount n={item.price} /></>
}

function PrizeCard({ item, color, onPick }) {
  const hearts = useHearts((s) => s.hearts)
  const count = useHearts((s) => s.redeemed.filter((r) => r.itemId === item.id).length)
  const soldOut = item.limit && count >= item.limit
  const short = item.price - hearts
  const affordable = !item.comingSoon && !soldOut && short <= 0

  return (
    <div className={`prize-card card${item.comingSoon ? ' is-locked' : ''}`}>
      <IconBadge icon={item.icon} color={color} />
      <div className="grow stack" style={{ gap: 4 }}>
        <div className="prize-title">{item.title}</div>
        <p className="small muted">{item.blurb}</p>
      </div>
      <button
        className={`btn btn-sm ${affordable ? 'btn-primary' : 'prize-locked'}`}
        disabled={!affordable}
        onClick={() => onPick(item)}
      >
        <PrizeAction item={item} soldOut={soldOut} short={short} />
      </button>
    </div>
  )
}

export default function Shop() {
  const hearts = useHearts((s) => s.hearts)
  const redeem = useHearts((s) => s.redeem)
  const [confirming, setConfirming] = useState(null)
  const [coupon, setCoupon] = useState(null)

  const confirm = () => {
    const c = redeem(confirming)
    setConfirming(null)
    if (c) {
      celebrate()
      setCoupon(c)
    }
  }

  return (
    <main className="page stack-lg">
      <section className="stack">
        <h1 className="title">Prize Shop</h1>
        <p className="subtitle">
          You have <strong><HeartAmount n={hearts} /></strong>. Everything here is real and I have to honor it.
        </p>
      </section>

      {tiers.map((tier) => (
        <section key={tier.id} className="stack">
          <div>
            <h2>{tier.title}</h2>
            <p className="small muted">{tier.blurb}</p>
          </div>
          {redeems
            .filter((r) => r.tier === tier.id)
            .sort((a, b) => a.price - b.price)
            .map((item) => (
              <PrizeCard key={item.id} item={item} color={tier.color} onPick={setConfirming} />
            ))}
        </section>
      ))}

      {confirming && (
        <Modal onClose={() => setConfirming(null)}>
          <div className="center stack">
            <IconBadge icon={confirming.icon} color="var(--blush)" size="xl" />
            <h2>{confirming.title}</h2>
            <p className="muted">Spend <HeartAmount n={confirming.price} /> on this?</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <button className="btn btn-primary" onClick={confirm}>Yes, redeem!</button>
              <button className="btn" onClick={() => setConfirming(null)}>Not yet</button>
            </div>
          </div>
        </Modal>
      )}

      {coupon && (
        <Modal onClose={() => setCoupon(null)}>
          <div className="stack">
            <h2 className="center">It&apos;s yours!</h2>
            <Coupon coupon={coupon} />
            <p className="small muted center">Screenshot it and send it to me whenever you want to use it.</p>
            <div className="row" style={{ justifyContent: 'center' }}>
              <Link href="/coupons" className="btn btn-primary">My coupons</Link>
              <button className="btn" onClick={() => setCoupon(null)}>Keep shopping</button>
            </div>
          </div>
        </Modal>
      )}
    </main>
  )
}
