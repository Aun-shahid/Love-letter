import { BrainIcon, HandshakeIcon, SmileySadIcon } from '@phosphor-icons/react'
import Modal from '../Modal.jsx'
import IconBadge from '../ui/IconBadge.jsx'
import HeartAmount from '../ui/HeartAmount.jsx'

const COPY = {
  win: (r) => ({
    icon: HandshakeIcon,
    color: 'var(--gold)',
    title: 'Pinky promise you won?',
    body: <>That&apos;s <HeartAmount n={r.hearts} />. Honor system. I trust you. (Mostly.)</>,
    yes: 'Pinky promise',
  }),
  loss: (r) => ({
    icon: SmileySadIcon,
    color: 'var(--sky)',
    title: 'Mark it as a loss?',
    body: <>You still get <HeartAmount n={r.hearts} /> for being a good sport.</>,
    yes: 'Yeah, I lost',
  }),
  score: (r) => ({
    icon: BrainIcon,
    color: 'var(--blush)',
    title: `You got ${r.correct} out of ${r.of}?`,
    body: <>That&apos;s <HeartAmount n={r.hearts} />. No fibbing.</>,
    yes: 'Lock it in',
  }),
}

/** One last "are you sure" so a stray tap doesn't count. */
export default function ConfirmMark({ round, onYes, onNo }) {
  const c = COPY[round.kind](round)

  return (
    <Modal onClose={onNo}>
      <div className="center stack">
        <IconBadge icon={c.icon} color={c.color} size="xl" />
        <h2>{c.title}</h2>
        <p className="muted">{c.body}</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn btn-primary" onClick={onYes}>{c.yes}</button>
          <button className="btn" onClick={onNo}>Go back</button>
        </div>
      </div>
    </Modal>
  )
}
