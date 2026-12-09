import { useEffect, useState } from 'react'
import { useAnimate, useReducedMotion } from 'motion/react'
import { config } from '../../config'
import Courier from './Courier.jsx'
import MiniEnvelope from './MiniEnvelope.jsx'
import SpeechBubble from './SpeechBubble.jsx'
import '../../styles/intro.css'

/** What the courier looks like in each phase of the scene. */
const LOOK = {
  walk: { pose: 'carry', mood: 'happy', walking: true },
  fumble: { pose: 'fumble', mood: 'oops' },
  fall: { pose: 'oops', mood: 'oops' },
  oops: { pose: 'oops', mood: 'oops' },
  ready: { pose: 'ready', mood: 'sheepish' },
}

// where the letter rests on the ground, then floats up a little, bigger, waiting to be tapped
const LANDED = { x: 150, y: 40, rotate: 360 }
const WAITING = { x: 150, y: 18, rotate: 356, scale: 1.55 }

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Intro scene: a courier walks in with her letter, fumbles it,
 * drops it, says oops, and the letter waits to be opened.
 * Tapping the letter at any point opens it (so replays can skip).
 */
export default function LetterDrop({ onOpen }) {
  const [scope, animate] = useAnimate()
  const reduce = useReducedMotion()
  const [phase, setPhase] = useState('walk')

  useEffect(() => {
    const root = scope.current
    const wrap = root.querySelector('.courier-wrap')
    const letter = root.querySelector('.intro-letter')
    let alive = true
    let running = []

    // run animations together; resolves false if the scene was torn down meanwhile
    const play = async (...anims) => {
      running = anims
      await Promise.all(anims)
      return alive
    }

    async function run() {
      if (reduce) {
        animate(wrap, { x: 0 }, { duration: 0 })
        animate(letter, WAITING, { duration: 0 })
        setPhase('ready')
        return
      }

      setPhase('walk')
      animate(letter, { x: 0, y: 0, rotate: 0, scale: 1 }, { duration: 0 })
      const from = -(root.getBoundingClientRect().left + 170)
      if (!(await play(animate(wrap, { x: [from, 0] }, { duration: clamp(-from / 190, 1.6, 3), ease: 'easeOut' })))) return

      setPhase('fumble')
      if (!(await play(animate(letter, { y: [0, -22, -6, -30], rotate: [0, -9, 7, -14] }, { duration: 1, ease: 'easeInOut' })))) return

      setPhase('fall')
      const fell = await play(
        animate(letter, { x: [0, LANDED.x] }, { duration: 1.1, ease: 'easeOut' }),
        animate(
          letter,
          { y: [-30, 40, 20, 40, 33, LANDED.y] },
          { duration: 1.2, times: [0, 0.42, 0.6, 0.76, 0.88, 1], ease: ['easeIn', 'easeOut', 'easeIn', 'easeOut', 'easeIn'] },
        ),
        animate(letter, { rotate: [-14, 230, 340, 356, 358, LANDED.rotate] }, { duration: 1.2, ease: 'easeOut' }),
      )
      if (!fell) return

      setPhase('oops')
      await wait(1800)
      if (!alive) return

      setPhase('ready')
      play(animate(letter, WAITING, { type: 'spring', bounce: 0.5, duration: 0.8 }))
    }

    run()
    return () => {
      alive = false
      running.forEach((a) => a.stop?.())
    }
  }, [animate, scope, reduce])

  const look = LOOK[phase]
  const talking = phase === 'oops' || phase === 'ready'

  return (
    <div className="intro" ref={scope}>
      <div className="intro-stage">
        {talking && <SpeechBubble>{config.intro.line}</SpeechBubble>}

        <div className="courier-wrap">
          <div className={`courier-bob${look.walking ? ' is-walking' : ''}`}>
            <Courier pose={look.pose} mood={look.mood} walking={look.walking} />
            <button
              className={`intro-letter${phase === 'ready' ? ' is-ready' : ''}`}
              onClick={onOpen}
              aria-label="Open the invitation"
            >
              <MiniEnvelope to={config.her.name} />
            </button>
          </div>
        </div>
      </div>

      <p className={`intro-hint${phase === 'ready' ? ' is-shown' : ''}`}>tap the letter to open it</p>
    </div>
  )
}
