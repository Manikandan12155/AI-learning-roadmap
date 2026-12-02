create table if not exists ai_news_cache (
  topic_id text primary key,
  items jsonb not null,
  updated_at timestamptz not null default now()
);

