// src/pages/Dashboard.jsx

import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebaseConfig';
import { collection, query, where, getDocs } from 'firebase/firestore';
import StatCard from '../components/StatCard';
import { Link } from 'react-router-dom';

function Dashboard() {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    activeProjects: 0,
    pendingPayments: 0,
  });
  const [recentProjects, setRecentProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!auth.currentUser) return;
      setLoading(true);
      
      try {
        const userId = auth.currentUser.uid;

        // 1. Fetch Customers
        const customersQuery = query(collection(db, 'customers'), where('userId', '==', userId));
        const customersSnap = await getDocs(customersQuery);
        const totalCustomers = customersSnap.size;

        // 2. Fetch Projects
        const projectsQuery = query(collection(db, 'projects'), where('userId', '==', userId));
        const projectsSnap = await getDocs(projectsQuery);
        const projects = projectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        const activeProjects = projects.filter(p => p.status === 'active' || p.status === 'planning').length;
        
        // Get 5 most recent projects
        const sortedProjects = projects
          .sort((a, b) => b.createdAt.toDate() - a.createdAt.toDate())
          .slice(0, 5);
        setRecentProjects(sortedProjects);

        // 3. Fetch Transactions to calculate pending payments
        let totalPending = 0;
        for (const project of projects) {
          const budget = project.budget || 0;
          
          const transQuery = query(collection(db, 'transactions'), where('projectId', '==', project.id), where('type', '==', 'payment'));
          const transSnap = await getDocs(transQuery);
          
          const totalBilled = transSnap.docs.reduce((sum, doc) => sum + doc.data().amount, 0);
          
          if (budget > totalBilled) {
            totalPending += (budget - totalBilled);
          }
        }
        
        setStats({
          totalCustomers: totalCustomers,
          activeProjects: activeProjects,
          pendingPayments: totalPending,
        });

      } catch (error) {
        console.error("Error fetching dashboard data: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div className="p-4">Loading dashboard...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Stat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Customers" 
          value={stats.totalCustomers} 
        />
        <StatCard 
          title="Active Projects" 
          value={stats.activeProjects} 
        />
        <StatCard 
          title="Pending Payments" 
          value={`₹${stats.pendingPayments.toFixed(2)}`} 
          description="Total budget - total billed"
        />
      </div>

      {/* Recent Projects List */}
      <div className="p-6 bg-white rounded-lg shadow">
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Recent Projects</h3>
        {recentProjects.length === 0 ? (
          <p className="text-gray-500">No projects added yet.</p>
        ) : (
          <ul className="divide-y divide-gray-200">
            {recentProjects.map(project => (
              <li key={project.id} className="py-3">
                <Link to={`/projects/${project.id}`} className="block hover:bg-gray-50 p-2 rounded-md">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-medium text-gray-900">{project.name}</p>
                    <span className="px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full capitalize">
                      {project.status}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default Dashboard;