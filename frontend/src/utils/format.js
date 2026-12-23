// Arabic names and formats used on every page.

// The hospital week starts on Saturday. Index in the array = day number from the API.
export const DAY_NAMES = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
export const WEEK_ORDER = [6, 0, 1, 2, 3, 4, 5];

export const STATUS_LABELS = {
  PENDING: 'قيد المراجعة',
  CONFIRMED: 'مؤكد',
  REJECTED: 'مرفوض',
  CANCELLED: 'ملغى',
};

// Dates are calendar days ('2026-12-27'), so they are always read and written in UTC.
const longDate = new Intl.DateTimeFormat('ar-PS-u-nu-latn', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

/** '2026-12-27' -> 'الأحد، 27 كانون الأول 2026' */
export const formatDate = (date) => longDate.format(new Date(`${date}T00:00:00Z`));

/** '14:30' -> '2:30 مساءً' */
export function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const hour12 = hours % 12 || 12;
  return `${hour12}:${String(minutes).padStart(2, '0')} ${hours < 12 ? 'صباحاً' : 'مساءً'}`;
}

/** Today's date in Hebron as 'YYYY-MM-DD', whatever the time zone of the device is. */
export const todayInHebron = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Hebron' }).format(now);

export function addDays(date, days) {
  const result = new Date(`${date}T00:00:00Z`);
  result.setUTCDate(result.getUTCDate() + days);
  return result.toISOString().slice(0, 10);
}

export const dayOfWeek = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
