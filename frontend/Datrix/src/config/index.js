// API Configuration
export const API_CONFIG = {
  // Base API URL (can be overridden by environment variables)
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  
  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login',
      REGISTER: '/auth/register',
      PROFILE: '/auth/profile',
      REFRESH_TOKEN: '/auth/refresh-token',
    },
    FILES: {
      UPLOAD: '/files/upload',
      LIST: '/files',
      DETAIL: (id) => `/files/${id}`,
      DELETE: (id) => `/files/${id}`,
    },
    ANALYTICS: {
      CHARTS: '/analytics/charts',
      CHART_DETAIL: (id) => `/analytics/charts/${id}`,
    },
  },
  
  // Request timeout in milliseconds
  TIMEOUT: 10000,
  
  // Maximum file size for uploads (5MB)
  MAX_FILE_SIZE: 5 * 1024 * 1024,
  
  // Allowed file types for upload
  ALLOWED_FILE_TYPES: [
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/csv',
  ],
};

// Application configuration
export const APP_CONFIG = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'DATRIX',
  ENV: import.meta.env.VITE_APP_ENV || 'development',
  VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  
  // Feature flags
  FEATURES: {
    DEMO_MODE: import.meta.env.VITE_FEATURE_DEMO_MODE === 'true',
    REGISTRATION: import.meta.env.VITE_FEATURE_REGISTRATION !== 'false',
    FILE_UPLOAD: import.meta.env.VITE_FEATURE_FILE_UPLOAD !== 'false',
  },
  
  // Local storage keys
  STORAGE_KEYS: {
    AUTH_TOKEN: 'auth_token',
    REFRESH_TOKEN: 'refresh_token',
    USER_DATA: 'user_data',
    THEME: 'theme_preference',
  },
  
  // Default pagination settings
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_PAGE_SIZE: 10,
    PAGE_SIZES: [5, 10, 25, 50],
  },
  
  // UI Configuration
  UI: {
    THEMES: ['light', 'dark', 'system'],
    DEFAULT_THEME: 'system',
    TRANSITION_DURATION: 300, // ms
    NOTIFICATION_DURATION: 5000, // ms
  },
};

// Export all configs as default
export default {
  ...API_CONFIG,
  ...APP_CONFIG,
};
