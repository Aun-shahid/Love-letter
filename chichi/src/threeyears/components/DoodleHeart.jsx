/**
 * A hand-drawn outline heart: one pen stroke whose ends overlap at the tip,
 * like a doodle in a notebook margin. Takes its color from `color`.
 */
export default function DoodleHeart({ style, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" className={`doodle-heart ${className}`} style={style} aria-hidden="true">
      <path
        d="M12.4 20.6C8.2 17.6 2.6 13.6 3 8.6 3.3 5 7.4 3.5 10 6.1c1 1 1.7 2.3 2 3.4.4-1.6 1.6-3.9 4.3-4.6 3.2-.9 5.5 2.1 4.3 5.7-1.2 3.8-5.4 7.2-9.4 10.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
