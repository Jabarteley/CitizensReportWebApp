// components/ProtectedRoute.tsx
import React from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  user: any; // The authenticated user object
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, user }) => {
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

export default ProtectedRoute;