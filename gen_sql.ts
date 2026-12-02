import { ROADMAP } from "./src/data/roadmap";
import fs from "fs";

const esc = (s: string) => s.replace(/'/g, "''");
const lines = [
  "create table if not exists roadmap_topics (",
  "  id serial primary key,",
  "  level_index int not null,",
  "  level_short text not null,",
  "  section_name text not null,",
  "  topic_name text not null,",
  "  sort_order int not null",
  ");",
  "truncate table roadmap_topics restart identity;",
];

let order = 1;
const values: string[] = [];
ROADMAP.forEach((lvl, lIdx) => {
  lvl.sections.forEach((sec) => {
    sec.topics.forEach((tp) => {
      values.push(
        `(${lIdx}, '${esc(lvl.short)}', '${esc(sec.name)}', '${esc(tp.name)}', ${order++})`
      );
    });
  });
});

lines.push("insert into roadmap_topics (level_index, level_short, section_name, topic_name, sort_order) values");
lines.push(values.join(",\n") + ";");
fs.writeFileSync("supabase_seed_roadmap.sql", lines.join("\n"), "utf8");
console.log("Generated supabase_seed_roadmap.sql with", values.length, "topics");

