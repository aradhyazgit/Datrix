import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  FiHome, 
  FiUpload, 
  FiBarChart2, 
  FiFileText, 
  FiSettings, 
  FiUsers,
  FiLogOut
} from 'react-icons/fi';
import { useAuth } from '../context/AuthContext';
const Sidebar = () => {
  const { logout } = useAuth();
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/dashboard', icon: <FiHome className="h-5 w-5" /> },
    { name: 'Upload Data', path: '/upload', icon: <FiUpload className="h-5 w-5" /> },
    { name: 'Reports', path: '/reports', icon: <FiFileText className="h-5 w-5" /> },
    { name: 'Analytics', path: '/analytics', icon: <FiBarChart2 className="h-5 w-5" /> },
    { name: 'Team', path: '/team', icon: <FiUsers className="h-5 w-5" /> },
    { name: 'Settings', path: '/settings', icon: <FiSettings className="h-5 w-5" /> },
  ];

  return (
    <div className="hidden md:flex md:flex-shrink-0 relative z-20">
      <div className="flex flex-col w-64 border-r border-white/20 bg-gradient-to-b from-[#3c5f80] to-[#2e4a66] text-white">
        <div className="h-0 flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <div className="flex-shrink-0 px-4 py-4">
            <h1 className="text-3xl font-bold text-black text-center w-full bg-white/10 py-2 rounded-md backdrop-blur-sm">Datrix</h1>
          </div>
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                  location.pathname === item.path
                    ? 'bg-[#b189ab]/30 text-white font-semibold backdrop-blur-sm'
                    : 'text-white/90 hover:bg-[#b189ab]/20 hover:text-white hover:backdrop-blur-sm'
                }`}
              >
                <span className={`mr-3 ${
                  'text-white'
                }`}>
                  {item.icon}
                </span>
                {item.name}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="flex-shrink-0 flex border-t border-white/20 p-4">
          <button
            onClick={logout}
            className="group flex items-center w-full px-2 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 rounded-md hover:bg-white/30 dark:hover:bg-gray-800/40 hover:text-[#b189ab] dark:hover:text-[#b189ab] transition-colors duration-200"
          >
            <FiLogOut className="mr-3 h-5 w-5 text-gray-600 dark:text-gray-300 group-hover:text-[#b189ab]" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
