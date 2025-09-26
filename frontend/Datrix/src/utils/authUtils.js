import { API_CONFIG } from '../config';
import { toast } from 'react-hot-toast';

/**
 * Checks if the user is authenticated
 * @returns {boolean} True if user is authenticated
 */
export const isAuthenticated = () => {
  return !!localStorage.getItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
};

/**
 * Stores authentication data in local storage
 * @param {Object} authData - Authentication data
 * @param {string} authData.token - Access token
 * @param {string} [authData.refreshToken] - Refresh token
 * @param {Object} [authData.user] - User data
 */
export const setAuthData = ({ token, refreshToken, user }) => {
  if (token) {
    localStorage.setItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
  }
  
  if (refreshToken) {
    localStorage.setItem(API_CONFIG.STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
  }
  
  if (user) {
    localStorage.setItem(API_CONFIG.STORAGE_KEYS.USER_DATA, JSON.stringify(user));
  }
};

/**
 * Clears authentication data from local storage
 */
export const clearAuthData = () => {
  localStorage.removeItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  localStorage.removeItem(API_CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
  localStorage.removeItem(API_CONFIG.STORAGE_KEYS.USER_DATA);
};

/**
 * Gets the stored user data
 * @returns {Object|null} User data or null if not found
 */
export const getUserData = () => {
  const userData = localStorage.getItem(API_CONFIG.STORAGE_KEYS.USER_DATA);
  return userData ? JSON.parse(userData) : null;
};

/**
 * Gets the stored access token
 * @returns {string|null} Access token or null if not found
 */
export const getAccessToken = () => {
  return localStorage.getItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN);
};

/**
 * Handles API errors and shows appropriate messages
 * @param {Error} error - The error object
 * @param {Object} options - Error handling options
 * @param {boolean} [options.showToast=true] - Whether to show error toast
 * @param {string} [options.defaultMessage='An error occurred'] - Default error message
 * @returns {string} Error message
 */
export const handleApiError = (error, { showToast = true, defaultMessage = 'An error occurred' } = {}) => {
  let errorMessage = defaultMessage;
  
  if (error.response) {
    // Server responded with an error status (4xx, 5xx)
    const { status, data } = error.response;
    
    switch (status) {
      case 400:
        errorMessage = data?.message || 'Invalid request';
        break;
      case 401:
        errorMessage = 'Your session has expired. Please log in again.';
        clearAuthData();
        window.location.href = '/login';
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
        errorMessage = data?.message || defaultMessage;
    }
  } else if (error.request) {
    // Request was made but no response received
    errorMessage = 'No response from server. Please check your connection.';
  } else {
    // Something else happened
    errorMessage = error.message || defaultMessage;
  }
  
  if (showToast) {
    toast.error(errorMessage);
  }
  
  return errorMessage;
};

/**
 * Checks if the current user has the required role
 * @param {string|string[]} requiredRole - Required role(s)
 * @param {Object} [user] - User object (defaults to current user)
 * @returns {boolean} True if user has the required role
 */
export const hasRole = (requiredRole, user = getUserData()) => {
  if (!user) return false;
  
  const userRoles = Array.isArray(user.roles) ? user.roles : [user.role];
  const requiredRoles = Array.isArray(requiredRole) ? requiredRole : [requiredRole];
  
  return requiredRoles.some(role => userRoles.includes(role));
};

/**
 * Checks if the current user has any of the required permissions
 * @param {string|string[]} requiredPermission - Required permission(s)
 * @param {Object} [user] - User object (defaults to current user)
 * @returns {boolean} True if user has any of the required permissions
 */
export const hasPermission = (requiredPermission, user = getUserData()) => {
  if (!user) return false;
  
  const userPermissions = Array.isArray(user.permissions) ? user.permissions : [];
  const requiredPermissions = Array.isArray(requiredPermission) 
    ? requiredPermission 
    : [requiredPermission];
  
  return requiredPermissions.some(permission => 
    userPermissions.includes(permission) || 
    userPermissions.includes('*') // Wildcard permission
  );
};

/**
 * Redirects to login page with a return URL
 * @param {string} [returnUrl] - The URL to return to after login
 */
export const redirectToLogin = (returnUrl) => {
  const loginUrl = '/login' + (returnUrl ? `?returnUrl=${encodeURIComponent(returnUrl)}` : '');
  window.location.href = loginUrl;
};

/**
 * Handles token refresh
 * @returns {Promise<string|null>} New access token or null if refresh failed
 */
export const refreshToken = async () => {
  const refreshToken = localStorage.getItem(API_CONFIG.STORAGE_KEYS.REFRESH_TOKEN);
  if (!refreshToken) {
    return null;
  }
  
  try {
    const response = await fetch(`${API_CONFIG.BASE_URL}/api/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });
    
    if (!response.ok) {
      throw new Error('Failed to refresh token');
    }
    
    const { token, refreshToken: newRefreshToken } = await response.json();
    
    // Update tokens in storage
    localStorage.setItem(API_CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
    if (newRefreshToken) {
      localStorage.setItem(API_CONFIG.STORAGE_KEYS.REFRESH_TOKEN, newRefreshToken);
    }
    
    return token;
  } catch (error) {
    console.error('Token refresh failed:', error);
    clearAuthData();
    return null;
  }
};
