import { CheckIcon } from 'lucide-react'

export function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex size-8 items-center justify-center rounded-[10px] bg-primary text-primary-foreground shadow-sm shadow-primary/30">
        <CheckIcon className="size-4" strokeWidth={3} />
      </div>
      <span className="text-[17px] font-semibold tracking-tight">SubTrack</span>
    </div>
  )
}
