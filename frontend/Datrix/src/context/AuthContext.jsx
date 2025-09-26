import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api, { authAPI } from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Clear authentication state
  const clearAuth = useCallback(() => {
    setUser(null);
    localStorage.removeItem('token');
    delete api.defaults.headers.common['Authorization'];
  }, []);

  // Initialize auth state from token in localStorage
  const initAuth = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      // Set auth header
      api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      try {
        const response = await authAPI.getProfile();
        setUser(response.data);
      } catch (apiError) {
        console.error('Profile fetch error:', apiError);
        
        // Handle 401 Unauthorized
        if (apiError.response?.status === 401) {
          clearAuth();
          toast.error('Session expired. Please log in again.');
          navigate('/login');
          return;
        }

        // Handle network/server errors
        if (apiError.message === 'Network Error' || apiError.response?.status >= 500) {
          setError('Server is currently unavailable. Using demo mode.');
          toast.error('Server is currently unavailable. Using demo mode.');
          setUser({
            id: 'demo-user',
            name: 'Demo User',
            email: 'demo@example.com',
            role: 'user',
            isDemo: true
          });
          return;
        }

        // For other errors, show the error message
        setError(apiError.response?.data?.message || 'Failed to load user profile');
        toast.error(apiError.response?.data?.message || 'Failed to load user profile');
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
      setError('Failed to initialize authentication');
      toast.error('Failed to initialize authentication');
    } finally {
      setLoading(false);
    }
  }, [clearAuth, navigate]);

  // Login function
  const login = async (email, password) => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('Attempting login with:', { email });
      
      // Add validation
      if (!email || !password) {
        throw new Error('Email and password are required');
      }
      
      let response;
      try {
        response = await authAPI.login(email, password);
        console.log('Login response:', response);
      } catch (apiError) {
        console.error('API Error:', apiError);
        const message = apiError.response?.data?.message || 
                       apiError.message || 
                       'Failed to connect to the server';
        throw new Error(message);
      }
      
      // Handle the Axios response structure (response.data contains our data)
      if (response && response.data) {
        if (response.data.token) {
          const { token, _id, name, email, role, profileimageURL } = response.data;
          const userData = { _id, name, email, role, profileimageURL };
          
          console.log('Login successful, user data:', userData);
          
          // Store token and set auth header
          localStorage.setItem('token', token);
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          
          setUser(userData);
          toast.success('Login successful!');
          return userData;
        } else if (response.data.message) {
          // Handle non-error messages from the server
          throw new Error(response.data.message);
        }
      }
      
      // If we get here, the response format is unexpected
      console.error('Unexpected response format:', response);
      throw new Error('Invalid response from server');
      
    } catch (error) {
      console.error('Login error details:', {
        name: error.name,
        message: error.message,
        response: error.response?.data,
        stack: error.stack
      });
      
      const errorMessage = error.message || 'Login failed. Please try again.';
      setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = useCallback(() => {
    clearAuth();
    toast.success('Logged out successfully');
    navigate('/login');
  }, [clearAuth, navigate]);

  // Update user data
  const updateUser = (userData) => {
    setUser(prev => ({
      ...prev,
      ...userData
    }));
  };

  // Check if user is logged in on initial load
  useEffect(() => {
    initAuth();
  }, [initAuth]);

  const value = {
    user,
    loading,
    error,
    login,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isDemoUser: user?.isDemo === true,
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Higher Order Component for protected routes
export const withAuth = (Component) => {
  return function WithAuth(props) {
    const { isAuthenticated, loading } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
      if (!loading && !isAuthenticated) {
        navigate('/login', { state: { from: props.location } });
      }
    }, [isAuthenticated, loading, navigate, props.location]);

    if (loading) {
      return (
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
        </div>
      );
    }

    return isAuthenticated ? <Component {...props} /> : null;
  };
};
