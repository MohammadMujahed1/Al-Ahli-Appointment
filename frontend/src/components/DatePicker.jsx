// The next 30 days as a calendar. Only the clinic's working days can be chosen (BR-05).
import {
  DAY_NAMES,
  WEEK_ORDER,
  addDays,
  dayOfWeek,
  formatDate,
  todayInHebron,
} from '../utils/format';

const DAYS_AHEAD = 30;

export default function DatePicker({ workingHours, value, error, onChange }) {
  const openDays = workingHours.map((h) => h.dayOfWeek);
  const dates = Array.from({ length: DAYS_AHEAD }, (_, i) => addDays(todayInHebron(), i + 1));
  // Empty cells before the first date, so that every date stands under its day name.
  const emptyCells = WEEK_ORDER.indexOf(dayOfWeek(dates[0]));

  return (
    <fieldset className={error ? 'calendar field-invalid' : 'calendar'}>
      <legend>التاريخ المفضل</legend>
      <div className="calendar-grid">
        {WEEK_ORDER.map((day) => (
          <span key={day} className="calendar-day" aria-hidden="true">
            {DAY_NAMES[day]}
          </span>
        ))}
        {Array.from({ length: emptyCells }, (_, i) => (
          <span key={`empty-${i}`} />
        ))}
        {dates.map((date) => (
          <button
            key={date}
            type="button"
            disabled={!openDays.includes(dayOfWeek(date))}
            aria-pressed={value === date}
            aria-label={formatDate(date)}
            onClick={() => onChange(date)}
          >
            {Number(date.slice(8))}
          </button>
        ))}
      </div>
      <p className="field-message" aria-live="polite">
        {error || (value ? formatDate(value) : 'الأيام الباهتة لا تعمل فيها العيادة.')}
      </p>
    </fieldset>
  );
}
