import { createContext, useContext } from 'react'

export const WeatherContext = createContext(null)

export function useWeather() {
  const value = useContext(WeatherContext)
  if (!value) throw new Error('useWeather must be used inside WeatherProvider')
  return value
}
