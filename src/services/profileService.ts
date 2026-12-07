import { requireSupabase, supabase } from "../lib/supabase";
import {
  sanitizeFileName,
  type CvLang,
  type ProfileLink,
  type ProfileSettings,
  type ProfileUpdateInput
} from "../types/cms";

const AVATAR_BUCKET = "profile-assets";
const RESUME_BUCKET = "resumes";

export const defaultProfile: ProfileSettings = {
  id: 1,
  full_name: "Myria255",
  headline_fr: "Étudiante en Master · Cybersécurité & IA",
  headline_en: "Master's Student · Cybersecurity & AI",
  bio_fr:
    "Je suis étudiante en Master Cybersécurité et Intelligence Artificielle, passionnée par la sécurité des systèmes d'information et les technologies d'intelligence artificielle. Je développe mes compétences à travers des projets, des expérimentations et des travaux pratiques, avec l'ambition de contribuer à des solutions numériques plus intelligentes et plus sûres.",
  bio_en:
    "I am a Master's student in Cybersecurity and Artificial Intelligence, passionate about information systems security and artificial intelligence technologies. I develop my skills through projects, experiments, and hands-on practice, with the ambition of contributing to smarter and more secure digital solutions.",
  location: null,
  show_availability: true,
  availability_fr: "Ouverte aux opportunités",
  availability_en: "Open to opportunities",
  avatar_path: null,
  avatar_url: null,
  email: null,
  phone: null,
  linkedin_url: null,
  github_url: "https://github.com/myria255",
  other_links: [],
  cv_public: false,
  default_cv_lang: "fr",
  cv_fr_path: null,
  cv_fr_name: null,
  cv_fr_published: false,
  cv_en_path: null,
  cv_en_name: null,
  cv_en_published: false
};

function normalizeProfile(raw: Partial<ProfileSettings> | null): ProfileSettings {
  if (!raw) return defaultProfile;
  const links: ProfileLink[] = Array.isArray(raw.other_links)
    ? raw.other_links.filter(
        (l): l is ProfileLink =>
          Boolean(l && typeof l.label === "string" && typeof l.url === "string" && l.url.trim())
      )
    : [];
  return {
    ...defaultProfile,
    ...raw,
    other_links: links
  };
}

export async function fetchProfile(): Promise<ProfileSettings> {
  if (!supabase) return defaultProfile;
  const { data, error } = await supabase
    .from("profile_settings")
    .select("*")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return normalizeProfile(data as Partial<ProfileSettings> | null);
}

export async function saveProfile(patch: Partial<ProfileUpdateInput>): Promise<ProfileSettings> {
  const client = requireSupabase();
  const { data, error } = await client
    .from("profile_settings")
    .upsert({ id: 1, ...patch }, { onConflict: "id" })
    .select("*")
    .single();
  if (error) throw error;
  return normalizeProfile(data as Partial<ProfileSettings>);
}

export async function uploadAvatar(
  file: File,
  previousPath: string | null
): Promise<{ avatar_path: string; avatar_url: string }> {
  const client = requireSupabase();
  if (previousPath) {
    await client.storage.from(AVATAR_BUCKET).remove([previousPath]);
  }
  const path = `avatar/${sanitizeFileName(file.name)}`;
  const { error } = await client.storage.from(AVATAR_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type
  });
  if (error) throw error;
  const { data } = client.storage.from(AVATAR_BUCKET).getPublicUrl(path);
  return { avatar_path: path, avatar_url: data.publicUrl };
}

export async function removeAvatar(path: string | null): Promise<void> {
  if (!path) return;
  const client = requireSupabase();
  await client.storage.from(AVATAR_BUCKET).remove([path]);
}

export async function uploadResume(
  lang: CvLang,
  file: File,
  previousPath: string | null
): Promise<{ path: string; name: string }> {
  const client = requireSupabase();
  if (previousPath) {
    await client.storage.from(RESUME_BUCKET).remove([previousPath]);
  }
  const path = `${lang}/${sanitizeFileName(file.name)}`;
  const { error } = await client.storage.from(RESUME_BUCKET).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: "application/pdf"
  });
  if (error) throw error;
  return { path, name: file.name };
}

export async function removeResume(path: string | null): Promise<void> {
  if (!path) return;
  const client = requireSupabase();
  await client.storage.from(RESUME_BUCKET).remove([path]);
}

/**
 * Resolves which published CV should be served for the active UI language.
 * Prefers the active language if published, otherwise falls back to default_cv_lang,
 * then to the other published CV if available.
 */
export function resolveActivePublicCv(
  profile: ProfileSettings,
  uiLang: "FR" | "EN"
): { lang: CvLang; path: string; fileName: string } | null {
  if (!profile.cv_public) return null;

  const fr =
    profile.cv_fr_published && profile.cv_fr_path
      ? { lang: "fr" as CvLang, path: profile.cv_fr_path, fileName: profile.cv_fr_name || "CV-FR.pdf" }
      : null;
  const en =
    profile.cv_en_published && profile.cv_en_path
      ? { lang: "en" as CvLang, path: profile.cv_en_path, fileName: profile.cv_en_name || "Resume-EN.pdf" }
      : null;

  const preferred = uiLang === "FR" ? fr : en;
  if (preferred) return preferred;
  const fallbackDefault = profile.default_cv_lang === "fr" ? fr : en;
  return fallbackDefault ?? fr ?? en;
}

/**
 * Downloads a CV from the private `resumes` bucket.
 * Supabase Storage RLS enforces that anonymous users can only download published CVs.
 */
export async function downloadResumeFile(path: string, fileName: string): Promise<void> {
  const client = requireSupabase();
  const { data, error } = await client.storage.from(RESUME_BUCKET).download(path);
  if (error) throw error;
  const blobUrl = URL.createObjectURL(data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
}
