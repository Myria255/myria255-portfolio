import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Download, FileText, FileUp, ImagePlus, Plus, Save, Trash2, UserRound
} from "lucide-react";
import {
  defaultProfile, downloadResumeFile, fetchProfile, removeAvatar, removeResume, saveProfile,
  uploadAvatar, uploadResume
} from "../../services/profileService";
import type { CvLang, ProfileLink, ProfileSettings } from "../../types/cms";

export function AdminProfile() {
  const [form, setForm] = useState<ProfileSettings>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyField, setBusyField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProfile();
      setForm(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Impossible de charger le profil. Vérifiez que la migration 002_profile_contact_cv.sql a bien été exécutée."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const cleanedLinks = form.other_links
      .map(l => ({ label: l.label.trim(), url: l.url.trim() }))
      .filter(l => l.label && l.url);

    try {
      const saved = await saveProfile({
        full_name: form.full_name.trim() || "Myria255",
        headline_fr: form.headline_fr.trim(),
        headline_en: form.headline_en.trim(),
        bio_fr: form.bio_fr.trim(),
        bio_en: form.bio_en.trim(),
        location: form.location?.trim() || null,
        show_availability: form.show_availability,
        availability_fr: form.availability_fr.trim(),
        availability_en: form.availability_en.trim(),
        avatar_path: form.avatar_path,
        avatar_url: form.avatar_url,
        email: form.email?.trim() || null,
        phone: form.phone?.trim() || null,
        linkedin_url: form.linkedin_url?.trim() || null,
        github_url: form.github_url?.trim() || null,
        other_links: cleanedLinks,
        cv_public: form.cv_public,
        default_cv_lang: form.default_cv_lang,
        cv_fr_path: form.cv_fr_path,
        cv_fr_name: form.cv_fr_name,
        cv_fr_published: form.cv_fr_published,
        cv_en_path: form.cv_en_path,
        cv_en_name: form.cv_en_name,
        cv_en_published: form.cv_en_published
      });
      setForm(saved);
      setNotice("Profil, coordonnées et paramètres CV enregistrés.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l’enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (file: File | null) => {
    if (!file) return;
    setBusyField("avatar");
    setError(null);
    setNotice(null);
    try {
      const uploaded = await uploadAvatar(file, form.avatar_path);
      const patch = {
        avatar_path: uploaded.avatar_path,
        avatar_url: uploaded.avatar_url
      };
      await saveProfile(patch);
      setForm(prev => ({ ...prev, ...patch }));
      setNotice("Photo de profil mise à jour. Pensez à cliquer sur « Enregistrer les modifications » si vous avez modifié d’autres champs.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d’importer la photo.");
    } finally {
      setBusyField(null);
    }
  };

  const handleAvatarRemove = async () => {
    if (!form.avatar_path) return;
    setBusyField("avatar");
    setError(null);
    try {
      await removeAvatar(form.avatar_path);
      const patch = { avatar_path: null, avatar_url: null };
      await saveProfile(patch);
      setForm(prev => ({ ...prev, ...patch }));
      setNotice("Photo de profil supprimée.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de supprimer la photo.");
    } finally {
      setBusyField(null);
    }
  };

  const handleCvUpload = async (lang: CvLang, file: File | null) => {
    if (!file) return;
    setBusyField(`cv-${lang}`);
    setError(null);
    setNotice(null);
    try {
      const prevPath = lang === "fr" ? form.cv_fr_path : form.cv_en_path;
      const uploaded = await uploadResume(lang, file, prevPath);
      const patch =
        lang === "fr"
          ? { cv_fr_path: uploaded.path, cv_fr_name: uploaded.name }
          : { cv_en_path: uploaded.path, cv_en_name: uploaded.name };
      await saveProfile(patch);
      setForm(prev => ({ ...prev, ...patch }));
      setNotice(`CV (${lang.toUpperCase()}) importé. Cochez les options de publication puis cliquez sur « Enregistrer les modifications ».`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible d’importer le CV PDF.");
    } finally {
      setBusyField(null);
    }
  };

  const handleCvRemove = async (lang: CvLang) => {
    const path = lang === "fr" ? form.cv_fr_path : form.cv_en_path;
    if (!path) return;
    if (!window.confirm(`Supprimer le CV (${lang.toUpperCase()}) ?`)) return;
    setBusyField(`cv-${lang}`);
    setError(null);
    try {
      await removeResume(path);
      const patch =
        lang === "fr"
          ? { cv_fr_path: null, cv_fr_name: null, cv_fr_published: false }
          : { cv_en_path: null, cv_en_name: null, cv_en_published: false };
      await saveProfile(patch);
      setForm(prev => ({ ...prev, ...patch }));
      setNotice(`CV (${lang.toUpperCase()}) supprimé.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de supprimer le CV.");
    } finally {
      setBusyField(null);
    }
  };

  const addOtherLink = () => {
    setForm(f => ({ ...f, other_links: [...f.other_links, { label: "", url: "" }] }));
  };

  const updateOtherLink = (index: number, field: keyof ProfileLink, value: string) => {
    setForm(f => ({
      ...f,
      other_links: f.other_links.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    }));
  };

  const removeOtherLink = (index: number) => {
    setForm(f => ({ ...f, other_links: f.other_links.filter((_, i) => i !== index) }));
  };

  if (loading) {
    return (
      <div className="admin-page">
        <section className="admin-card">
          <p className="admin-empty">Chargement du profil…</p>
        </section>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Module 04</p>
          <h1>Profil & Contact</h1>
          <p className="admin-subtitle">
            Modifiez votre identité, votre photo, vos coordonnées et vos CV PDF (FR/EN). Toutes les modifications sont synchronisées sur le portfolio public.
          </p>
        </div>
      </header>

      {error && <div className="admin-alert is-error" role="alert">{error}</div>}
      {notice && <div className="admin-alert is-success">{notice}</div>}

      <form onSubmit={handleSave} className="admin-form">
        {/* 1. Profile */}
        <section className="admin-card">
          <div className="admin-card-header">
            <h2>1. Profil public</h2>
          </div>

          <div className="admin-avatar-row">
            <div className="admin-avatar-preview">
              {form.avatar_url ? (
                <img src={form.avatar_url} alt={form.full_name} />
              ) : (
                <UserRound size={32} strokeWidth={1.6} aria-hidden="true" />
              )}
            </div>
            <div className="admin-avatar-actions">
              <p className="admin-avatar-title">Photo de profil</p>
              <p className="admin-avatar-hint">PNG, JPEG ou WEBP (max 5 Mo)</p>
              <div className="admin-inline-actions">
                <label className="admin-btn admin-btn-ghost admin-btn-sm">
                  <ImagePlus size={15} aria-hidden="true" />
                  {busyField === "avatar"
                    ? "Envoi…"
                    : form.avatar_url
                      ? "Remplacer la photo"
                      : "Importer une photo"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    style={{ display: "none" }}
                    disabled={busyField === "avatar"}
                    onChange={e => handleAvatarUpload(e.target.files?.[0] ?? null)}
                  />
                </label>
                {form.avatar_url && (
                  <button
                    type="button"
                    className="admin-btn admin-btn-ghost admin-btn-sm"
                    disabled={busyField === "avatar"}
                    onClick={handleAvatarRemove}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    Supprimer
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Nom et prénom *</span>
              <input
                required
                value={form.full_name}
                onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                placeholder="ex. Myriam …"
              />
            </label>

            <label className="admin-field">
              <span>Localisation</span>
              <input
                value={form.location ?? ""}
                onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                placeholder="ex. Abidjan / Paris / Remote"
              />
            </label>

            <label className="admin-field">
              <span>Titre professionnel (FR) *</span>
              <input
                required
                value={form.headline_fr}
                onChange={e => setForm(f => ({ ...f, headline_fr: e.target.value }))}
              />
            </label>

            <label className="admin-field">
              <span>Titre professionnel (EN) *</span>
              <input
                required
                value={form.headline_en}
                onChange={e => setForm(f => ({ ...f, headline_en: e.target.value }))}
              />
            </label>

            <label className="admin-field">
              <span>Présentation (FR) *</span>
              <textarea
                required
                rows={4}
                value={form.bio_fr}
                onChange={e => setForm(f => ({ ...f, bio_fr: e.target.value }))}
              />
            </label>

            <label className="admin-field">
              <span>Présentation (EN) *</span>
              <textarea
                required
                rows={4}
                value={form.bio_en}
                onChange={e => setForm(f => ({ ...f, bio_en: e.target.value }))}
              />
            </label>
          </div>

          <div className="admin-divider" />

          <div className="admin-toggles">
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.show_availability}
                onChange={e => setForm(f => ({ ...f, show_availability: e.target.checked }))}
              />
              <span>Afficher mes disponibilités professionnelles sur le portfolio</span>
            </label>
          </div>

          {form.show_availability && (
            <div className="admin-form-grid" style={{ marginTop: 14 }}>
              <label className="admin-field">
                <span>Disponibilité (FR)</span>
                <input
                  value={form.availability_fr}
                  onChange={e => setForm(f => ({ ...f, availability_fr: e.target.value }))}
                  placeholder="Ouverte aux opportunités"
                />
              </label>
              <label className="admin-field">
                <span>Disponibilité (EN)</span>
                <input
                  value={form.availability_en}
                  onChange={e => setForm(f => ({ ...f, availability_en: e.target.value }))}
                  placeholder="Open to opportunities"
                />
              </label>
            </div>
          )}
        </section>

        {/* 2. Contact */}
        <section className="admin-card">
          <div className="admin-card-header">
            <h2>2. Coordonnées & liens professionnels</h2>
          </div>

          <div className="admin-form-grid">
            <label className="admin-field">
              <span>Adresse e-mail professionnelle</span>
              <input
                type="email"
                value={form.email ?? ""}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="contact@exemple.com"
              />
            </label>

            <label className="admin-field">
              <span>Numéro de téléphone</span>
              <input
                type="tel"
                value={form.phone ?? ""}
                onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                placeholder="+225 … / +33 …"
              />
            </label>

            <label className="admin-field">
              <span>Profil LinkedIn</span>
              <input
                type="url"
                value={form.linkedin_url ?? ""}
                onChange={e => setForm(f => ({ ...f, linkedin_url: e.target.value }))}
                placeholder="https://www.linkedin.com/in/..."
              />
            </label>

            <label className="admin-field">
              <span>Profil GitHub</span>
              <input
                type="url"
                value={form.github_url ?? ""}
                onChange={e => setForm(f => ({ ...f, github_url: e.target.value }))}
                placeholder="https://github.com/myria255"
              />
            </label>
          </div>

          <div className="admin-divider" />

          <div className="admin-other-links-head">
            <span>Autres liens professionnels (TryHackMe, Root-Me, Kaggle, blog…)</span>
            <button type="button" className="admin-btn admin-btn-ghost admin-btn-sm" onClick={addOtherLink}>
              <Plus size={14} aria-hidden="true" />
              Ajouter un lien
            </button>
          </div>

          {form.other_links.length > 0 && (
            <div className="admin-other-links-list">
              {form.other_links.map((link, idx) => (
                <div key={idx} className="admin-other-link-row">
                  <input
                    value={link.label}
                    onChange={e => updateOtherLink(idx, "label", e.target.value)}
                    placeholder="Nom (ex. TryHackMe)"
                  />
                  <input
                    type="url"
                    value={link.url}
                    onChange={e => updateOtherLink(idx, "url", e.target.value)}
                    placeholder="https://..."
                  />
                  <button
                    type="button"
                    className="admin-icon-btn is-danger"
                    onClick={() => removeOtherLink(idx)}
                    aria-label="Supprimer ce lien"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3. Resume / CV */}
        <section className="admin-card">
          <div className="admin-card-header">
            <h2>3. Gestion du CV (PDF)</h2>
          </div>

          <div className="admin-form-grid" style={{ marginBottom: 20 }}>
            <label className="admin-checkbox">
              <input
                type="checkbox"
                checked={form.cv_public}
                onChange={e => setForm(f => ({ ...f, cv_public: e.target.checked }))}
              />
              <span>Activer le téléchargement du CV sur le portfolio public</span>
            </label>

            <label className="admin-field">
              <span>CV affiché par défaut</span>
              <select
                value={form.default_cv_lang}
                onChange={e => setForm(f => ({ ...f, default_cv_lang: e.target.value as CvLang }))}
              >
                <option value="fr">Version française (FR)</option>
                <option value="en">Version anglaise (EN)</option>
              </select>
            </label>
          </div>

          <div className="admin-cv-grid">
            {(["fr", "en"] as CvLang[]).map(cvLang => {
              const path = cvLang === "fr" ? form.cv_fr_path : form.cv_en_path;
              const name = cvLang === "fr" ? form.cv_fr_name : form.cv_en_name;
              const published = cvLang === "fr" ? form.cv_fr_published : form.cv_en_published;
              const isBusy = busyField === `cv-${cvLang}`;

              return (
                <div key={cvLang} className="admin-cv-box">
                  <div className="admin-cv-box-head">
                    <strong>{cvLang === "fr" ? "CV — Version française" : "Resume — English version"}</strong>
                    <span className={`admin-pill ${published && path ? "is-published" : "is-draft"}`}>
                      {published && path ? "Publié" : "Privé"}
                    </span>
                  </div>

                  {path ? (
                    <div className="admin-cv-file">
                      <FileText size={18} aria-hidden="true" />
                      <span>{name || `CV-${cvLang.toUpperCase()}.pdf`}</span>
                    </div>
                  ) : (
                    <p className="admin-avatar-hint">Aucun fichier PDF importé.</p>
                  )}

                  <div className="admin-inline-actions">
                    <label className="admin-btn admin-btn-ghost admin-btn-sm">
                      <FileUp size={15} aria-hidden="true" />
                      {isBusy ? "Envoi…" : path ? "Remplacer le PDF" : "Importer un PDF"}
                      <input
                        type="file"
                        accept="application/pdf"
                        style={{ display: "none" }}
                        disabled={isBusy}
                        onChange={e => handleCvUpload(cvLang, e.target.files?.[0] ?? null)}
                      />
                    </label>

                    {path && (
                      <>
                        <button
                          type="button"
                          className="admin-btn admin-btn-ghost admin-btn-sm"
                          onClick={() => downloadResumeFile(path, name || `CV-${cvLang.toUpperCase()}.pdf`)}
                        >
                          <Download size={14} aria-hidden="true" />
                          Tester
                        </button>
                        <button
                          type="button"
                          className="admin-icon-btn is-danger"
                          onClick={() => handleCvRemove(cvLang)}
                          disabled={isBusy}
                          aria-label={`Supprimer le CV ${cvLang.toUpperCase()}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      </>
                    )}
                  </div>

                  <label className="admin-checkbox" style={{ marginTop: 12 }}>
                    <input
                      type="checkbox"
                      disabled={!path}
                      checked={published}
                      onChange={e =>
                        setForm(f =>
                          cvLang === "fr"
                            ? { ...f, cv_fr_published: e.target.checked }
                            : { ...f, cv_en_published: e.target.checked }
                        )
                      }
                    />
                    <span>Autoriser le téléchargement public ({cvLang.toUpperCase()})</span>
                  </label>
                </div>
              );
            })}
          </div>
        </section>

        <div className="admin-form-actions">
          <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
            <Save size={16} aria-hidden="true" />
            {saving ? "Enregistrement…" : "Enregistrer les modifications"}
          </button>
        </div>
      </form>
    </div>
  );
}
