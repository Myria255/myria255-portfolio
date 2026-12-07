import { useEffect, useState } from "react";
import { Award, Calendar, ExternalLink, Eye, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Copy, Lang } from "../content";
import type { CertificateRecord } from "../types/cms";
import { ease, Reveal, SectionHeading } from "./motion";
import { PdfThumbnail } from "./PdfThumbnail";

function formatMonthYear(dateStr: string, lang: Lang): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === "FR" ? "fr-FR" : "en-US", {
    month: "short",
    year: "numeric"
  }).format(date);
}

export function CertificatesSection({
  t,
  lang,
  items
}: {
  t: Copy;
  lang: Lang;
  items: CertificateRecord[];
}) {
  const [viewer, setViewer] = useState<CertificateRecord | null>(null);

  useEffect(() => {
    if (!viewer) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setViewer(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewer]);

  return (
    <section className="section certificates" id="certificates" aria-labelledby="certificates-title">
      <div className="heading-row">
        <SectionHeading kicker={t.certificatesLabel} title={t.certificatesTitle} id="certificates-title" />
        <Reveal delay={0.15}>
          <p className="section-lead">{t.certificatesIntro}</p>
        </Reveal>
      </div>

      {items.length === 0 ? (
        <Reveal delay={0.15}>
          <div className="certificates-empty">
            <span className="cert-empty-icon" aria-hidden="true">
              <Award size={26} strokeWidth={1.6} />
            </span>
            <p>{t.certificatesEmpty}</p>
          </div>
        </Reveal>
      ) : (
        <ul className="certificates-grid">
          {items.map((cert, i) => {
            const title = lang === "FR" ? cert.title_fr : cert.title_en;
            return (
              <Reveal as="li" key={cert.id} delay={(i % 3) * 0.08} className="grid-cell">
                <article className="cert-card">
                  <div
                    className={`cert-preview${cert.file_url ? " is-clickable" : ""}`}
                    onClick={cert.file_url ? () => setViewer(cert) : undefined}
                  >
                    {cert.file_url && cert.file_type === "image" ? (
                      <img src={cert.file_url} alt={title} loading="lazy" />
                    ) : cert.file_url && cert.file_type === "pdf" ? (
                      <PdfThumbnail url={cert.file_url} title={title} />
                    ) : (
                      <div className="cert-preview-fallback" aria-hidden="true">
                        <Award size={38} strokeWidth={1.3} />
                        <span>{cert.issuer}</span>
                      </div>
                    )}
                    <span className="cert-issuer-pill">{cert.issuer}</span>
                  </div>

                  <div className="cert-body">
                    <h3>{title}</h3>
                    <div className="cert-dates">
                      <span>
                        <Calendar size={14} aria-hidden="true" />
                        {t.certIssued} {formatMonthYear(cert.issue_date, lang)}
                      </span>
                      {cert.expiry_date && (
                        <span className="cert-expiry">
                          · {t.certExpires} {formatMonthYear(cert.expiry_date, lang)}
                        </span>
                      )}
                    </div>

                    <div className="cert-actions">
                      {cert.file_url && (
                        <button
                          type="button"
                          className="cert-action-btn"
                          onClick={() => setViewer(cert)}
                        >
                          <Eye size={15} aria-hidden="true" />
                          {t.certViewDoc}
                        </button>
                      )}
                      {cert.credential_url && (
                        <a
                          href={cert.credential_url}
                          target="_blank"
                          rel="noreferrer"
                          className="cert-verify-link"
                        >
                          {t.certVerify}
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>
      )}

      <AnimatePresence>
        {viewer && viewer.file_url && (
          <motion.div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={lang === "FR" ? viewer.title_fr : viewer.title_en}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewer(null)}
          >
            <motion.div
              className="modal-panel"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.25, ease }}
              onClick={e => e.stopPropagation()}
            >
              <header className="modal-header">
                <div>
                  <p className="modal-kicker">{viewer.issuer}</p>
                  <h3>{lang === "FR" ? viewer.title_fr : viewer.title_en}</h3>
                </div>
                <div className="modal-header-actions">
                  <a
                    href={viewer.file_url}
                    target="_blank"
                    rel="noreferrer"
                    className="modal-open-link"
                  >
                    {t.certOpenNewTab}
                    <ExternalLink size={15} aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    className="modal-close"
                    onClick={() => setViewer(null)}
                    aria-label={t.menuClose}
                  >
                    <X size={20} />
                  </button>
                </div>
              </header>
              <div className="modal-content">
                {viewer.file_type === "pdf" ? (
                  <iframe
                    src={viewer.file_url}
                    title={lang === "FR" ? viewer.title_fr : viewer.title_en}
                    className="modal-pdf"
                  />
                ) : (
                  <img
                    src={viewer.file_url}
                    alt={lang === "FR" ? viewer.title_fr : viewer.title_en}
                    className="modal-img"
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
