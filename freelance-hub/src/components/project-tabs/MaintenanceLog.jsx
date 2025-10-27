// src/components/project-tabs/MaintenanceLog.jsx

import React, { useState, useEffect } from 'react';
import { db, auth } from '../../firebaseConfig';
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

function MaintenanceLog({ projectId }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newLogNotes, setNewLogNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // --- Fetch Logs ---
  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'maintenanceLogs'),
          where('projectId', '==', projectId),
          orderBy('createdAt', 'desc') // Show newest logs first
        );
        
        const querySnapshot = await getDocs(q);
        const logList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setLogs(logList);
      } catch (error) {
        console.error("Error fetching maintenance logs: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [projectId]);

  // --- Add New Log ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newLogNotes.trim() === '') return;

    setSubmitting(true);
    try {
      const newLog = {
        userId: auth.currentUser.uid,
        projectId: projectId,
        notes: newLogNotes,
        createdAt: serverTimestamp()
      };

      const docRef = await addDoc(collection(db, 'maintenanceLogs'), newLog);

      // Add to state instantly
      setLogs(prev => [
        { ...newLog, id: docRef.id, createdAt: { toDate: () => new Date() } }, 
        ...prev
      ]);
      setNewLogNotes(''); // Clear input
    } catch (error) {
      console.error("Error adding log: ", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h3 className="text-xl font-semibold text-gray-800 mb-4">Maintenance & Security Log</h3>

      {/* Add Log Form */}
      <form onSubmit={handleSubmit} className="mb-6 space-y-3">
        <div>
          <label htmlFor="logNotes" className="block text-sm font-medium text-gray-700">
            Add new log entry
          </label>
          <textarea
            id="logNotes"
            rows="3"
            value={newLogNotes}
            onChange={(e) => setNewLogNotes(e.target.value)}
            placeholder="e.g., Updated all plugins, ran security scan, and backed up database."
            className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
          ></textarea>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700 disabled:bg-gray-400"
        >
          {submitting ? 'Saving...' : 'Save Log'}
        </button>
      </form>

      {/* Log List */}
      <div className="space-y-4">
        <h4 className="text-lg font-medium text-gray-800">History</h4>
        {loading && <p>Loading log history...</p>}
        {!loading && logs.length === 0 && (
          <p className="text-gray-500">No maintenance logs recorded yet.</p>
        )}
        <ul className="divide-y divide-gray-200">
          {logs.map(log => (
            <li key={log.id} className="py-3">
              <p className="text-sm text-gray-800">{log.notes}</p>
              <p className="text-xs text-gray-500">
                {log.createdAt?.toDate ? log.createdAt.toDate().toLocaleString() : 'Just now'}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default MaintenanceLog;