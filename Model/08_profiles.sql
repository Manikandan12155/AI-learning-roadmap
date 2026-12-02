create table if not exists profiles (
  id uuid primary key,
  email text,
  full_name text,
  avatar_url text,
  completed_topics_count int default 0,
  unlocked_tier int default 0,
  progress_data jsonb default '{}'::jsonb,
  suspicious_logs jsonb default '[]'::jsonb,
  suspicious_count int default 0,
  last_active_at timestamptz default now(),
  updated_at timestamptz default now()
);

