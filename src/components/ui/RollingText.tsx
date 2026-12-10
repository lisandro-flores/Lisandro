interface RollingTextProps {
  text: string
  className?: string
}

export function RollingText({ text, className = '' }: RollingTextProps) {
  return (
    <span className={`rolling-text ${className}`.trim()}>
      <span className="rolling-text-layer rolling-text-primary">{text}</span>
      <span className="rolling-text-layer rolling-text-clone" aria-hidden="true">
        {text}
      </span>
    </span>
  )
}
