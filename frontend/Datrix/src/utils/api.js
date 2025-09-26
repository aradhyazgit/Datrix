import axios from 'axios';

// Use environment variable with fallback
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Create axios instance with default config
const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle network errors
    if (error.code === 'ECONNABORTED') {
      console.error('Request timeout. Please check your connection.');
      return Promise.reject(new Error('Request timeout. Please try again.'));
    }

    // Handle server errors
    if (error.response) {
      const { status } = error.response;
      
      // Handle 401 Unauthorized
      if (status === 401) {
        // Clear auth data and redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
        return Promise.reject(new Error('Session expired. Please log in again.'));
      }

      // Handle other errors
      const errorMessage = error.response.data?.message || 'An error occurred';
      return Promise.reject(new Error(errorMessage));
    }

    // Handle other errors
    return Promise.reject(error);
  }
);

// API endpoints
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (userData) => api.put('/auth/profile', userData),
  refreshToken: () => api.post('/auth/refresh-token'),
};

// File upload API
export const fileAPI = {
  upload: (formData) => {
    const config = {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    };
    return api.post('/files/upload', formData, config);
  },
  getFiles: () => api.get('/files'),
  deleteFile: (fileId) => api.delete(`/files/${fileId}`),
};

// Analytics API
export const analyticsAPI = {
  getCharts: () => api.get('/analytics/charts'),
  createChart: (chartData) => api.post('/analytics/charts', chartData),
  updateChart: (id, chartData) => api.put(`/analytics/charts/${id}`, chartData),
  deleteChart: (id) => api.delete(`/analytics/charts/${id}`),
};

export default api;
