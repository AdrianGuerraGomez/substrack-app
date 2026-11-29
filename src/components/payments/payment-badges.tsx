import { Badge } from '@/components/ui/badge'
import { STATUS_LABELS, TYPE_LABELS } from '@/lib/format'
import type { PaymentStatus, PaymentType } from '@/types/payment'

export function TypeBadge({ type }: { type: PaymentType }) {
  return <Badge variant={type === 'financing' ? 'default' : 'muted'}>{TYPE_LABELS[type]}</Badge>
}

export function StatusBadge({ status }: { status: PaymentStatus }) {
  const variant = status === 'active' ? 'success' : status === 'paused' ? 'warning' : 'muted'
  return (
    <Badge variant={variant}>
      <span className="size-1.5 rounded-full bg-current" />
      {STATUS_LABELS[status]}
    </Badge>
  )
}
