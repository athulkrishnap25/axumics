// src/pages/Projects.jsx

import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebaseConfig';
import { collection, query, where, getDocs, orderBy, doc, deleteDoc } from 'firebase/firestore'; // Import doc/deleteDoc
import Modal from '../components/Modal';
import ProjectForm from '../components/ProjectForm';
import { Link } from 'react-router-dom';

function Projects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // --- NEW STATE ---
  const [editingProject, setEditingProject] = useState(null);

  // --- UPDATED: Simplified Fetch Logic ---
  useEffect(() => {
    const fetchProjects = async () => {
      if (!auth.currentUser) return;
      setLoading(true);
      
      try {
        const userId = auth.currentUser.uid;
        // The query is now simple! No N+1 fetches needed.
        const projectsQuery = query(
          collection(db, 'projects'),
          where('userId', '==', userId),
          orderBy('createdAt', 'desc')
        );
        const projectsSnapshot = await getDocs(projectsQuery);
        
        const projectsList = projectsSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setProjects(projectsList);
      } catch (error) {
        console.error("Error fetching projects: ", error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchProjects();
  }, []); // Runs once on mount

  // --- NEW: Handlers ---
  const handleAddClick = () => {
    setEditingProject(null);
    setIsModalOpen(true);
  };

  const handleEditClick = (project) => {
    setEditingProject(project);
    setIsModalOpen(true);
  };

  const handleDeleteClick = async (projectId) => {
    if (window.confirm('Are you sure you want to delete this project? This will NOT delete its tasks or transactions.')) {
      // Note: A "clean" delete requires a Cloud Function. For now, we just delete the project.
      try {
        await deleteDoc(doc(db, 'projects', projectId));
        setProjects(prev => prev.filter(p => p.id !== projectId));
      } catch (error) {
        console.error("Error deleting project: ", error);
        alert("Failed to delete project.");
      }
    }
  };

  const handleProjectAdded = (newProject) => {
    setProjects(prev => [newProject, ...prev]);
  };

  const handleProjectUpdated = (updatedProject) => {
    setProjects(prev => 
      prev.map(p => (p.id === updatedProject.id ? updatedProject : p))
    );
  };

  return (
    <div>
      {/* Page Header (UPDATED) */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Projects</h1>
        <button
          onClick={handleAddClick} // Use new handler
          className="px-4 py-2 font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700"
        >
          + Add New Project
        </button>
      </div>

      {/* Projects List (UPDATED) */}
      <div className="overflow-hidden bg-white rounded-lg shadow">
        {loading && <p className="p-4">Loading projects...</p>}
        {!loading && projects.length === 0 && (
          <p className="p-4 text-gray-500">You haven't added any projects yet.</p>
        )}
        {!loading && projects.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {projects.map((project) => (
              <li key={project.id} className="px-6 py-4 group">
                <div className="flex items-center justify-between">
                  {/* Project Info */}
                  <Link to={`/projects/${project.id}`} className="flex-1 min-w-0">
                    <p className="text-lg font-medium text-gray-900 truncate group-hover:text-gray-600">{project.name}</p>
                    <p className="text-sm text-gray-600">
                      Client: {project.customerName} {/* We have this field directly now! */}
                    </p>
                  </Link>
                  
                  <div className="flex items-center ml-4 space-x-3">
                    <span className="px-2 py-1 text-xs font-medium text-blue-800 bg-blue-100 rounded-full capitalize">
                      {project.status}
                    </span>
                    {/* --- NEW: Action Buttons --- */}
                    <button 
                      onClick={() => handleEditClick(project)}
                      className="text-sm font-medium text-gray-600 hover:text-gray-900"
                    >
                      Edit
                    </button>
                    <button 
                      onClick={() => handleDeleteClick(project.id)}
                      className="text-sm font-medium text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Modal (UPDATED) */}
      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingProject ? "Edit Project" : "Add New Project"}
      >
        <ProjectForm 
          onClose={() => setIsModalOpen(false)}
          onProjectAdded={handleProjectAdded}
          onProjectUpdated={handleProjectUpdated}   // Pass new handler
          projectToEdit={editingProject}       // Pass project data
        />
      </Modal>
    </div>
  );
}

export default Projects;