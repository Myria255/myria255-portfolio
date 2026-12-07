import type { PortfolioItemKind, PortfolioTone } from "../data";

export type ProjectStatus = "in_development" | "completed" | "active" | "archived";
export type ProjectIconName = "code" | "graduation" | "notebook" | "shield" | "brain" | "database";

export interface ProjectScreenshot {
  id: string;
  project_id: string;
  storage_path: string;
  public_url: string;
  caption_fr: string | null;
  caption_en: string | null;
  display_order: number;
  created_at?: string;
}

export interface ProjectRecord {
  id: string;
  slug: string;
  kind: PortfolioItemKind;
  status: ProjectStatus;
  category_fr: string;
  category_en: string;
  title_fr: string;
  title_en: string;
  description_fr: string;
  description_en: string;
  technologies: string[];
  github_url: string | null;
  demo_url: string | null;
  icon_name: ProjectIconName;
  tone: PortfolioTone;
  is_featured: boolean;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
  screenshots: ProjectScreenshot[];
}

export type ProjectInput = Omit<ProjectRecord, "id" | "created_at" | "updated_at" | "screenshots">;

export type JourneyEntryType = "education" | "experience";
export type JourneyStatus = "in_progress" | "completed";

export interface JourneyEntry {
  id: string;
  entry_type: JourneyEntryType;
  title_fr: string;
  title_en: string;
  organization: string;
  location: string | null;
  start_date: string; // YYYY-MM-DD
  end_date: string | null;
  status: JourneyStatus;
  description_fr: string;
  description_en: string;
  skills: string[];
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export type JourneyInput = Omit<JourneyEntry, "id" | "created_at" | "updated_at">;

export type CertificateFileType = "pdf" | "image";

export interface CertificateRecord {
  id: string;
  title_fr: string;
  title_en: string;
  issuer: string;
  issue_date: string; // YYYY-MM-DD
  expiry_date: string | null;
  credential_url: string | null;
  file_path: string | null;
  file_url: string | null;
  file_type: CertificateFileType | null;
  is_published: boolean;
  display_order: number;
  created_at?: string;
  updated_at?: string;
}

export type CertificateInput = Omit<CertificateRecord, "id" | "created_at" | "updated_at">;

export interface ProfileLink {
  label: string;
  url: string;
}

export type CvLang = "fr" | "en";

export interface ProfileSettings {
  id: number;
  full_name: string;
  headline_fr: string;
  headline_en: string;
  bio_fr: string;
  bio_en: string;
  location: string | null;
  show_availability: boolean;
  availability_fr: string;
  availability_en: string;
  avatar_path: string | null;
  avatar_url: string | null;
  email: string | null;
  phone: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  other_links: ProfileLink[];
  cv_public: boolean;
  default_cv_lang: CvLang;
  cv_fr_path: string | null;
  cv_fr_name: string | null;
  cv_fr_published: boolean;
  cv_en_path: string | null;
  cv_en_name: string | null;
  cv_en_published: boolean;
  updated_at?: string;
}

export type ProfileUpdateInput = Omit<ProfileSettings, "id" | "updated_at">;

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || `item-${Date.now()}`;
}

export function sanitizeFileName(name: string): string {
  const parts = name.split(".");
  const ext = parts.length > 1 ? `.${parts.pop()!.toLowerCase().replace(/[^a-z0-9]/g, "")}` : "";
  const base = slugify(parts.join(".")).slice(0, 48);
  return `${Date.now()}-${base}${ext}`;
}
