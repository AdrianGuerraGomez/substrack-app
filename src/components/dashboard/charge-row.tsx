import { usePaymentDialogs } from '@/components/payments/payment-dialogs-context'
import { ServiceAvatar } from '@/components/payments/service-avatar'
import { capitalize, daysUntil, formatDate, relativeDay } from '@/lib/dates'
import { formatCurrency, TYPE_LABELS } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Charge } from '@/types/payment'

export function ChargeRow({ charge, showType = true }: { charge: Charge; showType?: boolean }) {
  const { payment, date } = charge
  const diff = daysUntil(date)
  const soon = diff >= 0 && diff <= 3
  const { openDetail } = usePaymentDialogs()
  return (
    <button
      type="button"
      onClick={() => openDetail(payment)}
      className="-mx-2 flex w-[calc(100%+1rem)] cursor-pointer items-center gap-3 rounded-xl px-2 py-3 text-left transition-colors hover:bg-muted/60"
    >
      <ServiceAvatar name={payment.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{payment.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {showType && <>{TYPE_LABELS[payment.type]} · </>}
          {capitalize(formatDate(date, "EEE d MMM"))}
        </p>
      </div>
      <div className="text-right">
        <p className="text-sm font-semibold tabular">{formatCurrency(payment.amount)}</p>
        <p className={cn('text-xs', soon ? 'font-medium text-primary' : 'text-muted-foreground')}>{relativeDay(date)}</p>
      </div>
    </button>
  )
}
