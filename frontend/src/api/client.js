// One Axios instance for the whole website.
import axios from 'axios';
import { getToken } from '../context/tokenStorage';

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api/v1' });

// Before every request: add "Authorization: Bearer <token>" when somebody is logged in.
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// After every response: if the token has expired, tell AuthContext to log out.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && getToken()) {
      window.dispatchEvent(new Event('session-expired'));
    }
    return Promise.reject(error);
  },
);

export default client;
