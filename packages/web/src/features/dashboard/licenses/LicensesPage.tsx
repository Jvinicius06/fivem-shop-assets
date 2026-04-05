import { useTranslation } from 'react-i18next';
import { Key, Plus, Server } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { CopyButton } from '@/components/CopyButton';
import { LocaleLink } from '@/components/LocaleLink';

// Mock data for initial UI development
const mockLicenses = [
  {
    id: 'lic_1',
    keyPrefix: 'LIC-ADVG',
    scriptName: 'Advanced Garage',
    status: 'active' as const,
    type: 'per_account',
    maxActivations: 3,
    currentActivationCount: 1,
    expiresAt: null,
    createdAt: '2026-03-01',
  },
  {
    id: 'lic_2',
    keyPrefix: 'LIC-MDTP',
    scriptName: 'MDT Policial',
    status: 'active' as const,
    type: 'per_server',
    maxActivations: 1,
    currentActivationCount: 1,
    expiresAt: null,
    createdAt: '2026-02-15',
  },
  {
    id: 'lic_3',
    keyPrefix: 'LIC-HUDS',
    scriptName: 'HUD System',
    status: 'expired' as const,
    type: 'subscription_monthly',
    maxActivations: 2,
    currentActivationCount: 0,
    expiresAt: '2026-03-28',
    createdAt: '2026-01-28',
  },
];

export function LicensesPage() {
  const { t } = useTranslation('dashboard');

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">{t('licenses.title', 'Minhas Licencas')}</h1>
          <p className="mt-2 text-muted-foreground">
            {t('licenses.subtitle', 'Gerencie suas licencas e servidores')}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="mt-6 flex gap-2">
        {['Todas', 'Ativas', 'Expiradas', 'Suspensas'].map((filter) => (
          <button
            key={filter}
            className="rounded-lg border border-border px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground first:border-primary first:bg-primary/10 first:text-primary"
          >
            {filter}
          </button>
        ))}
      </div>

      {/* License list */}
      <div className="mt-6 space-y-4">
        {mockLicenses.map((license) => (
          <LocaleLink
            key={license.id}
            to={`/dashboard/licenses/${license.id}`}
            className="block rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-4">
                <div className="rounded-lg bg-primary/10 p-2.5">
                  <Key className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold">{license.scriptName}</h3>
                  <div className="mt-1 flex items-center gap-2">
                    <code className="rounded bg-muted px-2 py-0.5 text-xs font-mono">
                      {license.keyPrefix}-••••••••••••
                    </code>
                    <CopyButton text={license.keyPrefix} />
                  </div>
                  <div className="mt-2 flex items-center gap-3 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Server className="h-3.5 w-3.5" />
                      {license.currentActivationCount}/{license.maxActivations} servers
                    </span>
                    <span className="capitalize">{license.type.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <StatusBadge status={license.status} />
                {license.expiresAt && (
                  <span className="text-xs text-muted-foreground">
                    Expira: {new Date(license.expiresAt).toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>
            </div>
          </LocaleLink>
        ))}
      </div>
    </div>
  );
}
