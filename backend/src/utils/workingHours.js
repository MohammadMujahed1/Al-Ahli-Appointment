// Checks the working hours that a receptionist enters for a clinic (US-13, AC2).
const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Returns an error message, or null when every row is valid. */
module.exports = function findWorkingHoursError(workingHours) {
  if (!Array.isArray(workingHours) || workingHours.length === 0) {
    return 'Choose at least one working day';
  }
  const days = new Set();
  for (const { dayOfWeek, startTime, endTime } of workingHours) {
    if (!Number.isInteger(dayOfWeek) || dayOfWeek < 0 || dayOfWeek > 6) return 'Unknown day';
    if (days.has(dayOfWeek)) return 'Each day can be entered only once';
    if (!TIME.test(startTime) || !TIME.test(endTime)) return 'Times must look like 08:00';
    if (startTime >= endTime) return 'The start time must be before the end time';
    days.add(dayOfWeek);
  }
  return null;
};
