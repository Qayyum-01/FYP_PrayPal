import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

const FLAME =
  'M12 2c.5 3.4 2.4 4.6 3.7 6.6 1.1 1.7 1.7 3.3 1.7 4.9A5.4 5.4 0 0 1 12 19a5.4 5.4 0 0 1-5.4-5.5c0-1.9 1-3.6 2.7-5 .1 1.2.5 2.2 1.2 2.9C10.9 8.3 11.4 5.3 12 2Z'
const FLAME_INNER =
  'M12 6.4c.3 2.5 1.7 3.6 2.6 5.1.7 1.1 1.1 2.2 1.1 3.3A3.7 3.7 0 0 1 12 18.4a3.7 3.7 0 0 1-3.7-3.6c0-1.2.7-2.4 1.9-3.4.1.9.4 1.6.9 2.1.4-2.4.9-4.6 1.9-7.1Z'
const FLAME_CORE =
  'M12 10.2c.2 1.5 1 2.1 1.5 3 .4.6.6 1.2.6 1.8a2.1 2.1 0 0 1-4.2 0c0-.7.4-1.4 1.1-2 .1.5.3.9.6 1.2.2-1.5.4-2.8.4-4Z'

const EYE_X = [9.2, 14.8]
const EYE_Y = 11.4
const PUPIL_REACH = 0.75

