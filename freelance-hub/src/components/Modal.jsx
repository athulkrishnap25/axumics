// src/components/Modal.jsx

import React from 'react';

// 'isOpen' controls visibility, 'onClose' is the function to close it
// 'title' is the header, 'children' is the content (e.g., our form)
function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;

  return (
    // Backdrop
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose} // Close modal if you click outside
    >
      {/* Modal Content */}
      <div 
        className="w-full max-w-lg p-6 bg-white rounded-lg shadow-xl"
        onClick={(e) => e.stopPropagation()} // Prevent clicking inside from closing
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-3 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            {/* 'X' icon */}
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Modal Body */}
        <div className="mt-4">
          {children} {/* This is where the CustomerForm will go */}
        </div>
      </div>
    </div>
  );
}

export default Modal;