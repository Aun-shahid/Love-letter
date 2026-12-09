import { useState } from 'react'
import { Link } from 'wouter'
import { HandHeartIcon, TrophyIcon } from '@phosphor-icons/react'
import { cheers } from '../../data/cheers'
import { pick } from '../../lib/random'
import Modal from '../Modal.jsx'
import IconBadge from '../ui/IconBadge.jsx'
import HeartAmount from '../ui/HeartAmount.jsx'

export default function ResultOverlay({ result, onClose }) {
  const [line] = useState(() => pick(result.won ? cheers.win : cheers.loss))

  return (
    <Modal>
      <div className="center stack">
        <IconBadge
          icon={result.won ? TrophyIcon : HandHeartIcon}
          color={result.won ? 'var(--gold)' : 'var(--blush)'}
          size="xl"
          className="pop-in"
        />
        <h2 className="title">{result.won ? 'You won!' : 'Good game!'}</h2>
        <p className="subtitle">{line}</p>
        <div className="pill pill-gold result-payout">
          <HeartAmount n={result.payout} sign="+" />
        </div>
        <div className="row" style={{ justifyContent: 'center', marginTop: 8 }}>
          <Link href="/missions" className="btn btn-primary">
            Next mission
          </Link>
          <button className="btn" onClick={onClose}>
            Another round
          </button>
        </div>
      </div>
    </Modal>
  )
}
