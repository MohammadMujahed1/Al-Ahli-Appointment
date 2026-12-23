'use strict';

// Sample clinics and working hours for testing. They are not the hospital's real schedule.
const LOCATION = 'قسم العيادات الخارجية - الطابق الأرضي';
const EVERY_DAY = { days: [6, 0, 1, 2, 3, 4], start: '08:00:00', end: '14:00:00' }; // Sat - Thu
const SUN_TUE_THU = { days: [0, 2, 4], start: '09:00:00', end: '13:00:00' };
const SAT_MON_WED = { days: [6, 1, 3], start: '09:00:00', end: '13:00:00' };

const CLINICS = [
  ['عيادة الباطنية', 'تشخيص ومتابعة أمراض الباطنية العامة', EVERY_DAY],
  ['عيادة الأطفال', 'متابعة صحة الأطفال وعلاج أمراضهم', EVERY_DAY],
  ['عيادة النسائية والتوليد', 'متابعة الحمل وأمراض النساء', EVERY_DAY],
  ['عيادة العظام', 'إصابات وأمراض العظام والمفاصل', EVERY_DAY],
  ['عيادة القلب', 'فحص ومتابعة أمراض القلب والشرايين', SUN_TUE_THU],
  ['عيادة الأنف والأذن والحنجرة', 'أمراض الأنف والأذن والحنجرة', SAT_MON_WED],
  ['عيادة الجلدية', 'أمراض الجلد والشعر', SUN_TUE_THU],
  ['عيادة الجراحة العامة', 'الاستشارات الجراحية والمتابعة بعد العمليات', SAT_MON_WED],
];

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert(
      'clinics',
      CLINICS.map(([name, description]) => ({
        name,
        description,
        location: LOCATION,
        is_active: true,
        created_at: now,
        updated_at: now,
      })),
    );

    // Read the generated ids back by name: they are not always 1, 2, 3 ...
    const [rows] = await queryInterface.sequelize.query('SELECT clinic_id, name FROM clinics');
    const idByName = new Map(rows.map((row) => [row.name, row.clinic_id]));

    await queryInterface.bulkInsert(
      'clinic_working_hours',
      CLINICS.flatMap(([name, , schedule]) =>
        schedule.days.map((day) => ({
          clinic_id: idByName.get(name),
          day_of_week: day,
          start_time: schedule.start,
          end_time: schedule.end,
        })),
      ),
    );
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('clinics', { name: CLINICS.map(([name]) => name) });
  },
};
