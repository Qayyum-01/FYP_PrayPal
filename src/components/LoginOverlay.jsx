import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { prefersReducedMotion } from '../lib/motion'
import { lockScroll, unlockScroll } from '../lib/smoothScroll'

const BARS = [
  { x: 12, delay: 0.05, fill: '#D6249F' },
  { x: 22, delay: 0.14, fill: '#EA580C' },
  { x: 32, delay: 0.23, fill: '#7B3FE4' },
  { x: 42, delay: 0.32, fill: '#E03131' },
  { x: 52, delay: 0.41, fill: '#174A7C' },
]

export function LoginOverlay({ label, onDone }) {
  const [leaving, setLeaving] = useState(false)
  const reduceMotion = prefersReducedMotion()
  const leaveAt = reduceMotion ? 180 : 600
  const doneAt = reduceMotion ? 400 : 900

  useEffect(() => {
    lockScroll()
    return unlockScroll
  }, [])

  useEffect(() => {
    const leaveTimer = window.setTimeout(() => setLeaving(true), leaveAt)
    const doneTimer = window.setTimeout(onDone, doneAt)
    return () => {
      window.clearTimeout(leaveTimer)
      window.clearTimeout(doneTimer)
    }
  }, [leaveAt, doneAt, onDone])

  return (
    <motion.div
      className="pp-transition"
      initial={false}
      animate={{ opacity: leaving ? 0 : 1 }}
      transition={{ duration: reduceMotion ? 0.2 : 0.3, ease: 'easeOut' }}
    >
      <motion.div
        className="pp-transition-mark"
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <svg className="pp-transition-svg" viewBox="0 0 64 64" aria-hidden="true">
          {BARS.map((bar) => (
            <motion.rect
              key={bar.x}
              x={bar.x}
              y="21"
              width="5"
              height="22"
              rx="2.5"
              fill={bar.fill}
              style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}
              initial={reduceMotion ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{
                delay: reduceMotion ? 0 : bar.delay,
                duration: 0.28,
                ease: 'easeOut',
              }}
            />
          ))}
        </svg>
      </motion.div>

      <motion.p
        className="pp-transition-wordmark font-display"
        initial={reduceMotion ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: reduceMotion ? 0 : 0.35, duration: 0.3, ease: 'easeOut' }}
      >
        Pray<span className="text-brand-magenta">Pal</span>
      </motion.p>

      <motion.p
        className="pp-transition-label"
        role="status"
        aria-live="polite"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: reduceMotion ? 0 : 0.45, duration: 0.3 }}
      >
        {label}
      </motion.p>
    </motion.div>
  )
}
