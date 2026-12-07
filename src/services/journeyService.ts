import { requireSupabase, supabase } from "../lib/supabase";
import type { JourneyEntry, JourneyInput } from "../types/cms";

function sortChronological(entries: JourneyEntry[]): JourneyEntry[] {
  return [...entries].sort((a, b) => {
    const aActive = a.status === "in_progress" || !a.end_date ? 1 : 0;
    const bActive = b.status === "in_progress" || !b.end_date ? 1 : 0;
    if (aActive !== bActive) return bActive - aActive;
    const endA = a.end_date ?? "9999-12-31";
    const endB = b.end_date ?? "9999-12-31";
    if (endA !== endB) return endB.localeCompare(endA);
    if (a.start_date !== b.start_date) return b.start_date.localeCompare(a.start_date);
    return a.display_order - b.display_order;
  });
}

export async function fetchJourneyEntries(includeUnpublished = false): Promise<JourneyEntry[]> {
  if (!supabase) return [];
  let query = supabase.from("journey_entries").select("*");
  if (!includeUnpublished) {
    query = query.eq("is_published", true);
  }
  const { data, error } = await query;
  if (error) throw error;
  const normalized = (data ?? []).map(row => ({
    ...(row as JourneyEntry),
    skills: Array.isArray((row as JourneyEntry).skills) ? (row as JourneyEntry).skills : []
  }));
  return sortChronological(normalized);
}

export async function createJourneyEntry(input: JourneyInput): Promise<JourneyEntry> {
  const client = requireSupabase();
  const { data, error } = await client.from("journey_entries").insert(input).select().single();
  if (error) throw error;
  return data as JourneyEntry;
}

export async function updateJourneyEntry(id: string, patch: Partial<JourneyInput>): Promise<JourneyEntry> {
  const client = requireSupabase();
  const { data, error } = await client.from("journey_entries").update(patch).eq("id", id).select().single();
  if (error) throw error;
  return data as JourneyEntry;
}

export async function deleteJourneyEntry(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("journey_entries").delete().eq("id", id);
  if (error) throw error;
}
