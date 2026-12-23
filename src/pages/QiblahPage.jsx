import { useState } from 'react'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTitleReveal } from '../hooks/useTitleReveal'
import { CITIES, distanceToKaaba, qiblahBearing } from '../lib/qiblah'
import { PLACE_EVENT, savePlace } from '../lib/storage'
import { Icon } from '../components/Icon'

const DEFAULT_CITY = CITIES[0]

export function QiblahPage() {
  const [cityId, setCityId] = useState(DEFAULT_CITY.id)
  const [place, setPlace] = useState({
    lat: DEFAULT_CITY.lat,
    lng: DEFAULT_CITY.lng,
    label: DEFAULT_CITY.name,
    source: 'city',
  })
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')
  usePageTitle('Qiblah · PrayPal')
  useTitleReveal()

  const bearing = qiblahBearing(place.lat, place.lng)
  const distance = distanceToKaaba(place.lat, place.lng)

  const ticks = Array.from({ length: 24 }, (_, index) => {
    const angle = (index * 15 * Math.PI) / 180
    const inner = index % 6 === 0 ? 88 : 97
    return {
      key: index,
      x1: 120 + Math.sin(angle) * inner,
      y1: 120 - Math.cos(angle) * inner,
      x2: 120 + Math.sin(angle) * 104,
      y2: 120 - Math.cos(angle) * 104,
      major: index % 6 === 0,
    }
  })

  const handleCityChange = (event) => {
    const city = CITIES.find((item) => item.id === event.target.value)
    if (!city) return
    setCityId(city.id)
    setPlace({ lat: city.lat, lng: city.lng, label: city.name, source: 'city' })
    savePlace({ name: city.name, lat: city.lat, lng: city.lng })
    window.dispatchEvent(new Event(PLACE_EVENT))
    setStatus('idle')
    setError('')
  }

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setStatus('error')
      setError('This browser cannot share a location. Choose a city instead.')
      return
    }

    setStatus('loading')
    setError('')

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setPlace({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          label: 'Your location',
          source: 'device',
        })
        savePlace({
          name: 'Your location',
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        })
        window.dispatchEvent(new Event(PLACE_EVENT))
        setCityId('')
        setStatus('idle')
      },
      (geoError) => {
        setStatus('error')
        setError(
          geoError.code === geoError.PERMISSION_DENIED
            ? 'Location access was not granted. Choose a city instead, or allow location in your browser settings.'
            : 'Your location could not be found. Choose a city instead.',
        )
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    )
  }

  return (
    <>
      <header className="pp-page-head">
        <h1 className="pp-page-title">Qiblah direction</h1>
        <p className="pp-page-lede">
          The lime needle shows the qiblah from true north for the location below. Use a physical
          compass or your phone compass app to align yourself.
        </p>
      </header>

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <section className="pp-compass-card" aria-labelledby="compass-title">
          <h2 id="compass-title" className="pp-card-title">
            {place.label}
          </h2>
          <div className="pp-compass-wrap">
            <svg
              viewBox="0 0 240 240"
              className="pp-compass"
              role="img"
              aria-label={`Compass showing the qiblah at ${bearing.toFixed(0)} degrees from true north`}
            >
              <circle cx="120" cy="120" r="104" className="pp-compass-face" />
              {ticks.map((tick) => (
                <line
                  key={tick.key}
                  x1={tick.x1}
                  y1={tick.y1}
                  x2={tick.x2}
                  y2={tick.y2}
                  className={tick.major ? 'pp-compass-tick is-major' : 'pp-compass-tick'}
                />
              ))}
              <text x="120" y="30" textAnchor="middle" className="pp-compass-cardinal">
                N
              </text>
              <text x="210" y="124" textAnchor="middle" className="pp-compass-cardinal">
                E
              </text>
              <text x="120" y="222" textAnchor="middle" className="pp-compass-cardinal">
                S
              </text>
              <text x="30" y="124" textAnchor="middle" className="pp-compass-cardinal">
                W
              </text>
              <g className="pp-needle" transform={`rotate(${bearing} 120 120)`}>
                <line x1="120" y1="120" x2="120" y2="44" className="pp-needle-line" />
                <path d="M120 28l9 18h-18z" className="pp-needle-head" />
              </g>
              <circle cx="120" cy="120" r="6" className="pp-compass-hub" />
            </svg>
          </div>
          <div className="pp-qiblah-readout">
            <div>
              <p className="pp-small-note">Bearing</p>
              <p className="font-display text-3xl font-semibold text-ocean-deep">{bearing.toFixed(1)}°</p>
              <p className="pp-help">from true north</p>
            </div>
            <div>
              <p className="pp-small-note">Distance</p>
              <p className="font-display text-3xl font-semibold">
                {Math.round(distance).toLocaleString()} km
              </p>
              <p className="pp-help">to the Kaaba</p>
            </div>
          </div>
        </section>

        <section className="pp-card" aria-labelledby="location-title">
          <h2 id="location-title" className="pp-card-title">
            Set your location
          </h2>
          <p className="pp-card-copy">
            Current location: {place.label}. The bearing is calculated from these coordinates.
          </p>

          <div className="pp-location-controls">
            <button
              type="button"
              className="pp-btn pp-btn-primary"
              onClick={useMyLocation}
              disabled={status === 'loading'}
            >
              <Icon name="location" size={18} />
              {status === 'loading' ? 'Finding your location...' : 'Use my location'}
            </button>

            <div className="pp-field-inline">
              <label htmlFor="qiblah-city" className="pp-label">
                Or choose a city
              </label>
              <select
                id="qiblah-city"
                className="pp-select"
                value={cityId}
                onChange={handleCityChange}
              >
                {place.source === 'device' && <option value="">Your location</option>}
                {CITIES.map((city) => (
                  <option key={city.id} value={city.id}>
                    {city.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {status === 'error' && (
            <p className="pp-status pp-status-alert mt-4" role="alert">
              {error}
            </p>
          )}

          <div className="pp-qiblah-guide">
            <h3 className="pp-small-note">How to use this bearing</h3>
            <ul className="pp-guide-list">
              <li>Hold a compass flat, away from metal and magnets.</li>
              <li>Find true north, then turn clockwise by the bearing shown on the left.</li>
              <li>If you are unsure, ask someone at your local mosque to show you the direction.</li>
            </ul>
          </div>

          <p className="pp-help mt-4">
            Phone compasses read magnetic north. The difference from true north depends on where
            you are, so confirm the direction with your local mosque when you can.
          </p>
        </section>
      </div>
    </>
  )
}
