import { Icon } from './Icon'

export function StreakStrip({ week }) {
  return (
    <ol className="pp-week" aria-label="Practice days in the last week">
      {week.map((day) => (
        <li
          key={day.key}
          className={`pp-week-day ${day.practised ? 'is-practised' : ''} ${day.isToday ? 'is-today' : ''}`}
        >
          <span className="pp-week-label" aria-hidden="true">
            {day.label.slice(0, 2)}
          </span>
          <span className="pp-week-mark" aria-hidden="true">
            {day.practised ? <Icon name="check" size={14} /> : day.dayNumber}
          </span>
          <span className="sr-only">
            {`${day.date.toLocaleDateString(undefined, { weekday: 'long' })}${day.isToday ? ', today' : ''}: `}
            {day.practised ? 'practised' : 'not practised'}
          </span>
        </li>
      ))}
    </ol>
  )
}
