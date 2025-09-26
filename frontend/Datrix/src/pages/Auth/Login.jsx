import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { FiMail, FiLock, FiLogIn } from 'react-icons/fi';

const features = [
  {
    title: 'Data Visualization',
    description: 'Create beautiful charts and graphs from your Excel data with just a few clicks.',
    icon: '📊'
  },
  {
    title: 'Advanced Analytics',
    description: 'Perform complex data analysis and get valuable insights from your spreadsheets.',
    icon: '📈'
  },
  {
    title: 'Collaboration',
    description: 'Share your analyses and collaborate with your team in real-time.',
    icon: '👥'
  },
  {
    title: 'Automation',
    description: 'Automate repetitive tasks and save time with our powerful tools.',
    icon: '⚡'
  }
];

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const features = [
    {
      title: 'Data Visualization',
      description: 'Create beautiful charts and graphs from your Excel data with just a few clicks.',
      icon: '📊'
    },
    {
      title: 'Advanced Analytics',
      description: 'Perform complex data analysis and get valuable insights from your spreadsheets.',
      icon: '📈'
    },
    {
      title: 'Automated Reporting',
      description: 'Generate and schedule automated reports to keep stakeholders informed.',
      icon: '📋'
    },
    {
      title: 'Secure & Private',
      description: 'Your data is encrypted and stored securely in the cloud.',
      icon: '🔒'
    }
  ];

  // Check for success message in location state (after registration)
  useEffect(() => {
    if (location.state?.isSuccess && location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the location state to prevent showing the message again on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(formData.email, formData.password);
      // If login is successful, it will update the auth context and redirect
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      setError(err.response?.data?.message || 'An error occurred during login. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-cover bg-center bg-fixed" style={{ backgroundImage: 'url(/images/ez2.jpg)' }}>
      <div className="absolute inset-0 bg-black/30"></div>
      <div className="relative z-10 w-full flex">
        {/* Left Section - Features */}
        <div className="hidden lg:flex flex-col justify-center w-1/2 p-12 bg-gradient-to-br from-[#95b5d6]/10 to-[#6b8fb3]/10 backdrop-blur-sm text-white">
          <div className="max-w-lg mx-auto">
            <h1 className="text-4xl font-bold mb-8">Welcome to Datrix</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {features.map((feature, index) => (
                <div key={index} className="bg-white/10 backdrop-blur-sm p-6 rounded-xl border border-white/20 hover:bg-white/20 transition-colors duration-200">
                  <div className="text-3xl mb-3">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-white/80 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Section - Login Form */}
        <div className="w-full lg:w-1/2 min-h-screen flex items-center justify-center p-4">
          <div className="bg-[#3c5f80]/10 backdrop-blur-sm p-6 sm:p-8 rounded-xl shadow-xl border-2 border-white/30 w-full max-w-md">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold text-white">Sign in to your account</h2>
              {successMessage && (
                <div className="mt-2 p-2 bg-green-100/90 text-green-700 rounded text-center backdrop-blur-sm">
                  {successMessage}
                </div>
              )}
            </div>
          <div className="bg-white/10 backdrop-blur-sm py-8 px-4 sm:px-10 rounded-lg border border-white/20">
          {error && (
            <div className="mb-6 p-3 bg-red-50 text-red-700 rounded-md text-sm flex items-center">
              <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white mb-1">
                Email address
              </label>
              <div className="relative rounded-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiMail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-2 bg-white/10 text-white placeholder-white/70 border border-white/50 rounded-md focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white mb-1">
                Password
              </label>
              <div className="relative rounded-md">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FiLock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-10 py-2 bg-white/10 text-white placeholder-white/70 border border-white/50 rounded-md focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
                  placeholder="••••••••"
                />
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                  <button
                    type="button"
                    className="text-gray-400 hover:text-gray-300 focus:outline-none"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                      </svg>
                    ) : (
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className={`w-full flex justify-center py-2 px-4 rounded-md text-sm font-medium text-white bg-[#1f3750] border-2 border-white/70 hover:border-white hover:bg-[#152436] focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-transparent transition-all duration-200 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
              >
                <div className="relative w-full">
                  <span className="absolute left-0 inset-y-0 flex items-center pl-3">
                    <FiLogIn className={`h-5 w-5 text-blue-300 ${loading ? 'animate-pulse' : ''}`} />
                  </span>
                  {loading ? 'Signing in...' : 'Sign in'}
                </div>
              </button>
            </div>
          </form>

          <div className="mt-6">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300"></div>
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500 rounded-md">Or continue with</span>
              </div>
            </div>

            <div className="mt-6">
              <a
                href="/api/auth/google"
                className="w-full inline-flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white text-sm font-medium text-gray-500 hover:bg-gray-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                <span className="ml-2">Sign in with Google</span>
              </a>
            </div>
          </div>

            <div className="mt-6">
              <p className="text-center text-sm text-white">
                Don't have an account?{' '}
                <Link to="/signup" className="font-bold text-white hover:text-gray-200 hover:underline">
                  Sign up
                </Link>
              </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;