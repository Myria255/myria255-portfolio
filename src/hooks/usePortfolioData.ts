import { useCallback, useEffect, useState } from "react";
import { projects as fallbackStaticProjects } from "../data";
import { isSupabaseConfigured } from "../lib/supabase";
import { fetchCertificates } from "../services/certificatesService";
import { fetchJourneyEntries } from "../services/journeyService";
import { defaultProfile, fetchProfile } from "../services/profileService";
import { fetchProjects } from "../services/projectsService";
import type {
  CertificateRecord,
  JourneyEntry,
  ProfileSettings,
  ProjectIconName,
  ProjectRecord
} from "../types/cms";

function mapStaticProjects(): ProjectRecord[] {
  const iconMap: Record<string, ProjectIconName> = {
    "bootcamp-tta": "graduation",
    meetora: "notebook",
    "phishing-detection": "shield",
    "sms-classification": "brain",
    cyberquiz: "code",
    "secure-big-data": "database"
  };

  return fallbackStaticProjects
    .filter(item => item.published)
    .map((item, idx) => ({
      id: item.id,
      slug: item.id,
      kind: item.kind,
      status: item.status ? "in_development" : "completed",
      category_fr: item.category.FR,
      category_en: item.category.EN,
      title_fr: item.title.FR,
      title_en: item.title.EN,
      description_fr: item.desc.FR,
      description_en: item.desc.EN,
      technologies: [...item.tags],
      github_url: item.href ?? null,
      demo_url: null,
      icon_name: iconMap[item.id] ?? "code",
      tone: item.tone,
      is_featured: idx < 2,
      is_published: item.published,
      display_order: idx + 1,
      screenshots: []
    }));
}

const fallbackJourney: JourneyEntry[] = [
  {
    id: "fallback-master",
    entry_type: "education",
    title_fr: "Master Cybersécurité et Intelligence Artificielle",
    title_en: "Master's in Cybersecurity and Artificial Intelligence",
    organization: "Formation académique",
    location: null,
    start_date: "2024-09-01",
    end_date: null,
    status: "in_progress",
    description_fr:
      "Approche transversale reliant la sécurité des systèmes, l’analyse des menaces, les travaux Blue Team et les méthodes d’intelligence artificielle.",
    description_en:
      "Cross-disciplinary program connecting system security, threat analysis, Blue Team labs and artificial intelligence methods.",
    skills: ["Cybersécurité", "Blue Team", "SOC", "Machine Learning", "Audit SI"],
    is_published: true,
    display_order: 1
  },
  {
    id: "fallback-bootcamp",
    entry_type: "education",
    title_fr: "COT GenAI & Machine Learning Bootcamp",
    title_en: "COT GenAI & Machine Learning Bootcamp",
    organization: "Bootcamp pratique",
    location: null,
    start_date: "2026-01-01",
    end_date: "2026-06-01",
    status: "completed",
    description_fr:
      "GenAI & Machine Learning — Deep Learning, NLP, RAG, LLM, prompt engineering et agents IA.",
    description_en:
      "GenAI & Machine Learning — Deep Learning, NLP, RAG, LLMs, prompt engineering and AI agents.",
    skills: ["Machine Learning", "Deep Learning", "NLP", "RAG", "LLM", "Prompt Engineering"],
    is_published: true,
    display_order: 2
  }
];

export interface PortfolioDataState {
  projects: ProjectRecord[];
  journey: JourneyEntry[];
  certificates: CertificateRecord[];
  profile: ProfileSettings;
  loading: boolean;
  source: "supabase" | "fallback";
  refresh: () => Promise<void>;
}

export function usePortfolioData(): PortfolioDataState {
  const [projects, setProjects] = useState<ProjectRecord[]>(() => mapStaticProjects());
  const [journey, setJourney] = useState<JourneyEntry[]>(() => fallbackJourney);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [profile, setProfile] = useState<ProfileSettings>(defaultProfile);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [source, setSource] = useState<"supabase" | "fallback">("fallback");

  const load = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [dbProjects, dbJourney, dbCerts, dbProfile] = await Promise.all([
        fetchProjects(false),
        fetchJourneyEntries(false),
        fetchCertificates(false),
        fetchProfile().catch(() => defaultProfile)
      ]);
      if (dbProjects.length > 0) setProjects(dbProjects);
      if (dbJourney.length > 0) setJourney(dbJourney);
      setCertificates(dbCerts);
      setProfile(dbProfile);
      setSource("supabase");
    } catch {
      // Keep fallback content visible if Supabase is unreachable or tables are not yet migrated
      setSource("fallback");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { projects, journey, certificates, profile, loading, source, refresh: load };
}
