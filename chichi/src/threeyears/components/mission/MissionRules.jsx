import { ArrowUpRightIcon, VideoCameraIcon } from '@phosphor-icons/react'

/** The how-to, plus the website button for online missions. */
export default function MissionRules({ mission }) {
  return (
    <section className="card stack">
      <h2>How to play</h2>
      <ol className="steps">
        {mission.steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>

      {mission.url ? (
        <>
          <a className="btn btn-lilac btn-lg btn-block" href={mission.url} target="_blank" rel="noopener noreferrer">
            Open {mission.site ?? 'the game'}
            <ArrowUpRightIcon weight="bold" />
          </a>
          <p className="small muted center">Stay on our call while we play, then come back here to mark it.</p>
        </>
      ) : (
        <p className="small muted call-note">
          <VideoCameraIcon weight="duotone" className="ico" /> Played live on our call. No app needed, just us.
        </p>
      )}
    </section>
  )
}
