import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';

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

const SignUp = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords don't match");
    }

    setError('');
    setLoading(true);

    try {
      const { confirmPassword, ...userData } = formData;
      
      const response = await api.authAPI.register(userData);
      
      if (response.data) {
        // Redirect to login page after successful registration
        navigate('/login', { 
          state: { 
            message: 'Registration successful! Please log in.',
            isSuccess: true 
          } 
        });
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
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

        {/* Right Section - Sign Up Form */}
        <div className="w-full lg:w-1/2 min-h-screen flex items-center justify-center p-4">
          <div className="bg-transparent p-6 sm:p-8 rounded-xl shadow-xl border-2 border-white/30 w-full max-w-md">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-extrabold text-white">Create your account</h2>
              <p className="mt-2 text-sm text-white/80">
                Already have an account?{' '}
                <Link to="/login" className="font-bold text-white hover:underline">
                  Sign in
                </Link>
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3 bg-red-900/70 text-red-100 rounded text-center backdrop-blur-sm">
                {error}
              </div>
            )}

            <form className="space-y-6" onSubmit={handleSubmit}>
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-white mb-1">
                  Full Name
                </label>
                <div className="relative rounded-md">
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    value={formData.name}
                    onChange={handleChange}
                    className="block w-full pl-3 pr-3 py-2 bg-white/10 text-white placeholder-white/70 border border-white/50 rounded-md focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="email-address" className="block text-sm font-medium text-white mb-1">
                  Email address
                </label>
                <div className="relative rounded-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    id="email-address"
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
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                    </svg>
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2 bg-white/10 text-white placeholder-white/70 border border-white/50 rounded-md focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="confirm-password" className="block text-sm font-medium text-white mb-1">
                  Confirm Password
                </label>
                <div className="relative rounded-md">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <input
                    id="confirm-password"
                    name="confirmPassword"
                    type="password"
                    required
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="block w-full pl-10 pr-3 py-2 bg-white/10 text-white placeholder-white/70 border border-white/50 rounded-md focus:outline-none focus:ring-2 focus:ring-white focus:border-transparent"
                    placeholder="••••••••"
                  />
                </div>
              </div>

<div>
                <button
                  type="submit"
                  disabled={loading}
                  className={`w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-[#1f3750] border-2 border-white/70 hover:bg-[#152436] hover:border-white focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${loading ? 'opacity-75 cursor-not-allowed' : ''}`}
                >
                  {loading ? 'Creating account...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignUp;