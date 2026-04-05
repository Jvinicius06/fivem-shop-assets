import { Outlet } from 'react-router';
import { LocaleLink } from '@/components/LocaleLink';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <LocaleLink to="/store" className="mb-8 text-2xl font-bold text-primary">
        LojaFiveM
      </LocaleLink>
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-8">
        <Outlet />
      </div>
    </div>
  );
}
