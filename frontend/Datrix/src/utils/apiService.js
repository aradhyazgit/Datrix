import axios from 'axios';
import { API_CONFIG } from '../config';
import { toast } from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

// Create axios instance with default config
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL + '/api',
  timeout: API_CONFIG.TIMEOUT,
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

// Response interceptor for handling errors and refreshing tokens
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    // Handle network errors
    if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please check your connection.');
      return Promise.reject(new Error('Request timeout. Please try again.'));
    }

    // Handle 401 Unauthorized (token expired)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        // Try to refresh the token
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post(
            `${API_CONFIG.BASE_URL}/api/auth/refresh-token`,
            { refreshToken }
          );
          
          const { token, refreshToken: newRefreshToken } = response.data;
          
          // Update tokens in storage
          localStorage.setItem('token', token);
          if (newRefreshToken) {
            localStorage.setItem('refreshToken', newRefreshToken);
          }
          
          // Update the auth header and retry the original request
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // If refresh fails, clear auth and redirect to login
        localStorage.removeItem('token');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(new Error('Session expired. Please log in again.'));
      }
    }
    
    // Handle other errors
    if (error.response) {
      const { status, data } = error.response;
      let errorMessage = data?.message || 'An error occurred';
      
      // Handle specific error statuses
      switch (status) {
        case 400:
          errorMessage = data?.message || 'Invalid request';
          break;
        case 403:
          errorMessage = 'You do not have permission to perform this action';
          break;
        case 404:
          errorMessage = 'The requested resource was not found';
          break;
        case 500:
          errorMessage = 'Internal server error. Please try again later.';
          break;
        default:
          break;
      }
      
      // Show error toast for non-401 errors
      if (status !== 401) {
        toast.error(errorMessage);
      }
      
      return Promise.reject(new Error(errorMessage));
    }
    
    return Promise.reject(error);
  }
);

// API service methods
export const apiService = {
  // Auth methods
  login: async (email, password) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.AUTH.LOGIN, { email, password });
    return response.data;
  },
  
  register: async (userData) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.AUTH.REGISTER, userData);
    return response.data;
  },
  
  getProfile: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.AUTH.PROFILE);
    return response.data;
  },
  
  updateProfile: async (userData) => {
    const response = await api.put(API_CONFIG.ENDPOINTS.AUTH.PROFILE, userData);
    return response.data;
  },
  
  // File methods
  uploadFile: async (formData, onUploadProgress) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.FILES.UPLOAD, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress,
    });
    return response.data;
  },
  
  getFiles: async (params = {}) => {
    const response = await api.get(API_CONFIG.ENDPOINTS.FILES.LIST, { params });
    return response.data;
  },
  
  deleteFile: async (fileId) => {
    const response = await api.delete(API_CONFIG.ENDPOINTS.FILES.DELETE(fileId));
    return response.data;
  },
  
  // Analytics methods
  getCharts: async () => {
    const response = await api.get(API_CONFIG.ENDPOINTS.ANALYTICS.CHARTS);
    return response.data;
  },
  
  createChart: async (chartData) => {
    const response = await api.post(API_CONFIG.ENDPOINTS.ANALYTICS.CHARTS, chartData);
    return response.data;
  },
  
  updateChart: async (id, chartData) => {
    const response = await api.put(API_CONFIG.ENDPOINTS.ANALYTICS.CHART_DETAIL(id), chartData);
    return response.data;
  },
  
  deleteChart: async (id) => {
    const response = await api.delete(API_CONFIG.ENDPOINTS.ANALYTICS.CHART_DETAIL(id));
    return response.data;
  },
};

export default api;
