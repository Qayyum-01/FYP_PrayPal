import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

const INTERACTIVE = 'a, button, [role="button"], summary'
const COLORS = ['#2fd3a0', '#2fd3a0', '#6fe7c2', '#174a7c', '#0f3357']
const MAX_PARTICLES = 220

export function CursorMotion() {
  const reduceMotion = useReducedMotion()
  const [finePointer] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches,
  )
  const enabled = finePointer && !reduceMotion

  const canvasRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [active, setActive] = useState(false)
  const [pressed, setPressed] = useState(false)

  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const dotX = useSpring(x, { stiffness: 520, damping: 32, mass: 0.35 })
  const dotY = useSpring(y, { stiffness: 520, damping: 32, mass: 0.35 })

  useEffect(() => {
    if (!enabled) return undefined
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return undefined

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(2, window.devicePixelRatio || 1)
    let particles = []
    let raf = 0
    let lastTime = 0
    let lastX = null
    let lastY = null
    let trail = []

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      trail = []
    }

    const addParticle = (px, py, burst = false, dirX = 0, dirY = 0) => {
      if (particles.length >= MAX_PARTICLES) particles.shift()
      const dust = !burst && Math.random() < 0.12
      const angle = burst
        ? Math.random() * Math.PI * 2
        : Math.atan2(dirY, dirX) + (Math.random() - 0.5) * 0.45
      const speed = burst ? 0.5 + Math.random() * 1.7 : 0.04 + Math.random() * 0.24
      const life = burst ? 700 + Math.random() * 600 : 520 + Math.random() * 680
      particles.push({
        x: px + (Math.random() - 0.5) * (dust ? 26 : 9),
        y: py + (Math.random() - 0.5) * (dust ? 26 : 9),
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (burst ? 0.3 : 0.04),
        life,
        maxLife: life,
        size: dust
          ? 3.6 + Math.random() * 3.4
          : burst
            ? 1.4 + Math.random() * 2.2
            : 1 + Math.random() * 2.3,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        alpha: dust ? 0.08 + Math.random() * 0.1 : 0.3 + Math.random() * 0.45,
        streak: !dust && Math.random() < 0.38,
        angle: burst ? Math.random() * Math.PI : angle,
      })
    }

    const start = () => {
      if (raf) return
      lastTime = performance.now()
      raf = window.requestAnimationFrame(frame)
    }

    const frame = (now) => {
      const dt = Math.min(32, now - lastTime || 16)
      lastTime = now
      ctx.clearRect(0, 0, width, height)

      trail = trail.filter((point) => now - point.t < 460)
      if (trail.length > 1) {
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'
        for (let index = 1; index < trail.length; index += 1) {
          const previous = trail[index - 1]
          const point = trail[index]
          const progress = index / trail.length
          const fade = Math.max(0, 1 - (now - point.t) / 460)
          ctx.globalAlpha = fade * progress * 0.2
          ctx.strokeStyle = '#2fd3a0'
          ctx.lineWidth = 0.5 + progress * 4.6
          ctx.beginPath()
          ctx.moveTo(previous.x, previous.y)
          ctx.lineTo(point.x, point.y)
          ctx.stroke()
        }

        ctx.globalAlpha = 0.18
        ctx.strokeStyle = '#0f3357'
        ctx.lineWidth = 1
        ctx.setLineDash([1.5, 5])
        ctx.lineDashOffset = -(now * 0.05) % 6.5
        ctx.beginPath()
        trail.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.x, point.y)
          else ctx.lineTo(point.x, point.y)
        })
        ctx.stroke()
        ctx.setLineDash([])
      }

      particles = particles.filter((particle) => particle.life > 0)

      for (const particle of particles) {
        particle.x += particle.vx * dt * 0.06
        particle.y += particle.vy * dt * 0.06
        particle.vx *= 0.96
        particle.vy *= 0.96
        particle.life -= dt
        const fade = Math.max(0, particle.life / particle.maxLife)
        ctx.globalAlpha = particle.alpha * fade
        ctx.fillStyle = particle.color

        if (particle.streak) {
          ctx.save()
          ctx.translate(particle.x, particle.y)
          ctx.rotate(particle.angle)
          ctx.fillRect(
            particle.size * -1.8,
            particle.size * -0.35,
            particle.size * 3.6,
            particle.size * 0.7,
          )
          ctx.restore()
        } else {
          ctx.beginPath()
          ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      ctx.globalAlpha = 1
      raf =
        particles.length > 0 || trail.length > 1
          ? window.requestAnimationFrame(frame)
          : 0
    }

    const handleMove = (event) => {
      x.set(event.clientX)
      y.set(event.clientY)
      setVisible(true)
      setActive(event.target instanceof Element && Boolean(event.target.closest(INTERACTIVE)))
      trail.push({ x: event.clientX, y: event.clientY, t: performance.now() })
      if (trail.length > 28) trail.shift()

      if (lastX !== null && lastY !== null) {
        const dx = event.clientX - lastX
        const dy = event.clientY - lastY
        const distance = Math.hypot(dx, dy)
        if (distance > 3) {
          const count = Math.min(9, Math.max(2, Math.round(distance / 10)))
          for (let index = 0; index < count; index += 1) {
            const progress = (index + 1) / count
            addParticle(lastX + dx * progress, lastY + dy * progress, false, dx, dy)
          }
        }
      }

      lastX = event.clientX
      lastY = event.clientY
      start()
    }

    const handleDown = (event) => {
      setPressed(true)
      for (let index = 0; index < 18; index += 1) {
        addParticle(event.clientX, event.clientY, true)
      }
      start()
    }

    const handleUp = () => setPressed(false)
    const handleLeave = () => {
      setVisible(false)
      lastX = null
      lastY = null
      trail = []
    }
    const handleEnter = () => setVisible(true)
    const handleBlur = () => setVisible(false)

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', handleMove, { passive: true })
    window.addEventListener('pointerdown', handleDown, { passive: true })
    window.addEventListener('pointerup', handleUp, { passive: true })
    window.addEventListener('blur', handleBlur)
    document.documentElement.addEventListener('pointerleave', handleLeave)
    document.documentElement.addEventListener('pointerenter', handleEnter)

    return () => {
      window.cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', handleMove)
      window.removeEventListener('pointerdown', handleDown)
      window.removeEventListener('pointerup', handleUp)
      window.removeEventListener('blur', handleBlur)
      document.documentElement.removeEventListener('pointerleave', handleLeave)
      document.documentElement.removeEventListener('pointerenter', handleEnter)
    }
  }, [enabled, x, y])

  if (!enabled) return null

  return (
    <>
      <canvas ref={canvasRef} className="pp-cursor-canvas" aria-hidden="true" />
      <motion.div
        className="pp-cursor-dot"
        aria-hidden="true"
        style={{ x: dotX, y: dotY, opacity: visible ? 1 : 0 }}
        animate={{ scale: pressed ? 0.7 : active ? 1.5 : 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.4 }}
      />
    </>
  )
}
