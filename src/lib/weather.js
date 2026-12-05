export const DEFAULT_WEATHER_PLACE = {
  name: 'Kuala Lumpur',
  lat: 3.139,
  lng: 101.6869,
}

const RAIN_CODES = new Set([
  51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99,
])

const LABELS = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Freezing drizzle',
  57: 'Freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Freezing rain',
  67: 'Freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light showers',
  81: 'Showers',
  82: 'Heavy showers',
  85: 'Snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with hail',
}

export function getLocalMood(date = new Date()) {
  const hour = date.getHours()
  return hour >= 19 || hour < 6 ? 'night' : 'clear'
}

export function weatherLabel(code) {
  return LABELS[code] ?? 'Mixed sky'
}

export function weatherMood({ isDay, code, temperature }) {
  if (!isDay) return 'night'
  if (RAIN_CODES.has(code)) return 'rain'
  if (temperature >= 30) return 'hot'
  return 'clear'
}

export async function fetchWeather(place, signal) {
  const url =
    'https://api.open-meteo.com/v1/forecast' +
    `?latitude=${encodeURIComponent(place.lat)}` +
    `&longitude=${encodeURIComponent(place.lng)}` +
    '&current=temperature_2m,weather_code,is_day' +
    '&timezone=auto'

  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error('The weather service returned an error.')

  const data = await response.json()
  const current = data?.current
  if (
    !current ||
    typeof current.temperature_2m !== 'number' ||
    typeof current.weather_code !== 'number'
  ) {
    throw new Error('The weather service returned incomplete data.')
  }

  const isDay = current.is_day === 1
  return {
    temperature: current.temperature_2m,
    code: current.weather_code,
    isDay,
    mood: weatherMood({
      isDay,
      code: current.weather_code,
      temperature: current.temperature_2m,
    }),
    label: weatherLabel(current.weather_code),
  }
}
