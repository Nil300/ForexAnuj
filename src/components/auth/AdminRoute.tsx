import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSession } from './SessionContextProvider';
import { useIsAdmin } from '@/hooks/use-is-admin';
import { Loader2 } from 'lucide-react';

interface AdminRouteProps {
  children: React.ReactNode;
}

const AdminRoute: React.FC<AdminRouteProps> = ({ children }) => {
  const { session, isLoading: isSessionLoading } = useSession();
  const { isAdmin, isProfileLoading } = useIsAdmin();

  const isLoading = isSessionLoading || isProfileLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="text-lg text-primary ml-2">Checking permissions...</p>
      </div>
    );
  }

  // 1. Must be authenticated (handled by ProtectedRoute logic, but we check session here too)
  if (!session) {
    return <Navigate to="/login" replace />;
  }

  // 2. Must be an admin
  if (!isAdmin) {
    // Redirect non-admin users to the home page
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default AdminRoute;