import { useState } from 'react';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  Key,
  Server,
  Activity,
  Clock,
  Plus,
  Eye,
  EyeOff,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ArrowLeft,
} from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';
import { CopyButton } from '@/components/CopyButton';
import { LocaleLink } from '@/components/LocaleLink';
import { cn } from '@/lib/cn';

// Mock data
const mockLicense = {
  id: 'lic_1',
  keyPrefix: 'LIC-ADVG',
  fullKey: 'LIC-ADVG-a1b2c3d4e5f6g7h8',
  scriptName: 'Advanced Garage',
  scriptId: 'advanced-garage',
  status: 'active' as const,
  type: 'per_account',
  maxActivations: 3,
  currentActivationCount: 2,
  maxTransfers: 2,
  transferCount: 0,
  createdAt: '2026-03-01T00:00:00Z',
  expiresAt: null,
  activations: [
    {
      id: 'act_1',
      hostname: 'Meu Server RP',
      serverIp: '185.220.10.45:30120',
      cfxLicense: 'cfxk_xxxx...xxxx',
      isActive: true,
      lastSeenAt: new Date(Date.now() - 3 * 60 * 1000).toISOString(),
      lastClientVersion: '2.1.0',
    },
    {
      id: 'act_2',
      hostname: 'Server de Teste',
      serverIp: '192.168.1.100:30120',
      cfxLicense: 'cfxk_yyyy...yyyy',
      isActive: true,
      lastSeenAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      lastClientVersion: '2.0.9',
    },
  ],
  connectionLog: [
    { time: '10:32', ip: '185.220.10.45', result: 'success', resource: 'advanced-garage' },
    { time: '10:30', ip: '185.220.10.45', result: 'success', resource: 'advanced-garage' },
    { time: '09:15', ip: '45.33.21.100', result: 'failed', resource: 'advanced-garage', error: 'BINDING_MISMATCH' },
    { time: '08:00', ip: '192.168.1.100', result: 'success', resource: 'advanced-garage' },
  ],
  timeline: [
    { type: 'license_validated', time: '10:32', details: 'Validated by 185.220.10.45' },
    { type: 'license_activated', time: '09:00', details: 'Activated on Server de Teste' },
    { type: 'license_validation_failed', time: '08:45', details: 'Unauthorized attempt from 45.33.21.100' },
    { type: 'license_created', time: '2026-03-01', details: 'License created via purchase' },
  ],
};

type Tab = 'overview' | 'servers' | 'connections' | 'timeline';

function ServerStatusDot({ lastSeenAt }: { lastSeenAt: string }) {
  const diff = Date.now() - new Date(lastSeenAt).getTime();
  const minutes = diff / 60000;

  let color = 'bg-status-revoked';
  let label = 'Offline';
  if (minutes < 10) {
    color = 'bg-status-active';
    label = 'Online';
  } else if (minutes < 60) {
    color = 'bg-status-expired';
    label = 'Recente';
  }

  return (
    <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
      <span className={cn('h-2 w-2 rounded-full', color)} />
      {label}
    </span>
  );
}

