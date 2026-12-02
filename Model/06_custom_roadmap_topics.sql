create table if not exists custom_roadmap_topics (
  id text primary key,
  level_index int not null,
  section_name text not null,
  topic_name text not null,
  reason text,
  created_at timestamptz default now()
);

