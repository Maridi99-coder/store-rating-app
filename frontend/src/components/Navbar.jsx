import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Store, LogOut } from 'lucide-react';

const roleHome = { ADMIN: '/admin/dashboard', NORMAL_USER: '/stores', STORE_OWNER: '/owner/dashboard' };

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <Link to={user ? roleHome[user.role] : '/login'} className="flex items-center gap-2 font-semibold text-brand-700">
          <Store className="w-5 h-5" />
          Store Ratings
        </Link>
        {user && (
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">
              {user.name} <span className="text-xs text-gray-400">({user.role.replace('_', ' ')})</span>
            </span>
            <Link to="/change-password" className="text-sm text-brand-600 hover:underline">
              Change Password
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 text-sm text-red-600 hover:text-red-700"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
