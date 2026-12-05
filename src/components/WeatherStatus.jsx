import { useWeather } from '../context/weather'
import { Icon } from './Icon'

function moodIcon(mood) {
  if (mood === 'night') return 'moon'
  if (mood === 'rain') return 'rain'
  return 'sun'
}

export function WeatherStatus() {
  const { place, weather, status, mood, refresh } = useWeather()
  const icon = moodIcon(mood)

  if (status === 'loading') {
    return (
      <div className="pp-weather" role="status">
        <Icon name={icon} size={16} />
        <span>Checking weather in {place.name}...</span>
      </div>
    )
  }

  if (status === 'error' || !weather) {
    return (
      <div className="pp-weather" role="status">
        <Icon name={icon} size={16} />
        <span>Weather unavailable. Using the time of day.</span>
        <button type="button" className="pp-weather-retry" onClick={refresh}>
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="pp-weather" role="status">
      <Icon name={icon} size={16} />
      <span>
        {place.name}, <strong>{Math.round(weather.temperature)}°C</strong>, {weather.label}
      </span>
      <button
        type="button"
        className="pp-icon-button pp-weather-refresh"
        onClick={refresh}
        aria-label="Refresh weather"
        title="Refresh weather"
      >
        <Icon name="refresh" size={16} />
      </button>
    </div>
  )
}
