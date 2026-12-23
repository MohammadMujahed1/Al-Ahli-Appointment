import client from './client';

export const register = (form) => client.post('/auth/register', form).then((res) => res.data);
export const login = (form) => client.post('/auth/login', form).then((res) => res.data);
