import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { LocaleLink } from '@/components/LocaleLink';
import { useCartStore } from '@/stores/cart-store';

export function CartPage() {
  const { t } = useTranslation('store');
  const { items, removeItem } = useCartStore();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-bold">{t('cart.title', 'Carrinho')}</h1>

      {items.length === 0 ? (
        <div className="mt-8 text-center">
          <p className="text-muted-foreground">{t('cart.empty', 'Seu carrinho esta vazio')}</p>
          <LocaleLink
            to="/store"
            className="mt-4 inline-block rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {t('cart.browse', 'Ver scripts')}
          </LocaleLink>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <div
              key={item.scriptId}
              className="flex items-center justify-between rounded-lg border border-border bg-card p-4"
            >
              <div>
                <h3 className="font-medium">{item.scriptName}</h3>
                <p className="text-sm text-muted-foreground">{item.licenseType}</p>
              </div>
              <div className="flex items-center gap-4">
                <span className="font-semibold">
                  {(item.price / 100).toLocaleString('pt-BR', {
                    style: 'currency',
                    currency: item.currency,
                  })}
                </span>
                <button
                  onClick={() => removeItem(item.scriptId)}
                  className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}

          <div className="flex justify-end pt-4">
            <LocaleLink
              to="/checkout"
              className="rounded-md bg-primary px-8 py-3 font-medium text-primary-foreground hover:bg-primary/90"
            >
              {t('cart.checkout', 'Finalizar Compra')}
            </LocaleLink>
          </div>
        </div>
      )}
    </div>
  );
}
