import { Link } from 'wouter'
import { useHearts } from '../store/useHearts'
import { HeartMark } from './ui/HeartAmount.jsx'

/** Hearts balance pill; the heart pops whenever the balance changes (keyed remount). */
export default function HeartCounter() {
  const hearts = useHearts((s) => s.hearts)

  return (
    <Link href="/shop" className="pill pill-rose heart-counter" aria-label={`${hearts} hearts, open prize shop`}>
      <span key={hearts} className="pop-in heart-counter-icon">
        <HeartMark />
      </span>
      <strong>{hearts}</strong>
    </Link>
  )
}
