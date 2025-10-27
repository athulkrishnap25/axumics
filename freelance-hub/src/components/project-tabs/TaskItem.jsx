// src/components/project-tabs/TaskItem.jsx

import React, { useState, useRef, useEffect } from 'react';
import { db } from '../../firebaseConfig';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';

// Add 'onEdit' prop
function TaskItem({ task, onToggle, onDelete, onEdit }) {
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(task.description);

  const inputRef = useRef(null); // To focus the input when editing

  // Focus the input when isEditing becomes true
  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
    }
  }, [isEditing]);

  const handleToggle = async () => {
    // ... (no change from previous step)
    const taskRef = doc(db, 'tasks', task.id);
    try {
      await updateDoc(taskRef, {
        isComplete: !task.isComplete
      });
      onToggle(task.id); 
    } catch (error) {
      console.error("Error updating task: ", error);
    }
  };

  const handleDelete = async () => {
    // ... (no change from previous step)
    if (isDeleting) return;
    setIsDeleting(true);
    const taskRef = doc(db, 'tasks', task.id);
    try {
      await deleteDoc(taskRef);
      onDelete(task.id); 
    } catch (error) {
      console.error("Error deleting task: ", error);
      setIsDeleting(false);
    }
  };

  // --- NEW: Edit Handlers ---
  const handleSaveEdit = async () => {
    if (editText.trim() === '' || editText === task.description) {
      // If text is empty or unchanged, just cancel
      setIsEditing(false);
      setEditText(task.description); // Reset text
      return;
    }

    const taskRef = doc(db, 'tasks', task.id);
    try {
      await updateDoc(taskRef, {
        description: editText
      });
      // Tell the parent component to update its state
      onEdit(task.id, editText); 
      setIsEditing(false);
    } catch (error) {
      console.error("Error editing task: ", error);
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditText(task.description); // Reset text
  };

  // Handle 'Enter' key to save, 'Escape' key to cancel
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSaveEdit();
    } else if (e.key === 'Escape') {
      handleCancelEdit();
    }
  };

  return (
    <li className="flex items-center justify-between py-3">
      <div className="flex items-center flex-1 min-w-0"> {/* flex-1 and min-w-0 to allow text truncation */}
        <input
          type="checkbox"
          checked={task.isComplete}
          onChange={handleToggle}
          className="w-5 h-5 text-gray-800 border-gray-300 rounded focus:ring-gray-700"
        />
        
        {isEditing ? (
          // --- EDITING VIEW ---
          <input
            ref={inputRef}
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleSaveEdit} // Save when clicking away
            onKeyDown={handleKeyDown}
            className="flex-1 w-full px-2 py-1 ml-3 text-gray-800 bg-white border border-gray-400 rounded-md"
          />
        ) : (
          // --- NORMAL VIEW ---
          <span 
            onClick={() => setIsEditing(true)}
            className={`ml-3 text-gray-800 cursor-pointer truncate ${
              task.isComplete ? 'line-through text-gray-500' : ''
            }`}
          >
            {task.description}
          </span>
        )}
      </div>
      
      <div className="flex items-center ml-2">
        {isEditing && (
          // Show cancel button only when editing
          <button
            onClick={handleCancelEdit}
            className="p-1 text-gray-400 hover:text-gray-600"
          >
             <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        )}
        <button
          onClick={handleDelete}
          disabled={isDeleting}
          className="p-1 text-gray-400 hover:text-red-600 disabled:text-gray-300"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
        </button>
      </div>
    </li>
  );
}

export default TaskItem;