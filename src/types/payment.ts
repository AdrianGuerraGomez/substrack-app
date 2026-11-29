export type PaymentType = 'subscription' | 'monthly' | 'financing'
export type Frequency = 'monthly' | 'yearly' | 'custom'
export type CustomUnit = 'day' | 'week' | 'month'
export type PaymentStatus = 'active' | 'paused' | 'finished'

/** Fechas de calendario en formato ISO `YYYY-MM-DD` (zona Europe/Madrid). */
export type ISODate = string

export interface Payment {
  id: string
  name: string
  amount: number
  type: PaymentType
  nextChargeDate: ISODate
  frequency: Frequency
  /** Solo para frecuencia personalizada: cada `customEvery` `customUnit`. */
  customEvery?: number
  customUnit?: CustomUnit
  /**
   * Día del mes en que se cobra (1-31). Mantiene el día original aunque un mes
   * sea más corto: 31 ene → 28 feb → 31 mar. Si falta, se usa el día de `nextChargeDate`.
   */
  billingDay?: number
  endDate?: ISODate
  /** Solo financiaciones. */
  totalInstallments?: number
  remainingInstallments?: number
  status: PaymentStatus
  notes?: string
  /** Pago creado con «Probar con datos de ejemplo». */
  isSample?: boolean
  createdAt: string
}

export type PaymentInput = Omit<Payment, 'id' | 'createdAt'>

export interface Charge {
  payment: Payment
  date: ISODate
}
