import axios from 'axios';

// Dev: Vite proxies /api to localhost:5000.
// Production: VITE_API_URL points to the deployed API, e.g.
// https://afza-clinic-api.onrender.com/api
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('afza_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    const status = err.response?.status;
    const message = err.response?.data?.message || 'Network error. Is the server running?';

    // A different account may have logged in in another tab, overwriting the token.
    // Re-sync the current user so the UI redirects instead of showing a confusing error.
    if (status === 401) {
      localStorage.removeItem('afza_token');
      window.dispatchEvent(new Event('afza:unauthorized'));
    } else if (status === 403) {
      window.dispatchEvent(new Event('afza:forbidden'));
    }

    return Promise.reject(new Error(message));
  }
);

export default api;
