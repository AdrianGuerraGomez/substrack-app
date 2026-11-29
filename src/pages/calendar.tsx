import { addDays, addMonths, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameMonth, startOfMonth, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarXIcon, ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ChargeRow } from '@/components/dashboard/charge-row'
import { PageHeader } from '@/components/layout/page-header'
import { ServiceAvatar } from '@/components/payments/service-avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { capitalize, formatDate, parseISODate, toISODate, todayISO } from '@/lib/dates'
import { formatCurrency } from '@/lib/format'
import { chargesBetween, sumCharges } from '@/lib/schedule'
import { cn } from '@/lib/utils'
import { usePayments } from '@/store/payments-context'
import type { Charge } from '@/types/payment'

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

export function CalendarPage() {
  const { payments } = usePayments()
  const today = todayISO()
  const [month, setMonth] = useState(() => startOfMonth(parseISODate(today)))
  const [selected, setSelected] = useState<string>(today)

  const { days, byDay, monthTotal, monthCount, upcoming } = useMemo(() => {
    const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
    const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
    const charges = chargesBetween(payments, toISODate(gridStart), toISODate(gridEnd), true)
    const byDay = new Map<string, Charge[]>()
    for (const c of charges) byDay.set(c.date, [...(byDay.get(c.date) ?? []), c])
    const inMonth = charges.filter((c) => isSameMonth(parseISODate(c.date), month))
    return {
      days: eachDayOfInterval({ start: gridStart, end: gridEnd }),
      byDay,
      monthTotal: sumCharges(inMonth),
      monthCount: inMonth.length,
      upcoming: chargesBetween(payments, today, toISODate(addDays(parseISODate(today), 14))),
    }
  }, [payments, month, today])

  const selectedCharges = chargesBetween(payments, selected, selected, true)

  const goTo = (delta: number) => setMonth((m) => addMonths(m, delta))
  const goToday = () => {
    setMonth(startOfMonth(parseISODate(today)))
    setSelected(today)
  }

  return (
    <>
      <PageHeader title="Calendario" description="Todos tus cobros, día a día." />

      <div className="grid gap-4 lg:grid-cols-[1fr_20rem] lg:gap-6">
        <Card className="@container p-3 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-2 px-1">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">{capitalize(format(month, 'MMMM yyyy', { locale: es }))}</h2>
              <p className="text-xs text-muted-foreground">
                {monthCount} cobros · <span className="tabular">{formatCurrency(monthTotal)}</span>
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" onClick={goToday}>
                Hoy
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => goTo(-1)} aria-label="Mes anterior">
                <ChevronLeftIcon />
              </Button>
              <Button variant="ghost" size="icon-sm" onClick={() => goTo(1)} aria-label="Mes siguiente">
                <ChevronRightIcon />
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 @2xl:gap-1.5">
            {WEEKDAYS.map((d) => (
              <div key={d} className="pb-2 text-center text-[11px] font-medium text-muted-foreground">
                {d}
              </div>
            ))}
            {days.map((day) => {
              const iso = toISODate(day)
              const charges = byDay.get(iso) ?? []
              const outside = !isSameMonth(day, month)
              const isToday = iso === today
              const isSelected = iso === selected
              const multiple = charges.length > 1
              return (
                <button
                  key={iso}
                  onClick={() => {
                    setSelected(iso)
                    if (outside) setMonth(startOfMonth(day))
                  }}
                  className={cn(
                    'relative flex aspect-square cursor-pointer flex-col items-center rounded-xl border border-transparent p-1 text-left transition-colors @2xl:aspect-[1/0.9] @2xl:items-stretch @2xl:p-2',
                    outside ? 'text-muted-foreground/40' : 'hover:bg-muted/70',
                    charges.length > 0 && !outside && 'bg-muted/50',
                    multiple && !outside && 'bg-primary-soft/70',
                    isSelected && 'border-primary bg-primary-soft hover:bg-primary-soft',
                  )}
                >
                  <span
                    className={cn(
                      'flex size-6 items-center justify-center rounded-full text-xs font-medium tabular @2xl:size-7 @2xl:text-[13px]',
                      isToday && 'bg-primary text-primary-foreground',
                    )}
                  >
                    {day.getDate()}
                  </span>

                  {charges.length > 0 && (
                    <>
                      {/* Celdas estrechas: puntos */}
                      <div className="mt-auto mb-1 flex justify-center gap-0.5 @2xl:hidden">
                        {charges.slice(0, 3).map((c) => (
                          <span key={c.payment.id} className={cn('size-1.5 rounded-full bg-primary', outside && 'opacity-40')} />
                        ))}
                      </div>
                      {/* Celdas anchas: avatares + total */}
                      <div className={cn('mt-auto hidden flex-col gap-1 @2xl:flex', outside && 'opacity-40')}>
                        <div className="flex -space-x-1.5">
                          {charges.slice(0, 3).map((c) => (
                            <ServiceAvatar key={c.payment.id} name={c.payment.name} size="sm" className="size-6 rounded-md text-[9px] ring-2 ring-card" />
                          ))}
                          {charges.length > 3 && (
                            <span className="flex size-6 items-center justify-center rounded-md bg-muted text-[9px] font-medium ring-2 ring-card">
                              +{charges.length - 3}
                            </span>
                          )}
                        </div>
                        <span className="truncate text-[11px] font-medium tabular">{formatCurrency(sumCharges(charges))}</span>
                      </div>
                    </>
                  )}
                  {multiple && !outside && (
                    <span className="absolute top-2 right-2 hidden size-5 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground @2xl:flex">
                      {charges.length}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </Card>

        <div className="space-y-4 lg:space-y-6">
          <Card>
            <CardHeader>
              <div>
                <CardTitle>{capitalize(formatDate(selected, "EEEE d 'de' MMMM"))}</CardTitle>
                <CardDescription className="mt-0.5">
                  {selectedCharges.length ? (
                    <>
                      {selectedCharges.length} {selectedCharges.length === 1 ? 'cobro' : 'cobros'} ·{' '}
                      <span className="tabular">{formatCurrency(sumCharges(selectedCharges))}</span>
                    </>
                  ) : (
                    'Sin cobros'
                  )}
                </CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {selectedCharges.length ? (
                <div className="divide-y">
                  {selectedCharges.map((c) => (
                    <ChargeRow key={c.payment.id} charge={c} />
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center py-6 text-center">
                  <CalendarXIcon className="size-6 text-muted-foreground/60" />
                  <p className="mt-2 text-xs text-muted-foreground">Ningún pago este día.</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>Próximos vencimientos</CardTitle>
                <CardDescription className="mt-0.5">Siguientes 14 días</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-2">
              {upcoming.length ? (
                <div className="divide-y">
                  {upcoming.map((c) => (
                    <ChargeRow key={`${c.payment.id}-${c.date}`} charge={c} showType={false} />
                  ))}
                </div>
              ) : (
                <p className="py-6 text-center text-xs text-muted-foreground">Nada en las próximas dos semanas.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  )
}
