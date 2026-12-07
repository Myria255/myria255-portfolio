import type { LucideIcon } from "lucide-react";
import {
  BrainCircuit, Code2, Database, Fingerprint, GraduationCap, NotebookPen, Radar, ScanSearch,
  ShieldCheck, ShieldHalf
} from "lucide-react";
import type { Lang } from "./content";
import {
  siElastic, siGithub, siJupyter, siPandas, siPostgresql, siPython, siScikitlearn, siSupabase,
  siTensorflow, siWireshark, type SimpleIcon
} from "simple-icons";

export type ToolIcon = { kind: "brand"; icon: SimpleIcon } | { kind: "lucide"; icon: LucideIcon };
export type Tool = { name: string; icon: ToolIcon };
export type ToolGroup = { key: "ai" | "security" | "engineering"; tools: Tool[] };

const brand = (icon: SimpleIcon): ToolIcon => ({ kind: "brand", icon });
const lucide = (icon: LucideIcon): ToolIcon => ({ kind: "lucide", icon });

/**
 * Tools are grouped by the context in which they were practiced
 * (see `groups` in content.ts). Wazuh, Suricata, Nmap and Velociraptor
 * have no official Simple Icons entry, so semantic Lucide icons are used.
 */
export const toolGroups: ToolGroup[] = [
  {
    key: "ai",
    tools: [
      { name: "Python", icon: brand(siPython) },
      { name: "Pandas", icon: brand(siPandas) },
      { name: "Scikit-learn", icon: brand(siScikitlearn) },
      { name: "TensorFlow", icon: brand(siTensorflow) },
      { name: "Jupyter", icon: brand(siJupyter) },
      { name: "NLP · RAG · LLM", icon: lucide(BrainCircuit) }
    ]
  },
  {
    key: "security",
    tools: [
      { name: "Wazuh", icon: lucide(ShieldHalf) },
      { name: "Suricata", icon: lucide(Radar) },
      { name: "Elastic", icon: brand(siElastic) },
      { name: "Wireshark", icon: brand(siWireshark) },
      { name: "Nmap", icon: lucide(ScanSearch) },
      { name: "Velociraptor", icon: lucide(Fingerprint) }
    ]
  },
  {
    key: "engineering",
    tools: [
      { name: "SQL", icon: lucide(Database) },
      { name: "PostgreSQL", icon: brand(siPostgresql) },
      { name: "Supabase", icon: brand(siSupabase) },
      { name: "Git & GitHub", icon: brand(siGithub) }
    ]
  }
];

export const expertise = [
  { icon: ShieldCheck, title: "cyber", text: "cyberText", n: "01" },
  { icon: BrainCircuit, title: "ai", text: "aiText", n: "02" },
  { icon: Database, title: "data", text: "dataText", n: "03" },
  { icon: Code2, title: "build", text: "buildText", n: "04" }
] as const;

export type PortfolioItemKind = "project" | "training";
export type PortfolioTone = "wine" | "berry" | "rose" | "petal";

export type PortfolioItem = {
  id: string;
  kind: PortfolioItemKind;
  published: boolean;
  category: Record<Lang, string>;
  status?: Record<Lang, string>;
  title: Record<Lang, string>;
  desc: Record<Lang, string>;
  tags: readonly string[];
  icon: LucideIcon;
  tone: PortfolioTone;
  href?: string;
};

/**
 * Only items with `published: true` are displayed publicly.
 * Unpublished items are preserved here so their data is not lost
 * and can later be managed from an administration interface.
 */
export const projects: PortfolioItem[] = [
  {
    id: "bootcamp-tta",
    kind: "training",
    published: true,
    category: {
      FR: "Formation et travaux pratiques",
      EN: "Training & hands-on labs"
    },
    title: {
      FR: "COT GenAI & Machine Learning Bootcamp — 2026",
      EN: "COT GenAI & Machine Learning Bootcamp — 2026"
    },
    desc: {
      FR: "Formation pratique en Machine Learning et IA générative, comprenant des travaux sur le Deep Learning, le NLP, les LLM, le RAG, le Prompt Engineering et les agents IA.",
      EN: "Hands-on training in Machine Learning and Generative AI, covering Deep Learning, NLP, LLMs, RAG, Prompt Engineering and AI agents."
    },
    tags: ["Machine Learning", "Deep Learning", "NLP", "LLM", "RAG", "Prompt Engineering", "AI Agents"],
    icon: GraduationCap,
    tone: "petal",
    href: "https://github.com/myria255/BOOTCAMP-TTA"
  },
  {
    id: "meetora",
    kind: "project",
    published: true,
    category: {
      FR: "Projet logiciel",
      EN: "Software project"
    },
    status: {
      FR: "En développement",
      EN: "In development"
    },
    title: {
      FR: "Meetora",
      EN: "Meetora"
    },
    desc: {
      FR: "Solution de gestion des réunions et des notes destinée notamment aux entreprises africaines.",
      EN: "A meeting and note management solution designed especially for African businesses."
    },
    tags: [],
    icon: NotebookPen,
    tone: "wine"
  },
  {
    id: "phishing-detection",
    kind: "project",
    published: false,
    category: { FR: "IA · Sécurité", EN: "AI · Security" },
    title: { FR: "Détection de phishing par IA", EN: "AI phishing detection" },
    desc: {
      FR: "Concept de détecteur combinant NLP, machine learning et règles pour identifier des messages suspects.",
      EN: "A detector concept combining NLP, machine learning and rules to identify suspicious messages."
    },
    tags: ["Python", "NLP", "Machine Learning"],
    icon: ShieldCheck,
    tone: "wine",
    href: "https://github.com/myria255"
  },
  {
    id: "sms-classification",
    kind: "training",
    published: false,
    category: { FR: "Machine Learning", EN: "Machine Learning" },
    title: { FR: "Classification de SMS", EN: "SMS spam classification" },
    desc: {
      FR: "Expérimentation de classification ham/spam avec TF-IDF, régression logistique et LSTM, avec comparaison des métriques.",
      EN: "Ham/spam classification experiments using TF-IDF, logistic regression and LSTM, with metric comparisons."
    },
    tags: ["TF-IDF", "Logistic Regression", "LSTM"],
    icon: BrainCircuit,
    tone: "berry",
    href: "https://github.com/myria255"
  },
  {
    id: "cyberquiz",
    kind: "project",
    published: false,
    category: { FR: "Web · Cybersécurité", EN: "Web · Cybersecurity" },
    title: { FR: "CyberQuiz", EN: "CyberQuiz" },
    desc: {
      FR: "Plateforme de quiz inspirée des parcours d’apprentissage en cybersécurité, avec Supabase.",
      EN: "A cybersecurity learning quiz platform inspired by hands-on learning paths, powered by Supabase."
    },
    tags: ["React Native", "Supabase", "Education"],
    icon: Code2,
    tone: "rose",
    href: "https://github.com/myria255"
  },
  {
    id: "secure-big-data",
    kind: "training",
    published: false,
    category: { FR: "Architecture de sécurité", EN: "Security Architecture" },
    title: { FR: "Architecture Big Data sécurisée", EN: "Secure Big Data architecture" },
    desc: {
      FR: "Étude de conception d’une architecture Big Data sécurisée pour un contexte clinique, avec contrôle des accès, chiffrement et audit.",
      EN: "A secure Big Data architecture study for a clinical context, covering access control, encryption and auditing."
    },
    tags: ["Big Data", "IAM", "Audit"],
    icon: Database,
    tone: "petal",
    href: "https://github.com/myria255"
  }
];
