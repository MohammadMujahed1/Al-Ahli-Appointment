import client from './client';

// Public
export const getClinics = ({ search, day } = {}) =>
  client.get('/clinics', { params: { search, day } }).then((res) => res.data.clinics);
export const getClinic = (clinicId) =>
  client.get(`/clinics/${clinicId}`).then((res) => res.data.clinic);

// Receptionist
export const getAllClinics = () => client.get('/admin/clinics').then((res) => res.data.clinics);
export const createClinic = (clinic) => client.post('/admin/clinics', clinic);
export const updateClinic = (clinicId, clinic) => client.put(`/admin/clinics/${clinicId}`, clinic);
export const setClinicActive = (clinicId, isActive) =>
  client.patch(`/admin/clinics/${clinicId}/status`, { isActive });
export const deleteClinic = (clinicId) => client.delete(`/admin/clinics/${clinicId}`);
