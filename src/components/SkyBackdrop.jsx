import { useEffect, useRef, useState } from 'react'
import { getMadinahUmbrellaSchedule } from '../lib/prayerTimes'

const CLOUDS = [
  { top: '8%', size: 170, opacity: 0.4, duration: 240, delay: -40, start: 10 },
  { top: '20%', size: 130, opacity: 0.32, duration: 280, delay: -150, start: 46 },
  { top: '38%', size: 210, opacity: 0.28, duration: 320, delay: -100, start: 68 },
  { top: '56%', size: 150, opacity: 0.3, duration: 260, delay: -200, start: 22 },
  { top: '72%', size: 230, opacity: 0.22, duration: 340, delay: -70, start: 60 },
  { top: '13%', size: 250, opacity: 0.2, duration: 380, delay: -260, start: 34 },
]

const CLOUD_PATH =
  'M22 84C10 84 2 76 2 65C2 54 10 46 21 45C23 28 37 15 54 15C69 15 81 24 86 37C91 32 98 29 105 29C118 29 129 38 132 51C143 52 152 60 152 70C152 78 145 84 136 84Z'


const CLOSED_ROWS = [
  {
    ground: 540,
    scale: 0.55,
    opacity: 0.45,
    positions: [60, 220, 380, 540, 700, 860, 1020, 1180, 1340],
  },
  {
    ground: 620,
    scale: 0.75,
    opacity: 0.68,
    positions: [140, 340, 540, 740, 940, 1140, 1340],
  },
  {
    ground: 730,
    scale: 1,
    opacity: 0.95,
    positions: [100, 380, 660, 940, 1220],
  },
]

function ClosedUmbrella({ x, ground, scale }) {
  return (
    <g transform={`translate(${x} ${ground}) scale(${scale})`}>
      <rect x="-11" y="-20" width="22" height="20" rx="2" fill="#1d2a33" />
      <rect x="-5" y="-252" width="10" height="232" fill="#5b6972" />
      <path
        d="M0 -444 L26 -322 L16 -262 L-16 -262 L-26 -322 Z"
        fill="#d9cfba"
        stroke="#8b806d"
        strokeWidth="2"
      />
      <path d="M0 -444 L0 -262" stroke="#a99c85" strokeWidth="1.5" />
      <path
        d="M-22 -340 L22 -340 M-17 -312 L17 -312 M-14 -284 L14 -284"
        stroke="#b9ac95"
        strokeWidth="1.3"
      />
      <rect x="-16" y="-306" width="32" height="26" rx="2" fill="#a98545" />
      <rect x="-10" y="-302" width="20" height="18" fill="#ffe6a4" opacity="0.85" />
      <circle cx="0" cy="-286" r="14" fill="#ffd27a" opacity="0.12" />
      <circle cx="0" cy="-448" r="4" fill="#e6c46c" />
    </g>
  )
}

function ClosedCourtyard() {
  return (
    <svg
      className="pp-madinah-closed"
      viewBox="0 0 1440 760"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="pp-closed-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#13212b" stopOpacity="0" />
          <stop offset="100%" stopColor="#0a151d" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <rect x="0" y="620" width="1440" height="140" fill="url(#pp-closed-ground)" />
      {CLOSED_ROWS.map((row) => (
        <g key={row.ground} opacity={row.opacity}>
          {row.positions.map((x) => (
            <ClosedUmbrella key={`${row.ground}-${x}`} x={x} ground={row.ground} scale={row.scale} />
          ))}
        </g>
      ))}
    </svg>
  )
}

function forcedUmbrellaState() {
  const value = new URLSearchParams(window.location.search).get('umbrellas')
  if (value === 'open') return true
  if (value === 'closed') return false
  return null
}

export function SkyBackdrop() {
  const skyRef = useRef(null)
  const [umbrellasOpen, setUmbrellasOpen] = useState(
    () => forcedUmbrellaState() ?? getMadinahUmbrellaSchedule().isOpen,
  )

  useEffect(() => {
    const updateState = () => {
      setUmbrellasOpen(forcedUmbrellaState() ?? getMadinahUmbrellaSchedule().isOpen)
    }
    updateState()
    const interval = window.setInterval(updateState, 15000)
    document.addEventListener('visibilitychange', updateState)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', updateState)
    }
  }, [])

  useEffect(() => {
    const node = skyRef.current
    if (!node) return undefined

    let frame = 0
    const update = () => {
      frame = 0
      const travel = window.innerHeight * 0.7
      const progress = Math.min(1, Math.max(0, window.scrollY / travel))
      node.style.setProperty('--pp-scroll', progress.toFixed(4))
    }
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', request, { passive: true })
    window.addEventListener('resize', request)
    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('scroll', request)
      window.removeEventListener('resize', request)
    }
  }, [])

  return (
    <div
      className={`pp-sky ${umbrellasOpen ? 'is-open' : 'is-closed'}`}
      ref={skyRef}
      aria-hidden="true"
    >
      <div className="pp-sky-glow" />
      <div className="pp-sky-stars" />
      <div className="pp-sky-orb" />
      <div className="pp-sky-rain" />
      <div className="pp-sky-clouds">
        {CLOUDS.map((cloud, index) => (
          <svg
            // Clouds are a fixed decorative set, so the index is stable.
            key={index}
            className="pp-cloud"
            viewBox="0 0 160 100"
            style={{
              top: cloud.top,
              width: `${cloud.size}px`,
              height: `${Math.round(cloud.size * 0.55)}px`,
              opacity: cloud.opacity,
              animationDuration: `${cloud.duration}s`,
              animationDelay: `${cloud.delay}s`,
              '--pp-cloud-start': `${cloud.start}vw`,
            }}
            aria-hidden="true"
            focusable="false"
          >
            <path d={CLOUD_PATH} fill="currentColor" />
          </svg>
        ))}
      </div>
      <div className="pp-madinah">
        <div className="pp-madinah-open" />
        <ClosedCourtyard />
      </div>
    </div>
  )
}
