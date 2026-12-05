import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useWeather } from '../context/weather'
import { formatPrayerTime, getPrayerTimes } from '../lib/prayerTimes'
import { PRAYERS } from '../lib/prayers'
import { formatDayHeading, formatTime, toDateKey } from '../lib/history'

function lastPracticedLabel(record) {
  if (!record) return 'Not practiced yet'
  if (toDateKey(record.completedAt) === toDateKey(new Date())) {
    return `Practiced today at ${formatTime(record.completedAt)}`
  }
  const heading = formatDayHeading(record.completedAt)
  return heading === 'Yesterday' ? 'Last practiced yesterday' : `Last practiced on ${heading}`
}

export function PrayerList({ records = [], actionLabel = 'Practice' }) {
  const { place } = useWeather()
  const times = useMemo(() => getPrayerTimes(new Date(), place), [place])

  const lastRecords = new Map()
  for (const record of records) {
    if (!lastRecords.has(record.prayerId)) lastRecords.set(record.prayerId, record)
  }

  return (
    <ul className="pp-prayer-list">
      {PRAYERS.map((prayer) => {
        const time = times?.[prayer.id]
        return (
          <li key={prayer.id}>
            <Link to={`/practice/${prayer.id}`} className="pp-prayer-row">
              <span className="pp-prayer-main">
                <span className="pp-prayer-title">
                  <span className="font-display text-xl font-semibold">{prayer.name}</span>
                  <span lang="ar" dir="rtl" className="pp-arabic">
                    {prayer.arabic}
                  </span>
                </span>
                <span className="pp-prayer-meta">
                  {prayer.rakat} rakat
                  {time ? <span className="pp-prayer-time"> · {formatPrayerTime(time)}</span> : null}
                </span>
              </span>
              <span className="pp-prayer-side">
                <span className="pp-prayer-last">{lastPracticedLabel(lastRecords.get(prayer.id))}</span>
                <span className="pp-prayer-action">{actionLabel}</span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
