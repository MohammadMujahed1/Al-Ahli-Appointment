// Calendar dates are handled as 'YYYY-MM-DD' text, so no time zone can shift them.
const HOSPITAL_TIME_ZONE = 'Asia/Hebron';

/** Today's date in Hebron, even when the server runs in UTC (as on Vercel). */
function todayInHebron(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: HOSPITAL_TIME_ZONE }).format(now);
}

/** addDays('2026-12-30', 3) -> '2027-01-02' */
function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

/** yearsBefore('2026-12-28', 16) -> '2010-12-28' */
function yearsBefore(date, years) {
  return `${Number(date.slice(0, 4)) - years}${date.slice(4)}`;
}

/** 0 = Sunday ... 6 = Saturday, the same numbering as clinic_working_hours.day_of_week */
function dayOfWeek(date) {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

module.exports = { todayInHebron, addDays, yearsBefore, dayOfWeek };
