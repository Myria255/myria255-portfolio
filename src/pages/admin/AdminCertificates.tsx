import { useCallback, useEffect, useState, type FormEvent } from "react";
import { ExternalLink, Eye, EyeOff, FileUp, Pencil, Plus, Trash2, X } from "lucide-react";
import {
  createCertificate, deleteCertificate, fetchCertificates, removeCertificateFile,
  updateCertificate, uploadCertificateFile
} from "../../services/certificatesService";
import type { CertificateInput, CertificateRecord } from "../../types/cms";

const emptyCert: CertificateInput = {
  title_fr: "",
  title_en: "",
  issuer: "",
  issue_date: new Date().toISOString().slice(0, 10),
  expiry_date: null,
  credential_url: "",
  file_path: null,
  file_url: null,
  file_type: null,
  is_published: true,
  display_order: 1
};

export function AdminCertificates() {
  const [items, setItems] = useState<CertificateRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [editing, setEditing] = useState<CertificateRecord | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<CertificateInput>(emptyCert);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setItems(await fetchCertificates(true));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Impossible de charger les certificats.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyCert, display_order: items.length + 1 });
    setSelectedFile(null);
    setShowForm(true);
    setError(null);
    setNotice(null);
  };

  const openEdit = (item: CertificateRecord) => {
    setEditing(item);
    setForm({
      title_fr: item.title_fr,
      title_en: item.title_en,
      issuer: item.issuer,
      issue_date: item.issue_date,
      expiry_date: item.expiry_date,
      credential_url: item.credential_url ?? "",
      file_path: item.file_path,
      file_url: item.file_url,
      file_type: item.file_type,
      is_published: item.is_published,
      display_order: item.display_order
    });
    setSelectedFile(null);
    setShowForm(true);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);

    try {
      let fileMeta = {
        file_path: form.file_path,
        file_url: form.file_url,
        file_type: form.file_type
      };

      if (selectedFile) {
        if (editing?.file_path) {
          await removeCertificateFile(editing.file_path);
        }
        fileMeta = await uploadCertificateFile(selectedFile);
      }

      const payload: CertificateInput = {
        ...form,
        ...fileMeta,
        expiry_date: form.expiry_date || null,
        credential_url: form.credential_url?.trim() || null
      };

      if (editing) {
        await updateCertificate(editing.id, payload);
      } else {
        await createCertificate(payload);
      }

      await load();
      setShowForm(false);
      setEditing(null);
      setSelectedFile(null);
      setNotice(editing ? "Certificat mis à jour." : "Certificat ajouté.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de l’enregistrement.");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async (item: CertificateRecord) => {
    try {
      await updateCertificate(item.id, { is_published: !item.is_published });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur de mise à jour.");
    }
  };

  const handleDelete = async (item: CertificateRecord) => {
    if (!window.confirm(`Supprimer le certificat « ${item.title_fr} » et son fichier associé ?`)) return;
    try {
      await deleteCertificate(item);
      await load();
      setNotice("Certificat supprimé.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur lors de la suppression.");
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <p className="admin-kicker">Module 03</p>
          <h1>Gestion des certificats</h1>
          <p className="admin-subtitle">
            Importez vos certificats (PDF ou image), renseignez l’organisme émetteur, les dates et le lien de vérification.
          </p>
        </div>
        <button type="button" className="admin-btn admin-btn-primary" onClick={openCreate}>
          <Plus size={17} aria-hidden="true" />
          Nouveau certificat
        </button>
      </header>

      {error && <div className="admin-alert is-error" role="alert">{error}</div>}
      {notice && <div className="admin-alert is-success">{notice}</div>}

      {showForm && (
        <section className="admin-card admin-form-card">
          <div className="admin-card-header">
            <h2>{editing ? `Modifier : ${editing.title_fr}` : "Ajouter un certificat"}</h2>
            <button type="button" className="admin-icon-btn" onClick={() => setShowForm(false)} aria-label="Fermer">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="admin-form">
            <div className="admin-form-grid">
              <label className="admin-field">
                <span>Nom de la formation / certification (FR) *</span>
                <input
                  required
                  value={form.title_fr}
                  onChange={e => setForm(f => ({ ...f, title_fr: e.target.value }))}
                />
              </label>

              <label className="admin-field">
                <span>Nom de la formation / certification (EN) *</span>
                <input
                  required
                  value={form.title_en}
                  onChange={e => setForm(f => ({ ...f, title_en: e.target.value }))}
                />
              </label>

              <label className="admin-field">
                <span>Organisme émetteur *</span>
                <input
                  required
                  value={form.issuer}
                  onChange={e => setForm(f => ({ ...f, issuer: e.target.value }))}
                  placeholder="ex. Coursera, Cisco, CompTIA…"
                />
              </label>

              <label className="admin-field">
                <span>Lien de vérification (optionnel)</span>
                <input
                  type="url"
                  value={form.credential_url ?? ""}
                  onChange={e => setForm(f => ({ ...f, credential_url: e.target.value }))}
                  placeholder="https://..."
                />
              </label>

              <label className="admin-field">
                <span>Date d’obtention *</span>
                <input
                  type="date"
                  required
                  value={form.issue_date}
                  onChange={e => setForm(f => ({ ...f, issue_date: e.target.value }))}
                />
              </label>

              <label className="admin-field">
                <span>Date d’expiration (optionnel)</span>
                <input
                  type="date"
                  value={form.expiry_date ?? ""}
                  onChange={e => setForm(f => ({ ...f, expiry_date: e.target.value || null }))}
                />
              </label>
            </div>

            <div className="admin-field">
              <span>Document du certificat (PDF, PNG, JPEG ou WEBP — max 10 Mo)</span>
              <label className="admin-upload-box">
                <FileUp size={20} aria-hidden="true" />
                <span>
                  {selectedFile
                    ? selectedFile.name
                    : form.file_url
                      ? "Fichier déjà importé — cliquez pour le remplacer"
                      : "Importer un fichier PDF ou une image"}
                </span>
                <input
                  type="file"
                  accept="application/pdf,image/png,image/jpeg,image/webp"
                  onChange={e => setSelectedFile(e.target.files?.[0] ?? null)}
                />
              </label>
              {form.file_url && (
                <a href={form.file_url} target="_blank" rel="noreferrer" className="admin-file-link">
                  Consulter le document actuel <ExternalLink size={14} aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="admin-toggles">
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={e => setForm(f => ({ ...f, is_published: e.target.checked }))}
                />
                <span>Publié dans la galerie publique</span>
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
          <p className="admin-empty">Chargement des certificats…</p>
        ) : items.length === 0 ? (
          <p className="admin-empty">Aucun certificat enregistré pour le moment.</p>
        ) : (
          <ul className="admin-list">
            {items.map(item => (
              <li key={item.id} className="admin-list-row">
                <div className="admin-list-main">
                  <div className="admin-badges">
                    <span className={`admin-pill ${item.is_published ? "is-published" : "is-draft"}`}>
                      {item.is_published ? "Publié" : "Masqué"}
                    </span>
                    <span className="admin-pill is-kind">{item.issuer}</span>
                    {item.file_type && (
                      <span className="admin-pill">{item.file_type.toUpperCase()}</span>
                    )}
                    <span className="admin-pill">Obtenu : {item.issue_date}</span>
                  </div>
                  <h3>{item.title_fr}</h3>
                  {item.credential_url && (
                    <a href={item.credential_url} target="_blank" rel="noreferrer" className="admin-file-link">
                      Lien de vérification <ExternalLink size={13} />
                    </a>
                  )}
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
