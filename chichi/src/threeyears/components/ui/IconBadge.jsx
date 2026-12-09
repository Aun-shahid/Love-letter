/**
 * Sticker-style round badge holding one Phosphor icon.
 * The site's stand-in for emoji: ink outline, pastel fill, duotone icon.
 */
export default function IconBadge(props) {
  const { icon: Icon, color = 'var(--blush)', size = 'md', weight = 'duotone', className = '' } = props
  return (
    <span className={`icon-badge icon-badge-${size} ${className}`} style={{ '--badge-color': color }} aria-hidden="true">
      <Icon weight={weight} />
    </span>
  )
}
