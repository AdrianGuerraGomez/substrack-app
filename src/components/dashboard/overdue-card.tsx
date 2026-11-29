import { AlertCircleIcon } from 'lucide-react'
import { usePaymentDialogs } from '@/components/payments/payment-dialogs-context'
import { ServiceAvatar } from '@/components/payments/service-avatar'
import { usePaymentCommands } from '@/components/payments/use-payment-commands'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, todayISO } from '@/lib/dates'
import { formatCurrency } from '@/lib/format'
import { overdueCount } from '@/lib/schedule'
import type { Payment } from '@/types/payment'

/** Pagos cuyo cobro ya ha pasado y aún no se ha confirmado. */
export function OverdueCard({ payments }: { payments: Payment[] }) {
  const { settle } = usePaymentCommands()
  const { openDetail } = usePaymentDialogs()
  const today = todayISO()
  if (!payments.length) return null

  return (
    <Card className="mb-4 border-warning/30 lg:mb-6">
      <div className="flex items-center justify-between gap-3 px-5 pt-5 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex size-8 items-center justify-center rounded-lg bg-warning/15 text-warning">
            <AlertCircleIcon className="size-4" />
          </div>
          <div>
            <p className="text-[15px] font-semibold tracking-tight">Cobros por confirmar</p>
            <p className="text-xs text-muted-foreground">Ya han pasado. Confírmalos para avanzar al siguiente cobro.</p>
          </div>
        </div>
        {payments.length > 1 && (
          <Button variant="soft" size="sm" onClick={() => payments.forEach(settle)} className="hidden sm:inline-flex">
            Confirmar todos
          </Button>
        )}
      </div>
      <div className="divide-y px-5 pt-2 pb-3 sm:px-6">
        {payments.map((p) => {
          const count = overdueCount(p, today)
          return (
            <div key={p.id} className="flex items-center gap-3 py-3">
              <button onClick={() => openDetail(p)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-left">
                <ServiceAvatar name={p.name} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{p.name}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {count > 1 ? `${count} cobros desde el ${formatDate(p.nextChargeDate, 'd MMM')}` : `Vencía el ${formatDate(p.nextChargeDate, 'd MMM')}`}
                  </p>
                </div>
              </button>
              <p className="text-sm font-semibold tabular">{formatCurrency(p.amount * count)}</p>
              <Button size="sm" variant="outline" onClick={() => settle(p)}>
                Confirmar
              </Button>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
