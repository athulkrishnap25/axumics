// src/components/Header.jsx

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebaseConfig';
import { signOut } from 'firebase/auth';

function Header() {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      // The onAuthStateChanged listener in ProtectedRoute will
      // automatically redirect to /login.
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  return (
    <header className="flex items-center justify-between w-full h-16 px-6 bg-white border-b border-gray-200">
      {/* Page title or search bar could go here */}
      <div className="text-lg font-semibold text-gray-800">
        {/* This could be dynamic later */}
        Overview
      </div>

      <div>
        <button
          onClick={handleLogout}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
        >
          Log Out
        </button>
      </div>
    </header>
  );
}

export default Header;