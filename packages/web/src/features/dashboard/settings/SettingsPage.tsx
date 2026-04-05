import { useTranslation } from 'react-i18next';
import { useAuthStore } from '@/stores/auth-store';

export function SettingsPage() {
  const { t } = useTranslation('dashboard');
  const { user } = useAuthStore();

  return (
    <div>
      <h1 className="text-3xl font-bold">{t('settings.title', 'Configuracoes')}</h1>

      <div className="mt-8 max-w-2xl space-y-6">
        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Perfil</h2>
          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium">Nome</label>
              <input
                type="text"
                defaultValue={user?.displayName || ''}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium">GitHub Username</label>
              <input
                type="text"
                defaultValue={user?.githubUsername || ''}
                placeholder="seu-username"
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              />
              <p className="mt-1 text-xs text-muted-foreground">
                Necessario para acesso via git clone
              </p>
            </div>
          </div>
          <div className="mt-6">
            <button className="rounded-md bg-primary px-6 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
              Salvar
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Discord</h2>
          <div className="mt-4 flex items-center gap-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5865F2]/10 text-[#5865F2]">
              D
            </div>
            <div>
              <p className="font-medium">{user?.discordUsername || 'Nao vinculado'}</p>
              <p className="text-sm text-muted-foreground">
                {user?.discordId ? `ID: ${user.discordId}` : 'Vincule sua conta Discord'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
