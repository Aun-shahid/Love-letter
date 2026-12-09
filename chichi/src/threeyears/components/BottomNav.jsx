import { Link, useRoute } from 'wouter'
import { GiftIcon, TargetIcon, TicketIcon } from '@phosphor-icons/react'

const tabs = [
  { href: '/missions', icon: TargetIcon, label: 'Missions' },
  { href: '/shop', icon: GiftIcon, label: 'Prizes' },
  { href: '/coupons', icon: TicketIcon, label: 'My Coupons' },
]

function Tab(props) {
  const { href, icon: Icon, label } = props
  const [active] = useRoute(href)
  return (
    <Link href={href} className={`nav-tab${active ? ' is-active' : ''}`}>
      <Icon className="nav-icon" weight={active ? 'fill' : 'duotone'} />
      <span>{label}</span>
    </Link>
  )
}

export default function BottomNav() {
  return (
    <nav className="bottomnav">
      {tabs.map((t) => (
        <Tab key={t.href} {...t} />
      ))}
    </nav>
  )
}
