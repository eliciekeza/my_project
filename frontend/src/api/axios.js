import axios from 'axios';

// All requests go to /api on the same host.
// Vite proxies /api → http://localhost:5000 during development.
const api = axios.create({
  baseURL: '/api',
  withCredentials: true, // needed so the session cookie is sent with every request
});

export default api;
