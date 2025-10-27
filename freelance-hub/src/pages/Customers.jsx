// src/pages/Customers.jsx

import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebaseConfig';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import Modal from '../components/Modal';
import CustomerForm from '../components/CustomerForm';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Fetch customers from Firestore
  useEffect(() => {
    const fetchCustomers = async () => {
      if (!auth.currentUser) return; // Wait for auth to be ready
      
      setLoading(true);
      try {
        const userId = auth.currentUser.uid;
        // Query to get only customers for the current user, ordered by creation date
        const q = query(
          collection(db, 'customers'), 
          where('userId', '==', userId),
          orderBy('createdAt', 'desc')
        );

        const querySnapshot = await getDocs(q);
        const customersList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setCustomers(customersList);
      } catch (error) {
        console.error("Error fetching customers: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomers();
  }, []); // Runs once on component mount

  // This function is passed to the form
  const handleCustomerAdded = (newCustomer) => {
    // Add new customer to the top of the list in our state
    setCustomers(prevCustomers => [newCustomer, ...prevCustomers]);
  };

  return (
    <div>
      {/* Page Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Customers</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700"
        >
          + Add New Customer
        </button>
      </div>

      {/* Customer List */}
      <div className="overflow-hidden bg-white rounded-lg shadow">
        {loading && <p className="p-4">Loading customers...</p>}
        
        {!loading && customers.length === 0 && (
          <p className="p-4 text-gray-500">You haven't added any customers yet.</p>
        )}

        {!loading && customers.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {customers.map((customer) => (
              <li key={customer.id} className="px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-lg font-medium text-gray-900">{customer.name}</p>
                    <p className="text-sm text-gray-600">{customer.email}</p>
                  </div>
                  <div className="text-sm text-gray-600">
                    {customer.phone}
                  </div>
                  {/* We will add 'View Projects' button here later */}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Add Customer Modal */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Add New Customer"
      >
        <CustomerForm 
          onClose={() => setIsModalOpen(false)}
          onCustomerAdded={handleCustomerAdded}
        />
      </Modal>
    </div>
  );
}

export default Customers;