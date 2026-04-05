import { Navigate, Outlet, useParams } from 'react-router';
import { useAuthStore } from '@/stores/auth-store';

export function AdminRoute() {
  const { role, isLoading } = useAuthStore();
  const { locale } = useParams();

  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
      </div>
    );
  }

  if (role !== 'admin' && role !== 'superadmin') {
    return <Navigate to={`/${locale || 'pt-BR'}/dashboard`} replace />;
  }

  return <Outlet />;
}
