import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { useWeather } from '../context/weather'
import { formatPrayerTime, getPrayerTimes } from '../lib/prayerTimes'
import { PRAYERS } from '../lib/prayers'
import { formatDayHeading, formatTime, toDateKey } from '../lib/history'
import subuhPhoto from '../assets/prayers/subuh.jpg'
import zuhurPhoto from '../assets/prayers/zuhur.jpg'
import asarPhoto from '../assets/prayers/asar.jpg'
import maghribPhoto from '../assets/prayers/maghrib.jpg'
import isyakPhoto from '../assets/prayers/isyak.jpg'

const SKY_LABELS = {
  subuh: 'Before dawn',
  zuhur: 'Midday',
  asar: 'Afternoon',
  maghrib: 'Sunset',
  isyak: 'Night',
}

const PHOTOS = {
  subuh: { src: subuhPhoto, width: 736, height: 981 },
  zuhur: { src: zuhurPhoto, width: 1080, height: 1920 },
  asar: { src: asarPhoto, width: 1024, height: 1820 },
  maghrib: { src: maghribPhoto, width: 736, height: 1307 },
  isyak: { src: isyakPhoto, width: 683, height: 1024 },
}

function lastPracticedLabel(record) {
  if (!record) return 'Not practiced yet'
  if (toDateKey(record.completedAt) === toDateKey(new Date())) {
    return `Practiced today at ${formatTime(record.completedAt)}`
  }
  const heading = formatDayHeading(record.completedAt)
  return heading === 'Yesterday' ? 'Last practiced yesterday' : `Last practiced on ${heading}`
}

export function PrayerCards({ records = [] }) {
  const { place } = useWeather()
  const times = useMemo(() => getPrayerTimes(new Date(), place), [place])

  const lastRecords = new Map()
  for (const record of records) {
    if (!lastRecords.has(record.prayerId)) lastRecords.set(record.prayerId, record)
  }

  return (
    <ul className="pp-prayer-cards">
      {PRAYERS.map((prayer) => {
        const time = times?.[prayer.id]
        const photo = PHOTOS[prayer.id]
        return (
          <li key={prayer.id} className={`pp-prayer-card-item is-${prayer.id}`}>
            <Link to={`/practice/${prayer.id}`} className="pp-prayer-card">
              <span className="pp-prayer-scene" aria-hidden="true">
                <img
                  className="pp-prayer-photo"
                  src={photo.src}
                  alt=""
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                />
                <span className="pp-prayer-scrim" />
              </span>

              <span className="pp-prayer-copy">
                <span className="pp-prayer-kicker">{SKY_LABELS[prayer.id]}</span>
                <span className="pp-prayer-name font-display">{prayer.name}</span>

                <span className="pp-prayer-details">
                  <span className="pp-prayer-arabic" lang="ar" dir="rtl">
                    {prayer.arabic}
                  </span>
                  <span className="pp-prayer-facts">
                    <span>{prayer.rakat} rakat</span>
                    <span className="pp-prayer-time">
                      {time ? formatPrayerTime(time) : 'Time unavailable'}
                    </span>
                  </span>
                  <span className="pp-prayer-last">{lastPracticedLabel(lastRecords.get(prayer.id))}</span>
                  <span className="pp-prayer-cta">Let&apos;s Practice</span>
                </span>
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
