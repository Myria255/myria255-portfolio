import { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight, BrainCircuit, Briefcase, Calendar, Code2, Database, Download, ExternalLink,
  FileSearch, GraduationCap, Github, Images, Lightbulb, Linkedin, Mail, MapPin, NotebookPen,
  Phone, Radar, ScrollText, ShieldCheck, Star, X
} from "lucide-react";
import {
  AnimatePresence, motion, useReducedMotion, useScroll, useSpring, useTransform, type Variants
} from "motion/react";
import { links, type Copy, type Lang } from "../content";
import { expertise, toolGroups, type ToolIcon } from "../data";
import { downloadResumeFile, resolveActivePublicCv } from "../services/profileService";
import type { JourneyEntry, ProfileSettings, ProjectIconName, ProjectRecord } from "../types/cms";
import { Brand, scrollToSection } from "./Header";
import { ease, MagneticLink, Reveal, SectionHeading, TiltCard } from "./motion";

const projectIconMap: Record<ProjectIconName, typeof Code2> = {
  code: Code2,
  graduation: GraduationCap,
  notebook: NotebookPen,
  shield: ShieldCheck,
  brain: BrainCircuit,
  database: Database
};

function formatDateShort(dateStr: string, lang: Lang): string {
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return new Intl.DateTimeFormat(lang === "FR" ? "fr-FR" : "en-US", {
    month: "short",
    year: "numeric"
  }).format(d);
}

const iconHover: Variants = {
  rest: { rotate: 0, scale: 1 },
  hover: { rotate: -8, scale: 1.12, transition: { type: "spring", stiffness: 300, damping: 12 } }
};

function ToolGlyph({ icon }: { icon: ToolIcon }) {
  if (icon.kind === "brand") {
    return (
      <svg className="tool-glyph" viewBox="0 0 24 24" role="img" aria-hidden="true" style={{ ["--brand" as string]: `#${icon.icon.hex}` }}>
        <path d={icon.icon.path} />
      </svg>
    );
  }
  const Icon = icon.icon;
  return <Icon className="tool-glyph" size={20} strokeWidth={1.75} aria-hidden="true" />;
}

