import { useState } from 'react'
import { useAuth } from '../context/auth'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTitleReveal } from '../hooks/useTitleReveal'
import { getHistory } from '../lib/storage'
import { useWeather } from '../context/weather'
import { CameraNotice } from '../components/CameraNotice'
import { Icon } from '../components/Icon'
import { PrayerList } from '../components/PrayerList'

export function PracticePage() {
  const { user } = useAuth()
  const { place } = useWeather()
  const [cameraOpen, setCameraOpen] = useState(false)
  usePageTitle('Practice · PrayPal')
  useTitleReveal()

  const records = getHistory(user.id)

  return (
    <>
      <header className="pp-page-head">
        <h1 className="pp-page-title">Practice a prayer</h1>
        <p className="pp-page-lede">
          Pick one of the five daily prayers. Each session walks you through the movements one step
          at a time.
        </p>
      </header>

      <div className="pp-notice mt-6">
        <span className="pp-icon-box">
          <Icon name="camera" size={22} />
        </span>
        <div className="pp-notice-copy">
          <p className="font-semibold">Camera guidance is not built yet.</p>
          <p>
            Practice with the written steps. You can open the camera notice to test whether this
            browser can access your camera.
          </p>
        </div>
        <button type="button" className="pp-btn pp-btn-secondary" onClick={() => setCameraOpen(true)}>
          Open camera notice
        </button>
      </div>

      <section className="mt-8" aria-labelledby="practice-list-title">
        <div className="pp-section-head">
          <h2 id="practice-list-title" className="pp-section-title">
            Five daily prayers
          </h2>
          <p className="pp-section-note">Times for {place.name}</p>
        </div>
        <PrayerList records={records} actionLabel="Start practice" />
        <p className="pp-help mt-4">
          The walkthrough covers the main movements. Recitations and small details vary by school
          of law, so follow your teacher.
        </p>
      </section>

      <CameraNotice open={cameraOpen} onClose={() => setCameraOpen(false)} />
    </>
  )
}
