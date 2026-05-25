import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

const ProtectedRoute = () => {
  const { token: reduxToken } = useSelector((state) => state.auth);
  
  // Always check localStorage
  const localToken = localStorage.getItem('token');
  
  const isAuthenticated = reduxToken || localToken;

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;