import { capitalize, formatDate, todayISO } from '@/lib/dates'
import { formatCurrency, frequencyText } from '@/lib/format'
import { isOverdue, nextChargeFrom } from '@/lib/schedule'
import { cn } from '@/lib/utils'
import type { Payment } from '@/types/payment'
import { InstallmentsProgress } from './installments-progress'
import { PaymentActions } from './payment-actions'
import { StatusBadge, TypeBadge } from './payment-badges'
import { ServiceAvatar } from './service-avatar'
import { usePaymentDialogs } from './payment-dialogs-context'

export const LIST_GRID = 'md:grid md:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)_minmax(0,1.1fr)_minmax(0,1fr)_6.5rem_2.5rem] md:items-center md:gap-4'

export function PaymentListItem({ payment }: { payment: Payment }) {
  const { openDetail } = usePaymentDialogs()
  const today = todayISO()
  const overdue = isOverdue(payment, today)
  // Si hay un cobro vencido sin confirmar, se muestra ese en lugar del siguiente.
  const next = payment.status === 'finished' ? null : overdue ? payment.nextChargeDate : nextChargeFrom(payment, today)
  const inactive = payment.status !== 'active'

  return (
    <div className={cn('group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-muted/50 sm:px-5', LIST_GRID)}>
      <button onClick={() => openDetail(payment)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
        <ServiceAvatar name={payment.name} className={cn(inactive && 'opacity-50 grayscale')} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className={cn('truncate text-sm font-medium', inactive && 'text-muted-foreground')}>{payment.name}</p>
            <span className="md:hidden">{payment.status !== 'active' && <StatusBadge status={payment.status} />}</span>
          </div>
          <p className="truncate text-xs text-muted-foreground md:hidden">
            {frequencyText(payment)}
            {next && (
              <>
                {' · '}
                <span className={cn(overdue && 'font-medium text-warning')}>
                  {overdue ? 'Vencido ' : ''}
                  {formatDate(next, 'd MMM')}
                </span>
              </>
            )}
          </p>
          {payment.type === 'financing' ? (
            <div className="mt-1.5 flex max-w-48 items-center gap-2">
              <InstallmentsProgress payment={payment} compact />
              <span className="shrink-0 text-[11px] text-muted-foreground tabular">
                {(payment.totalInstallments ?? 0) - (payment.remainingInstallments ?? 0)}/{payment.totalInstallments}
              </span>
            </div>
          ) : (
            payment.notes && <p className="hidden truncate text-xs text-muted-foreground md:block">{payment.notes}</p>
          )}
        </div>
      </button>

      <div className="hidden md:block">
        <TypeBadge type={payment.type} />
      </div>
      <div className="hidden text-sm md:block">
        {next ? (
          <span className={cn(overdue && 'font-medium text-warning')}>{capitalize(formatDate(next, 'd MMM yyyy'))}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        )}
        <p className="text-xs text-muted-foreground">{frequencyText(payment)}</p>
      </div>
      <div className="hidden md:block">
        <StatusBadge status={payment.status} />
      </div>
      <p className={cn('text-right text-sm font-semibold tabular', inactive && 'text-muted-foreground')}>{formatCurrency(payment.amount)}</p>
      <div className="flex justify-end">
        <PaymentActions payment={payment} />
      </div>
    </div>
  )
}
