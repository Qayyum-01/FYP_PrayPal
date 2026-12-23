import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { useWeather } from '../context/weather'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTitleReveal } from '../hooks/useTitleReveal'
import { buildWeek, computeStreak } from '../lib/history'
import { getHistory } from '../lib/storage'
import { CameraNotice } from '../components/CameraNotice'
import { HomeHero } from '../components/HomeHero'
import { Icon } from '../components/Icon'
import cameraIcon from '../assets/camera-icon.jpg'
import { PrayerCards } from '../components/PrayerCards'
import { StreakFlame } from '../components/StreakFlame'
import { StreakStrip } from '../components/StreakStrip'
import { WeatherStatus } from '../components/WeatherStatus'

export function HomePage() {
  const { user } = useAuth()
  const { place } = useWeather()
  const [cameraOpen, setCameraOpen] = useState(false)
  usePageTitle('Home · PrayPal')
  useTitleReveal()

  const records = getHistory(user.id)
  const stats = computeStreak(records)
  const week = buildWeek(records)
  const firstName = user.name.split(/\s+/)[0]
  const practisedToday = week[week.length - 1]?.practised

  const streakCopy =
    stats.current === 0
      ? 'No streak yet. Complete one practice session today to start it.'
      : practisedToday
        ? `You have practiced for ${stats.current} ${stats.current === 1 ? 'day' : 'days'} in a row.`
        : 'Practice today to keep the streak going.'

  return (
    <>
      <HomeHero />

      <div className="pp-home-body">
        <header className="pp-page-head">
          <div className="pp-home-topline">
            <p className="pp-greeting">Assalamu alaikum, {firstName}</p>
            <WeatherStatus />
          </div>
          <h1 className="pp-page-title">Your practice today</h1>
          <p className="pp-page-lede">
            Choose a prayer, follow the steps, and keep a record of what you practice.
          </p>
        </header>

      <div className="mt-8 grid gap-5 xl:grid-cols-[1.4fr_0.9fr]">
        <section className="pp-streak-card" aria-labelledby="streak-title">
          <div className="pp-streak-top">
            <div>
              <h2 id="streak-title" className="pp-card-kicker">
                Current streak
              </h2>
              <p className="pp-streak-number">
                <span className="font-display">{stats.current}</span>
                <span>{stats.current === 1 ? 'day' : 'days'}</span>
              </p>
              <p className="pp-streak-copy">{streakCopy}</p>
            </div>
            <StreakFlame lit={stats.current > 0} />
          </div>

          <StreakStrip week={week} />

          <div className="pp-streak-foot">
            <Link to="/practice" className="pp-btn pp-btn-primary">
              Choose a prayer
            </Link>
            <Link to="/history" className="pp-text-link">
              See history
            </Link>
          </div>
        </section>

        <section className="pp-card pp-camera-card" aria-labelledby="camera-title">
          <img className="pp-camera-tile" src={cameraIcon} alt="" width="44" height="44" />
          <h2 id="camera-title" className="pp-card-title">
            Camera guidance
          </h2>
          <p className="pp-card-copy">
            Not built in this prototype yet. You can check whether this browser can open the camera.
          </p>
          <button type="button" className="pp-btn pp-btn-secondary" onClick={() => setCameraOpen(true)}>
            Read the camera notice
          </button>
        </section>
      </div>

      <section className="mt-10" aria-labelledby="prayer-list-title">
        <div className="pp-section-head">
          <h2 id="prayer-list-title" className="pp-section-title">
            Choose a prayer
          </h2>
          <p className="pp-section-note">Times for {place.name}</p>
        </div>
        <PrayerCards records={records} />
      </section>

      <section className="mt-10" aria-labelledby="tools-title">
        <h2 id="tools-title" className="pp-section-title">
          Tools
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Link to="/qiblah" className="pp-tool-link">
            <span className="pp-icon-box">
              <Icon name="qiblah" size={22} />
            </span>
            <span>
              <span className="pp-tool-title">Qiblah finder</span>
              <span className="pp-tool-copy">See the direction from your location.</span>
            </span>
          </Link>
          <Link to="/ask" className="pp-tool-link">
            <span className="pp-icon-box">
              <Icon name="ask" size={22} />
            </span>
            <span>
              <span className="pp-tool-title">Ask about salah</span>
              <span className="pp-tool-copy">Get a short answer from the built-in guide.</span>
            </span>
          </Link>
        </div>
      </section>

        <CameraNotice open={cameraOpen} onClose={() => setCameraOpen(false)} />
      </div>
    </>
  )
}
