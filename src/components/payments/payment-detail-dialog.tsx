import { CheckIcon, PauseIcon, PencilIcon, PlayIcon, Trash2Icon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { capitalize, formatDate, relativeDay, todayISO } from '@/lib/dates'
import { formatCurrency, frequencyText } from '@/lib/format'
import { financingSummary, isOverdue, lastInstallmentDate, monthlyEquivalent, overdueCount, upcomingChargeDates } from '@/lib/schedule'
import { cn } from '@/lib/utils'
import type { Payment } from '@/types/payment'
import { StatusBadge, TypeBadge } from './payment-badges'
import { usePaymentDialogs } from './payment-dialogs-context'
import { ServiceAvatar } from './service-avatar'
import { usePaymentCommands } from './use-payment-commands'

export function PaymentDetailDialog({ payment, onOpenChange }: { payment?: Payment; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={!!payment} onOpenChange={onOpenChange}>
      <DialogContent>{payment && <DetailBody payment={payment} />}</DialogContent>
    </Dialog>
  )
}

function DetailBody({ payment: p }: { payment: Payment }) {
  const { openEdit, confirmDelete } = usePaymentDialogs()
  const { markPaid, settle, pause } = usePaymentCommands()
  const today = todayISO()
  const active = p.status === 'active'
  const overdue = isOverdue(p, today)
  const pendingCount = overdueCount(p, today)
  const upcoming = p.status === 'finished' ? [] : upcomingChargeDates(p, overdue ? p.nextChargeDate : today, 5)
  const fin = p.type === 'financing' ? financingSummary(p) : null
  const lastDate = lastInstallmentDate(p) ?? p.endDate

  return (
    <>
      <div className="flex-1 overflow-y-auto">
        {/* Cabecera */}
        <div className="flex items-start gap-4 px-6 pt-6 pr-14">
          <ServiceAvatar name={p.name} size="lg" />
          <div className="min-w-0">
            <DialogTitle className="truncate">{p.name}</DialogTitle>
            <DialogDescription asChild>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <TypeBadge type={p.type} />
                <StatusBadge status={p.status} />
              </div>
            </DialogDescription>
          </div>
        </div>

        <div className="px-6 pt-5">
          <p className="text-[32px] leading-none font-semibold tracking-tight tabular">{formatCurrency(p.amount)}</p>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {frequencyText(p)}
            {p.type === 'financing' && ' · por cuota'}
          </p>
        </div>

        {overdue && (
          <div className="mx-6 mt-5 flex items-center justify-between gap-3 rounded-2xl bg-warning/12 px-4 py-3">
            <p className="text-sm">
              <span className="font-medium">{pendingCount === 1 ? '1 cobro sin confirmar' : `${pendingCount} cobros sin confirmar`}</span>
              <span className="block text-xs text-muted-foreground">Desde el {formatDate(p.nextChargeDate)}</span>
            </p>
            <Button size="sm" onClick={() => settle(p)}>
              Confirmar
            </Button>
          </div>
        )}

        {/* Datos clave */}
        <div className="grid grid-cols-2 gap-3 px-6 pt-5">
          <Tile label="Próximo cobro">
            {p.status === 'finished' ? (
              '—'
            ) : (
              <>
                {capitalize(formatDate(p.nextChargeDate, 'd MMM yyyy'))}
                <span className={cn('block text-xs font-normal', overdue ? 'text-warning' : 'text-muted-foreground')}>
                  {relativeDay(p.nextChargeDate)}
                </span>
              </>
            )}
          </Tile>
          <Tile label="Equivale a">
            {p.status === 'finished' ? (
              '—'
            ) : (
              <>
                {formatCurrency(monthlyEquivalent(p))}
                <span className="block text-xs font-normal text-muted-foreground">al mes</span>
              </>
            )}
          </Tile>
          {fin ? (
            <Tile label="Cuotas restantes">
              {fin.remaining}
              <span className="block text-xs font-normal text-muted-foreground">de {fin.total}</span>
            </Tile>
          ) : (
            <Tile label="Coste anual">{formatCurrency(monthlyEquivalent(p) * 12)}</Tile>
          )}
          <Tile label={p.type === 'financing' ? 'Última cuota' : 'Finaliza'}>
            {lastDate ? (
              capitalize(formatDate(lastDate, 'd MMM yyyy'))
            ) : (
              <span className="text-muted-foreground">{p.status === 'finished' ? 'Completado' : 'Sin fecha'}</span>
            )}
          </Tile>
        </div>

        {/* Financiación */}
        {fin && fin.total > 0 && (
          <div className="mx-6 mt-5 rounded-2xl bg-primary-soft/60 p-4">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-medium">
                {fin.paid} de {fin.total} cuotas
              </p>
              <p className="text-xs text-muted-foreground tabular">{Math.round(fin.progress * 100)}%</p>
            </div>
            <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-card">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${fin.progress * 100}%` }} />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
              <Amount label="Pagado" value={fin.paidAmount} />
              <Amount label="Pendiente" value={fin.remainingAmount} />
              <Amount label="Total" value={fin.totalAmount} />
            </div>
          </div>
        )}

        {/* Próximos cobros */}
        {upcoming.length > 0 && active && (
          <div className="px-6 pt-5">
            <p className="text-xs font-medium text-muted-foreground">Próximos cobros</p>
            <ul className="mt-2 divide-y">
              {upcoming.map((d, i) => (
                <li key={d} className="flex items-center justify-between py-2.5 text-sm">
                  <span className={cn(i === 0 && 'font-medium')}>{capitalize(formatDate(d, "EEEE, d 'de' MMMM yyyy"))}</span>
                  <span className="text-muted-foreground tabular">{formatCurrency(p.amount)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {p.notes && (
          <div className="px-6 pt-5">
            <p className="text-xs font-medium text-muted-foreground">Notas</p>
            <p className="mt-1.5 text-sm whitespace-pre-line">{p.notes}</p>
          </div>
        )}
        <div className="h-6" />
      </div>

      {/* Acciones */}
      <div className="flex items-center gap-2 border-t px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <Button variant="ghost" size="icon" onClick={() => confirmDelete(p)} aria-label="Eliminar" className="hover:text-destructive">
          <Trash2Icon />
        </Button>
        {p.status !== 'finished' && (
          <Button variant="ghost" size="icon" onClick={() => pause(p)} aria-label={active ? 'Pausar' : 'Reanudar'} title={active ? 'Pausar' : 'Reanudar'}>
            {active ? <PauseIcon /> : <PlayIcon />}
          </Button>
        )}
        <Button variant="outline" onClick={() => openEdit(p)} className="ml-auto">
          <PencilIcon /> Editar
        </Button>
        {active && !overdue && (
          <Button onClick={() => markPaid(p)}>
            <CheckIcon />
            <span className="hidden sm:inline">Marcar como pagado</span>
            <span className="sm:hidden">Pagado</span>
          </Button>
        )}
      </div>
    </>
  )
}

function Tile({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <div className="mt-1 text-sm font-semibold tabular">{children}</div>
    </div>
  )
}

function Amount({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-semibold tabular">{formatCurrency(value)}</p>
    </div>
  )
}
