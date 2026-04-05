import { cn } from '@/lib/cn';
import type { LicenseStatus, OrderStatus } from '@loja-fivem/shared';

type Status = LicenseStatus | OrderStatus;

const statusStyles: Record<string, string> = {
  active: 'bg-status-active/10 text-status-active border-status-active/20',
  paid: 'bg-status-active/10 text-status-active border-status-active/20',
  expired: 'bg-status-expired/10 text-status-expired border-status-expired/20',
  suspended: 'bg-status-suspended/10 text-status-suspended border-status-suspended/20',
  revoked: 'bg-status-revoked/10 text-status-revoked border-status-revoked/20',
  disputed: 'bg-status-revoked/10 text-status-revoked border-status-revoked/20',
  pending: 'bg-muted text-muted-foreground border-border',
  refunded: 'bg-muted text-muted-foreground border-border',
};

interface StatusBadgeProps {
  status: Status;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize',
        statusStyles[status] || 'bg-muted text-muted-foreground border-border',
        className,
      )}
    >
      {status}
    </span>
  );
}