/* ---------------------------------- About --------------------------------- */
export function About({ t, lang, profile }: { t: Copy; lang: Lang; profile: ProfileSettings }) {
  const bio = (lang === "FR" ? profile.bio_fr : profile.bio_en) || t.about;
  const headline = lang === "FR" ? profile.headline_fr : profile.headline_en;

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="about-grid">
        <div className="about-aside">
          <SectionHeading kicker={t.aboutLabel} title={t.aboutTitle} id="about-title" />

          <Reveal delay={0.12}>
            <div className="about-dossier">
              <dl className="about-specs">
                <div>
                  <dt>{lang === "FR" ? "Identité" : "Identity"}</dt>
                  <dd>{profile.full_name}</dd>
                </div>
                <div>
                  <dt>{lang === "FR" ? "Positionnement" : "Positioning"}</dt>
                  <dd>{headline}</dd>
                </div>
                {profile.location && (
                  <div>
                    <dt>{t.locationLabel}</dt>
                    <dd>{profile.location}</dd>
                  </div>
                )}
              </dl>
            </div>
          </Reveal>
        </div>

        <div className="about-copy">
          <Reveal delay={0.1}>
            <p className="lead-xl">{bio}</p>
          </Reveal>

          <Reveal delay={0.2}>
            <blockquote className="editorial-principle">
              <span className="principle-label">{t.focus}</span>
              <p>{t.focusText}</p>
            </blockquote>
          </Reveal>

          <Reveal delay={0.26}>
            <div className="about-domains">
              <h3 className="mini-label">{t.interestsLabel}</h3>
              <ol className="interest-index">
                {t.interests.map((item, i) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.12 + i * 0.04, duration: 0.45, ease }}
                  >
                    <span className="interest-num">{String(i + 1).padStart(2, "0")}</span>
                    <span className="interest-name">{item}</span>
                  </motion.li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* -------------------------------- Expertise ------------------------------- */
export function Expertise({ t }: { t: Copy }) {
  return (
    <section className="section expertise" id="expertise" aria-labelledby="expertise-title">
      <div className="section-bg-gradient" aria-hidden="true" />
      <SectionHeading kicker={t.expertiseLabel} title={t.expertiseTitle} lead={t.expertiseIntro} id="expertise-title" />
      <div className="expertise-grid">
        {expertise.map((item, i) => (
          <Reveal key={item.n} delay={i * 0.08} className="grid-cell">
            <TiltCard className="expertise-card">
              <motion.div className="card-inner" initial="rest" whileHover="hover" animate="rest">
                <div className="card-top">
                  <span className="card-index">{item.n}</span>
                  <motion.span className="icon-badge" variants={iconHover}><item.icon size={24} strokeWidth={1.6} aria-hidden="true" /></motion.span>
                </div>
                <h3>{t[item.title]}</h3>
                <p>{t[item.text]}</p>
                <span className="card-line" aria-hidden="true" />
              </motion.div>
            </TiltCard>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- Toolkit -------------------------------- */
export function Toolkit({ t }: { t: Copy }) {
  return (
    <section className="section toolkit" id="toolkit" aria-labelledby="toolkit-title">
      <SectionHeading kicker={t.toolsLabel} title={t.toolsTitle} lead={t.toolsIntro} id="toolkit-title" />
      <div className="toolkit-grid">
        {toolGroups.map((group, gi) => (
          <Reveal key={group.key} delay={gi * 0.1} className="tool-group">
            <header>
              <h3>{t.groups[group.key].title}</h3>
              <span className="context-badge">{t.groups[group.key].context}</span>
            </header>
            <ul>
              {group.tools.map((tool, i) => (
                <motion.li
                  key={tool.name}
                  className="tool-item"
                  initial={{ opacity: 0, x: -10 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.15 + gi * 0.1 + i * 0.04, duration: 0.5, ease }}
                >
                  <span className="tool-icon"><ToolGlyph icon={tool.icon} /></span>
                  <span>{tool.name}</span>
                </motion.li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------- Projects ------------------------------- */
export function Projects({
  t,
  lang,
  items
}: {
  t: Copy;
  lang: Lang;
  items: ProjectRecord[];
}) {
  const reduce = useReducedMotion();
  const visibleItems = items.filter(item => item.is_published);
  const totalLabel = String(visibleItems.length).padStart(2, "0");
  const [galleryProject, setGalleryProject] = useState<ProjectRecord | null>(null);
  const [galleryIndex, setGalleryIndex] = useState(0);

  useEffect(() => {
    if (!galleryProject) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setGalleryProject(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [galleryProject]);

  return (
    <section className="section projects" id="projects" aria-labelledby="projects-title">
      <div className="heading-row">
        <SectionHeading kicker={t.projectsLabel} title={t.projectsTitle} id="projects-title" />
        <Reveal delay={0.15}><p className="section-lead">{t.projectsIntro}</p></Reveal>
      </div>
      <ul className="projects-grid">
        {visibleItems.map((item, i) => {
          const indexLabel = String(i + 1).padStart(2, "0");
          const KindIcon = item.kind === "training" ? GraduationCap : Code2;
          const VisualIcon = projectIconMap[item.icon_name] ?? Code2;
          const title = lang === "FR" ? item.title_fr : item.title_en;
          const desc = lang === "FR" ? item.description_fr : item.description_en;
          const category = lang === "FR" ? item.category_fr : item.category_en;
          const cover = item.screenshots[0];
          const showStatus = item.status === "in_development" || item.status === "active";

          return (
            <Reveal as="li" key={item.id} delay={(i % 2) * 0.1} className="grid-cell">
              <TiltCard className={`project-card tone-${item.tone} kind-${item.kind}`} max={4}>
                <motion.article className="project-inner" initial="rest" whileHover="hover" animate="rest">
                  <div className={`project-visual${cover ? " has-cover" : ""}`}>
                    <span className="project-number" aria-hidden="true">{indexLabel} / {totalLabel}</span>
                    <span className="visual-kind-tag" aria-hidden="true">{t.projectKinds[item.kind]}</span>
                    {cover ? (
                      <>
                        <img src={cover.public_url} alt={title} className="project-cover-img" loading="lazy" />
                        {item.screenshots.length > 0 && (
                          <button
                            type="button"
                            className="visual-gallery-btn"
                            onClick={() => {
                              setGalleryProject(item);
                              setGalleryIndex(0);
                            }}
                          >
                            <Images size={14} aria-hidden="true" />
                            {item.screenshots.length} {t.viewScreenshots}
                          </button>
                        )}
                      </>
                    ) : (
                      <>
                        <span className="visual-ring ring-1" aria-hidden="true" />
                        <span className="visual-ring ring-2" aria-hidden="true" />
                        <motion.span
                          className="visual-icon"
                          aria-hidden="true"
                          variants={{ rest: { y: 0, rotate: 0, scale: 1 }, hover: { y: -6, rotate: -6, scale: 1.12 } }}
                          transition={{ type: "spring", stiffness: 220, damping: 14 }}
                        >
                          <motion.span animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 5 + i, repeat: Infinity, ease: "easeInOut" }} style={{ display: "grid" }}>
                            <VisualIcon size={52} strokeWidth={1.2} />
                          </motion.span>
                        </motion.span>
                      </>
                    )}
                  </div>
                  <div className="project-body">
                    <div className="project-meta-row">
                      <span className={`project-kind-badge is-${item.kind}`}>
                        <KindIcon size={13} strokeWidth={2} aria-hidden="true" />
                        {category}
                      </span>
                      {showStatus && (
                        <span className="project-status-badge">
                          <i className="status-dot" aria-hidden="true" />
                          {t.projectStatuses[item.status]}
                        </span>
                      )}
                      {item.is_featured && visibleItems.length > 2 && (
                        <span className="project-featured-badge">
                          <Star size={12} aria-hidden="true" />
                          {t.featuredLabel}
                        </span>
                      )}
                    </div>
                    <h3>{title}</h3>
                    <p className="project-desc">{desc}</p>
                    {item.technologies.length > 0 && (
                      <ul className="project-tags" aria-label="Technologies">
                        {item.technologies.map(tag => <li key={tag}>{tag}</li>)}
                      </ul>
                    )}
                    <div className="project-actions">
                      {item.github_url && (
                        <a className="project-link" href={item.github_url} target="_blank" rel="noreferrer">
                          {t.viewCode}
                          <span className="link-icon"><ArrowUpRight size={17} aria-hidden="true" /></span>
                          <span className="sr-only"> — {title} (GitHub)</span>
                        </a>
                      )}
                      {item.demo_url && (
                        <a className="project-demo-link" href={item.demo_url} target="_blank" rel="noreferrer">
                          {t.viewDemo}
                          <ExternalLink size={14} aria-hidden="true" />
                        </a>
                      )}
                      {!item.github_url && !item.demo_url && (
                        <p className="project-dev-footer">
                          <i className="status-dot" aria-hidden="true" />
                          {t.projectStatuses[item.status]}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.article>
              </TiltCard>
            </Reveal>
          );
        })}
      </ul>

      <AnimatePresence>
        {galleryProject && galleryProject.screenshots[galleryIndex] && (
          <motion.div
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={lang === "FR" ? galleryProject.title_fr : galleryProject.title_en}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setGalleryProject(null)}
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
                  <p className="modal-kicker">
                    {galleryIndex + 1} / {galleryProject.screenshots.length}
                  </p>
                  <h3>{lang === "FR" ? galleryProject.title_fr : galleryProject.title_en}</h3>
                </div>
                <button
                  type="button"
                  className="modal-close"
                  onClick={() => setGalleryProject(null)}
                  aria-label={t.menuClose}
                >
                  <X size={20} />
                </button>
              </header>
              <div className="modal-content">
                <img
                  src={galleryProject.screenshots[galleryIndex].public_url}
                  alt={lang === "FR" ? galleryProject.title_fr : galleryProject.title_en}
                  className="modal-img"
                />
              </div>
              {galleryProject.screenshots.length > 1 && (
                <div className="modal-thumbs">
                  {galleryProject.screenshots.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      className={`modal-thumb${idx === galleryIndex ? " is-active" : ""}`}
                      onClick={() => setGalleryIndex(idx)}
                    >
                      <img src={shot.public_url} alt="" />
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

/* ----------------------------------- Lab ---------------------------------- */
const labIcons = [ScrollText, Radar, FileSearch, Lightbulb];

export function Lab({ t }: { t: Copy }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const ringY = useTransform(scrollYProgress, [0, 1], [-60, 60]);
  return (
    <section className="lab" ref={ref} aria-labelledby="lab-title">
      <motion.div className="lab-rings" style={reduce ? undefined : { y: ringY }} aria-hidden="true" />
      <div className="lab-gradient" aria-hidden="true" />
      <div className="lab-head">
        <SectionHeading kicker={t.lab} title={t.labTitle} id="lab-title" light />
        <Reveal delay={0.15}><p className="lab-text">{t.labText}</p></Reveal>
      </div>
      <ol className="lab-steps">
        <motion.span
          className="lab-line"
          aria-hidden="true"
          initial={reduce ? false : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.6, ease }}
        />
        {t.labSteps.map((step, i) => {
          const Icon = labIcons[i];
          return (
            <Reveal as="li" key={step.title} delay={0.2 + i * 0.15} className="lab-step">
              <span className="lab-icon"><Icon size={22} strokeWidth={1.6} aria-hidden="true" /></span>
              <span className="lab-step-index">0{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}

/* --------------------------------- Journey -------------------------------- */
export function Journey({
  t,
  lang,
  entries
}: {
  t: Copy;
  lang: Lang;
  entries: JourneyEntry[];
}) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 90, damping: 25 });
  const visibleEntries = entries.filter(e => e.is_published);

  return (
    <section className="section journey" id="journey" aria-labelledby="journey-title">
      <SectionHeading kicker={t.timelineLabel} title={t.timelineTitle} id="journey-title" />
      <ol className="timeline timeline-vertical" ref={ref}>
        <span className="timeline-track" aria-hidden="true">
          <motion.span className="timeline-fill" style={{ ["--p" as string]: reduce ? 1 : progress }} />
        </span>
        {visibleEntries.map((item, i) => {
          const Icon = item.entry_type === "experience" ? Briefcase : GraduationCap;
          const title = lang === "FR" ? item.title_fr : item.title_en;
          const desc = lang === "FR" ? item.description_fr : item.description_en;
          const endLabel =
            item.status === "in_progress" || !item.end_date
              ? t.journeyPresent
              : formatDateShort(item.end_date, lang);

          return (
            <Reveal as="li" key={item.id} delay={i * 0.08} className="timeline-item">
              <span className="timeline-dot" aria-hidden="true">
                <Icon size={18} strokeWidth={1.75} />
              </span>
              <div className="timeline-card">
                <div className="timeline-header">
                  <div className="timeline-badges">
                    <span className={`journey-type-badge is-${item.entry_type}`}>
                      {t.journeyTypes[item.entry_type]}
                    </span>
                    <span className={`journey-status-badge is-${item.status}`}>
                      {item.status === "in_progress" && <i className="status-dot" aria-hidden="true" />}
                      {t.journeyStatuses[item.status]}
                    </span>
                  </div>
                  <span className="timeline-period">
                    <Calendar size={14} aria-hidden="true" />
                    {formatDateShort(item.start_date, lang)} — {endLabel}
                  </span>
                </div>
                <h3>{title}</h3>
                <p className="timeline-org">
                  {item.organization}
                  {item.location ? ` · ${item.location}` : ""}
                </p>
                <p className="timeline-text">{desc}</p>
                {item.skills.length > 0 && (
                  <ul className="timeline-skills" aria-label="Compétences / Skills">
                    {item.skills.map(skill => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                )}
              </div>
            </Reveal>
          );
        })}
      </ol>
    </section>
  );
}

/* --------------------------------- Contact -------------------------------- */
export function Contact({ t, lang, profile }: { t: Copy; lang: Lang; profile: ProfileSettings }) {
  const [downloadingCv, setDownloadingCv] = useState(false);
  const activeCv = resolveActivePublicCv(profile, lang);
  const emailHref = profile.email ? `mailto:${profile.email}` : links.email;
  const githubHref = profile.github_url || links.github;
  const linkedinHref = profile.linkedin_url || (links.linkedin !== "#" ? links.linkedin : null);

  const socials = [
    githubHref ? { href: githubHref, label: "GitHub", icon: Github, external: true } : null,
    linkedinHref ? { href: linkedinHref, label: "LinkedIn", icon: Linkedin, external: true } : null,
    { href: emailHref, label: "Email", icon: Mail, external: false }
  ].filter(Boolean) as Array<{ href: string; label: string; icon: typeof Github; external: boolean }>;

  const handleCvDownload = async () => {
    if (!activeCv || downloadingCv) return;
    setDownloadingCv(true);
    try {
      await downloadResumeFile(activeCv.path, activeCv.fileName);
    } finally {
      setDownloadingCv(false);
    }
  };

  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-glow glow-1" aria-hidden="true" />
      <div className="contact-glow glow-2" aria-hidden="true" />
      <div className="contact-main">
        <SectionHeading kicker={t.contactLabel} title={t.contactTitle} id="contact-title" light />
        <Reveal delay={0.15}><p className="contact-text">{t.contactText}</p></Reveal>
        {(profile.email || profile.phone || profile.location) && (
          <Reveal delay={0.2}>
            <div className="contact-details">
              {profile.email && (
                <a href={`mailto:${profile.email}`}>
                  <Mail size={15} aria-hidden="true" />
                  {profile.email}
                </a>
              )}
              {profile.phone && (
                <a href={`tel:${profile.phone.replace(/\s+/g, "")}`}>
                  <Phone size={15} aria-hidden="true" />
                  {profile.phone}
                </a>
              )}
              {profile.location && (
                <span>
                  <MapPin size={15} aria-hidden="true" />
                  {profile.location}
                </span>
              )}
            </div>
          </Reveal>
        )}
        <Reveal delay={0.25}>
          <div className="contact-cta-row">
            <MagneticLink className="btn btn-light" href={emailHref}>
              <span>{t.email}</span><span className="btn-icon"><ArrowUpRight size={18} aria-hidden="true" /></span>
            </MagneticLink>
            {activeCv && (
              <button
                type="button"
                className="btn-cv-light"
                onClick={handleCvDownload}
                disabled={downloadingCv}
              >
                <Download size={16} aria-hidden="true" />
                <span>{downloadingCv ? t.downloadingCv : t.downloadCv}</span>
              </button>
            )}
          </div>
        </Reveal>
      </div>
      <Reveal delay={0.3} className="contact-side">
        <p className="contact-side-label">{t.connect}</p>
        <ul className="social-links">
          {socials.map(s => (
            <li key={s.label}>
              <motion.a
                href={s.href}
                aria-label={s.label}
                target={s.external ? "_blank" : undefined}
                rel={s.external ? "noreferrer" : undefined}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.92 }}
              >
                <s.icon size={19} strokeWidth={1.75} aria-hidden="true" />
              </motion.a>
            </li>
          ))}
        </ul>
        {profile.other_links.length > 0 && (
          <ul className="contact-other-links">
            {profile.other_links.map(link => (
              <li key={link.url}>
                <a href={link.url} target="_blank" rel="noreferrer">
                  {link.label}
                  <ExternalLink size={13} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </section>
  );
}

export function Footer({ t, fullName }: { t: Copy; fullName?: string }) {
  return (
    <footer className="footer">
      <Brand small fullName={fullName} />
      <p>© {new Date().getFullYear()} {fullName || "Myria255"}</p>
      <a
        href="#home"
        className="back-top"
        onClick={e => {
          e.preventDefault();
          scrollToSection("home");
        }}
      >
        {t.top}<ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </footer>
  );
}
