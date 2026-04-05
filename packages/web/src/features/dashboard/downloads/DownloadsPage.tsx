import { useTranslation } from 'react-i18next';

export function DownloadsPage() {
  const { t } = useTranslation('dashboard');

  return (
    <div>
      <h1 className="text-3xl font-bold">{t('downloads.title', 'Downloads')}</h1>
      <p className="mt-2 text-muted-foreground">
        {t('downloads.subtitle', 'Scripts comprados e instrucoes de instalacao')}
      </p>

      <div className="mt-8 rounded-xl border border-border bg-card p-8 text-center">
        <p className="text-muted-foreground">Nenhum download disponivel</p>
      </div>
    </div>
  );
}
