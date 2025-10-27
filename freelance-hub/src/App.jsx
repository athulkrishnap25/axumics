// src/App.jsx

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import ProtectedRoute from './components/ProtectedRoute';
import AppLayout from './components/AppLayout'; // Import the new layout
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail'; // <-- IMPORT THIS


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/"
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} /> 
          <Route path="customers" element={<Customers />} />
          <Route path="projects" element={<Projects />} />
          
          {/* ADD THIS DYNAMIC ROUTE */}
          {/* The ':' means 'projectId' is a URL parameter */}
          <Route path="projects/:projectId" element={<ProjectDetail />} />

        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;