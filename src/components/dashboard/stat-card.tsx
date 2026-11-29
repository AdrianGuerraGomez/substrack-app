import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  highlight,
}: {
  label: string
  value: ReactNode
  hint?: ReactNode
  icon: LucideIcon
  highlight?: boolean
}) {
  return (
    <Card
      className={cn(
        'relative overflow-hidden p-4 sm:p-5',
        highlight && 'border-transparent bg-primary text-primary-foreground shadow-lg shadow-primary/20',
      )}
    >
      {highlight && <div className="pointer-events-none absolute -top-16 -right-16 size-44 rounded-full bg-white/10" />}
      <div className="flex items-start justify-between gap-2">
        <p className={cn('text-[13px] font-medium', highlight ? 'text-primary-foreground/80' : 'text-muted-foreground')}>{label}</p>
        <div
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-lg',
            highlight ? 'bg-white/15 text-primary-foreground' : 'bg-primary-soft text-primary-soft-foreground',
          )}
        >
          <Icon className="size-4" />
        </div>
      </div>
      <div className="mt-3 text-xl font-semibold tracking-tight tabular sm:mt-4 sm:text-[26px]">{value}</div>
      {hint && <div className={cn('mt-1 truncate text-xs', highlight ? 'text-primary-foreground/75' : 'text-muted-foreground')}>{hint}</div>}
    </Card>
  )
}
