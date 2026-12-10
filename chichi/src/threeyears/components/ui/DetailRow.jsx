/** One "icon + label ... value" row. Use inside <dl className="invite-details">. */
export default function DetailRow(props) {
  const { icon: Icon, label, children } = props
  return (
    <div>
      <dt className="icon-text">
        <Icon weight="duotone" className="ico" /> {label}
      </dt>
      <dd>{children}</dd>
    </div>
  )
}
