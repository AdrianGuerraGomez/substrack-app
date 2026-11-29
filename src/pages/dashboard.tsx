import { addDays, addMonths, endOfMonth, format, startOfMonth } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarClockIcon, LayersIcon, RepeatIcon, WalletIcon } from 'lucide-react'
import { useMemo } from 'react'
import { EmptyDashboard } from '@/components/dashboard/empty-dashboard'
import { MonthlySummary, type MonthTotal } from '@/components/dashboard/monthly-summary'
import { OverdueCard } from '@/components/dashboard/overdue-card'
import { StatCard } from '@/components/dashboard/stat-card'
import { UpcomingList } from '@/components/dashboard/upcoming-list'
import { PageHeader } from '@/components/layout/page-header'
import { SampleDataBanner } from '@/components/layout/sample-data-banner'
import { capitalize, formatDate, parseISODate, relativeDay, toISODate, todayISO } from '@/lib/dates'
import { formatCurrency } from '@/lib/format'
import { chargesBetween, isOverdue, monthlyEquivalent, sumCharges } from '@/lib/schedule'
import { usePayments } from '@/store/payments-context'
import type { PaymentType } from '@/types/payment'

const UPCOMING_DAYS = 30

export function DashboardPage() {
  const { payments } = usePayments()

  const data = useMemo(() => {
    const today = todayISO()
    const todayDate = parseISODate(today)
    const monthStart = toISODate(startOfMonth(todayDate))
    const monthEnd = toISODate(endOfMonth(todayDate))

    const active = payments.filter((p) => p.status === 'active')
    const committed = active.reduce((acc, p) => acc + monthlyEquivalent(p), 0)

    const pending = chargesBetween(payments, today, monthEnd)
    const monthCharges = chargesBetween(payments, monthStart, monthEnd, true)
    const upcoming = chargesBetween(payments, today, toISODate(addDays(todayDate, UPCOMING_DAYS)))

    const byType: Record<PaymentType, number> = { subscription: 0, monthly: 0, financing: 0 }
    for (const c of monthCharges) byType[c.payment.type] += c.payment.amount

    const months: MonthTotal[] = Array.from({ length: 6 }, (_, i) => {
      const d = addMonths(todayDate, i)
      const from = i === 0 ? today : toISODate(startOfMonth(d))
      return {
        key: format(d, 'yyyy-MM'),
        label: format(d, 'MMM', { locale: es }).replace('.', ''),
        total: i === 0 ? sumCharges(monthCharges) : sumCharges(chargesBetween(payments, from, toISODate(endOfMonth(d)))),
        current: i === 0,
      }
    })

    const overdue = active.filter((p) => isOverdue(p, today)).sort((a, b) => a.nextChargeDate.localeCompare(b.nextChargeDate))

    return {
      today,
      overdue,
      committed,
      pending,
      upcoming,
      byType,
      months,
      activeSubscriptions: active.filter((p) => p.type === 'subscription').length,
      activeTotal: active.length,
      monthLabel: format(todayDate, 'MMMM yyyy', { locale: es }),
    }
  }, [payments])

  const next = data.upcoming[0]
  const greeting = capitalize(formatDate(data.today, "EEEE, d 'de' MMMM"))

  if (payments.length === 0) {
    return (
      <>
        <PageHeader title="Dashboard" description={greeting} />
        <EmptyDashboard />
      </>
    )
  }

  return (
    <>
      <PageHeader title="Dashboard" description={greeting} />
      <SampleDataBanner />

      <OverdueCard payments={data.overdue} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard
          highlight
          icon={WalletIcon}
          label="Total mensual"
          value={formatCurrency(data.committed)}
          hint={`${data.activeTotal} pagos activos`}
        />
        <StatCard
          icon={CalendarClockIcon}
          label="Pendiente este mes"
          value={formatCurrency(sumCharges(data.pending))}
          hint={data.pending.length === 1 ? '1 cobro restante' : `${data.pending.length} cobros restantes`}
        />
        <StatCard icon={RepeatIcon} label="Suscripciones" value={data.activeSubscriptions} hint="activas" />
        <StatCard
          icon={LayersIcon}
          label="Próximo cobro"
          value={next ? formatCurrency(next.payment.amount) : '—'}
          hint={next ? `${next.payment.name} · ${relativeDay(next.date).toLowerCase()}` : 'Sin cobros próximos'}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:mt-6 lg:grid-cols-[1.4fr_1fr] lg:gap-6">
        <UpcomingList charges={data.upcoming.slice(0, 8)} days={UPCOMING_DAYS} />
        <MonthlySummary monthLabel={data.monthLabel} byType={data.byType} months={data.months} />
      </div>
    </>
  )
}
