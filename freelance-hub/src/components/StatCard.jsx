// src/components/StatCard.jsx

import React from 'react';

function StatCard({ title, value, description }) {
  return (
    <div className="p-6 bg-white rounded-lg shadow">
      <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider">
        {title}
      </h3>
      <p className="mt-1 text-3xl font-semibold text-gray-900">
        {value}
      </p>
      {description && (
        <p className="mt-1 text-sm text-gray-600">
          {description}
        </p>
      )}
    </div>
  );
}

export default StatCard;