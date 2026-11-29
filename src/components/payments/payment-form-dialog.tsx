import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { todayISO } from '@/lib/dates'
import { FREQUENCY_LABELS, STATUS_LABELS, TYPE_LABELS } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { CustomUnit, Frequency, Payment, PaymentInput, PaymentStatus, PaymentType } from '@/types/payment'

interface FormState {
  name: string
  amount: string
  type: PaymentType
  nextChargeDate: string
  frequency: Frequency
  customEvery: string
  customUnit: CustomUnit
  endDate: string
  totalInstallments: string
  remainingInstallments: string
  status: PaymentStatus
  notes: string
}

type Errors = Partial<Record<keyof FormState, string>>

function toState(p?: Payment): FormState {
  return {
    name: p?.name ?? '',
    amount: p ? String(p.amount).replace('.', ',') : '',
    type: p?.type ?? 'subscription',
    nextChargeDate: p?.nextChargeDate ?? todayISO(),
    frequency: p?.frequency ?? 'monthly',
    customEvery: String(p?.customEvery ?? 1),
    customUnit: p?.customUnit ?? 'month',
    endDate: p?.endDate ?? '',
    totalInstallments: p?.totalInstallments != null ? String(p.totalInstallments) : '',
    remainingInstallments: p?.remainingInstallments != null ? String(p.remainingInstallments) : '',
    status: p?.status ?? 'active',
    notes: p?.notes ?? '',
  }
}

const parseAmount = (s: string) => Number(s.replace(/\s/g, '').replace(',', '.'))

function validate(s: FormState): { errors: Errors; input?: PaymentInput } {
  const errors: Errors = {}
  const amount = parseAmount(s.amount)
  if (!s.name.trim()) errors.name = 'Indica un nombre'
  if (!s.amount || !Number.isFinite(amount) || amount <= 0) errors.amount = 'Importe no válido'
  if (!s.nextChargeDate) errors.nextChargeDate = 'Indica una fecha'
  if (s.endDate && s.nextChargeDate && s.endDate < s.nextChargeDate) errors.endDate = 'Debe ser posterior al próximo cobro'

  const customEvery = Number(s.customEvery)
  if (s.frequency === 'custom' && (!Number.isInteger(customEvery) || customEvery < 1)) errors.customEvery = 'Mínimo 1'

  const total = Number(s.totalInstallments)
  const remaining = Number(s.remainingInstallments)
  if (s.type === 'financing') {
    if (!Number.isInteger(total) || total < 1) errors.totalInstallments = 'Mínimo 1 cuota'
    if (s.remainingInstallments === '' || !Number.isInteger(remaining) || remaining < 0) errors.remainingInstallments = 'No válido'
    else if (remaining > total) errors.remainingInstallments = 'No puede superar el total'
  }

  if (Object.keys(errors).length) return { errors }

  const financing = s.type === 'financing'
  return {
    errors,
    input: {
      name: s.name.trim(),
      amount: Math.round(amount * 100) / 100,
      type: s.type,
      nextChargeDate: s.nextChargeDate,
      billingDay: Number(s.nextChargeDate.slice(8, 10)),
      frequency: s.frequency,
      customEvery: s.frequency === 'custom' ? customEvery : undefined,
      customUnit: s.frequency === 'custom' ? s.customUnit : undefined,
      endDate: s.endDate || undefined,
      totalInstallments: financing ? total : undefined,
      remainingInstallments: financing ? remaining : undefined,
      status: financing && remaining === 0 ? 'finished' : s.status,
      notes: s.notes.trim() || undefined,
    },
  }
}

