import { useState, useCallback } from 'react';
import { toast } from 'react-hot-toast';

/**
 * Custom hook for making API calls with loading and error states
 * @param {Function} apiCall - The API function to call
 * @param {Object} options - Options for the hook
 * @param {boolean} options.showSuccess - Whether to show success toast
 * @param {boolean} options.showError - Whether to show error toast
 * @param {string} options.successMessage - Custom success message
 * @param {string} options.errorMessage - Custom error message
 * @returns {[Function, { loading: boolean, error: Error | null, data: any }]}
 */
const useApi = (apiCall, options = {}) => {
  const {
    showSuccess = false,
    showError = true,
    successMessage = 'Operation completed successfully',
    errorMessage = 'An error occurred',
  } = options;

  const [state, setState] = useState({
    loading: false,
    error: null,
    data: null,
  });

  const execute = useCallback(
    async (...args) => {
      setState({ loading: true, error: null, data: null });
      
      try {
        const response = await apiCall(...args);
        
        if (showSuccess) {
          toast.success(successMessage);
        }
        
        setState({ loading: false, error: null, data: response });
        return response;
      } catch (error) {
        const errorMsg = error?.message || errorMessage;
        
        if (showError) {
          toast.error(errorMsg);
        }
        
        setState({ loading: false, error: errorMsg, data: null });
        throw error;
      }
    },
    [apiCall, errorMessage, showError, showSuccess, successMessage]
  );

  return [execute, { ...state }];
};

export default useApi;
