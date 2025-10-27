// src/components/project-tabs/ProjectTasks.jsx

import React, { useState, useEffect } from 'react';
import { db, auth } from '../../firebaseConfig';
import { collection, query, where, orderBy, getDocs, addDoc, serverTimestamp } from 'firebase/firestore';
import TaskItem from './TaskItem';

function ProjectTasks({ projectId }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // --- Fetch Tasks (no change) ---
  useEffect(() => {
    const fetchTasks = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'tasks'),
          where('projectId', '==', projectId),
          orderBy('createdAt', 'asc')
        );
        const querySnapshot = await getDocs(q);
        const tasksList = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setTasks(tasksList);
      } catch (error) {
        console.error("Error fetching tasks: ", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, [projectId]);

  // --- Add New Task (no change) ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newTask.trim() === '') return;
    setSubmitting(true);
    try {
      const userId = auth.currentUser.uid;
      const docRef = await addDoc(collection(db, 'tasks'), {
        userId: userId,
        projectId: projectId,
        description: newTask,
        isComplete: false,
        createdAt: serverTimestamp()
      });
      const newTaskObj = { id: docRef.id, description: newTask, isComplete: false };
      setTasks(prevTasks => [...prevTasks, newTaskObj]);
      setNewTask('');
    } catch (error) {
      console.error("Error adding task: ", error);
    } finally {
      setSubmitting(false);
    }
  };

  // --- Toggle Task Complete (no change) ---
  const handleToggleTask = (taskId) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, isComplete: !task.isComplete } : task
      )
    );
  };

  // --- Delete Task Handler (no change) ---
  const handleDeleteTask = (taskId) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== taskId));
  };

  // --- NEW: Edit Task Handler ---
  const handleEditTask = (taskId, newDescription) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === taskId ? { ...task, description: newDescription } : task
      )
    );
  };

  return (
    <div className="p-4 bg-white rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Project To-Do List</h3>

      {/* Add Task Form (no change) */}
      <form onSubmit={handleSubmit} className="flex space-x-2 mb-4">
        {/* ... (form input and button) ... */}
        <input
          type="text"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          placeholder="Add a new task..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-gray-500 focus:border-gray-500"
        />
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 font-medium text-white bg-gray-800 rounded-md hover:bg-gray-700 disabled:bg-gray-400"
        >
          {submitting ? 'Adding...' : 'Add'}
        </button>
      </form>

      {/* Task List (UPDATED) */}
      <div>
        {loading && <p>Loading tasks...</p>}
        {!loading && tasks.length === 0 && (
          <p className="text-gray-500">No tasks for this project yet.</p>
        )}
        {!loading && tasks.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {tasks.map(task => (
              <TaskItem 
                key={task.id} 
                task={task} 
                onToggle={handleToggleTask} 
                onDelete={handleDeleteTask} 
                onEdit={handleEditTask} // <-- PASS THE NEW HANDLER
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default ProjectTasks;