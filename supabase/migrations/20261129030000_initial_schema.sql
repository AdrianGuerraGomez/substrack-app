-- SubTrack: esquema inicial
-- Pagos, preferencias, configuración de Telegram e historial de notificaciones, con RLS.

-- ─── Tipos ───────────────────────────────────────────────────────────────
create type public.payment_type as enum ('subscription', 'monthly', 'financing');
create type public.payment_frequency as enum ('monthly', 'yearly', 'custom');
create type public.custom_unit as enum ('day', 'week', 'month');
create type public.payment_status as enum ('active', 'paused', 'finished');
create type public.notification_kind as enum ('reminder_before', 'reminder_same_day', 'weekly_summary', 'financing_ending');

-- ─── updated_at automático ───────────────────────────────────────────────
create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Pagos ───────────────────────────────────────────────────────────────
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 120),
  amount numeric(10, 2) not null check (amount > 0),
  type public.payment_type not null,
  next_charge_date date not null,
  frequency public.payment_frequency not null default 'monthly',
  custom_every integer check (custom_every >= 1),
  custom_unit public.custom_unit,
  billing_day smallint check (billing_day between 1 and 31),
  end_date date,
  total_installments integer check (total_installments >= 1),
  remaining_installments integer check (remaining_installments >= 0),
  status public.payment_status not null default 'active',
  notes text check (char_length(notes) <= 1000),
  is_sample boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint custom_frequency_complete
    check (frequency <> 'custom' or (custom_every is not null and custom_unit is not null)),
  constraint financing_has_installments
    check (type <> 'financing' or (total_installments is not null and remaining_installments is not null)),
  constraint remaining_not_above_total
    check (remaining_installments is null or total_installments is null or remaining_installments <= total_installments)
);

create index payments_user_id_idx on public.payments (user_id);
-- Para el job de notificaciones: cobros activos por fecha.
create index payments_active_next_charge_idx on public.payments (next_charge_date) where status = 'active';

create trigger payments_set_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

alter table public.payments enable row level security;

create policy "payments_select_own" on public.payments
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "payments_insert_own" on public.payments
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "payments_update_own" on public.payments
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "payments_delete_own" on public.payments
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ─── Preferencias ────────────────────────────────────────────────────────
create table public.user_preferences (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  timezone text not null default 'Europe/Madrid',
  currency text not null default 'EUR' check (char_length(currency) = 3),
  notify_days_before smallint not null default 3 check (notify_days_before between 1 and 30),
  notify_same_day boolean not null default true,
  notify_weekly_summary boolean not null default true,
  -- ISO 8601: 1 = lunes … 7 = domingo
  weekly_summary_weekday smallint not null default 1 check (weekly_summary_weekday between 1 and 7),
  notify_financing_ending boolean not null default true,
  notify_time time not null default '09:00',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger user_preferences_set_updated_at
  before update on public.user_preferences
  for each row execute function public.set_updated_at();

alter table public.user_preferences enable row level security;

create policy "preferences_select_own" on public.user_preferences
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "preferences_insert_own" on public.user_preferences
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "preferences_update_own" on public.user_preferences
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ─── Telegram ────────────────────────────────────────────────────────────
-- chat_id y el código de vinculación solo los escribe el servidor (bot / funciones);
-- el usuario solo puede leer su fila, activar/desactivar avisos o desvincular.
create table public.telegram_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  chat_id bigint unique,
  username text,
  enabled boolean not null default false,
  link_code text unique,
  link_code_expires_at timestamptz,
  linked_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger telegram_settings_set_updated_at
  before update on public.telegram_settings
  for each row execute function public.set_updated_at();

alter table public.telegram_settings enable row level security;

create policy "telegram_select_own" on public.telegram_settings
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "telegram_update_own" on public.telegram_settings
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "telegram_delete_own" on public.telegram_settings
  for delete to authenticated using ((select auth.uid()) = user_id);

revoke insert, update on public.telegram_settings from anon, authenticated;
grant update (enabled) on public.telegram_settings to authenticated;

-- ─── Historial de notificaciones ─────────────────────────────────────────
-- La restricción única evita enviar dos veces el mismo aviso.
create table public.notification_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  payment_id uuid references public.payments (id) on delete cascade,
  kind public.notification_kind not null,
  -- Fecha del cobro avisado o inicio de la semana del resumen.
  reference_date date not null,
  status text not null default 'sent' check (status in ('sent', 'failed')),
  error text,
  sent_at timestamptz not null default now(),
  constraint notification_unique unique nulls not distinct (user_id, payment_id, kind, reference_date)
);

create index notification_log_user_id_idx on public.notification_log (user_id);
create index notification_log_payment_id_idx on public.notification_log (payment_id);

alter table public.notification_log enable row level security;

create policy "notifications_select_own" on public.notification_log
  for select to authenticated using ((select auth.uid()) = user_id);

revoke insert, update, delete on public.notification_log from anon, authenticated;

-- ─── Alta de usuario: crea sus preferencias por defecto ─────────────────
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.user_preferences (user_id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