export function PaymentFormDialog({
  open,
  onOpenChange,
  payment,
  onSubmit,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  payment?: Payment
  onSubmit: (input: PaymentInput) => void
}) {
  const [state, setState] = useState<FormState>(() => toState(payment))
  const [errors, setErrors] = useState<Errors>({})

  useEffect(() => {
    if (open) {
      setState(toState(payment))
      setErrors({})
    }
  }, [open, payment])

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setState((s) => ({ ...s, [key]: value }))
    setErrors((e) => ({ ...e, [key]: undefined }))
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const { errors, input } = validate(state)
    setErrors(errors)
    if (input) onSubmit(input)
  }

  const isEdit = Boolean(payment)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar pago' : 'Nuevo pago'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Actualiza los datos de este cobro.' : 'Añade una suscripción, un pago mensual o una financiación.'}
          </DialogDescription>
        </DialogHeader>

        <form id="payment-form" onSubmit={handleSubmit} className="flex-1 space-y-5 overflow-y-auto px-6 py-4" noValidate>
          <Segmented
            value={state.type}
            onChange={(v) => set('type', v)}
            options={(Object.keys(TYPE_LABELS) as PaymentType[]).map((k) => ({ value: k, label: TYPE_LABELS[k] }))}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_9rem]">
            <Field label="Nombre" error={errors.name} htmlFor="name">
              <Input
                id="name"
                placeholder={state.type === 'financing' ? 'Ej. Portátil' : 'Ej. Netflix'}
                value={state.name}
                onChange={(e) => set('name', e.target.value)}
                aria-invalid={!!errors.name}
                autoFocus={!isEdit}
              />
            </Field>
            <Field label={state.type === 'financing' ? 'Importe cuota' : 'Importe'} error={errors.amount} htmlFor="amount">
              <div className="relative">
                <Input
                  id="amount"
                  inputMode="decimal"
                  placeholder="0,00"
                  className="pr-8 tabular"
                  value={state.amount}
                  onChange={(e) => set('amount', e.target.value)}
                  aria-invalid={!!errors.amount}
                />
                <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">€</span>
              </div>
            </Field>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Próximo cobro" error={errors.nextChargeDate} htmlFor="next">
              <Input
                id="next"
                type="date"
                value={state.nextChargeDate}
                onChange={(e) => set('nextChargeDate', e.target.value)}
                aria-invalid={!!errors.nextChargeDate}
              />
            </Field>
            <Field label="Frecuencia">
              <Select value={state.frequency} onValueChange={(v) => set('frequency', v as Frequency)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(FREQUENCY_LABELS) as Frequency[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {FREQUENCY_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          {state.frequency === 'custom' && (
            <div className="grid grid-cols-2 gap-4 rounded-2xl bg-muted/60 p-4">
              <Field label="Cada" error={errors.customEvery} htmlFor="every">
                <Input
                  id="every"
                  type="number"
                  min={1}
                  value={state.customEvery}
                  onChange={(e) => set('customEvery', e.target.value)}
                  aria-invalid={!!errors.customEvery}
                />
              </Field>
              <Field label="Unidad">
                <Select value={state.customUnit} onValueChange={(v) => set('customUnit', v as CustomUnit)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="day">Días</SelectItem>
                    <SelectItem value="week">Semanas</SelectItem>
                    <SelectItem value="month">Meses</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
            </div>
          )}

          {state.type === 'financing' && (
            <div className="grid grid-cols-2 gap-4 rounded-2xl bg-primary-soft/60 p-4">
              <Field label="Cuotas totales" error={errors.totalInstallments} htmlFor="total">
                <Input
                  id="total"
                  type="number"
                  min={1}
                  placeholder="12"
                  value={state.totalInstallments}
                  onChange={(e) => set('totalInstallments', e.target.value)}
                  aria-invalid={!!errors.totalInstallments}
                />
              </Field>
              <Field label="Cuotas restantes" error={errors.remainingInstallments} htmlFor="remaining">
                <Input
                  id="remaining"
                  type="number"
                  min={0}
                  placeholder="12"
                  value={state.remainingInstallments}
                  onChange={(e) => set('remainingInstallments', e.target.value)}
                  aria-invalid={!!errors.remainingInstallments}
                />
              </Field>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Fecha de finalización" hint="Opcional" error={errors.endDate} htmlFor="end">
              <Input id="end" type="date" value={state.endDate} onChange={(e) => set('endDate', e.target.value)} aria-invalid={!!errors.endDate} />
            </Field>
            <Field label="Estado">
              <Select value={state.status} onValueChange={(v) => set('status', v as PaymentStatus)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(STATUS_LABELS) as PaymentStatus[]).map((k) => (
                    <SelectItem key={k} value={k}>
                      {STATUS_LABELS[k]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <Field label="Notas" hint="Opcional" htmlFor="notes">
            <Textarea id="notes" placeholder="Cuenta de cargo, condiciones…" value={state.notes} onChange={(e) => set('notes', e.target.value)} />
          </Field>
        </form>

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button type="submit" form="payment-form">
            {isEdit ? 'Guardar cambios' : 'Añadir pago'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Field({ label, hint, error, htmlFor, children }: { label: string; hint?: string; error?: string; htmlFor?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between">
        <Label htmlFor={htmlFor}>{label}</Label>
        {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
      </div>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  )
}

function Segmented<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  return (
    <div role="radiogroup" className="grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            'cursor-pointer rounded-lg px-2 py-2 text-xs font-medium transition-all sm:text-[13px]',
            value === o.value ? 'bg-segment text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
