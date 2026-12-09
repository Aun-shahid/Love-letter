import { HeartIcon } from '@phosphor-icons/react'

/** The heart currency mark. */
export function HeartMark({ className = '' }) {
  return <HeartIcon weight="fill" className={`heart-mark ${className}`} aria-hidden="true" />
}

/** "30" followed by a heart, e.g. <HeartAmount n={30} sign="+" />. */
export default function HeartAmount({ n, sign = '' }) {
  return (
    <span className="heart-amount" aria-label={`${sign}${n} hearts`}>
      {sign}
      {n}
      <HeartMark />
    </span>
  )
}
