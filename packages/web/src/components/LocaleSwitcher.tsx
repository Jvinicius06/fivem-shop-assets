import { useLocale } from '@/hooks/use-locale';
import type { SupportedLocale } from '@loja-fivem/shared';

const localeLabels: Record<SupportedLocale, string> = {
  'pt-BR': 'PT',
  en: 'EN',
};

export function LocaleSwitcher() {
  const { locale, switchLocale } = useLocale();
  const nextLocale: SupportedLocale = locale === 'pt-BR' ? 'en' : 'pt-BR';

  return (
    <button
      onClick={() => switchLocale(nextLocale)}
      className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
    >
      {localeLabels[nextLocale]}
    </button>
  );
}
