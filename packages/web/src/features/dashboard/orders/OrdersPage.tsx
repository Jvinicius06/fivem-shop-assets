import { useTranslation } from 'react-i18next';

export function OrdersPage() {
  const { t } = useTranslation('dashboard');

  return (
    <div>
      <h1 className="text-3xl font-bold">{t('orders.title', 'Meus Pedidos')}</h1>
      <p className="mt-2 text-muted-foreground">{t('orders.subtitle', 'Historico de compras')}</p>

      <div className="mt-8 rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">Nenhum pedido encontrado</p>
      </div>
    </div>
  );
}
