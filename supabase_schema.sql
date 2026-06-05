create table if not exists appointments (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  phone_number text not null,
  appointment_time timestamptz not null,
  message_status text default 'simulated',
  reminder_sent boolean default false,
  created_at timestamptz default now()
);

alter table appointments enable row level security;

-- For this test app, backend uses SERVICE_ROLE_KEY, so no public insert policy is required.
-- If you later use Supabase directly from frontend, create safe RLS policies first.
