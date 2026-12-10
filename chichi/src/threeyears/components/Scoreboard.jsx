import { CrownSimpleIcon } from '@phosphor-icons/react'
import { config } from '../config'

function Side({ name, score, leading }) {
  return (
    <div className={`score-side${leading ? ' is-leading' : ''}`}>
      <span className="score-name icon-text">
        {leading && <CrownSimpleIcon weight="fill" className="ico" />}
        {name}
      </span>
      <span className="score-num">{score}</span>
    </div>
  )
}

/** Chichi vs Nienie, counted from her won/lost marks. */
export default function Scoreboard({ her, him }) {
  return (
    <div className="scoreboard" aria-label={`Score: ${config.her.name} ${her}, ${config.him.name} ${him}`}>
      <Side name={config.her.name} score={her} leading={her > him} />
      <span className="score-vs">vs</span>
      <Side name={config.him.name} score={him} leading={him > her} />
    </div>
  )
}
