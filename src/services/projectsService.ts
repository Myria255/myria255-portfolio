import { requireSupabase, supabase } from "../lib/supabase";
import { sanitizeFileName, type ProjectInput, type ProjectRecord, type ProjectScreenshot } from "../types/cms";

const BUCKET = "project-screenshots";

function sortScreenshots(rows: ProjectScreenshot[] | undefined): ProjectScreenshot[] {
  return [...(rows ?? [])].sort((a, b) => a.display_order - b.display_order);
}

function normalizeProject(raw: ProjectRecord & { project_screenshots?: ProjectScreenshot[] }): ProjectRecord {
  const { project_screenshots, ...rest } = raw;
  return {
    ...rest,
    technologies: Array.isArray(rest.technologies) ? rest.technologies : [],
    screenshots: sortScreenshots(project_screenshots ?? rest.screenshots)
  };
}

export async function fetchProjects(includeUnpublished = false): Promise<ProjectRecord[]> {
  if (!supabase) return [];
  let query = supabase
    .from("projects")
    .select("*, project_screenshots(*)")
    .order("is_featured", { ascending: false })
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (!includeUnpublished) {
    query = query.eq("is_published", true);
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []).map(row => normalizeProject(row as ProjectRecord & { project_screenshots?: ProjectScreenshot[] }));
}

export async function createProject(input: ProjectInput): Promise<ProjectRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from("projects")
    .insert(input)
    .select("*, project_screenshots(*)")
    .single();
  if (error) throw error;
  return normalizeProject(data as ProjectRecord & { project_screenshots?: ProjectScreenshot[] });
}

export async function updateProject(id: string, patch: Partial<ProjectInput>): Promise<ProjectRecord> {
  const client = requireSupabase();
  const { data, error } = await client
    .from("projects")
    .update(patch)
    .eq("id", id)
    .select("*, project_screenshots(*)")
    .single();
  if (error) throw error;
  return normalizeProject(data as ProjectRecord & { project_screenshots?: ProjectScreenshot[] });
}

export async function deleteProject(project: ProjectRecord): Promise<void> {
  const client = requireSupabase();
  if (project.screenshots.length > 0) {
    const paths = project.screenshots.map(s => s.storage_path).filter(Boolean);
    if (paths.length > 0) {
      await client.storage.from(BUCKET).remove(paths);
    }
  }
  const { error } = await client.from("projects").delete().eq("id", project.id);
  if (error) throw error;
}

export async function uploadProjectScreenshot(
  projectId: string,
  slug: string,
  file: File,
  displayOrder: number
): Promise<ProjectScreenshot> {
  const client = requireSupabase();
  const path = `${slug}/${sanitizeFileName(file.name)}`;
  const { error: uploadError } = await client.storage.from(BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type
  });
  if (uploadError) throw uploadError;

  const { data: urlData } = client.storage.from(BUCKET).getPublicUrl(path);
  const { data, error } = await client
    .from("project_screenshots")
    .insert({
      project_id: projectId,
      storage_path: path,
      public_url: urlData.publicUrl,
      display_order: displayOrder
    })
    .select()
    .single();

  if (error) {
    await client.storage.from(BUCKET).remove([path]);
    throw error;
  }
  return data as ProjectScreenshot;
}

export async function deleteProjectScreenshot(screenshot: ProjectScreenshot): Promise<void> {
  const client = requireSupabase();
  if (screenshot.storage_path) {
    await client.storage.from(BUCKET).remove([screenshot.storage_path]);
  }
  const { error } = await client.from("project_screenshots").delete().eq("id", screenshot.id);
  if (error) throw error;
}
