// src/components/AppLayout.jsx

import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

function AppLayout() {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar (static, always visible) */}
      <Sidebar />

      {/* Main content area (scrollable) */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Header */}
        <Header />

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet /> {/* Child routes (Dashboard, Customers) render here */}
        </main>
      </div>
    </div>
  );
}

export default AppLayout;