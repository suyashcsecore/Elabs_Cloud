import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Skeleton from './Skeleton';

/**
 * Guard for authenticated users
 */
export function ProtectedRoute({ children, loadingFallback }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return loadingFallback ?? (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-6">
        <div className="h-8 w-64 bg-[#141414] border border-[#292929] rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="h-32 bg-[#141414] border border-[#292929] rounded-2xl animate-pulse" />
          <div className="h-32 bg-[#141414] border border-[#292929] rounded-2xl animate-pulse" />
          <div className="h-32 bg-[#141414] border border-[#292929] rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

/**
 * Guard for specific roles (e.g. ['ADMIN'] or ['ORGANIZER', 'ADMIN'])
 */
export function RoleRoute({ children, allowedRoles = [] }) {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14 space-y-6">
        <div className="h-8 w-64 bg-[#141414] border border-[#292929] rounded-xl animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div className="h-32 bg-[#141414] border border-[#292929] rounded-2xl animate-pulse" />
          <div className="h-32 bg-[#141414] border border-[#292929] rounded-2xl animate-pulse" />
          <div className="h-32 bg-[#141414] border border-[#292929] rounded-2xl animate-pulse" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user?.role)) {
    // Redirect unauthorized user back to home
    return <Navigate to="/" replace />;
  }

  return children;
}
