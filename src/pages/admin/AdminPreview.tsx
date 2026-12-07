import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { copy, type Lang } from "../../content";
import { CertificatesSection } from "../../components/CertificatesSection";
import { Contact, Journey, Projects } from "../../components/Sections";
import { fetchCertificates } from "../../services/certificatesService";
import { fetchJourneyEntries } from "../../services/journeyService";
import { defaultProfile, fetchProfile } from "../../services/profileService";
import { fetchProjects } from "../../services/projectsService";
import type { CertificateRecord, JourneyEntry, ProfileSettings, ProjectRecord } from "../../types/cms";

export function AdminPreview() {
  const [lang, setLang] = useState<Lang>("FR");
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [journey, setJourney] = useState<JourneyEntry[]>([]);
  const [certificates, setCertificates] = useState<CertificateRecord[]>([]);
  const [profile, setProfile] = useState<ProfileSettings>(defaultProfile);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [p, j, c, prof] = await Promise.all([
        fetchProjects(false),
        fetchJourneyEntries(false),
        fetchCertificates(false),
        fetchProfile().catch(() => defaultProfile)
      ]);
      setProjects(p);
      setJourney(j);
      setCertificates(c);
      setProfile(prof);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const t = copy[lang];

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Aperçu en direct</p>
          <h1>Contenus publiés</h1>
          <p className="admin-subtitle">
            Voici exactement les projets, étapes du parcours et certificats visibles publiquement par vos visiteurs.
          </p>
        </div>
        <div className="admin-preview-controls">
          <div className="admin-lang-toggle" role="group" aria-label="Langue de l’aperçu">
            {(["FR", "EN"] as Lang[]).map(l => (
              <button
                key={l}
                type="button"
                className={lang === l ? "is-active" : ""}
                onClick={() => setLang(l)}
              >
                {l}
              </button>
            ))}
          </div>
          <button type="button" className="admin-btn admin-btn-ghost" onClick={load} disabled={loading}>
            <RefreshCw size={15} aria-hidden="true" />
            Actualiser
          </button>
        </div>
      </header>

      <div className="admin-preview-frame">
        <Projects t={t} lang={lang} items={projects} />
        <Journey t={t} lang={lang} entries={journey} />
        <CertificatesSection t={t} lang={lang} items={certificates} />
        <Contact t={t} lang={lang} profile={profile} />
      </div>
    </div>
  );
}
