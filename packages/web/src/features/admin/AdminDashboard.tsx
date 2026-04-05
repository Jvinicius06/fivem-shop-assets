import { useTranslation } from 'react-i18next';
import { DollarSign, ShoppingBag, Users, Key } from 'lucide-react';

export function AdminDashboard() {
  const { t } = useTranslation('admin');

  const stats = [
    { icon: DollarSign, label: 'Receita Hoje', value: 'R$ 0,00' },
    { icon: ShoppingBag, label: 'Pedidos Hoje', value: '0' },
    { icon: Users, label: 'Novos Usuarios', value: '0' },
    { icon: Key, label: 'Licencas Ativas', value: '0' },
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold">{t('dashboard.title', 'Admin Dashboard')}</h1>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
