import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { useLocale } from '@/hooks/use-locale';
import { useAuth } from '@/hooks/use-auth';

export function RootLayout() {
  useLocale();
  useAuth();

  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      }
    >
      <Outlet />
    </Suspense>
  );
}
