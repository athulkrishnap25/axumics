// src/pages/ProjectDetail.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { db } from '../firebaseConfig';
import { doc, getDoc, updateDoc } from 'firebase/firestore'; // Import updateDoc

import ProjectOverview from '../components/project-tabs/ProjectOverview';
import ProjectTasks from '../components/project-tabs/ProjectTasks';
import ProjectFinance from '../components/project-tabs/ProjectFinance';

function ProjectDetail() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      try {
        const projectRef = doc(db, 'projects', projectId);
        const projectSnap = await getDoc(projectRef);

        if (projectSnap.exists()) {
          const projectData = projectSnap.data();
          let customerName = 'Unknown';
          if (projectData.customerId) {
            const customerRef = doc(db, 'customers', projectData.customerId);
            const customerSnap = await getDoc(customerRef);
            if (customerSnap.exists()) {
              customerName = customerSnap.data().name;
            }
          }
          setProject({ id: projectSnap.id, ...projectData, customerName });
        } else {
          console.error("No such project!");
        }
      } catch (err) {
        console.error("Error fetching project:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [projectId]);

  // --- NEW: Function to update project state from child ---
  const handleProjectUpdate = (updatedData) => {
    setProject(prevProject => ({
      ...prevProject,
      ...updatedData
    }));
  };

  const getTabClasses = (tabName) => {
    return `px-4 py-2 font-medium rounded-md ${
      activeTab === tabName
        ? 'bg-gray-800 text-white'
        : 'text-gray-600 hover:bg-gray-200'
    }`;
  };

  if (loading) {
    return <div className="p-4">Loading project details...</div>;
  }
  if (!project) {
    return <div className="p-4">Project not found.</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Link to="/projects" className="text-sm text-gray-500 hover:underline">
          &larr; Back to all projects
        </Link>
        <h1 className="text-3xl font-bold text-gray-800">{project.name}</h1>
        <p className="text-xl text-gray-600">{project.customerName}</p>
      </div>

      {/* Tab Navigation */}
      <div className="flex space-x-2 mb-6 border-b border-gray-300">
        <button onClick={() => setActiveTab('overview')} className={getTabClasses('overview')}>
          Overview
        </button>
        <button onClick={() => setActiveTab('tasks')} className={getTabClasses('tasks')}>
          Tasks
        </button>
        <button onClick={() => setActiveTab('finance')} className={getTabClasses('finance')}>
          Finance
        </button>
      </div>

      {/* Tab Content (WITH UPDATED PROPS) */}
      <div>
        {activeTab === 'overview' && (
          <ProjectOverview 
            project={project} 
            onProjectUpdate={handleProjectUpdate} 
          />
        )}
        {activeTab === 'tasks' && <ProjectTasks projectId={project.id} />}
        {activeTab === 'finance' && <ProjectFinance project={project} />}
      </div>
    </div>
  );
}

export default ProjectDetail;