import { useTranslation } from 'react-i18next';

export function CheckoutPage() {
  const { t } = useTranslation('store');

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('checkout.title', 'Checkout')}</h1>
      <p className="mt-2 text-muted-foreground">
        {t('checkout.selectPayment', 'Selecione o metodo de pagamento')}
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <button className="flex flex-col items-center gap-3 rounded-xl border-2 border-border bg-card p-6 transition-colors hover:border-primary">
          <span className="text-2xl">💳</span>
          <span className="font-medium">Cartao de Credito</span>
          <span className="text-xs text-muted-foreground">via Stripe</span>
        </button>
        <button className="flex flex-col items-center gap-3 rounded-xl border-2 border-border bg-card p-6 transition-colors hover:border-primary">
          <span className="text-2xl">📱</span>
          <span className="font-medium">PIX</span>
          <span className="text-xs text-muted-foreground">via MercadoPago</span>
        </button>
      </div>
    </div>
  );
}
