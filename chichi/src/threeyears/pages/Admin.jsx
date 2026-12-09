import { useState } from 'react'
import { Link } from 'wouter'
import { ArrowLeftIcon, CheckIcon, LockKeyIcon } from '@phosphor-icons/react'
import { config } from '../config'
import IconBadge from '../components/ui/IconBadge.jsx'
import HeartAmount from '../components/ui/HeartAmount.jsx'
import { useHearts } from '../store/useHearts'
import Coupon from '../components/Coupon.jsx'

const UNLOCK_KEY = '3years-admin'

function PinGate({ onUnlock }) {
  const [pin, setPin] = useState('')
  const [wrong, setWrong] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (pin === config.adminPin) {
      sessionStorage.setItem(UNLOCK_KEY, '1')
      onUnlock()
    } else {
      setWrong(true)
      setPin('')
    }
  }

  return (
    <form className={`card stack center${wrong ? ' shake' : ''}`} onSubmit={submit} onAnimationEnd={() => setWrong(false)}>
      <IconBadge icon={LockKeyIcon} color="var(--lilac)" size="xl" />
      <h1>Nienie only</h1>
      <input
        className="input"
        inputMode="numeric"
        type="password"
        placeholder="PIN"
        value={pin}
        onChange={(e) => setPin(e.target.value)}
        autoFocus
      />
      <button className="btn btn-primary btn-block">Unlock</button>
      <Link href="/missions" className="small muted icon-text"><ArrowLeftIcon weight="bold" /> back</Link>
    </form>
  )
}

function Panel() {
  const { hearts, redeemed, log, adjust, toggleUsed, reset } = useHearts()
  const [custom, setCustom] = useState('')

  return (
    <div className="stack-lg">
      <div className="row-between">
        <h1 className="title">{config.him.name} Panel</h1>
        <Link href="/missions" className="btn btn-sm">Missions</Link>
      </div>

      <section className="card stack">
        <h2>Hearts: <HeartAmount n={hearts} /></h2>
        <p className="small muted">Bonus points, fixing a mis-tap, or rewarding her for being extra cute.</p>
        <div className="row">
          {[5, 10, 25].map((n) => (
            <button key={n} className="btn btn-mint btn-sm" onClick={() => adjust(n)}>+{n}</button>
          ))}
          {[5, 10].map((n) => (
            <button key={-n} className="btn btn-sm" onClick={() => adjust(-n, 'Taken back by Nienie')}>−{n}</button>
          ))}
        </div>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault()
            const n = parseInt(custom, 10)
            if (n) adjust(n)
            setCustom('')
          }}
        >
          <input className="input grow" style={{ width: 'auto' }} placeholder="Custom (e.g. 15 or -3)" value={custom} onChange={(e) => setCustom(e.target.value)} />
          <button className="btn btn-sm btn-primary">Apply</button>
        </form>
      </section>

      <section className="stack">
        <h2>Coupons ({redeemed.length})</h2>
        {redeemed.length === 0 && <p className="muted">Nothing redeemed yet.</p>}
        {redeemed.map((c) => (
          <Coupon key={c.uid} coupon={c}>
            <button className="btn btn-sm" style={{ marginTop: 8 }} onClick={() => toggleUsed(c.uid)}>
              {c.used ? 'Mark unused' : <><CheckIcon weight="bold" /> Mark as used</>}
            </button>
          </Coupon>
        ))}
      </section>

      <section className="card stack">
        <h2>History</h2>
        {log.length === 0 && <p className="muted">No activity yet.</p>}
        <ul className="history">
          {log.slice(0, 30).map((l, i) => (
            <li key={i} className="row-between small">
              <span>{l.reason}</span>
              <strong style={{ color: l.delta > 0 ? 'var(--ok)' : 'var(--bad)' }}>
                {l.delta > 0 ? '+' : ''}{l.delta}
              </strong>
            </li>
          ))}
        </ul>
      </section>

      <section className="card stack">
        <h2>Danger zone</h2>
        <button
          className="btn"
          onClick={() => confirm('Wipe ALL progress, hearts and coupons?') && reset()}
        >
          Reset everything
        </button>
      </section>
    </div>
  )
}

export default function Admin() {
  const [unlocked, setUnlocked] = useState(() => sessionStorage.getItem(UNLOCK_KEY) === '1')
  return (
    <main className="page" style={{ paddingTop: 24, paddingBottom: 40 }}>
      {unlocked ? <Panel /> : <PinGate onUnlock={() => setUnlocked(true)} />}
    </main>
  )
}
