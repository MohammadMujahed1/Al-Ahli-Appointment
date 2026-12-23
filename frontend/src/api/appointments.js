import client from './client';

// Patient
export const submitRequest = (form) => client.post('/appointments', form).then((res) => res.data);
export const getMyRequests = () =>
  client.get('/appointments/mine').then((res) => res.data.requests);
export const getRequest = (requestNumber) =>
  client.get(`/appointments/${requestNumber}`).then((res) => res.data.request);
export const cancelRequest = (requestNumber) =>
  client.patch(`/appointments/${requestNumber}/cancel`);

// Receptionist
export const getRequestsPage = (filters) =>
  client.get('/admin/appointments', { params: filters }).then((res) => res.data);
export const confirmRequest = (requestNumber, form) =>
  client.patch(`/admin/appointments/${requestNumber}/confirm`, form);
export const rejectRequest = (requestNumber, reason) =>
  client.patch(`/admin/appointments/${requestNumber}/reject`, { reason });
