// Generado a partir del esquema de Supabase (supabase/migrations). Regenerar tras cambiar el esquema.

type PaymentType = 'subscription' | 'monthly' | 'financing'
type PaymentFrequency = 'monthly' | 'yearly' | 'custom'
type CustomUnit = 'day' | 'week' | 'month'
type PaymentStatus = 'active' | 'paused' | 'finished'
type NotificationKind = 'reminder_before' | 'reminder_same_day' | 'weekly_summary' | 'financing_ending'

export type PaymentRow = {
  id: string
  user_id: string
  name: string
  amount: number
  type: PaymentType
  next_charge_date: string
  frequency: PaymentFrequency
  custom_every: number | null
  custom_unit: CustomUnit | null
  billing_day: number | null
  end_date: string | null
  total_installments: number | null
  remaining_installments: number | null
  status: PaymentStatus
  notes: string | null
  is_sample: boolean
  created_at: string
  updated_at: string
}

export type UserPreferencesRow = {
  user_id: string
  timezone: string
  currency: string
  notify_days_before: number
  notify_same_day: boolean
  notify_weekly_summary: boolean
  weekly_summary_weekday: number
  notify_financing_ending: boolean
  notify_time: string
  created_at: string
  updated_at: string
}

export type TelegramSettingsRow = {
  user_id: string
  chat_id: number | null
  username: string | null
  enabled: boolean
  link_code: string | null
  link_code_expires_at: string | null
  linked_at: string | null
  created_at: string
  updated_at: string
}

export type NotificationLogRow = {
  id: number
  user_id: string
  payment_id: string | null
  kind: NotificationKind
  reference_date: string
  status: string
  error: string | null
  sent_at: string
}

type Enums = Database['public']['Enums']

export type Database = {
  __InternalSupabase: { PostgrestVersion: '17.1' }
  public: {
    Tables: {
      payments: {
        Row: PaymentRow
        Insert: Partial<PaymentRow> & Pick<PaymentRow, 'name' | 'amount' | 'type' | 'next_charge_date'>
        Update: Partial<PaymentRow>
        Relationships: []
      }
      user_preferences: {
        Row: UserPreferencesRow
        Insert: Partial<UserPreferencesRow>
        Update: Partial<UserPreferencesRow>
        Relationships: []
      }
      telegram_settings: {
        Row: TelegramSettingsRow
        Insert: Partial<TelegramSettingsRow> & Pick<TelegramSettingsRow, 'user_id'>
        Update: Partial<TelegramSettingsRow>
        Relationships: []
      }
      notification_log: {
        Row: NotificationLogRow
        Insert: Partial<Omit<NotificationLogRow, 'id'>> & Pick<NotificationLogRow, 'user_id' | 'kind' | 'reference_date'>
        Update: Partial<Omit<NotificationLogRow, 'id'>>
        Relationships: [
          {
            foreignKeyName: 'notification_log_payment_id_fkey'
            columns: ['payment_id']
            isOneToOne: false
            referencedRelation: 'payments'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: {
      payment_type: PaymentType
      payment_frequency: PaymentFrequency
      custom_unit: CustomUnit
      payment_status: PaymentStatus
      notification_kind: NotificationKind
    }
    CompositeTypes: { [_ in never]: never }
  }
}

export type { Enums }
