import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { capitalize } from '@/lib/dates'
import { formatCurrency, TYPE_LABELS_PLURAL } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PaymentType } from '@/types/payment'

export interface MonthTotal {
  key: string
  label: string
  total: number
  current: boolean
}

const TYPE_DOT: Record<PaymentType, string> = {
  subscription: 'bg-primary',
  monthly: 'bg-sky-500',
  financing: 'bg-emerald-500',
}

export function MonthlySummary({
  monthLabel,
  byType,
  months,
}: {
  monthLabel: string
  byType: Record<PaymentType, number>
  months: MonthTotal[]
}) {
  const total = Object.values(byType).reduce((a, b) => a + b, 0)
  const max = Math.max(...months.map((m) => m.total), 1)

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Resumen mensual</CardTitle>
          <CardDescription className="mt-0.5">{capitalize(monthLabel)}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="space-y-6 pt-4">
        <div>
          <p className="text-[28px] font-semibold tracking-tight tabular">{formatCurrency(total)}</p>
          <p className="text-xs text-muted-foreground">en cobros este mes</p>
        </div>

        {total > 0 && (
          <div className="flex h-2 gap-1 overflow-hidden rounded-full">
            {(Object.keys(byType) as PaymentType[])
              .filter((t) => byType[t] > 0)
              .map((t) => (
                <div key={t} className={cn('h-full rounded-full', TYPE_DOT[t])} style={{ width: `${(byType[t] / total) * 100}%` }} />
              ))}
          </div>
        )}

        <ul className="space-y-3">
          {(Object.keys(byType) as PaymentType[]).map((t) => (
            <li key={t} className="flex items-center gap-3 text-sm">
              <span className={cn('size-2 rounded-full', TYPE_DOT[t])} />
              <span className="flex-1 text-muted-foreground">{TYPE_LABELS_PLURAL[t]}</span>
              <span className="font-medium tabular">{formatCurrency(byType[t])}</span>
            </li>
          ))}
        </ul>

        <div className="border-t pt-5">
          <p className="mb-4 text-xs font-medium text-muted-foreground">Próximos 6 meses</p>
          <div className="flex h-32 items-end gap-2">
            {months.map((m) => (
              <div key={m.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="text-[10px] text-muted-foreground tabular opacity-0 transition group-hover:opacity-100">
                  {Math.round(m.total)}€
                </span>
                <div
                  className={cn('w-full max-w-9 rounded-lg transition-all', m.current ? 'bg-primary' : 'bg-primary/15 group-hover:bg-primary/35')}
                  style={{ height: `${Math.max(4, (m.total / max) * 100)}%` }}
                  title={formatCurrency(m.total)}
                />
                <span className={cn('text-[11px] capitalize', m.current ? 'font-medium text-foreground' : 'text-muted-foreground')}>{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
