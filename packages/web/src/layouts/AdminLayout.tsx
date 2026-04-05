import { Outlet, useParams, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Package,
  Users,
  Key,
  ShoppingBag,
  Ticket,
  Settings,
  Menu,
  ChevronLeft,
  Shield,
} from 'lucide-react';
import { LocaleLink } from '@/components/LocaleLink';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { useUIStore } from '@/stores/ui-store';
import { cn } from '@/lib/cn';

const navItems = [
  { icon: LayoutDashboard, labelKey: 'nav.dashboard', path: '/admin' },
  { icon: Package, labelKey: 'nav.scripts', path: '/admin/scripts' },
  { icon: Users, labelKey: 'nav.customers', path: '/admin/customers' },
  { icon: Key, labelKey: 'nav.licenses', path: '/admin/licenses' },
  { icon: ShoppingBag, labelKey: 'nav.orders', path: '/admin/orders' },
  { icon: Ticket, labelKey: 'nav.coupons', path: '/admin/coupons' },
  { icon: Settings, labelKey: 'nav.settings', path: '/admin/settings' },
];

export function AdminLayout() {
  const { t } = useTranslation('admin');
  const { locale } = useParams();
  const location = useLocation();
  const { sidebarOpen, setSidebarOpen, toggleSidebar } = useUIStore();

  return (
    <div className="flex min-h-screen">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-border bg-card transition-transform lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" />
            <span className="text-lg font-bold">Admin</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden">
            <ChevronLeft className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const fullPath = `/${locale}${item.path}`;
            const isActive =
              item.path === '/admin'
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

        <div className="border-t border-border p-3">
          <LocaleLink
            to="/dashboard"
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            {t('nav.backToDashboard', 'Voltar ao Dashboard')}
          </LocaleLink>
        </div>
      </aside>

      {/* Content */}
      <div className="flex flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur lg:justify-end">
          <button onClick={toggleSidebar} className="rounded-md p-2 lg:hidden">
            <Menu className="h-5 w-5" />
          </button>
          <LocaleSwitcher />
        </header>
        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
