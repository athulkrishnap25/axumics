// src/components/project-tabs/ProjectFinance.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { db, auth } from '../../firebaseConfig';
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';

// We pass the whole project in
function ProjectFinance({ project }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // States for the forms
  const [formType, setFormType] = useState('payment'); // 'payment' or 'expense'
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // --- Fetch Transactions ---
  useEffect(() => {
    const fetchTransactions = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'transactions'),
          where('projectId', '==', project.id),
          orderBy('createdAt', 'desc')
        );
        
        const querySnapshot = await getDocs(q);
        const transList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setTransactions(transList);
      } catch (error) {
        console.error("Error fetching transactions: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, [project.id]);

  // --- Calculations ---
  // useMemo will re-calculate only when transactions or project.budget changes
  const summary = useMemo(() => {
    const totalBilled = transactions
      .filter(t => t.type === 'payment')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const totalExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
      
    const budget = project.budget || 0;
    const pendingPayment = budget - totalBilled;
    const netProfit = totalBilled - totalExpenses;
    
    return { budget, totalBilled, totalExpenses, pendingPayment, netProfit };
  }, [transactions, project.budget]);

  // --- Add New Transaction ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || !description) return;

    setSubmitting(true);
    try {
      const newTransaction = {
        userId: auth.currentUser.uid,
        projectId: project.id,
        type: formType,
        amount: Number(amount),
        description: description,
        createdAt: serverTimestamp()
      };
      
      const docRef = await addDoc(collection(db, 'transactions'), newTransaction);
      
      // Add to state instantly (we fake the server timestamp for the UI)
      setTransactions(prev => [
        { ...newTransaction, id: docRef.id, createdAt: { toDate: () => new Date() } }, // Mock the timestamp object
        ...prev
      ]);
      
      // Clear form
      setAmount('');
      setDescription('');
      
    } catch (error) {
      console.error("Error adding transaction: ", error);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      {/* Left Side: Summary & Forms */}
      <div className="md:col-span-1 space-y-6">
        
        {/* Summary Card */}
        <div className="p-4 bg-white rounded-lg shadow">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Financial Summary</h3>
          <div className="space-y-2">
            <StatRow label="Total Budget" value={summary.budget} color="text-gray-900" />
            <StatRow label="Total Billed" value={summary.totalBilled} color="text-green-600" />
            <StatRow label="Total Expenses" value={summary.totalExpenses} color="text-red-600" />
            <StatRow label="Pending Payment" value={summary.pendingPayment} color="text-yellow-600" />
            <hr className="my-2" />
            <StatRow label="Net Profit" value={summary.netProfit} color={summary.netProfit >= 0 ? 'text-green-700' : 'text-red-700'} isBold={true} />
          </div>
        </div>
        
        {/* Add Transaction Form */}
        <form onSubmit={handleSubmit} className="p-4 bg-white rounded-lg shadow space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Log Transaction</h3>
          {/* Type Toggle */}
          <div className="flex rounded-md shadow-sm">
            <button
              type="button"
              onClick={() => setFormType('payment')}
              className={`flex-1 px-4 py-2 rounded-l-md ${
                formType === 'payment' ? 'bg-gray-800 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Payment
            </button>
            <button
              type="button"
              onClick={() => setFormType('expense')}
              className={`flex-1 px-4 py-2 rounded-r-md ${
                formType === 'expense' ? 'bg-gray-800 text-white' : 'bg-white text-gray-700 hover:bg-gray-50'
              }`}
            >
              Expense
            </button>
          </div>
          
          <div>
            <label htmlFor="amount" className="block text-sm font-medium text-gray-700">Amount ($)</label>
            <input
              id="amount" type="number" value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
            <input
              id="description" type="text" value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full px-4 py-2 font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700 disabled:bg-gray-400"
          >
            {submitting ? 'Logging...' : `Log ${formType === 'payment' ? 'Payment' : 'Expense'}`}
          </button>
        </form>
      </div>

      {/* Right Side: Transaction List */}
      <div className="md:col-span-2 p-4 bg-white rounded-lg shadow">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Transaction History</h3>
        {loading && <p>Loading history...</p>}
        {!loading && transactions.length === 0 && <p className="text-gray-500">No transactions logged yet.</p>}
        <ul className="divide-y divide-gray-200">
          {transactions.map(t => (
            <li key={t.id} className="py-3 flex justify-between items-center">
              <div>
                <p className="text-gray-800">{t.description}</p>
                <p className="text-sm text-gray-500">
                  {/* Handle both server timestamps and the local mock timestamp */}
                  {t.createdAt?.toDate ? t.createdAt.toDate().toLocaleDateString() : new Date().toLocaleDateString()}
                </p>
              </div>
              <span className={`font-medium ${t.type === 'payment' ? 'text-green-600' : 'text-red-600'}`}>
                {t.type === 'payment' ? '+' : '-'}${t.amount.toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

// Small helper component for the summary
function StatRow({ label, value, color, isBold = false }) {
  return (
    <div className={`flex justify-between ${isBold ? 'font-bold' : ''}`}>
      <span className="text-gray-600">{label}:</span>
      <span className={color}>${value.toFixed(2)}</span>
    </div>
  );
}

export default ProjectFinance;