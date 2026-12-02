import { supabase, isSupabaseConfigured } from "./supabaseClient";

export async function loadLabsFromDb(): Promise<any[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from("ai_labs").select("data");
  if (error || !Array.isArray(data)) return [];
  return data.map((r: any) => r.data);
}

export async function loadAbbreviationsFromDb(): Promise<any[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from("ai_abbreviations").select("*");
  if (error || !Array.isArray(data)) return [];
  return data;
}

export async function loadProvidersFromDb(): Promise<any[]> {
  if (!isSupabaseConfigured) return [];
  const { data, error } = await supabase.from("ai_providers").select("data");
  if (error || !Array.isArray(data)) return [];
  return data.map((r: any) => r.data);
}

export async function loadCuratedResourcesFromDb(): Promise<any> {
  if (!isSupabaseConfigured) return null;
  const { data, error } = await supabase.from("curated_resources").select("data").limit(1).maybeSingle();
  if (error || !data) return null;
  return data.data;
}

