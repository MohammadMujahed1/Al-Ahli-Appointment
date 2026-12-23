// The week from Saturday to Friday with the clinic's working days filled in.
import { DAY_NAMES, WEEK_ORDER } from '../utils/format';

export default function WeekStrip({ workingHours }) {
  const openDays = workingHours.map((h) => h.dayOfWeek);
  return (
    <ul className="week-strip" aria-label="أيام العمل">
      {WEEK_ORDER.map((day) => {
        const isOpen = openDays.includes(day);
        return (
          <li key={day} className={isOpen ? 'open' : undefined}>
            {DAY_NAMES[day]}
            {!isOpen && <span className="visually-hidden"> مغلق</span>}
          </li>
        );
      })}
    </ul>
  );
}
