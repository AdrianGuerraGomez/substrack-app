import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTheme, type Theme } from '@/store/theme-context'

const OPTIONS: { value: Theme; icon: typeof SunIcon; label: string }[] = [
  { value: 'light', icon: SunIcon, label: 'Claro' },
  { value: 'dark', icon: MoonIcon, label: 'Oscuro' },
  { value: 'system', icon: MonitorIcon, label: 'Sistema' },
]

/** Selector segmentado claro / oscuro / sistema. */
export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  return (
    <div role="radiogroup" aria-label="Tema" className={cn('grid grid-cols-3 gap-1 rounded-xl bg-muted p-1', className)}>
      {OPTIONS.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          role="radio"
          aria-checked={theme === value}
          title={label}
          onClick={() => setTheme(value)}
          className={cn(
            'flex cursor-pointer items-center justify-center rounded-lg py-1.5 transition-all',
            theme === value ? 'bg-segment text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          <Icon className="size-4" />
          <span className="sr-only">{label}</span>
        </button>
      ))}
    </div>
  )
}

/** Botón compacto que alterna claro / oscuro (móvil). */
export function ThemeToggleButton() {
  const { resolved, setTheme } = useTheme()
  const Icon = resolved === 'dark' ? SunIcon : MoonIcon
  return (
    <button
      onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')}
      className="flex size-10 cursor-pointer items-center justify-center rounded-xl text-muted-foreground transition hover:bg-accent hover:text-foreground"
      aria-label="Cambiar tema"
    >
      <Icon className="size-[18px]" />
    </button>
  )
}
