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
  endDate?: ISODate
  /** Solo financiaciones. */
  totalInstallments?: number
  remainingInstallments?: number
  status: PaymentStatus
  notes?: string
  createdAt: string
}

export type PaymentInput = Omit<Payment, 'id' | 'createdAt'>

export interface Charge {
  payment: Payment
  date: ISODate
}
