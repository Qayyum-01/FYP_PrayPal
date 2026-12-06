export function Wordmark({ className = '', accentClassName = 'text-signal' }) {
  return (
    <span className={`font-display text-[1.35rem] font-semibold leading-none tracking-tight ${className}`}>
      Pray<span className={accentClassName}>Pal</span>
    </span>
  )
}
