import { useTranslation } from 'react-i18next';
import { Key, ShoppingBag, DollarSign } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';

export function DashboardOverview() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuthStore();

  const stats = [
    {
      icon: DollarSign,
      label: t('overview.totalSpent', 'Total Gasto'),
      value: ((user?.totalSpent || 0) / 100).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      }),
    },
    {
      icon: Key,
      label: t('overview.activeLicenses', 'Licencas Ativas'),
      value: '0',
    },
    {
      icon: ShoppingBag,
      label: t('overview.purchases', 'Compras'),
      value: String(user?.purchaseCount || 0),
    },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">{t('overview.title', 'Dashboard')}</h1>
      <p className="mt-2 text-muted-foreground">
        {t('overview.welcome', 'Bem-vindo de volta')}, {user?.displayName || 'User'}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <stat.icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="text-2xl font-bold">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
