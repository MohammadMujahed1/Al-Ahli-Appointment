// MySQL returns TIME values as '08:00:00'; the website only needs '08:00'.
const toHourMinute = (time) => time.slice(0, 5);

module.exports = function toClinicDto(clinic) {
  return {
    clinicId: clinic.clinicId,
    name: clinic.name,
    description: clinic.description,
    location: clinic.location,
    isActive: clinic.isActive,
    workingHours: clinic.workingHours.map(({ dayOfWeek, startTime, endTime }) => ({
      dayOfWeek,
      startTime: toHourMinute(startTime),
      endTime: toHourMinute(endTime),
    })),
  };
};
