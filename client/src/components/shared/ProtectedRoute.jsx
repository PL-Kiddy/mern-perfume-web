import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" />;

  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    if (adminOnly && !payload.isAdmin) return <Navigate to="/" />;
    return children;
  } catch {
    return <Navigate to="/login" />;
  }
};

export default ProtectedRoute;
