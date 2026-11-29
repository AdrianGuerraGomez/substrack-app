import { CalendarDaysIcon, LayoutGridIcon, ListIcon, type LucideIcon } from 'lucide-react'

export interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

export const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: LayoutGridIcon },
  { to: '/pagos', label: 'Todos los pagos', icon: ListIcon },
  { to: '/calendario', label: 'Calendario', icon: CalendarDaysIcon },
]
