create table if not exists curated_resources (
  id serial primary key,
  data jsonb not null
);
truncate table curated_resources restart identity;
insert into curated_resources (data) values ('{}'::jsonb);