export function StreakFlame({ lit }) {
  const reduceMotion = useReducedMotion()
  const buttonRef = useRef(null)
  const [pressed, setPressed] = useState(false)
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const eyeX = useSpring(rawX, { stiffness: 260, damping: 24, mass: 0.4 })
  const eyeY = useSpring(rawY, { stiffness: 260, damping: 24, mass: 0.4 })
  const screaming = pressed && lit

  useEffect(() => {
    if (reduceMotion) return undefined

    const lookAt = (clientX, clientY) => {
      const node = buttonRef.current
      if (!node) return
      const rect = node.getBoundingClientRect()
      const dx = clientX - (rect.left + rect.width / 2)
      const dy = clientY - (rect.top + rect.height / 2)
      const distance = Math.hypot(dx, dy) || 1
      const reach = Math.min(1, distance / 160) * PUPIL_REACH
      rawX.set((dx / distance) * reach)
      rawY.set((dy / distance) * reach)
    }

    let lastMove = performance.now()
    const onPointerMove = (event) => {
      lastMove = performance.now()
      lookAt(event.clientX, event.clientY)
    }

    const idle = window.setInterval(() => {
      if (performance.now() - lastMove < 2200) return
      rawX.set((Math.random() * 2 - 1) * 0.35)
      rawY.set((Math.random() * 2 - 1) * 0.26)
    }, 1600)

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerMove)
      window.clearInterval(idle)
    }
  }, [rawX, rawY, reduceMotion])

  const release = () => setPressed(false)
  const hold = (event) => {
    event.currentTarget.setPointerCapture?.(event.pointerId)
    setPressed(true)
  }
  const handleKeyDown = (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault()
    if (!event.repeat) setPressed(true)
  }
  const handleKeyUp = (event) => {
    if (event.key !== ' ' && event.key !== 'Enter') return
    event.preventDefault()
    release()
  }

  const label = lit
    ? 'Streak flame, lit. Press and hold to stoke it.'
    : 'Streak flame, not lit yet. Press and hold to try it.'

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`pp-streak-flame ${lit ? 'is-lit' : ''}`}
      aria-label={label}
      title={lit ? 'Press and hold to stoke the flame' : 'Your flame lights at one day'}
      onPointerDown={hold}
      onPointerUp={release}
      onPointerCancel={release}
      onLostPointerCapture={release}
      onKeyDown={handleKeyDown}
      onKeyUp={handleKeyUp}
      onBlur={release}
    >
      <motion.span
        className="pp-flame-press"
        animate={{
          scale: pressed ? (lit ? 1.35 : 1.08) : 1,
          rotate: screaming && !reduceMotion ? [0, -2, 2, -1.5, 1.5, 0] : 0,
        }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : {
                scale: {
                  type: 'spring',
                  stiffness: screaming ? 320 : 260,
                  damping: screaming ? 18 : 20,
                },
                rotate: screaming
                  ? { duration: 0.28, repeat: Infinity, ease: 'linear' }
                  : { duration: 0.2 },
              }
        }
      >
        <motion.span
          className="pp-flame-burn"
          animate={
            lit && !reduceMotion
              ? { scale: [1, 1.025, 0.985, 1.015, 1], skewX: [0, -1.5, 1, -1, 0], y: [0, -1, 0.5, 0, 0] }
              : { scale: 1, skewX: 0, y: 0 }
          }
          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <span className="pp-flame-flicker">
          <svg className="pp-flame-svg" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
            <defs>
              <linearGradient id="pp-flame-outer" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FFE36E" />
                <stop offset="32%" stopColor="#FFC02E" />
                <stop offset="64%" stopColor="#FF7A00" />
                <stop offset="100%" stopColor="#E22F08" />
              </linearGradient>
              <linearGradient id="pp-flame-inner" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FFF5B8" />
                <stop offset="55%" stopColor="#FFD24A" />
                <stop offset="100%" stopColor="#FF8A00" />
              </linearGradient>
              <linearGradient id="pp-flame-core" x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="60%" stopColor="#FFF2A8" />
                <stop offset="100%" stopColor="#FFC63A" />
              </linearGradient>
              <radialGradient id="pp-flame-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FF9A1F" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#FF5A00" stopOpacity="0" />
              </radialGradient>
            </defs>
            <g transform="scale(4)">
              <ellipse cx="12" cy="17" rx="8.5" ry="4.5" fill="url(#pp-flame-glow)" />

              <motion.g
                className="pp-flame-lines"
                animate={{ opacity: screaming && !reduceMotion ? 0.85 : 0, x: screaming ? 0.5 : 0 }}
                transition={{ duration: 0.14 }}
              >
                <path
                  d="M5.4 6.6 4 5.2M18.6 6.6 20 5.2M4.2 10.6 2.6 9.6M19.8 10.6 21.4 9.6"
                  stroke="#FFC02E"
                  strokeWidth="0.6"
                  strokeLinecap="round"
                />
              </motion.g>

              <path d={FLAME} fill="url(#pp-flame-outer)" />
              <path d={FLAME_INNER} fill="url(#pp-flame-inner)" />
              <path d={FLAME_CORE} fill="url(#pp-flame-core)" />

              <motion.g
                className="pp-flame-eyes"
                animate={{ scaleY: screaming ? 0.55 : 1 }}
                transition={{ duration: 0.14 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              >
                {EYE_X.map((x) => (
                  <circle
                    key={`eye-${x}`}
                    cx={x}
                    cy={EYE_Y}
                    r="1.4"
                    fill="#FFFDF5"
                    stroke="#8A2B00"
                    strokeWidth="0.18"
                  />
                ))}
                <motion.g className="pp-flame-pupils" style={{ x: eyeX, y: eyeY }}>
                  {EYE_X.map((x) => (
                    <circle key={`pupil-${x}`} cx={x} cy={EYE_Y} r="0.58" fill="#241006" />
                  ))}
                </motion.g>
              </motion.g>

              <ellipse
                className="pp-flame-mouth-closed"
                cx="12"
                cy="14.6"
                rx="1"
                ry="0.38"
                fill="#5A1E00"
                opacity={screaming ? 0 : 1}
              />
              <motion.ellipse
                className="pp-flame-mouth-open"
                cx="12"
                cy="14.6"
                rx="1.15"
                ry="1.25"
                fill="#5A1E00"
                animate={{ opacity: screaming ? 1 : 0, scaleY: screaming ? 1 : 0.35 }}
                transition={{ duration: 0.14 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              />
            </g>
          </svg>
        </span>
        </motion.span>
      </motion.span>
    </button>
  )
}