export function LicenseDetailPage() {
  const { licenseId } = useParams();
  const { t } = useTranslation('dashboard');
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [showKey, setShowKey] = useState(false);

  const license = mockLicense;
  const hasUnauthorized = license.connectionLog.some((c) => c.result === 'failed');

  const tabs: { id: Tab; label: string; icon: typeof Key }[] = [
    { id: 'overview', label: 'Visao Geral', icon: Key },
    { id: 'servers', label: `Servidores (${license.currentActivationCount}/${license.maxActivations})`, icon: Server },
    { id: 'connections', label: 'Conexoes', icon: Activity },
    { id: 'timeline', label: 'Historico', icon: Clock },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <LocaleLink
          to="/dashboard/licenses"
          className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('licenses.backToList', 'Voltar')}
        </LocaleLink>

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold">{license.scriptName}</h1>
            <div className="mt-2 flex items-center gap-3">
              <StatusBadge status={license.status} />
              <span className="text-sm capitalize text-muted-foreground">
                {license.type.replace(/_/g, ' ')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Unauthorized Alert */}
      {hasUnauthorized && (
        <div className="mb-6 flex items-center gap-3 rounded-lg border border-status-suspended/30 bg-status-suspended/5 p-4">
          <AlertTriangle className="h-5 w-5 text-status-suspended" />
          <div>
            <p className="font-medium text-status-suspended">Tentativa nao autorizada detectada</p>
            <p className="text-sm text-muted-foreground">
              Um servidor nao autorizado tentou usar sua licenca. Verifique a aba de conexoes.
            </p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition-colors',
              activeTab === tab.id
                ? 'border-primary text-primary'
                : 'border-transparent text-muted-foreground hover:text-foreground',
            )}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* License Key */}
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="mb-3 text-sm font-medium text-muted-foreground">Chave da Licenca</h3>
            <div className="flex items-center gap-3">
              <code className="flex-1 rounded-lg bg-muted px-4 py-3 font-mono text-sm">
                {showKey ? license.fullKey : `${license.keyPrefix}-••••••••••••••••`}
              </code>
              <button
                onClick={() => setShowKey(!showKey)}
                className="rounded-md p-2 text-muted-foreground hover:bg-accent"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
              <CopyButton text={showKey ? license.fullKey : license.keyPrefix} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              A chave completa foi enviada para seu Discord DM no momento da compra.
            </p>
          </div>

          {/* Info Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Servidores</p>
              <p className="mt-1 text-2xl font-bold">
                {license.currentActivationCount}
                <span className="text-base font-normal text-muted-foreground">
                  /{license.maxActivations}
                </span>
              </p>
              <div className="mt-2 h-2 rounded-full bg-muted">
                <div
                  className="h-2 rounded-full bg-primary"
                  style={{
                    width: `${(license.currentActivationCount / license.maxActivations) * 100}%`,
                  }}
                />
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Transferencias</p>
              <p className="mt-1 text-2xl font-bold">
                {license.transferCount}
                <span className="text-base font-normal text-muted-foreground">
                  /{license.maxTransfers}
                </span>
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Criada em</p>
              <p className="mt-1 font-medium">
                {new Date(license.createdAt).toLocaleDateString('pt-BR')}
              </p>
            </div>
            <div className="rounded-xl border border-border bg-card p-5">
              <p className="text-sm text-muted-foreground">Expiracao</p>
              <p className="mt-1 font-medium">{license.expiresAt || 'Permanente'}</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'servers' && (
        <div className="space-y-4">
          <div className="flex justify-between">
            <p className="text-sm text-muted-foreground">
              {license.currentActivationCount} de {license.maxActivations} slots usados
            </p>
            {license.currentActivationCount < license.maxActivations && (
              <button className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90">
                <Plus className="h-4 w-4" />
                Adicionar Servidor
              </button>
            )}
          </div>

          {license.activations.map((activation) => (
            <div
              key={activation.id}
              className="rounded-xl border border-border bg-card p-5"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h3 className="font-medium">{activation.hostname}</h3>
                    <ServerStatusDot lastSeenAt={activation.lastSeenAt} />
                  </div>
                  <div className="mt-2 space-y-1 text-sm text-muted-foreground">
                    <p>IP: {activation.serverIp}</p>
                    <p>CFX: {activation.cfxLicense}</p>
                    <p>Versao: {activation.lastClientVersion}</p>
                    <p>
                      Visto:{' '}
                      {new Date(activation.lastSeenAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
                <button className="rounded-md border border-border px-3 py-1.5 text-sm text-muted-foreground hover:border-destructive hover:text-destructive">
                  Desativar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'connections' && (
        <div className="rounded-xl border border-border">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Hora</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">IP</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Recurso</th>
                  <th className="px-4 py-3 text-left font-medium text-muted-foreground">Resultado</th>
                </tr>
              </thead>
              <tbody>
                {license.connectionLog.map((log, i) => (
                  <tr key={i} className="border-b border-border last:border-0">
                    <td className="px-4 py-3 font-mono text-xs">{log.time}</td>
                    <td className="px-4 py-3 font-mono text-xs">{log.ip}</td>
                    <td className="px-4 py-3">{log.resource}</td>
                    <td className="px-4 py-3">
                      {log.result === 'success' ? (
                        <span className="inline-flex items-center gap-1 text-status-active">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-status-revoked">
                          <XCircle className="h-3.5 w-3.5" />
                          {log.error}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'timeline' && (
        <div className="space-y-4">
          {license.timeline.map((event, i) => (
            <div key={i} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full',
                    event.type.includes('failed')
                      ? 'bg-status-revoked/10 text-status-revoked'
                      : event.type.includes('created')
                        ? 'bg-primary/10 text-primary'
                        : 'bg-status-active/10 text-status-active',
                  )}
                >
                  {event.type.includes('failed') ? (
                    <XCircle className="h-4 w-4" />
                  ) : event.type.includes('created') ? (
                    <Key className="h-4 w-4" />
                  ) : (
                    <CheckCircle2 className="h-4 w-4" />
                  )}
                </div>
                {i < license.timeline.length - 1 && <div className="h-full w-px bg-border" />}
              </div>
              <div className="pb-6">
                <p className="text-sm font-medium">{event.type.replace(/_/g, ' ')}</p>
                <p className="text-sm text-muted-foreground">{event.details}</p>
                <p className="mt-1 text-xs text-muted-foreground">{event.time}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
