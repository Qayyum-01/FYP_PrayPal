import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

const POINTER_QUERY = '(hover: hover) and (pointer: fine)'
const BASE = 76
const OFFSCREEN = -240

const MAIN_SPRING = { stiffness: 650, damping: 45, mass: 0.9 }
const FOLLOWER_SPRINGS = [0, 1, 2, 3].map((index) => ({
  stiffness: 420 - index * 40,
  damping: 34 + index * 4,
  mass: 1 + index * 0.25,
}))
const FOLLOWER_SIZES = [0, 1, 2, 3].map((index) => Math.max(20, 46 - index * 7))

export function LiquidCursor() {
  const layerRef = useRef(null)
  const firstMoveRef = useRef(true)
  const [enabled, setEnabled] = useState(false)

  const mouseX = useMotionValue(OFFSCREEN)
  const mouseY = useMotionValue(OFFSCREEN)
  const x = useSpring(mouseX, MAIN_SPRING)
  const y = useSpring(mouseY, MAIN_SPRING)

  const follower0X = useSpring(x, FOLLOWER_SPRINGS[0])
  const follower0Y = useSpring(y, FOLLOWER_SPRINGS[0])
  const follower1X = useSpring(follower0X, FOLLOWER_SPRINGS[1])
  const follower1Y = useSpring(follower0Y, FOLLOWER_SPRINGS[1])
  const follower2X = useSpring(follower1X, FOLLOWER_SPRINGS[2])
  const follower2Y = useSpring(follower1Y, FOLLOWER_SPRINGS[2])
  const follower3X = useSpring(follower2X, FOLLOWER_SPRINGS[3])
  const follower3Y = useSpring(follower2Y, FOLLOWER_SPRINGS[3])

  const followers = [
    { index: 0, x: follower0X, y: follower0Y, size: FOLLOWER_SIZES[0] },
    { index: 1, x: follower1X, y: follower1Y, size: FOLLOWER_SIZES[1] },
    { index: 2, x: follower2X, y: follower2Y, size: FOLLOWER_SIZES[2] },
    { index: 3, x: follower3X, y: follower3Y, size: FOLLOWER_SIZES[3] },
  ]

  useEffect(() => {
    const finePointer = window.matchMedia(POINTER_QUERY)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setEnabled(finePointer.matches && !reduceMotion.matches)
    sync()
    finePointer.addEventListener('change', sync)
    reduceMotion.addEventListener('change', sync)
    return () => {
      finePointer.removeEventListener('change', sync)
      reduceMotion.removeEventListener('change', sync)
    }
  }, [])

  useEffect(() => {
    if (!enabled) return undefined

    const layer = layerRef.current
    const xSprings = [x, follower0X, follower1X, follower2X, follower3X]
    const ySprings = [y, follower0Y, follower1Y, follower2Y, follower3Y]

    const jumpTo = (clientX, clientY) => {
      mouseX.jump(clientX)
      mouseY.jump(clientY)
      for (const value of xSprings) value.jump(clientX)
      for (const value of ySprings) value.jump(clientY)
    }

    const hide = () => {
      firstMoveRef.current = true
      if (layer) layer.style.opacity = '0'
      jumpTo(OFFSCREEN, OFFSCREEN)
    }

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return

      if (firstMoveRef.current) {
        firstMoveRef.current = false
        jumpTo(event.clientX, event.clientY)
        if (layer) layer.style.opacity = '1'
      }

      mouseX.set(event.clientX)
      mouseY.set(event.clientY)
    }

    const onPointerOut = (event) => {
      if (event.relatedTarget === null) hide()
    }

    const onWindowBlur = () => hide()
    const onVisibilityChange = () => {
      if (document.hidden) hide()
    }

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerout', onPointerOut)
    window.addEventListener('blur', onWindowBlur)
    document.addEventListener('visibilitychange', onVisibilityChange)

    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerout', onPointerOut)
      window.removeEventListener('blur', onWindowBlur)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      firstMoveRef.current = true
    }
  }, [
    enabled,
    mouseX,
    mouseY,
    x,
    y,
    follower0X,
    follower0Y,
    follower1X,
    follower1Y,
    follower2X,
    follower2Y,
    follower3X,
    follower3Y,
  ])

  if (!enabled) return null

  return (
    <>
      <svg className="pp-liquid-filter" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          <filter
            id="pp-liquid-goo"
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      <div ref={layerRef} className="pp-liquid-layer" aria-hidden="true">
        {followers
          .slice()
          .reverse()
          .map((follower) => (
            <motion.div
              key={follower.index}
              className="pp-liquid-blob"
              style={{
                x: follower.x,
                y: follower.y,
                width: follower.size,
                height: follower.size,
              }}
            >
              <span className={`pp-liquid-fill pp-liquid-fill-${follower.index}`} />
            </motion.div>
          ))}

        <motion.div className="pp-liquid-blob" style={{ x, y, width: BASE, height: BASE }}>
          <span className="pp-liquid-fill pp-liquid-fill-main" />
        </motion.div>
      </div>
    </>
  )
}
