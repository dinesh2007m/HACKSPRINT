import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const apiClient = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach JWT authorization header if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor: Enterprise error handling & status code mapping
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      message: 'An unexpected network error occurred.',
      status: error.response?.status || 500,
      details: error.response?.data || null,
    };

    if (error.response) {
      switch (error.response.status) {
        case 401:
          customError.message = 'Session expired or unauthenticated. Please log in.';
          localStorage.removeItem('auth_token');
          localStorage.removeItem('auth_user');
          if (window.location.pathname.startsWith('/admin')) {
            window.location.href = '/login';
          }
          break;
        case 403:
          customError.message = 'Access denied. You do not have permission for this resource.';
          break;
        case 404:
          customError.message = 'The requested resource was not found.';
          break;
        case 422:
          customError.message = 'Validation failure on server response.';
          break;
        case 500:
          customError.message = 'Internal server error. Please try again later.';
          break;
        default:
          customError.message = error.response.data?.detail || error.response.data?.message || customError.message;
      }
    } else if (error.code === 'ECONNABORTED') {
      customError.message = 'Request timeout. Server took too long to respond.';
    } else if (error.request) {
      customError.message = 'Unable to connect to the survey service backend. Check network connection.';
    }

    return Promise.reject(customError);
  }
);
