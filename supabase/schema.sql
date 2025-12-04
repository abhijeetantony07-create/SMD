-- DriveWise database schema (PostgreSQL / Supabase)
-- Run this file inside Supabase SQL editor or any PostgreSQL instance.

create extension if not exists "uuid-ossp";
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null unique,
  phone text not null unique,
  onboarding_complete boolean not null default false,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.profiles to authenticated, service_role;

grant usage on schema public to authenticated;

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  vehicle_type text not null check (vehicle_type in ('car','bike','other')),
  fuel_type text not null check (fuel_type in ('petrol','diesel')),
  initial_odometer numeric not null default 0,
  latest_odometer numeric,
  last_service_date date,
  last_service_cost numeric default 0,
  created_at timestamptz not null default now()
);

create index if not exists vehicles_user_id_idx on public.vehicles(user_id);

grant select, insert, update, delete on public.vehicles to authenticated;

create table if not exists public.fuel_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  fill_date timestamptz not null,
  odometer numeric not null,
  fuel_quantity_l numeric not null,
  total_price numeric not null,
  unit_price numeric not null,
  fuel_density numeric,
  tank_status text not null check (tank_status in ('full','partial')),
  receipt_url text,
  notes text,
  source text not null default 'manual' check (source in ('manual','ocr')),
  created_at timestamptz not null default now()
);

create index if not exists fuel_logs_vehicle_id_idx on public.fuel_logs(vehicle_id);
create index if not exists fuel_logs_user_id_idx on public.fuel_logs(user_id);
create index if not exists fuel_logs_fill_date_idx on public.fuel_logs(fill_date desc);

grant select, insert, update, delete on public.fuel_logs to authenticated;

create table if not exists public.expense_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  expense_date timestamptz not null,
  odometer numeric,
  category text not null check (category in ('maintenance','toll','parking','insurance','other')),
  cost numeric not null,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists expense_logs_vehicle_id_idx on public.expense_logs(vehicle_id);
create index if not exists expense_logs_user_id_idx on public.expense_logs(user_id);
create index if not exists expense_logs_expense_date_idx on public.expense_logs(expense_date desc);

grant select, insert, update, delete on public.expense_logs to authenticated;

create table if not exists public.reminder_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  vehicle_id uuid not null references public.vehicles (id) on delete cascade,
  remind_every_months integer,
  remind_every_km integer,
  last_service_date date,
  last_service_odometer numeric,
  next_service_date date,
  next_service_odometer numeric,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists reminder_settings_vehicle_id_idx on public.reminder_settings(vehicle_id);

grant select, insert, update, delete on public.reminder_settings to authenticated;

create table if not exists public.export_audits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  format text not null check (format in ('csv','json')),
  size_bytes integer,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.export_audits to authenticated;

-- Storage bucket for receipts / dashboard screenshots
-- Run separately in Supabase storage: create bucket drivewise-uploads (public = false)
