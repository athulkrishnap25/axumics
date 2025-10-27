// src/components/project-tabs/ProjectOverview.jsx

import React, { useState, useEffect } from 'react';
import { db } from '../../firebaseConfig';
import { doc, updateDoc } from 'firebase/firestore';
import MaintenanceLog from './MaintenanceLog';

const PROJECT_STATUSES = ['planning', 'active', 'maintenance', 'completed'];

function ProjectOverview({ project, onProjectUpdate }) {
  const [budget, setBudget] = useState(project.budget || '');
  const [submissionDate, setSubmissionDate] = useState(project.submissionDate || '');
  const [status, setStatus] = useState(project.status || 'planning');
  
  // --- NEW STATE ---
  const [nextSecurityCheckDate, setNextSecurityCheckDate] = useState(project.nextSecurityCheckDate || '');
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // Update state if the main project prop changes
  useEffect(() => {
    setBudget(project.budget || '');
    setSubmissionDate(project.submissionDate || '');
    setStatus(project.status || 'planning');
    // --- NEW STATE ---
    setNextSecurityCheckDate(project.nextSecurityCheckDate || ''); 
  }, [project]);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    
    const projectRef = doc(db, 'projects', project.id);
    
    try {
      const updatedData = {
        budget: Number(budget) || 0,
        submissionDate: submissionDate,
        status: status,
        nextSecurityCheckDate: nextSecurityCheckDate // <-- ADD TO SAVE
      };

      await updateDoc(projectRef, updatedData);
      
      onProjectUpdate(updatedData); // Pass all changes to the parent
      setMessage('Project details saved!');
      
    } catch (error) {
      console.error("Error updating project: ", error);
      setMessage('Failed to save. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(''), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="p-6 bg-white rounded-lg shadow space-y-4">
        <h3 className="text-xl font-semibold text-gray-800">Project Details</h3>
        
        {/* Status Dropdown (no change) */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700">
            Project Status
          </label>
          <select
            id="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm capitalize focus:outline-none focus:ring-gray-500 focus:border-gray-500"
          >
            {PROJECT_STATUSES.map(s => (
              <option key={s} value={s} className="capitalize">
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Budget (no change) */}
        <div>
          <label htmlFor="budget" className="block text-sm font-medium text-gray-700">
            Total Project Budget (₹)
          </label>
          <input
            id="budget"
            type="number"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            placeholder="e.g., 25000"
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
          />
        </div>

        {/* Submission Date (no change) */}
        <div>
          <label htmlFor="submissionDate" className="block text-sm font-medium text-gray-700">
            Project Submission Date
          </label>
          <input
            id="submissionDate"
            type="date"
            value={submissionDate}
            onChange={(e) => setSubmissionDate(e.target.value)}
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
          />
        </div>

        {/* --- NEW: Security Check Date --- */}
        <div>
          <label htmlFor="securityCheckDate" className="block text-sm font-medium text-gray-700">
            Next Security Check Date
          </label>
          <input
            id="securityCheckDate"
            type="date"
            value={nextSecurityCheckDate}
            onChange={(e) => setNextSecurityCheckDate(e.target.value)}
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
          />
        </div>
        
        {/* Save Button (no change) */}
        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700 disabled:bg-gray-400"
          >
            {loading ? 'Saving...' : 'Save Details'}
          </button>
          {message && <span className="text-sm text-gray-600">{message}</span>}
        </div>
      </form>
      
      {/* Maintenance Log (no change) */}
      <MaintenanceLog projectId={project.id} />
    </div>
  );
}

export default ProjectOverview;