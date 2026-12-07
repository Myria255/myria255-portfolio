import { useEffect, useState } from "react";
import { ArrowRight, Award, Eye, FolderKanban, GraduationCap, ShieldCheck, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { fetchCertificates } from "../../services/certificatesService";
import { fetchJourneyEntries } from "../../services/journeyService";
import { fetchProjects } from "../../services/projectsService";
import type { CertificateRecord, JourneyEntry, ProjectRecord } from "../../types/cms";

export function AdminOverview() {
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [journey, setJourney] = useState<JourneyEntry[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([fetchProjects(true), fetchJourneyEntries(true), fetchCertificates(true)])
      .then(([p, j, c]) => {
        setProjects(p);
        setJourney(j);
        setCertificates(c);
      })
      .catch(err => setError(err instanceof Error ? err.message : "Erreur de chargement"))
      .finally(() => setLoading(false));
  }, []);

  const publishedProjects = projects.filter(p => p.is_published).length;
  const publishedJourney = journey.filter(j => j.is_published).length;
  const publishedCerts = certificates.filter(c => c.is_published).length;

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Tableau de bord</p>
          <h1>Vue d’ensemble</h1>
          <p className="admin-subtitle">
            Gérez vos projets, votre parcours et vos certificats en temps réel. Seuls les contenus publiés sont visibles sur le portfolio public.
          </p>
        </div>
        <Link to="/admin/preview" className="admin-btn admin-btn-primary">
          <Eye size={16} aria-hidden="true" />
          Aperçu publié
        </Link>
      </header>

      {error && <div className="admin-alert is-error">{error}</div>}

      <div className="admin-stats-grid">
        <Link to="/admin/profile" className="admin-stat-card">
          <div className="admin-stat-top">
            <span className="admin-stat-icon"><UserRound size={20} /></span>
            <ArrowRight size={17} className="admin-stat-arrow" />
          </div>
          <p className="admin-stat-value">01</p>
          <p className="admin-stat-label">Profil & Contact</p>
          <p className="admin-stat-sub">Identité, photo, liens & CV PDF</p>
        </Link>

        <Link to="/admin/projects" className="admin-stat-card">
          <div className="admin-stat-top">
            <span className="admin-stat-icon"><FolderKanban size={20} /></span>
            <ArrowRight size={17} className="admin-stat-arrow" />
          </div>
          <p className="admin-stat-value">{loading ? "…" : projects.length}</p>
          <p className="admin-stat-label">Projets & formations</p>
          <p className="admin-stat-sub">
            {publishedProjects} publié{publishedProjects > 1 ? "s" : ""} · {projects.length - publishedProjects} masqué{projects.length - publishedProjects > 1 ? "s" : ""}
          </p>
        </Link>

        <Link to="/admin/journey" className="admin-stat-card">
          <div className="admin-stat-top">
            <span className="admin-stat-icon"><GraduationCap size={20} /></span>
            <ArrowRight size={17} className="admin-stat-arrow" />
          </div>
          <p className="admin-stat-value">{loading ? "…" : journey.length}</p>
          <p className="admin-stat-label">Étapes du parcours</p>
          <p className="admin-stat-sub">
            {publishedJourney} publiée{publishedJourney > 1 ? "s" : ""} · chronologie active
          </p>
        </Link>

        <Link to="/admin/certificates" className="admin-stat-card">
          <div className="admin-stat-top">
            <span className="admin-stat-icon"><Award size={20} /></span>
            <ArrowRight size={17} className="admin-stat-arrow" />
          </div>
          <p className="admin-stat-value">{loading ? "…" : certificates.length}</p>
          <p className="admin-stat-label">Certificats</p>
          <p className="admin-stat-sub">
            {publishedCerts} publié{publishedCerts > 1 ? "s" : ""} · galerie publique
          </p>
        </Link>
      </div>

      <section className="admin-card admin-security-note">
        <span className="admin-stat-icon"><ShieldCheck size={20} /></span>
        <div>
          <h2>Sécurité active (Supabase Auth + RLS)</h2>
          <p>
            Toutes les opérations d’écriture et de stockage sont protégées côté serveur par les politiques Row Level Security et réservées aux identifiants présents dans <code>public.admin_users</code>.
          </p>
        </div>
      </section>
    </div>
  );
}
