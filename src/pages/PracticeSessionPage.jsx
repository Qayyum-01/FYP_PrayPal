import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useWeather } from '../context/weather'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTitleReveal } from '../hooks/useTitleReveal'
import { computeStreak, formatDuration } from '../lib/history'
import { gsap } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/motion'
import {
  getPrayer,
  stepPosition,
  stepsForRakat,
  totalSteps,
} from '../lib/prayers'
import { addHistoryRecord, createId, getHistory } from '../lib/storage'
import { formatPrayerTime, getPrayerTimes } from '../lib/prayerTimes'
import { CameraNotice } from '../components/CameraNotice'
import { Icon } from '../components/Icon'
import cameraIcon from '../assets/camera-icon.jpg'

function secondsSince(startedAt) {
  return Math.max(1, Math.round((Date.now() - startedAt) / 1000))
}

export function PracticeSessionPage() {
  const { prayerId } = useParams()
  const { user } = useAuth()
  const { place } = useWeather()
  const prayer = getPrayer(prayerId)
  const todayTimes = getPrayerTimes(new Date(), place)
  const todayTime = prayer ? formatPrayerTime(todayTimes?.[prayer.id]) : ''
  const [rakat, setRakat] = useState(1)
  const [stepIndex, setStepIndex] = useState(0)
  const [complete, setComplete] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [sessionDuration, setSessionDuration] = useState(0)
  const [cameraOpen, setCameraOpen] = useState(false)
  const startedAt = useRef(0)
  const recorded = useRef(false)
  const stepRef = useRef(null)
  const firstStep = useRef(true)

  useEffect(() => {
    startedAt.current = Date.now()
  }, [])

  usePageTitle(
    complete
      ? 'Practice recorded · PrayPal'
      : prayer
        ? `Practice ${prayer.name} · PrayPal`
        : 'Practice · PrayPal',
  )
  useTitleReveal()

  useEffect(() => {
    if (firstStep.current) {
      firstStep.current = false
      return
    }
    if (prefersReducedMotion() || !stepRef.current) return
    gsap.fromTo(
      stepRef.current,
      { opacity: 0, y: 8 },
      { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out' },
    )
  }, [rakat, stepIndex])

  useEffect(() => {
    if (!complete || prefersReducedMotion()) return
    const heading = document.getElementById('complete-title')
    if (!heading) return
    gsap.fromTo(
      heading,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
    )
  }, [complete])

  if (!prayer) return <Navigate to="/practice" replace />

  const steps = stepsForRakat(prayer, rakat)
  const currentStep = steps[stepIndex]
  const total = totalSteps(prayer)
  const position = stepPosition(prayer, rakat, stepIndex)
  const isLastStep = stepIndex === steps.length - 1
  const isLastRakat = rakat === prayer.rakat
  const nextLabel = !isLastStep
    ? 'Next step'
    : isLastRakat
      ? 'Finish practice'
      : `Start rakat ${rakat + 1}`

  const finishSession = () => {
    const duration = secondsSince(startedAt.current)
    setSessionDuration(duration)

    if (!recorded.current) {
      recorded.current = true
      const saved = addHistoryRecord(user.id, {
        id: createId(),
        prayerId: prayer.id,
        completedAt: new Date().toISOString(),
        durationSec: duration,
      })
      setSaveError(!saved)
    }

    setComplete(true)
  }

  const handleNext = () => {
    if (!isLastStep) {
      setStepIndex((index) => index + 1)
      return
    }
    if (!isLastRakat) {
      setRakat((value) => value + 1)
      setStepIndex(0)
      return
    }
    finishSession()
  }

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex((index) => index - 1)
      return
    }
    if (rakat > 1) {
      const previousRakat = rakat - 1
      setRakat(previousRakat)
      setStepIndex(stepsForRakat(prayer, previousRakat).length - 1)
    }
  }

  if (complete) {
    const stats = computeStreak(getHistory(user.id))

    return (
      <>
        <Link to="/practice" className="pp-back-link">
          <Icon name="arrow-left" size={18} />
          All prayers
        </Link>

        <section className="pp-complete-card mt-6" aria-labelledby="complete-title">
          <span className="pp-complete-icon" aria-hidden="true">
            <Icon name="check" size={30} />
          </span>
          <p className="pp-small-note">{saveError ? 'Session finished' : 'Session complete'}</p>
          <h1 id="complete-title" className="pp-page-title mt-2">
            {saveError ? 'Practice finished' : 'Practice recorded'}
          </h1>
          {saveError ? (
            <p className="pp-page-lede">
              The session is finished, but this browser could not save it to your history. Storage
              may be full or blocked.
            </p>
          ) : (
            <p className="pp-page-lede">
              You completed {prayer.rakat} rakat of {prayer.name} in{' '}
              {formatDuration(sessionDuration)}. Your current streak is {stats.current}{' '}
              {stats.current === 1 ? 'day' : 'days'}.
            </p>
          )}

          <div className="pp-complete-actions">
            <Link to="/practice" className="pp-btn pp-btn-primary">
              Practice another prayer
            </Link>
            <Link to="/history" className="pp-btn pp-btn-secondary">
              See history
            </Link>
          </div>
        </section>

        <CameraNotice open={cameraOpen} onClose={() => setCameraOpen(false)} />
      </>
    )
  }

  return (
    <>
      <Link to="/practice" className="pp-back-link">
        <Icon name="arrow-left" size={18} />
        All prayers
      </Link>

      <header className="pp-page-head mt-5">
        <p className="pp-small-note">
          {prayer.rakat} rakat
          {todayTime ? ` · ${todayTime}` : ''} · {place.name}
        </p>
        <h1 className="pp-page-title mt-2">Practice {prayer.name}</h1>
        <p className="pp-page-lede">
          Move through the steps at your own pace. The camera is not used in this prototype.
        </p>
      </header>

      <div className="pp-inline-notice mt-6">
        <img className="pp-camera-tile pp-camera-tile-sm" src={cameraIcon} alt="" width="32" height="32" />
        <p>Camera guidance is not built yet. The written steps are the full guide for now.</p>
        <button type="button" className="pp-text-link" onClick={() => setCameraOpen(true)}>
          Camera notice
        </button>
      </div>

      <section className="pp-session-card mt-6" aria-labelledby="step-title">
        <div className="pp-session-meta">
          <span>
            Rakat {rakat} of {prayer.rakat}
          </span>
          <span>
            Step {position} of {total}
          </span>
        </div>

        <div
          className="pp-progress"
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={total}
          aria-valuenow={position}
          aria-valuetext={`Rakat ${rakat}, step ${position} of ${total}`}
        >
          <span style={{ width: `${(position / total) * 100}%` }} />
        </div>

        <div className="pp-session-step" ref={stepRef}>
          <p className="pp-small-note">Rakat {rakat}</p>
          <h2 id="step-title" className="pp-step-title">
            {currentStep.title}
          </h2>
          <p className="pp-step-detail">{currentStep.detail}</p>
        </div>

        <div className="pp-session-actions">
          <button
            type="button"
            className="pp-btn pp-btn-secondary"
            onClick={handleBack}
            disabled={rakat === 1 && stepIndex === 0}
          >
            Back
          </button>
          <button type="button" className="pp-btn pp-btn-primary" onClick={handleNext}>
            {nextLabel}
          </button>
        </div>

        <p className="pp-help">
          Recitations and small details vary by school of law. Follow your teacher.
        </p>

        <p className="sr-only" role="status" aria-live="polite">
          {`Rakat ${rakat}, step ${position} of ${total}: ${currentStep.title}`}
        </p>
      </section>

      <CameraNotice open={cameraOpen} onClose={() => setCameraOpen(false)} />
    </>
  )
}
