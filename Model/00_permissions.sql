-- Public read permissions for all static/curriculum tables
grant select on roadmap_topics, ai_abbreviations, ai_labs, curated_resources, ai_providers to anon, authenticated;

-- Creator/client write permissions for dynamic tables
grant select, insert, update on custom_roadmap_topics, ai_news_cache to anon, authenticated;


grant select, insert, update on ai_news_cache to anon, authenticated;
