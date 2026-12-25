// Small helpers that call the API the same way as the website does.
const request = require('supertest');
const app = require('../../src/app');
const { todayInHebron, addDays, dayOfWeek } = require('../../src/utils/dates');

const RECEPTIONIST = { phone: '0590000001', password: 'Reception@2026' };
const PATIENT = { phone: '0599000001', password: 'Patient@2026' };

const api = request(app);
const bearer = (token) => ({ Authorization: `Bearer ${token}` });

async function login(credentials) {
  const res = await api.post('/api/v1/auth/login').send(credentials);
  return res.body.token;
}

/** Registers a new patient and returns the token. */
async function registerPatient(phone) {
  const res = await api.post('/api/v1/auth/register').send({
    fullName: 'New Patient',
    phone,
    dateOfBirth: '2000-01-15',
    password: 'Patient2026',
  });
  return res.body.token;
}

/** The next `count` dates (from tomorrow) on which the clinic works. */
function nextWorkingDates(clinic, count) {
  const days = clinic.workingHours.map((h) => h.dayOfWeek);
  const dates = [];
  for (let i = 1; dates.length < count; i += 1) {
    const date = addDays(todayInHebron(), i);
    if (days.includes(dayOfWeek(date))) dates.push(date);
  }
  return dates;
}

module.exports = { api, bearer, login, registerPatient, nextWorkingDates, RECEPTIONIST, PATIENT };
