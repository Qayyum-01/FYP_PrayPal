import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth'
import { usePageTitle } from '../hooks/usePageTitle'
import { useTitleReveal } from '../hooks/useTitleReveal'
import {
  buildWeek,
  computeStreak,
  formatDayHeading,
  formatDuration,
  formatTime,
} from '../lib/history'
import { getPrayer, PRAYERS } from '../lib/prayers'
import { getHistory } from '../lib/storage'
import { Icon } from '../components/Icon'
import { StreakStrip } from '../components/StreakStrip'

function groupByDay(records) {
  const groups = []
  for (const record of records) {
    const heading = formatDayHeading(record.completedAt)
    const previous = groups[groups.length - 1]
    if (previous?.heading === heading) {
      previous.records.push(record)
    } else {
      groups.push({ heading, records: [record] })
    }
  }
  return groups
}

export function HistoryPage() {
  const { user } = useAuth()
  const [filter, setFilter] = useState('all')
  usePageTitle('History · PrayPal')
  useTitleReveal()

  const records = getHistory(user.id)
  const stats = computeStreak(records)
  const week = buildWeek(records)
  const filtered = filter === 'all' ? records : records.filter((record) => record.prayerId === filter)
  const groups = groupByDay(filtered)
  const filteredPrayer = filter === 'all' ? null : getPrayer(filter)
  const daysThisWeek = week.filter((day) => day.practised).length

  return (
    <>
      <header className="pp-page-head">
        <h1 className="pp-page-title">Practice history</h1>
        <p className="pp-page-lede">
          Every completed practice session is saved in this browser. The streak counts days with at
          least one session.
        </p>
      </header>

      {records.length === 0 ? (
        <section className="pp-empty mt-8" aria-labelledby="history-empty-title">
          <span className="pp-icon-box">
            <Icon name="history" size={22} />
          </span>
          <h2 id="history-empty-title" className="pp-card-title">
            No practice sessions yet
          </h2>
          <p className="pp-card-copy">
            Choose a prayer and complete the walkthrough. Your first session will appear here and
            start your streak.
          </p>
          <Link to="/practice" className="pp-btn pp-btn-primary">
            Choose a prayer
          </Link>
        </section>
      ) : (
        <>
          <div className="mt-8 grid gap-5 lg:grid-cols-[1fr_1.1fr]">
            <section className="pp-stats-card" aria-labelledby="stats-title">
              <h2 id="stats-title" className="pp-card-title">
                Your record
              </h2>
              <dl className="pp-stats">
                <div>
                  <dt>Current streak</dt>
                  <dd className={stats.current > 0 ? 'is-current' : undefined}>
                    {stats.current}
                    {stats.current > 0 && <Icon name="flame" size={18} />}
                  </dd>
                </div>
                <div>
                  <dt>Longest streak</dt>
                  <dd>{stats.longest}</dd>
                </div>
                <div>
                  <dt>Sessions</dt>
                  <dd>{stats.totalSessions}</dd>
                </div>
              </dl>
            </section>

            <section className="pp-card" aria-labelledby="week-title">
              <h2 id="week-title" className="pp-card-title">
                Last 7 days
              </h2>
              <p className="pp-card-copy">
                {daysThisWeek === 0
                  ? 'No sessions in the last seven days. Your next session will mark today.'
                  : `${daysThisWeek} of the last 7 days ${daysThisWeek === 1 ? 'has' : 'have'} a practice session.`}
              </p>
              <StreakStrip week={week} />
            </section>
          </div>

          <section className="mt-10" aria-labelledby="sessions-title">
            <div className="pp-section-head pp-section-head-wrap">
              <h2 id="sessions-title" className="pp-section-title">
                Sessions
              </h2>
              <div className="pp-field-inline">
                <label htmlFor="history-filter" className="pp-label">
                  Show
                </label>
                <select
                  id="history-filter"
                  className="pp-select"
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                >
                  <option value="all">All prayers</option>
                  {PRAYERS.map((prayer) => (
                    <option key={prayer.id} value={prayer.id}>
                      {prayer.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="pp-card mt-4">
                <p className="font-semibold">
                  {filteredPrayer ? `No ${filteredPrayer.name} sessions yet.` : 'No sessions to show.'}
                </p>
                <p className="pp-card-copy">
                  {filteredPrayer
                    ? `Complete a ${filteredPrayer.name} practice session to add it here.`
                    : 'Choose a prayer to begin.'}
                </p>
                {filter !== 'all' && (
                  <button type="button" className="pp-btn pp-btn-secondary mt-4" onClick={() => setFilter('all')}>
                    Show all prayers
                  </button>
                )}
              </div>
            ) : (
              <div className="mt-4 space-y-6">
                {groups.map((group) => (
                  <div key={group.heading}>
                    <h3 className="pp-day-heading">{group.heading}</h3>
                    <ul className="pp-history-list">
                      {group.records.map((record) => {
                        const prayer = getPrayer(record.prayerId)
                        return (
                          <li key={record.id} className="pp-history-row">
                            <span>
                              <span className="font-display text-lg font-semibold">
                                {prayer?.name ?? 'Practice'}
                              </span>
                              <span className="pp-history-meta">
                                {prayer ? `${prayer.rakat} rakat` : 'Recorded session'}
                              </span>
                            </span>
                            <span className="pp-history-side">
                              <time dateTime={record.completedAt}>{formatTime(record.completedAt)}</time>
                              <span>{formatDuration(record.durationSec)}</span>
                            </span>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}
