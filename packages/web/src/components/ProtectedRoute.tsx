import { Navigate, Outlet, useParams } from 'react-router';
import { useAuthStore } from '@/stores/auth-store';

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuthStore();
  const { locale } = useParams();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/${locale || 'pt-BR'}/auth/login`} replace />;
  }

  return <Outlet />;
}
