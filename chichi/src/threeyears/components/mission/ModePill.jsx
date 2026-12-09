import { MODES } from '../../data/missions'

export default function ModePill({ mode }) {
  const { icon: Icon, label, pill } = MODES[mode]
  return (
    <span className={`pill ${pill}`}>
      <Icon weight="bold" className="ico" />
      {label}
    </span>
  )
}
