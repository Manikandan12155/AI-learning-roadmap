import type { Level } from "@/data/roadmap";
import { supabase, isSupabaseConfigured } from "./supabaseClient";

/**
 * Loads the roadmap strictly from Supabase (`roadmap_topics` + `custom_roadmap_topics`).
 * Zero static fallback or mock data.
 */
export async function loadRoadmapFromDb(): Promise<Level[]> {
  if (!isSupabaseConfigured) return [];

  const { data: baseRows, error: baseErr } = await supabase
    .from("roadmap_topics")
    .select("level_index, level_short, section_name, topic_name, sort_order")
    .order("level_index", { ascending: true })
    .order("sort_order", { ascending: true });

  if (baseErr || !Array.isArray(baseRows)) {
    throw new Error(baseErr?.message || "Failed to load roadmap from Supabase");
  }

  const levelMap = new Map<number, Level>();
  for (const row of baseRows) {
    const lIdx = Number(row.level_index);
    if (!levelMap.has(lIdx)) {
      levelMap.set(lIdx, {
        level: String(lIdx),
        short: row.level_short || `Level ${lIdx}`,
        title: row.level_short || `Level ${lIdx}`,
        subtitle: "",
        sections: [],
      });
    }
    const lvl = levelMap.get(lIdx)!;
    let sec = lvl.sections.find((s) => s.name === row.section_name);
    if (!sec) {
      sec = { name: row.section_name, topics: [] };
      lvl.sections.push(sec);
    }
    sec.topics.push({ name: row.topic_name });
  }

  const levels = Array.from(levelMap.values());

  const { data: customRows } = await supabase
    .from("custom_roadmap_topics")
    .select("level_index, section_name, topic_name");

  if (Array.isArray(customRows) && customRows.length > 0) {
    for (const c of customRows) {
      const lvl = levels[Number(c.level_index)];
      if (!lvl) continue;
      let sec = lvl.sections.find((s) => s.name === c.section_name);
      if (!sec) {
        sec = { name: c.section_name, topics: [] };
        lvl.sections.push(sec);
      }
      if (!sec.topics.some((t) => t.name === c.topic_name)) {
        sec.topics.push({ name: c.topic_name });
      }
    }
  }

  return levels;
}
