import { HeartIcon } from '@phosphor-icons/react'

/** The small letter the courier carries (same look as the old big envelope). */
export default function MiniEnvelope({ to }) {
  return (
    <span className="mini-env">
      <span className="mini-env-flap" />
      <span className="mini-env-seal">
        <HeartIcon weight="fill" />
      </span>
      <span className="mini-env-to">For {to}</span>
    </span>
  )
}
