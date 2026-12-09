import { Link } from 'wouter'
import { TicketIcon } from '@phosphor-icons/react'
import { config } from '../config'
import IconBadge from '../components/ui/IconBadge.jsx'
import { useHearts } from '../store/useHearts'
import Coupon from '../components/Coupon.jsx'

export default function Coupons() {
  const redeemed = useHearts((s) => s.redeemed)
  const active = redeemed.filter((r) => !r.used)
  const used = redeemed.filter((r) => r.used)

  return (
    <main className="page stack-lg">
      <section className="stack">
        <h1 className="title">My Coupons</h1>
        <p className="subtitle">Screenshot one and send it to {config.him.name} to cash it in.</p>
      </section>

      {redeemed.length === 0 && (
        <div className="card center stack">
          <IconBadge icon={TicketIcon} color="var(--gold)" size="xl" />
          <p>No coupons yet. Play some missions and visit the prize shop!</p>
          <Link href="/shop" className="btn btn-primary">Go to prizes</Link>
        </div>
      )}

      {active.length > 0 && (
        <section className="stack">
          <h2>Ready to use</h2>
          {active.map((c) => <Coupon key={c.uid} coupon={c} />)}
        </section>
      )}

      {used.length > 0 && (
        <section className="stack">
          <h2 className="muted">Already enjoyed</h2>
          {used.map((c) => <Coupon key={c.uid} coupon={c} />)}
        </section>
      )}
    </main>
  )
}
