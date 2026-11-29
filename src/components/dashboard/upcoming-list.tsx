import { ArrowRightIcon, CalendarCheckIcon } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Charge } from '@/types/payment'
import { ChargeRow } from './charge-row'

export function UpcomingList({ charges, days }: { charges: Charge[]; days: number }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Próximos cobros</CardTitle>
          <CardDescription className="mt-0.5">Siguientes {days} días</CardDescription>
        </div>
        <Link to="/calendario" className="flex items-center gap-1 text-xs font-medium text-primary hover:underline">
          Ver calendario <ArrowRightIcon className="size-3.5" />
        </Link>
      </CardHeader>
      <CardContent className="pt-2">
        {charges.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center">
            <CalendarCheckIcon className="size-8 text-muted-foreground/60" />
            <p className="mt-3 text-sm text-muted-foreground">No hay cobros en los próximos {days} días.</p>
          </div>
        ) : (
          <div className="divide-y">
            {charges.map((c) => (
              <ChargeRow key={`${c.payment.id}-${c.date}`} charge={c} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
