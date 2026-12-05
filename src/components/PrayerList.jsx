import { Link } from 'react-router-dom'
import { PRAYERS } from '../lib/prayers'
import { formatDayHeading, formatTime, toDateKey } from '../lib/history'

function lastPractisedLabel(record) {
  if (!record) return 'Not practised yet'
  if (toDateKey(record.completedAt) === toDateKey(new Date())) {
    return `Practised today at ${formatTime(record.completedAt)}`
  }
  const heading = formatDayHeading(record.completedAt)
  return heading === 'Yesterday' ? 'Last practised yesterday' : `Last practised on ${heading}`
}

export function PrayerList({ records = [], actionLabel = 'Practise', showWindow = false }) {
  const lastRecords = new Map()
  for (const record of records) {
    if (!lastRecords.has(record.prayerId)) lastRecords.set(record.prayerId, record)
  }

  return (
    <ul className="pp-prayer-list">
      {PRAYERS.map((prayer) => (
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
                {showWindow ? `, ${prayer.window.toLowerCase()}` : ''}
              </span>
            </span>
            <span className="pp-prayer-side">
              <span className="pp-prayer-last">{lastPractisedLabel(lastRecords.get(prayer.id))}</span>
              <span className="pp-prayer-action">{actionLabel}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
