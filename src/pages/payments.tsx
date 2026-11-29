import { InboxIcon, PlusIcon, SearchIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/layout/page-header'
import { SampleDataBanner } from '@/components/layout/sample-data-banner'
import { usePaymentDialogs } from '@/components/payments/payment-dialogs-context'
import { LIST_GRID, PaymentListItem } from '@/components/payments/payment-list-item'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { todayISO } from '@/lib/dates'
import { formatCurrency, TYPE_LABELS_PLURAL } from '@/lib/format'
import { monthlyEquivalent, nextChargeFrom } from '@/lib/schedule'
import { cn } from '@/lib/utils'
import { usePayments } from '@/store/payments-context'
import type { PaymentStatus, PaymentType } from '@/types/payment'

type TypeFilter = 'all' | PaymentType
type StatusFilter = 'all' | PaymentStatus

const STATUS_ORDER: Record<PaymentStatus, number> = { active: 0, paused: 1, finished: 2 }

export function PaymentsPage() {
  const { payments } = usePayments()
  const { openCreate } = usePaymentDialogs()
  const [type, setType] = useState<TypeFilter>('all')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const c: Record<TypeFilter, number> = { all: payments.length, subscription: 0, monthly: 0, financing: 0 }
    for (const p of payments) c[p.type]++
    return c
  }, [payments])

  const filtered = useMemo(() => {
    const today = todayISO()
    const q = query.trim().toLowerCase()
    return payments
      .filter((p) => (type === 'all' || p.type === type) && (status === 'all' || p.status === status))
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.notes?.toLowerCase().includes(q))
      .map((p) => ({ p, next: p.status === 'finished' ? null : nextChargeFrom(p, today) }))
      .sort((a, b) => STATUS_ORDER[a.p.status] - STATUS_ORDER[b.p.status] || (a.next ?? '9').localeCompare(b.next ?? '9'))
      .map(({ p }) => p)
  }, [payments, type, status, query])

  const monthlyTotal = filtered.filter((p) => p.status === 'active').reduce((acc, p) => acc + monthlyEquivalent(p), 0)

  const tabs: { value: TypeFilter; label: string }[] = [
    { value: 'all', label: 'Todos' },
    ...(Object.keys(TYPE_LABELS_PLURAL) as PaymentType[]).map((t) => ({ value: t, label: TYPE_LABELS_PLURAL[t] })),
  ]

  return (
    <>
      <PageHeader
        title="Todos los pagos"
        description={
          <>
            {filtered.length} {filtered.length === 1 ? 'pago' : 'pagos'} · <span className="tabular">{formatCurrency(monthlyTotal)}</span> al mes
          </>
        }
        actions={
          <Button onClick={openCreate} className="hidden lg:inline-flex">
            <PlusIcon /> Nuevo pago
          </Button>
        }
      />

      <SampleDataBanner />

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="-mx-4 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0">
          <div className="inline-flex gap-1 rounded-xl bg-muted p-1">
            {tabs.map((t) => (
              <button
                key={t.value}
                onClick={() => setType(t.value)}
                className={cn(
                  'flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium whitespace-nowrap transition-all',
                  type === t.value ? 'bg-segment text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {t.label}
                <span className="text-[11px] text-muted-foreground tabular">{counts[t.value]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-2">
          <div className="relative flex-1 xl:w-60">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar…" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <Select value={status} onValueChange={(v) => setStatus(v as StatusFilter)}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="all">Todos</SelectItem>
              <SelectItem value="active">Activos</SelectItem>
              <SelectItem value="paused">Pausados</SelectItem>
              <SelectItem value="finished">Finalizados</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className={cn('hidden border-b px-5 py-3 text-xs font-medium text-muted-foreground', LIST_GRID)}>
          <span>Servicio</span>
          <span>Tipo</span>
          <span>Próximo cobro</span>
          <span>Estado</span>
          <span className="text-right">Importe</span>
          <span />
        </div>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary-soft-foreground">
              <InboxIcon className="size-5" />
            </div>
            <p className="mt-4 text-sm font-medium">No hay pagos</p>
            <p className="mt-1 text-sm text-muted-foreground">
              {payments.length ? 'Prueba con otros filtros.' : 'Añade tu primera suscripción para empezar.'}
            </p>
            {!payments.length && (
              <Button onClick={openCreate} className="mt-5">
                <PlusIcon /> Nuevo pago
              </Button>
            )}
          </div>
        ) : (
          <div className="divide-y">
            {filtered.map((p) => (
              <PaymentListItem key={p.id} payment={p} />
            ))}
          </div>
        )}
      </Card>
    </>
  )
}
