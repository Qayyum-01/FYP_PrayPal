const RAD = Math.PI / 180
const DEG = 180 / Math.PI

// Standard angles (degrees below the horizon) used by most timetables.
const FAJR_ANGLE = 18
const ISHA_ANGLE = 18
const SUNRISE_ANGLE = -0.833
const ASR_SHADOW_FACTOR = 1 // Shafi'i, Maliki and Hanbali

function dayOfYear(date) {
  const start = new Date(date.getFullYear(), 0, 1)
  return Math.floor((date.getTime() - start.getTime()) / 86400000) + 1
}

/**
 * NOAA's solar position approximation. Returns the equation of time in
 * minutes and the solar declination in radians for the given date.
 */
function solarPosition(date) {
  const gamma = ((2 * Math.PI) / 365) * (dayOfYear(date) - 1 + 0.5)
  const equationOfTime =
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma))
  const declination =
    0.006918 -
    0.399912 * Math.cos(gamma) +
    0.070257 * Math.sin(gamma) -
    0.006758 * Math.cos(2 * gamma) +
    0.000907 * Math.sin(2 * gamma) -
    0.002697 * Math.cos(3 * gamma) +
    0.00148 * Math.sin(3 * gamma)

  return { equationOfTime, declination }
}

/** Hour angle in degrees for the sun at the given altitude. */
function hourAngle(altitude, latitude, declination) {
  const cosH =
    (Math.sin(altitude * RAD) - Math.sin(latitude * RAD) * Math.sin(declination)) /
    (Math.cos(latitude * RAD) * Math.cos(declination))
  if (cosH > 1 || cosH < -1) return null
  return Math.acos(cosH) * DEG
}

function atMinutes(date, minutes) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  result.setMinutes(Math.round(minutes))
  return result
}

function zonedParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour12: false,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
  const parts = Object.fromEntries(formatter.formatToParts(date).map((part) => [part.type, part.value]))
  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    hour: Number(parts.hour) % 24,
    minute: Number(parts.minute),
    second: Number(parts.second),
  }
}

function zonedOffsetMinutes(date, timeZone) {
  const parts = zonedParts(date, timeZone)
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second)
  return Math.round((asUtc - date.getTime()) / 60000)
}

/** Prayer times as minutes from local midnight for the given UTC offset. */
function prayerMinutes(date, place, timezoneOffset) {
  if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lng)) return null

  const { equationOfTime, declination } = solarPosition(date)
  const latitude = place.lat
  const longitude = place.lng
  const noon = 720 - 4 * longitude - equationOfTime + timezoneOffset
  const fajrAngle = hourAngle(-FAJR_ANGLE, latitude, declination)
  const riseAngle = hourAngle(SUNRISE_ANGLE, latitude, declination)
  const ishaAngle = hourAngle(-ISHA_ANGLE, latitude, declination)
  const asrAltitude =
    Math.atan(
      1 / (ASR_SHADOW_FACTOR + Math.tan(Math.abs(latitude - declination * DEG) * RAD)),
    ) * DEG
  const asrAngle = hourAngle(asrAltitude, latitude, declination)

  if (fajrAngle == null || riseAngle == null || ishaAngle == null || asrAngle == null) {
    return null
  }

  return {
    subuh: noon - 4 * fajrAngle,
    sunrise: noon - 4 * riseAngle,
    zuhur: noon + 1,
    asar: noon + 4 * asrAngle,
    maghrib: noon + 4 * riseAngle,
    isyak: noon + 4 * ishaAngle,
  }
}

/**
 * Approximate prayer times for a coordinate, in the browser's local time zone.
 * Returns Date objects keyed by the app's prayer ids.
 */
export function getPrayerTimes(date, place) {
  const minutes = prayerMinutes(date, place, -date.getTimezoneOffset())
  if (!minutes) return null

  return {
    subuh: atMinutes(date, minutes.subuh),
    zuhur: atMinutes(date, minutes.zuhur),
    asar: atMinutes(date, minutes.asar),
    maghrib: atMinutes(date, minutes.maghrib),
    isyak: atMinutes(date, minutes.isyak),
  }
}

const MADINAH = { lat: 24.4672, lng: 39.6111 }
const MADINAH_TIME_ZONE = 'Asia/Riyadh'

function instantAtMinutes(date, minutes, offset) {
  const parts = zonedParts(date, MADINAH_TIME_ZONE)
  const midnightUtc = Date.UTC(parts.year, parts.month - 1, parts.day)
  return new Date(midnightUtc + Math.round(minutes) * 60000 - offset * 60000)
}

/**
 * The umbrellas at Al-Masjid an-Nabawi open at sunrise and fold away as the
 * sun sets (Madinah time), closing entirely just before Maghrib. They are also
 * closed during rain or high winds, which this prototype does not model.
 */
export function getMadinahUmbrellaSchedule(date = new Date()) {
  const offset = zonedOffsetMinutes(date, MADINAH_TIME_ZONE)
  const minutes = prayerMinutes(date, MADINAH, offset)
  if (!minutes) {
    return { isOpen: true, opensAt: null, closesAt: null, timeZone: MADINAH_TIME_ZONE }
  }

  const parts = zonedParts(date, MADINAH_TIME_ZONE)
  const nowMinutes = parts.hour * 60 + parts.minute + parts.second / 60
  const openMinutes = minutes.sunrise
  const closeMinutes = minutes.maghrib

  return {
    isOpen: nowMinutes >= openMinutes && nowMinutes < closeMinutes,
    openMinutes,
    closeMinutes,
    opensAt: instantAtMinutes(date, openMinutes, offset),
    closesAt: instantAtMinutes(date, closeMinutes, offset),
    timeZone: MADINAH_TIME_ZONE,
  }
}

export function formatPrayerTime(date, timeZone) {
  if (!date) return ''
  return new Intl.DateTimeFormat(undefined, {
    hour: 'numeric',
    minute: '2-digit',
    ...(timeZone ? { timeZone } : {}),
  }).format(date)
}
