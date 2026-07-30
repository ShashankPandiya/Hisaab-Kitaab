import axios from 'axios';

const getAPIUrl = () => {
  const hostname = window.location.hostname;
  return `http://${hostname}:5000/api`;
};

const api = axios.create({
  baseURL: getAPIUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

// Inject Bearer Token to outgoing requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('workforce_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercept responses for global error handling (e.g. token expired)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear local storage and redirect if token is invalid or expired
      localStorage.removeItem('workforce_token');
      localStorage.removeItem('workforce_user');
      // If we are not already on the login page, trigger a reload/redirect
      if (!window.location.pathname.includes('/login')) {
        window.location.href = '/login?expired=true';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
