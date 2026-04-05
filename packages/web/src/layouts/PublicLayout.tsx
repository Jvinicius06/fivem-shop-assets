import { Outlet, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { ShoppingCart, LogIn } from 'lucide-react';
import { LocaleLink } from '@/components/LocaleLink';
import { LocaleSwitcher } from '@/components/LocaleSwitcher';
import { useAuthStore } from '@/stores/auth-store';
import { useCartStore } from '@/stores/cart-store';

function Header() {
  const { t } = useTranslation('common');
  const { isAuthenticated, user } = useAuthStore();
  const items = useCartStore((s) => s.items);
  const { locale } = useParams();

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <LocaleLink to="/store" className="text-xl font-bold text-primary">
            LojaFiveM
          </LocaleLink>
          <nav className="hidden items-center gap-6 md:flex">
            <LocaleLink
              to="/store"
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {t('nav.store', 'Loja')}
            </LocaleLink>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <LocaleSwitcher />

          <LocaleLink
            to="/cart"
            className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <ShoppingCart className="h-5 w-5" />
            {items.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                {items.length}
              </span>
            )}
          </LocaleLink>

          {isAuthenticated ? (
            <LocaleLink
              to="/dashboard"
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {user?.displayName || 'Dashboard'}
            </LocaleLink>
          ) : (
            <LocaleLink
              to="/auth/login"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <LogIn className="h-4 w-4" />
              {t('nav.login', 'Entrar')}
            </LocaleLink>
          )}
        </div>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border py-8">
      <div className="mx-auto max-w-7xl px-4 text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} LojaFiveM. Todos os direitos reservados.
      </div>
    </footer>
  );
}

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
