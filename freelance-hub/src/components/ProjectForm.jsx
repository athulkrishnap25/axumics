// src/components/ProjectForm.jsx

import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebaseConfig';
import { collection, addDoc, getDocs, query, where, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

// NEW PROPS
function ProjectForm({ onClose, onProjectAdded, projectToEdit, onProjectUpdated }) {
  const [name, setName] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [customers, setCustomers] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // NEW: Check for edit mode
  const isEditMode = !!projectToEdit;

  // Fetch customers (no change)
  useEffect(() => {
    const fetchCustomers = async () => {
      if (!auth.currentUser) return;
      const userId = auth.currentUser.uid;
      
      const q = query(collection(db, 'customers'), where('userId', '==', userId));
      const querySnapshot = await getDocs(q);
      
      const customersList = querySnapshot.docs.map(doc => ({
        id: doc.id,
        name: doc.data().name
      }));
      setCustomers(customersList);
    };
    fetchCustomers();
  }, []);

  // NEW: Pre-fill form if editing
  useEffect(() => {
    if (isEditMode) {
      setName(projectToEdit.name);
      setCustomerId(projectToEdit.customerId);
    } else {
      setName('');
      setCustomerId('');
    }
  }, [projectToEdit, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!name || !customerId) {
      setError('Please select a customer and enter a project name.');
      return;
    }
    
    setLoading(true);
    try {
      const userId = auth.currentUser.uid;
      // --- PERFORMANCE FIX: Find customer name *before* saving ---
      const selectedCustomer = customers.find(c => c.id === customerId);
      const customerName = selectedCustomer ? selectedCustomer.name : 'Unknown';

      if (isEditMode) {
        // --- UPDATE (EDIT) LOGIC ---
        const projectRef = doc(db, 'projects', projectToEdit.id);
        const updatedData = {
          name: name,
          customerId: customerId,
          customerName: customerName, // Save the name
        };
        await updateDoc(projectRef, updatedData);
        onProjectUpdated({ ...projectToEdit, ...updatedData });

      } else {
        // --- CREATE (ADD) LOGIC ---
        const newProject = {
          userId: userId,
          customerId: customerId,
          name: name,
          customerName: customerName, // Save the name
          status: 'planning',
          createdAt: serverTimestamp(),
        };
        const docRef = await addDoc(collection(db, 'projects'), newProject);
        onProjectAdded({ id: docRef.id, ...newProject });
      }
      
      onClose();
    } catch (err) {
      setError(`Failed to ${isEditMode ? 'update' : 'add'} project.`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Customer Select (no change) */}
      <div>
        <label htmlFor="customer" className="block text-sm font-medium text-gray-700">Select Customer</label>
        <select
          id="customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)} required
          className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
        >
          <option value="">-- Please choose a customer --</option>
          {customers.map(customer => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
      </div>

      {/* Project Name (no change) */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Project Name</label>
        <input
          id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required
          className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
        />
      </div>
      
      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Buttons (UPDATED) */}
      <div className="flex justify-end space-x-3">
        <button type="button" onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
        >
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="px-4 py-2 text-sm font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700 disabled:bg-gray-400"
        >
          {loading ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Add Project')}
        </button>
      </div>
    </form>
  );
}

export default ProjectForm;