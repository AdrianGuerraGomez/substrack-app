import type { Payment } from '@/types/payment'

export function InstallmentsProgress({ payment, compact }: { payment: Payment; compact?: boolean }) {
  const total = payment.totalInstallments ?? 0
  const remaining = payment.remainingInstallments ?? 0
  if (!total) return null
  const paid = Math.max(0, total - remaining)
  const pct = Math.round((paid / total) * 100)
  return (
    <div className={compact ? 'w-full' : 'w-full space-y-1.5'}>
      {!compact && (
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>
            {paid} de {total} cuotas
          </span>
          <span>{remaining} restantes</span>
        </div>
      )}
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
