import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Eye, EyeOff, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createJourneyEntry, deleteJourneyEntry, fetchJourneyEntries, updateJourneyEntry
} from "../../services/journeyService";
import type { JourneyEntry, JourneyEntryType, JourneyInput, JourneyStatus } from "../../types/cms";

const emptyJourney: JourneyInput = {
  entry_type: "education",
  title_fr: "",
  title_en: "",
  organization: "",
  location: "",
  start_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  status: "in_progress",
  description_fr: "",
  description_en: "",
  skills: [],
  is_published: true,
  display_order: 1
};

export function AdminJourney() {
  const [entries, setEntries] = useState<JourneyEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editing, setEditing] = useState<JourneyEntry | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<JourneyInput>(emptyJourney);
  const [skillsText, setSkillsText] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setEntries(await fetchJourneyEntries(true));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de charger le parcours.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyJourney, display_order: entries.length + 1 });
    setSkillsText("");
    setShowForm(true);
    setError(null);
    setNotice(null);
  };

  const openEdit = (item: JourneyEntry) => {
    setEditing(item);
    setForm({
      entry_type: item.entry_type,
      title_fr: item.title_fr,
      title_en: item.title_en,
      organization: item.organization,
      location: item.location ?? "",
      start_date: item.start_date,
      end_date: item.end_date,
      status: item.status,
      description_fr: item.description_fr,
      description_en: item.description_en,
      skills: item.skills,
      is_published: item.is_published,
      display_order: item.display_order
    });
    setSkillsText(item.skills.join(", "));
    setShowForm(true);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const payload: JourneyInput = {
      ...form,
      location: form.location?.trim() || null,
      end_date: form.status === "in_progress" ? null : form.end_date || null,
      skills: skillsText
        .split(",")
        .map(s => s.trim())
        .filter(Boolean)
    };

    try {
      if (editing) {
        await updateJourneyEntry(editing.id, payload);
      } else {
        await createJourneyEntry(payload);
      }
      await load();
      setShowForm(false);
      setEditing(null);
      setNotice(editing ? "Étape mise à jour." : "Étape ajoutée au parcours.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l’enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: JourneyEntry) => {
    try {
      await updateJourneyEntry(item.id, { is_published: !item.is_published });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de mise à jour.");
    }
  };

  const handleDelete = async (item: JourneyEntry) => {
    if (!window.confirm(`Supprimer « ${item.title_fr} » du parcours ?`)) return;
    try {
      await deleteJourneyEntry(item.id);
      await load();
      setNotice("Étape supprimée.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la suppression.");
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Module 02</p>
          <h1>Gestion du parcours</h1>
          <p className="admin-subtitle">
            Ajoutez vos diplômes, formations et expériences professionnelles. Ils sont affichés dans l’ordre chronologique sur le portfolio public.
          </p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openCreate}>
          <Plus size={17} aria-hidden="true" />
          Nouvelle étape
        </button>
      </header>

      {error && <div className="admin-alert is-error" role="alert">{error}</div>}
      {notice && <div className="admin-alert is-success">{notice}</div>}

      {showForm && (
        <section className="admin-card admin-form-card">
          <div className="admin-card-header">
            <h2>{editing ? `Modifier : ${editing.title_fr}` : "Ajouter une étape"}</h2>
            <button type="button" className="admin-icon-btn" onClick={() => setShowForm(false)} aria-label="Fermer">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="admin-form">
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Type</span>
                <select
                  value={form.entry_type}
                  onChange={e => setForm(f => ({ ...f, entry_type: e.target.value as JourneyEntryType }))}
                >
                  <option value="education">Diplôme / Formation</option>
                  <option value="experience">Poste / Expérience professionnelle</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Statut</span>
                <select
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value as JourneyStatus }))}
                >
                  <option value="in_progress">En cours</option>
                  <option value="completed">Terminé</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Intitulé (FR) *</span>
                <input
                  required
                  value={form.title_fr}
                  onChange={e => setForm(f => ({ ...f, title_fr: e.target.value }))}
                  placeholder="ex. Master Cybersécurité et IA"
                />
              </label>

              <label className="admin-field">
                <span>Intitulé (EN) *</span>
                <input
                  required
                  value={form.title_en}
                  onChange={e => setForm(f => ({ ...f, title_en: e.target.value }))}
                  placeholder="e.g. Master's in Cybersecurity and AI"
                />
              </label>

              <label className="admin-field">
                <span>Établissement ou entreprise *</span>
                <input
                  required
                  value={form.organization}
                  onChange={e => setForm(f => ({ ...f, organization: e.target.value }))}
                />
              </label>

              <label className="admin-field">
                <span>Lieu (optionnel)</span>
                <input
                  value={form.location ?? ""}
                  onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                />
              </label>

              <label className="admin-field">
                <span>Date de début *</span>
                <input
                  type="date"
                  required
                  value={form.start_date}
                  onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                />
              </label>

              <label className="admin-field">
                <span>Date de fin {form.status === "in_progress" ? "(désactivée si en cours)" : ""}</span>
                <input
                  type="date"
                  disabled={form.status === "in_progress"}
                  value={form.end_date ?? ""}
                  onChange={e => setForm(f => ({ ...f, end_date: e.target.value || null }))}
                />
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Description (FR) *</span>
                <textarea
                  required
                  rows={3}
                  value={form.description_fr}
                  onChange={e => setForm(f => ({ ...f, description_fr: e.target.value }))}
                />
              </label>
              <label className="admin-field">
                <span>Description (EN) *</span>
                <textarea
                  required
                  rows={3}
                  value={form.description_en}
                  onChange={e => setForm(f => ({ ...f, description_en: e.target.value }))}
                />
              </label>
            </div>

            <label className="admin-field">
              <span>Compétences acquises (séparées par des virgules)</span>
              <input
                value={skillsText}
                onChange={e => setSkillsText(e.target.value)}
                placeholder="Blue Team, SOC, Machine Learning, NLP"
              />
            </label>

            <div className="admin-toggles">
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
                />
                <span>Publié sur le portfolio public</span>
              </label>
            </div>

            <div className="admin-form-actions">
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setShowForm(false)}>
                Annuler
              </button>
              <button type="submit" className="admin-btn admin-btn-primary" disabled={saving}>
                {saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-card">
        {loading ? (
          <p className="admin-empty">Chargement du parcours…</p>
        ) : entries.length === 0 ? (
          <p className="admin-empty">Aucune étape de parcours enregistrée.</p>
        ) : (
          <ul className="admin-list">
            {entries.map(item => (
              <li key={item.id} className="admin-list-row">
                <div className="admin-list-main">
                  <div className="admin-badges">
                    <span className={`admin-pill ${item.is_published ? "is-published" : "is-draft"}`}>
                      {item.is_published ? "Publié" : "Masqué"}
                    </span>
                    <span className="admin-pill is-kind">
                      {item.entry_type === "experience" ? "Expérience" : "Formation"}
                    </span>
                    <span className="admin-pill">
                      {item.status === "in_progress" ? "En cours" : "Terminé"}
                    </span>
                    <span className="admin-pill">
                      {item.start_date} → {item.end_date ?? "En cours"}
                    </span>
                  </div>
                  <h3>{item.title_fr} — {item.organization}</h3>
                  <p>{item.description_fr}</p>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title={item.is_published ? "Masquer" : "Publier"}
                    onClick={() => handleTogglePublish(item)}
                  >
                    {item.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <button type="button" className="admin-icon-btn" title="Modifier" onClick={() => openEdit(item)}>
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn is-danger"
                    title="Supprimer"
                    onClick={() => handleDelete(item)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
