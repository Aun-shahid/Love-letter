import { config } from '../config'
import { getRedeem, getTier } from '../data/redeems'
import IconBadge from './ui/IconBadge.jsx'

const fmt = (ms) => new Date(ms).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })

/** Ticket-style coupon for a redeemed prize. */
export default function Coupon({ coupon, children }) {
  const item = getRedeem(coupon.itemId)
  if (!item) return null

  return (
    <div className={`coupon${coupon.used ? ' is-used' : ''}`}>
      <div className="coupon-stub" style={{ background: getTier(item.tier)?.color }}>
        <IconBadge icon={item.icon} color="var(--paper)" />
      </div>
      <div className="coupon-body">
        <div className="coupon-kicker">{item.kicker ?? 'Good for one'}</div>
        <div className="coupon-title">{item.title}</div>
        <p className="small muted">{item.blurb}</p>
        <div className="coupon-meta small">
          <span>To: {config.her.name}</span>
          <span>From: {config.him.name}</span>
          <span>#{coupon.uid.slice(-6).toUpperCase()} · {fmt(coupon.at)}</span>
        </div>
        {children}
      </div>
      {coupon.used && <div className="coupon-stamp">USED</div>}
    </div>
  )
}
