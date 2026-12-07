import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, Pencil, Plus, Star, Trash2, X
} from "lucide-react";
import {
  createProject, deleteProject, deleteProjectScreenshot, fetchProjects, updateProject,
  uploadProjectScreenshot
} from "../../services/projectsService";
import {
  slugify, type ProjectIconName, type ProjectInput, type ProjectRecord, type ProjectStatus
} from "../../types/cms";
import type { PortfolioItemKind, PortfolioTone } from "../../data";

const emptyForm: ProjectInput = {
  slug: "",
  kind: "project",
  status: "in_development",
  category_fr: "Projet logiciel",
  category_en: "Software project",
  title_fr: "",
  title_en: "",
  description_fr: "",
  description_en: "",
  technologies: [],
  github_url: "",
  demo_url: "",
  icon_name: "code",
  tone: "wine",
  is_featured: false,
  is_published: false,
  display_order: 1
};

export function AdminProjects() {
  const [items, setItems] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editing, setEditing] = useState<ProjectRecord | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<ProjectInput>(emptyForm);
  const [techText, setTechText] = useState("");
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchProjects(true);
      setItems(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de charger les projets.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, display_order: items.length + 1 });
    setTechText("");
    setPendingFiles([]);
    setShowForm(true);
    setError(null);
    setNotice(null);
  };

  const openEdit = (item: ProjectRecord) => {
    setEditing(item);
    setForm({
      slug: item.slug,
      kind: item.kind,
      status: item.status,
      category_fr: item.category_fr,
      category_en: item.category_en,
      title_fr: item.title_fr,
      title_en: item.title_en,
      description_fr: item.description_fr,
      description_en: item.description_en,
      technologies: item.technologies,
      github_url: item.github_url ?? "",
      demo_url: item.demo_url ?? "",
      icon_name: item.icon_name,
      tone: item.tone,
      is_featured: item.is_featured,
      is_published: item.is_published,
      display_order: item.display_order
    });
    setTechText(item.technologies.join(", "));
    setPendingFiles([]);
    setShowForm(true);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    const technologies = techText
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    const payload: ProjectInput = {
      ...form,
      slug: form.slug.trim() || slugify(form.title_fr || form.title_en),
      technologies,
      github_url: form.github_url?.trim() || null,
      demo_url: form.demo_url?.trim() || null
    };

    try {
      let saved: ProjectRecord;
      if (editing) {
        saved = await updateProject(editing.id, payload);
      } else {
        saved = await createProject(payload);
      }

      if (pendingFiles.length > 0) {
        setUploading(true);
        const startOrder = saved.screenshots.length;
        for (let i = 0; i < pendingFiles.length; i++) {
          await uploadProjectScreenshot(saved.id, saved.slug, pendingFiles[i], startOrder + i);
        }
        setUploading(false);
      }

      await load();
      setShowForm(false);
      setEditing(null);
      setPendingFiles([]);
      setNotice(editing ? "Projet mis à jour." : "Projet créé avec succès.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l’enregistrement.");
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  const handleQuickToggle = async (item: ProjectRecord, field: "is_published" | "is_featured") => {
    setError(null);
    try {
      await updateProject(item.id, { [field]: !item[field] });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de mise à jour.");
    }
  };

  const handleReorder = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= items.length) return;
    const current = items[index];
    const swap = items[targetIndex];
    try {
      await Promise.all([
        updateProject(current.id, { display_order: targetIndex + 1 }),
        updateProject(swap.id, { display_order: index + 1 })
      ]);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors du réordonnancement.");
    }
  };

  const handleDelete = async (item: ProjectRecord) => {
    if (!window.confirm(`Supprimer définitivement « ${item.title_fr} » et ses captures ?`)) return;
    setError(null);
    try {
      await deleteProject(item);
      await load();
      setNotice("Projet supprimé.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la suppression.");
    }
  };

  const handleDeleteScreenshot = async (shotId: string) => {
    if (!editing) return;
    const target = editing.screenshots.find(s => s.id === shotId);
    if (!target) return;
    try {
      await deleteProjectScreenshot(target);
      const updated = {
        ...editing,
        screenshots: editing.screenshots.filter(s => s.id !== shotId)
      };
      setEditing(updated);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de supprimer la capture.");
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Module 01</p>
          <h1>Gestion des projets</h1>
          <p className="admin-subtitle">
            Créez, modifiez, ordonnez et publiez vos projets logiciels ou formations pratiques en français et en anglais.
          </p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openCreate}>
          <Plus size={17} aria-hidden="true" />
          Nouveau projet
        </button>
      </header>

      {error && <div className="admin-alert is-error" role="alert">{error}</div>}
      {notice && <div className="admin-alert is-success">{notice}</div>}

      {showForm && (
        <section className="admin-card admin-form-card">
          <div className="admin-card-header">
            <h2>{editing ? `Modifier : ${editing.title_fr}` : "Ajouter un projet"}</h2>
            <button type="button" className="admin-icon-btn" onClick={() => setShowForm(false)} aria-label="Fermer">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="admin-form">
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Titre (FR) *</span>
                <input
                  required
                  value={form.title_fr}
                  onChange={e => setForm(f => ({ ...f, title_fr: e.target.value }))}
                  placeholder="ex. Meetora"
                />
              </label>
              <label className="admin-field">
                <span>Titre (EN) *</span>
                <input
                  required
                  value={form.title_en}
                  onChange={e => setForm(f => ({ ...f, title_en: e.target.value }))}
                  placeholder="e.g. Meetora"
                />
              </label>

              <label className="admin-field">
                <span>Catégorie (FR) *</span>
                <input
                  required
                  value={form.category_fr}
                  onChange={e => setForm(f => ({ ...f, category_fr: e.target.value }))}
                  placeholder="Projet logiciel / Formation et travaux pratiques"
                />
              </label>
              <label className="admin-field">
                <span>Catégorie (EN) *</span>
                <input
                  required
                  value={form.category_en}
                  onChange={e => setForm(f => ({ ...f, category_en: e.target.value }))}
                  placeholder="Software project / Training & hands-on labs"
                />
              </label>

              <label className="admin-field">
                <span>Type</span>
                <select
                  value={form.kind}
                  onChange={e => setForm(f => ({ ...f, kind: e.target.value as PortfolioItemKind }))}
                >
                  <option value="project">Projet logiciel</option>
                  <option value="training">Formation & travaux pratiques</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Statut</span>
                <select
                  value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value as ProjectStatus }))}
                >
                  <option value="in_development">En développement</option>
                  <option value="completed">Terminé</option>
                  <option value="active">Actif</option>
                  <option value="archived">Archivé</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Teinte visuelle</span>
                <select
                  value={form.tone}
                  onChange={e => setForm(f => ({ ...f, tone: e.target.value as PortfolioTone }))}
                >
                  <option value="wine">Bordeaux (#5E1633)</option>
                  <option value="berry">Framboise (#8F2847)</option>
                  <option value="rose">Rose soutenu (#BC4B66)</option>
                  <option value="petal">Pétale clair (#F0B3BA)</option>
                </select>
              </label>

              <label className="admin-field">
                <span>Icône par défaut</span>
                <select
                  value={form.icon_name}
                  onChange={e => setForm(f => ({ ...f, icon_name: e.target.value as ProjectIconName }))}
                >
                  <option value="notebook">Carnet / Réunions</option>
                  <option value="graduation">Formation / Diplôme</option>
                  <option value="code">Code / Application</option>
                  <option value="shield">Cybersécurité</option>
                  <option value="brain">IA / Machine Learning</option>
                  <option value="database">Data / Architecture</option>
                </select>
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Description (FR) *</span>
                <textarea
                  required
                  rows={4}
                  value={form.description_fr}
                  onChange={e => setForm(f => ({ ...f, description_fr: e.target.value }))}
                />
              </label>
              <label className="admin-field">
                <span>Description (EN) *</span>
                <textarea
                  required
                  rows={4}
                  value={form.description_en}
                  onChange={e => setForm(f => ({ ...f, description_en: e.target.value }))}
                />
              </label>
            </div>

            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Technologies (séparées par des virgules)</span>
                <input
                  value={techText}
                  onChange={e => setTechText(e.target.value)}
                  placeholder="Python, NLP, Machine Learning"
                />
              </label>
              <label className="admin-field">
                <span>Ordre d’affichage</span>
                <input
                  type="number"
                  min={0}
                  value={form.display_order}
                  onChange={e => setForm(f => ({ ...f, display_order: Number(e.target.value) || 0 }))}
                />
              </label>
              <label className="admin-field">
                <span>Lien GitHub (optionnel)</span>
                <input
                  type="url"
                  value={form.github_url ?? ""}
                  onChange={e => setForm(f => ({ ...f, github_url: e.target.value }))}
                  placeholder="https://github.com/myria255/..."
                />
              </label>
              <label className="admin-field">
                <span>Lien démo (optionnel)</span>
                <input
                  type="url"
                  value={form.demo_url ?? ""}
                  onChange={e => setForm(f => ({ ...f, demo_url: e.target.value }))}
                  placeholder="https://..."
                />
              </label>
            </div>

            <div className="admin-field">
              <span>Captures d’écran (PNG, JPEG, WEBP — plusieurs fichiers possibles)</span>
              <label className="admin-upload-box">
                <ImagePlus size={20} aria-hidden="true" />
                <span>
                  {pendingFiles.length > 0
                    ? `${pendingFiles.length} fichier(s) prêt(s) à être envoyé(s)`
                    : "Sélectionner une ou plusieurs captures d’écran"}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={e => setPendingFiles(Array.from(e.target.files ?? []))}
                />
              </label>

              {editing && editing.screenshots.length > 0 && (
                <div className="admin-thumbs-grid">
                  {editing.screenshots.map(shot => (
                    <div key={shot.id} className="admin-thumb-item">
                      <img src={shot.public_url} alt="" />
                      <button
                        type="button"
                        className="admin-thumb-delete"
                        onClick={() => handleDeleteScreenshot(shot.id)}
                        aria-label="Supprimer cette capture"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="admin-toggles">
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
                />
                <span>Publié sur le portfolio public</span>
              </label>
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={e => setForm(f => ({ ...f, is_featured: e.target.checked }))}
                />
                <span>Mettre en avant</span>
              </label>
            </div>

            <div className="admin-form-actions">
              <button type="button" className="admin-btn admin-btn-ghost" onClick={() => setShowForm(false)}>
                Annuler
              </button>
              <button type="submit" className="admin-btn admin-btn-primary" disabled={saving || uploading}>
                {uploading ? "Envoi des captures…" : saving ? "Enregistrement…" : "Enregistrer"}
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="admin-card">
        {loading ? (
          <p className="admin-empty">Chargement des projets…</p>
        ) : items.length === 0 ? (
          <p className="admin-empty">Aucun projet enregistré dans Supabase pour le moment.</p>
        ) : (
          <ul className="admin-list">
            {items.map((item, idx) => (
              <li key={item.id} className="admin-list-row">
                <div className="admin-list-main">
                  <div className="admin-badges">
                    <span className={`admin-pill ${item.is_published ? "is-published" : "is-draft"}`}>
                      {item.is_published ? "Publié" : "Masqué"}
                    </span>
                    <span className="admin-pill is-kind">
                      {item.kind === "training" ? "Formation" : "Projet"}
                    </span>
                    {item.is_featured && (
                      <span className="admin-pill is-featured">En avant</span>
                    )}
                    {item.screenshots.length > 0 && (
                      <span className="admin-pill">{item.screenshots.length} capture(s)</span>
                    )}
                  </div>
                  <h3>{item.title_fr}</h3>
                  <p>{item.description_fr}</p>
                </div>

                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title="Monter"
                    disabled={idx === 0}
                    onClick={() => handleReorder(idx, -1)}
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title="Descendre"
                    disabled={idx === items.length - 1}
                    onClick={() => handleReorder(idx, 1)}
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    className={`admin-icon-btn${item.is_featured ? " is-active" : ""}`}
                    title={item.is_featured ? "Retirer de la mise en avant" : "Mettre en avant"}
                    onClick={() => handleQuickToggle(item, "is_featured")}
                  >
                    <Star size={16} />
                  </button>
                  <button
                    type="button"
                    className="admin-icon-btn"
                    title={item.is_published ? "Masquer" : "Publier"}
                    onClick={() => handleQuickToggle(item, "is_published")}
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
