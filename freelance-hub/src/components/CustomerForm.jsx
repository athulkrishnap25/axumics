// src/components/CustomerForm.jsx

import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebaseConfig';
import { collection, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore';

// NEW PROPS: onCustomerUpdated, customerToEdit
function CustomerForm({ onClose, onCustomerAdded, onCustomerUpdated, customerToEdit }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // NEW: Check if we are in "edit mode"
  const isEditMode = !!customerToEdit;

  // NEW: Pre-fill form if we are editing
  useEffect(() => {
    if (isEditMode) {
      setName(customerToEdit.name);
      setEmail(customerToEdit.email);
      setPhone(customerToEdit.phone || '');
    } else {
      // Clear form if we're not editing (e.g., modal was closed and re-opened for "add")
      setName('');
      setEmail('');
      setPhone('');
    }
  }, [customerToEdit, isEditMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (!name || !email) {
      setError('Please fill in at least name and email.');
      setLoading(false);
      return;
    }

    try {
      if (isEditMode) {
        // --- UPDATE (EDIT) LOGIC ---
        const customerRef = doc(db, 'customers', customerToEdit.id);
        const updatedData = { name, email, phone };
        
        await updateDoc(customerRef, updatedData);
        
        onCustomerUpdated({ ...customerToEdit, ...updatedData }); // Pass updated data to parent
        
      } else {
        // --- CREATE (ADD) LOGIC ---
        const userId = auth.currentUser.uid;
        const newCustomer = {
          userId: userId,
          name: name,
          email: email,
          phone: phone,
          createdAt: serverTimestamp(),
        };
        
        const docRef = await addDoc(collection(db, 'customers'), newCustomer);
        onCustomerAdded({ id: docRef.id, ...newCustomer }); // Pass new data to parent
      }
      
      onClose(); // Close the modal
    } catch (err) {
      setError(`Failed to ${isEditMode ? 'update' : 'add'} customer. Please try again.`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Form fields (no change) */}
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Customer Name</label>
        <input id="name" type="text" value={name} onChange={(e) => setName(e.target.value)} required
          className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
        />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
          className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
        />
      </div>
      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Phone (Optional)</label>
        <input id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
          className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
        />
      </div>
      
      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex justify-end space-x-3">
        <button type="button" onClick={onClose}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
        >
          Cancel
        </button>
        <button type="submit" disabled={loading}
          className="px-4 py-2 text-sm font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700 disabled:bg-gray-400"
        >
          {/* Change button text based on mode */}
          {loading ? 'Saving...' : (isEditMode ? 'Save Changes' : 'Add Customer')}
        </button>
      </div>
    </form>
  );
}

export default CustomerForm;