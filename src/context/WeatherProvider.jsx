import { useEffect, useState } from 'react'
import { WeatherContext } from './weather'
import { DEFAULT_WEATHER_PLACE, fetchWeather, getLocalMood } from '../lib/weather'
import { getSavedPlace, PLACE_EVENT } from '../lib/storage'

const INITIAL_MOOD = getLocalMood()

export function WeatherProvider({ children }) {
  const [place, setPlace] = useState(() => getSavedPlace() ?? DEFAULT_WEATHER_PLACE)
  const [weather, setWeather] = useState(null)
  const [status, setStatus] = useState('loading')
  const [fallbackMood, setFallbackMood] = useState(INITIAL_MOOD)
  const [requestKey, setRequestKey] = useState(0)
  const mood = weather?.mood ?? fallbackMood

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timeout = setTimeout(() => controller.abort(), 5000)

    fetchWeather(place, controller.signal)
      .then((result) => {
        if (!active) return
        setWeather(result)
        setStatus('ready')
      })
      .catch(() => {
        if (!active) return
        setWeather(null)
        setFallbackMood(getLocalMood())
        setStatus('error')
      })
      .finally(() => clearTimeout(timeout))

    return () => {
      active = false
      clearTimeout(timeout)
      controller.abort()
    }
  }, [place, requestKey])

  useEffect(() => {
    const handlePlaceChange = () => {
      setPlace(getSavedPlace() ?? DEFAULT_WEATHER_PLACE)
      setStatus('loading')
      setRequestKey((key) => key + 1)
    }

    window.addEventListener(PLACE_EVENT, handlePlaceChange)
    return () => window.removeEventListener(PLACE_EVENT, handlePlaceChange)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.weather = mood

    const colors = {
      clear: '#102C40',
      hot: '#102C40',
      rain: '#0B2537',
      night: '#071A29',
    }
    document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
      meta.removeAttribute('media')
      meta.setAttribute('content', colors[mood] ?? '#102C40')
    })
  }, [mood])

  const refresh = () => {
    setPlace(getSavedPlace() ?? DEFAULT_WEATHER_PLACE)
    setStatus('loading')
    setRequestKey((key) => key + 1)
  }

  return (
    <WeatherContext.Provider value={{ place, weather, status, mood, refresh }}>
      {children}
    </WeatherContext.Provider>
  )
}
