import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';

const Dashboard = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  // If there's no user and we're not loading, redirect to login
  if (!user) {
    return null; // The useEffect will handle the redirect
  }

  return (
    <div className="relative min-h-screen">
      {/* Background Image */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundColor: '#1f3750',
          backgroundImage: `url('/images/ez1.jpg')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
          backgroundBlendMode: 'overlay',
          opacity: 0.9
        }}
      />
      
      {/* Content Overlay */}
      <div className="relative z-10 flex flex-col h-screen">
        <header className="bg-gradient-to-r from-[#3c5f80]/90 to-[#2e4a66]/90 shadow-lg text-white">
          <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-10 py-4 flex justify-between items-center">
            <div className="flex items-center space-x-10">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-white/20 blur-sm rounded-full -z-10"></div>
                  <div className="p-px rounded-full bg-gradient-to-r from-[#0e2842] to-[#0e2842]">
                    <img 
                      src="/images/logo.png" 
                      alt="Datrix Logo" 
                      className="h-9 w-auto rounded-full border border-[#0e2842]"
                    />
                  </div>
                </div>
                <h1 className="text-3xl font-bold relative inline-block">
                  <span className="relative z-10 bg-gradient-to-r from-[#0e2842] to-[#0e2842] bg-clip-text text-transparent [text-shadow:0_0_1px_#0e2842,0_0_1px_#0e2842,0_0_1px_#0e2842,0_0_1px_#0e2842]">Datrix</span>
                  <span className="absolute inset-0 bg-white/20 blur-sm -z-0 rounded-md"></span>
                </h1>
              </div>
              <div className="hidden md:block border-l border-white/20 h-10"></div>
              <div className="hidden md:block">
                <p className="text-sm text-gray-200 font-medium">Welcome back,</p>
                <p className="text-base font-semibold">{user?.name || 'User'}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <button className="p-2 rounded-full hover:bg-white/10 transition-colors duration-200">
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </button>
              <Link 
                to="/settings" 
                className="p-2 rounded-full hover:bg-white/10 transition-colors duration-200"
                title="Settings"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </Link>
              <div className="relative">
                <button className="flex items-center space-x-2 focus:outline-none">
                  <div className="h-8 w-8 rounded-full bg-white/20 flex items-center justify-center">
                    <span className="text-sm font-medium">{user?.name?.charAt(0).toUpperCase() || 'U'}</span>
                  </div>
                  <span className="text-sm font-medium">{user?.name || 'User'}</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="max-w-7xl mx-auto">
            {/* Dashboard Header */}
            <div className="text-center mb-8">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-2">Welcome to Your Dashboard</h2>
              <p className="text-white/80 max-w-2xl mx-auto">View and analyze your data with our powerful tools.</p>
            </div>
            
            {/* Stats Cards */}
            <div className="relative grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {/* Vertical dividers */}
              <div className="hidden sm:block absolute top-0 bottom-0 left-1/4 w-px bg-white/20"></div>
              <div className="hidden sm:block absolute top-0 bottom-0 left-1/2 w-px bg-white/20"></div>
              <div className="hidden lg:block absolute top-0 bottom-0 right-1/4 w-px bg-white/20"></div>
              {/* Datasets Card */}
              <div className="relative bg-[#3c5f80]/10 backdrop-blur-sm rounded-xl shadow-xl border-2 border-white/30 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="absolute -right-px top-1/2 -translate-y-1/2 h-16 w-0.5 bg-white/20 sm:hidden"></div>
                <div className="px-6 py-8">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 bg-white/10 p-4 rounded-xl">
                      <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div className="ml-6 flex-1">
                      <h3 className="text-lg font-semibold text-white">Your Datasets</h3>
                      <p className="mt-2 text-3xl font-bold text-white">5</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Link to="/upload" className="inline-flex items-center text-sm font-medium text-white/90 hover:text-white group">
                      Upload new data
                      <svg className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Chart Builder Card */}
              <div className="h-full bg-[#3c5f80]/10 backdrop-blur-sm rounded-xl shadow-xl border-2 border-white/30 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="px-6 py-8">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 bg-white/10 p-4 rounded-xl">
                      <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
                      </svg>
                    </div>
                    <div className="ml-6 flex-1">
                      <h3 className="text-lg font-semibold text-white">Chart Builder</h3>
                      <p className="mt-2 text-3xl font-bold text-white">New</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Link to="/charts" className="inline-flex items-center text-sm font-medium text-white/90 hover:text-white group">
                      Create charts
                      <svg className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>


              {/* Reports Card */}
              <div className="relative bg-[#3c5f80]/10 backdrop-blur-sm rounded-xl shadow-xl border-2 border-white/30 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="absolute -right-px top-1/2 -translate-y-1/2 h-16 w-0.5 bg-white/20 lg:hidden"></div>
                <div className="px-6 py-8">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 bg-white/10 p-4 rounded-xl">
                      <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                    <div className="ml-6 flex-1">
                      <h3 className="text-lg font-semibold text-white">Saved Reports</h3>
                      <p className="mt-2 text-3xl font-bold text-white">12</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Link to="/reports" className="inline-flex items-center text-sm font-medium text-white/90 hover:text-white group">
                      View reports
                      <svg className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>

              {/* Analytics Card */}
              <div className="bg-[#3c5f80]/10 backdrop-blur-sm rounded-xl shadow-xl border-2 border-white/30 hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                <div className="px-6 py-8">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 bg-white/10 p-4 rounded-xl">
                      <svg className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                    </div>
                    <div className="ml-6 flex-1">
                      <h3 className="text-lg font-semibold text-white">Analytics</h3>
                      <p className="mt-2 text-3xl font-bold text-white">8</p>
                    </div>
                  </div>
                  <div className="mt-6">
                    <Link to="/analytics" className="inline-flex items-center text-sm font-medium text-white/90 hover:text-white group">
                      View analytics
                      <svg className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          
            <div className="mt-8">
              {/* Recent Activities */}
              <div className="bg-[#3c5f80]/10 backdrop-blur-sm rounded-xl shadow-xl border-2 border-white/30 overflow-hidden">
                <div className="px-6 py-5 border-b border-white/20">
                  <h3 className="text-lg font-medium text-white">Recent Activities</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-4">
                    {[1, 2, 3].map((item) => {
                      const activities = [
                        { 
                          action: 'Uploaded', 
                          file: 'Q1_Sales_Report.xlsx', 
                          time: '2 hours ago',
                          icon: (
                            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                          )
                        },
                        { 
                          action: 'Updated', 
                          file: 'Customer_Data.csv', 
                          time: '5 hours ago',
                          icon: (
                            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          )
                        },
                        { 
                          action: 'Created', 
                          file: 'Marketing_Plan.pdf', 
                          time: '1 day ago',
                          icon: (
                            <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          )
                        }
                      ];
                      const activity = activities[item - 1];
                      
                      return (
                        <div key={item} className="flex items-start group">
                          <div className="flex-shrink-0 h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-colors duration-200">
                            {activity.icon}
                          </div>
                          <div className="ml-4">
                            <p className="text-sm font-medium text-white/90 group-hover:text-white transition-colors duration-200">
                              {activity.action} <span className="font-semibold">"{activity.file}"</span>
                            </p>
                            <span className="text-xs text-white/70">{activity.time}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="px-6 py-4 border-t border-white/20">
                  <Link to="/activity" className="text-sm font-medium text-white/90 hover:text-white transition-colors duration-200 inline-flex items-center group">
                    View all activities
                    <svg className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
