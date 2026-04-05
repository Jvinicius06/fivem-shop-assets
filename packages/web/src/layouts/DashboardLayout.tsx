import { Outlet, useParams, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Key,
  ShoppingBag,
  Download,
  Settings,
  Menu,
  LogOut,
  ChevronLeft,
} from 'lucide-react';
import { LocaleLink } from '@/components/LocaleLink';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { useAuthStore } from '@/stores/auth-store';
import { useUIStore } from '@/stores/ui-store';
import { cn } from '@/lib/cn';

const navItems = [
  { icon: LayoutDashboard, labelKey: 'nav.overview', path: '/dashboard' },
  { icon: Key, labelKey: 'nav.licenses', path: '/dashboard/licenses' },
  { icon: ShoppingBag, labelKey: 'nav.orders', path: '/dashboard/orders' },
  { icon: Download, labelKey: 'nav.downloads', path: '/dashboard/downloads' },
  { icon: Settings, labelKey: 'nav.settings', path: '/dashboard/settings' },
];

function Sidebar() {
  const { t } = useTranslation('dashboard');
  const { locale } = useParams();
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { sidebarOpen, setSidebarOpen } = useUIStore();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        {/* Header */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <LocaleLink to="/store" className="text-lg font-bold text-primary">
            LojaFiveM
          </LocaleLink>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        {/* User info */}
        <div className="border-b border-border p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary">
              {user?.displayName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user?.displayName || 'User'}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const fullPath = `/${locale}${item.path}`;
            const isActive =
              item.path === '/dashboard'
                ? location.pathname === fullPath
                : location.pathname.startsWith(fullPath);

            return (
              <LocaleLink
                key={item.path}
                to={item.path}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
                  isActive
                    ? 'bg-primary/10 font-medium text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                <item.icon className="h-4 w-4" />
                {t(item.labelKey, item.labelKey.split('.').pop())}
              </LocaleLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="border-t border-border p-3">
          <button
            onClick={() => logout()}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <LogOut className="h-4 w-4" />
            {t('nav.logout', 'Sair')}
          </button>
        </div>
      </aside>
    </>
  );
}

function TopBar() {
  const { toggleSidebar } = useUIStore();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:justify-end">
      <button onClick={toggleSidebar} className="rounded-md p-2 lg:hidden">
        <Menu className="h-5 w-5" />
      </button>
      <LocaleSwitcher />
    </header>
  );
}

export function DashboardLayout() {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col">
        <TopBar />
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
