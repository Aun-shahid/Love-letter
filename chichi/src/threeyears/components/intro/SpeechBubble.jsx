/** Hand-lettered speech bubble with a tail pointing down-left at the speaker. */
export default function SpeechBubble({ children }) {
  return (
    <p className="speech pop-in" role="status">
      {children}
    </p>
  )
}
