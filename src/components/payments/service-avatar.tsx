import { cn } from '@/lib/utils'

const PALETTE = [
  'bg-violet-500/12 text-violet-600 dark:text-violet-300',
  'bg-indigo-500/12 text-indigo-600 dark:text-indigo-300',
  'bg-sky-500/12 text-sky-600 dark:text-sky-300',
  'bg-emerald-500/12 text-emerald-600 dark:text-emerald-300',
  'bg-amber-500/14 text-amber-600 dark:text-amber-300',
  'bg-rose-500/12 text-rose-600 dark:text-rose-300',
  'bg-fuchsia-500/12 text-fuchsia-600 dark:text-fuchsia-300',
  'bg-teal-500/12 text-teal-600 dark:text-teal-300',
]

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0
  return Math.abs(h)
}

export function serviceColor(name: string) {
  return PALETTE[hash(name.trim().toLowerCase()) % PALETTE.length]
}

export function ServiceAvatar({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center font-semibold',
        size === 'sm' && 'size-8 rounded-lg text-[11px]',
        size === 'md' && 'size-10 rounded-xl text-xs',
        size === 'lg' && 'size-12 rounded-2xl text-sm',
        serviceColor(name),
        className,
      )}
      aria-hidden
    >
      {initials || '?'}
    </div>
  )
}
