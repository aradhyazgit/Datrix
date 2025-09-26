import { apiService } from './apiService';
import { API_CONFIG } from '../config';

/**
 * Validates a file before upload
 * @param {File} file - The file to validate
 * @returns {{ isValid: boolean, error?: string }} Validation result
 */
const validateFile = (file) => {
  // Check file type
  if (!API_CONFIG.ALLOWED_FILE_TYPES.includes(file.type)) {
    return {
      isValid: false,
      error: `Invalid file type. Please upload one of: ${API_CONFIG.ALLOWED_FILE_TYPES.join(', ')}`,
    };
  }

  // Check file size
  if (file.size > API_CONFIG.MAX_FILE_SIZE) {
    const maxSizeMB = API_CONFIG.MAX_FILE_SIZE / (1024 * 1024);
    return {
      isValid: false,
      error: `File is too large. Maximum size is ${maxSizeMB}MB`,
    };
  }

  return { isValid: true };
};

/**
 * Uploads a file with progress tracking
 * @param {File} file - The file to upload
 * @param {Object} options - Upload options
 * @param {Function} options.onProgress - Progress callback (0-100)
 * @param {Object} options.metadata - Additional metadata to include with the upload
 * @returns {Promise<Object>} Upload response
 */
const uploadFile = async (file, { onProgress, metadata = {} } = {}) => {
  // Validate the file
  const validation = validateFile(file);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  // Create form data
  const formData = new FormData();
  formData.append('file', file);
  
  // Add metadata if provided
  Object.entries(metadata).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      formData.append(key, value);
    }
  });

  // Track upload progress
  const onUploadProgress = (progressEvent) => {
    if (onProgress) {
      const percentCompleted = Math.round(
        (progressEvent.loaded * 100) / progressEvent.total
      );
      onProgress(percentCompleted);
    }
  };

  try {
    const response = await apiService.uploadFile(formData, onUploadProgress);
    return response;
  } catch (error) {
    console.error('File upload failed:', error);
    throw error;
  }
};

/**
 * Converts a file to base64 string
 * @param {File} file - The file to convert
 * @returns {Promise<string>} Base64 string
 */
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = (error) => reject(error);
  });
};

/**
 * Downloads a file from a URL
 * @param {string} url - The file URL
 * @param {string} filename - The desired filename
 */
const downloadFile = (url, filename) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const fileUploader = {
  uploadFile,
  validateFile,
  fileToBase64,
  downloadFile,
  MAX_FILE_SIZE: API_CONFIG.MAX_FILE_SIZE,
  ALLOWED_FILE_TYPES: API_CONFIG.ALLOWED_FILE_TYPES,
};

export default fileUploader;
