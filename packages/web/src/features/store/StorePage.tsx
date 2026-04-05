import { useTranslation } from 'react-i18next';

export function StorePage() {
  const { t } = useTranslation('store');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('title', 'Loja de Scripts')}</h1>
      <p className="mt-2 text-muted-foreground">
        {t('subtitle', 'Scripts premium para seu servidor FiveM')}
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Script cards will go here */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="mb-4 h-40 rounded-lg bg-muted" />
          <h3 className="font-semibold">Advanced Garage</h3>
          <p className="mt-1 text-sm text-muted-foreground">Sistema avancado de garagem</p>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-lg font-bold text-primary">R$ 29,99</span>
            <button className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              {t('addToCart', 'Adicionar')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
