import { Link } from 'wouter'
import HeartCounter from './HeartCounter.jsx'
import { HeartMark } from './ui/HeartAmount.jsx'

export default function TopBar() {
  return (
    <header className="topbar">
      <Link href="/missions" className="topbar-logo">
        <HeartMark className="topbar-heart" />
        <span>3 Years of Us</span>
      </Link>
      <HeartCounter />
    </header>
  )
}
