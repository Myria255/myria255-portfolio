import { useEffect, useState } from "react";
import {
  ArrowRight, ArrowUpRight, Download, Github, Linkedin, Mail, MapPin
} from "lucide-react";
import {
  AnimatePresence, motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform
} from "motion/react";
import { links, type Copy, type Lang } from "../content";
import { downloadResumeFile, resolveActivePublicCv } from "../services/profileService";
import type { ProfileSettings } from "../types/cms";
import { scrollToSection } from "./Header";
import { ease, MagneticLink } from "./motion";

function TitleLine({ text, className, delay }: { text: string; className: string; delay: number }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  return (
    <span className={`title-line ${className}`}>
      {words.map((word, i) => (
        <span className="word-mask" key={`${word}-${i}`}>
          <motion.span
            className="word"
            initial={reduce ? false : { y: "115%", rotate: 3 }}
            animate={{ y: 0, rotate: 0 }}
            transition={{ duration: 0.95, delay: delay + i * 0.08, ease }}
          >
            {word}
          </motion.span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

/**
 * Custom Cybersecurity × AI SVG signature:
 * - Concentric defense perimeters
 * - Neural network lattice with animated data-flow pulses
 * - Central geometric shield core
 */
function CyberAiArt() {
  const nodes = [
    { cx: 300, cy: 118, r: 4.5, accent: true },
    { cx: 454, cy: 204, r: 4, accent: false },
    { cx: 468, cy: 382, r: 5, accent: true },
    { cx: 300, cy: 482, r: 4, accent: false },
    { cx: 142, cy: 392, r: 4.5, accent: true },
    { cx: 148, cy: 214, r: 3.5, accent: false },
    { cx: 384, cy: 266, r: 3.5, accent: false },
    { cx: 224, cy: 332, r: 3.5, accent: false }
  ];

  return (
    <svg className="orbit-art" viewBox="0 0 600 600" aria-hidden="true">
      <defs>
        <linearGradient id="orbit-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8F2847" stopOpacity="0.5" />
          <stop offset="55%" stopColor="#BC4B66" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#F0B3BA" stopOpacity="0.16" />
        </linearGradient>
        <linearGradient id="flow-stroke" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5E1633" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#E0788A" stopOpacity="0.85" />
        </linearGradient>
      </defs>

      {/* Concentric defense rings */}
      <g className="orbit-ring ring-a">
        <circle cx="300" cy="300" r="268" />
        <circle className="node" cx="300" cy="32" r="4.5" />
      </g>
      <g className="orbit-ring ring-b">
        <circle cx="300" cy="300" r="204" strokeDasharray="3 10" />
        <circle className="node node-soft" cx="504" cy="300" r="4" />
      </g>
      <g className="orbit-ring ring-c">
        <circle cx="300" cy="300" r="138" />
        <circle className="node" cx="300" cy="438" r="3.5" />
      </g>

      {/* Neural network connection lattice */}
      <g className="neural-mesh">
        <path d="M300 118 L454 204 L468 382 L300 482 L142 392 L148 214 Z" />
        <path d="M300 118 L384 266 L468 382" />
        <path d="M148 214 L224 332 L300 482" />
        <path d="M148 214 L384 266 L224 332 L454 204" />
        <path d="M300 300 L384 266 M300 300 L224 332 M300 300 L300 118" />
      </g>

      {/* Animated data-flow signal pulses */}
      <path
        className="data-flow flow-1"
        d="M148 214 L300 118 L454 204 L384 266 L300 300"
      />
      <path
        className="data-flow flow-2"
        d="M468 382 L300 482 L224 332 L300 300"
      />

      {/* Central geometric security shield core */}
      <polygon
        className="shield-core"
        points="300,262 332,280 332,318 300,338 268,318 268,280"
      />
      <circle className="orbit-core" cx="300" cy="300" r="5" />

      {/* Neural nodes */}
      {nodes.map((n, idx) => (
        <g key={idx} className={n.accent ? "neural-node is-accent" : "neural-node"}>
          {n.accent && <circle className="node-halo" cx={n.cx} cy={n.cy} r={n.r + 6} />}
          <circle cx={n.cx} cy={n.cy} r={n.r} />
        </g>
      ))}
    </svg>
  );
}

export function Hero({ t, lang, profile }: { t: Copy; lang: Lang; profile: ProfileSettings }) {
  const reduce = useReducedMotion();
  const [downloadingCv, setDownloadingCv] = useState(false);
  const activeCv = resolveActivePublicCv(profile, lang);
  const headline = (lang === "FR" ? profile.headline_fr : profile.headline_en) || t.heroRoleValue;
  const availabilityText = (lang === "FR" ? profile.availability_fr : profile.availability_en) || t.availability;
  const githubHref = profile.github_url || links.github;
  const linkedinHref = profile.linkedin_url || (links.linkedin !== "#" ? links.linkedin : null);

  const handleCvDownload = async () => {
    if (!activeCv || downloadingCv) return;
    setDownloadingCv(true);
    try {
      await downloadResumeFile(activeCv.path, activeCv.fileName);
    } finally {
      setDownloadingCv(false);
    }
  };

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 48, damping: 18 });
  const sy = useSpring(my, { stiffness: 48, damping: 18 });
  const blobX = useTransform(sx, v => v * 32);
  const blobY = useTransform(sy, v => v * 24);
  const artX = useTransform(sx, v => v * -18);
  const artY = useTransform(sy, v => v * -14);

  const { scrollY } = useScroll();
  const contentY = useTransform(scrollY, [0, 720], [0, 76]);
  const contentOpacity = useTransform(scrollY, [0, 580], [1, 0.18]);
  const decorY = useTransform(scrollY, [0, 720], [0, -100]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx.set(e.clientX / window.innerWidth - 0.5);
      my.set(e.clientY / window.innerHeight - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, mx, my]);

  return (
    <section className="hero" id="home" aria-labelledby="hero-title">
      <div className="hero-grid" aria-hidden="true" />
      <motion.div className="hero-decor" style={reduce ? undefined : { y: decorY }} aria-hidden="true">
        <motion.div className="blob blob-a" style={reduce ? undefined : { x: blobX, y: blobY }} />
        <motion.div className="blob blob-b" style={reduce ? undefined : { x: artX, y: artY }} />
      </motion.div>

      <motion.div className="hero-content" style={reduce ? undefined : { y: contentY, opacity: contentOpacity }}>
        <div className="hero-split">
          <div className="hero-text-col">
            <motion.div
              className="hero-identity-bar"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.65, ease }}
            >
              <motion.span
                className="kicker-rule"
                initial={reduce ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.18, duration: 0.85, ease }}
              />
              {profile.full_name && profile.full_name.toLowerCase() !== "myria255" && (
                <span className="hero-identity-name">{profile.full_name}</span>
              )}
              <span className="hero-positioning-pill">{t.eyebrow}</span>
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.h1
                key={lang}
                className="hero-title"
                id="hero-title"
                aria-label={`${t.heroA} ${t.heroB} ${t.heroC}`}
                exit={reduce ? undefined : { opacity: 0, y: -14, transition: { duration: 0.22 } }}
              >
                <TitleLine text={t.heroA} className="line-1" delay={0.18} />
                <TitleLine text={t.heroB} className="line-2" delay={0.32} />
                <TitleLine text={t.heroC} className="line-3" delay={0.46} />
              </motion.h1>
            </AnimatePresence>

            <div className="hero-lower">
              <motion.p
                className="hero-intro"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.72, duration: 0.75, ease }}
              >
                {t.intro}
              </motion.p>
              <motion.div
                className="hero-buttons"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.86, duration: 0.75, ease }}
              >
                <MagneticLink
                  className="btn btn-primary"
                  href="#journey"
                  onClick={e => {
                    e.preventDefault();
                    scrollToSection("journey");
                  }}
                >
                  <span>{t.cta}</span>
                  <span className="btn-icon"><ArrowUpRight size={17} aria-hidden="true" /></span>
                </MagneticLink>

                {activeCv && (
                  <button
                    type="button"
                    className="btn-cv"
                    onClick={handleCvDownload}
                    disabled={downloadingCv}
                  >
                    <Download size={16} aria-hidden="true" />
                    <span>{downloadingCv ? t.downloadingCv : t.downloadCv}</span>
                  </button>
                )}

                <a
                  className="btn-text"
                  href="#contact"
                  onClick={e => {
                    e.preventDefault();
                    scrollToSection("contact");
                  }}
                >
                  {t.contact}<ArrowRight size={17} aria-hidden="true" />
                </a>
              </motion.div>
            </div>
          </div>

          <motion.div
            className="hero-visual-col"
            aria-hidden="true"
            style={reduce ? undefined : { x: artX, y: artY }}
            initial={reduce ? false : { opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 0.25, ease }}
          >
            <div className="hero-visual-frame">
              <CyberAiArt />
            </div>
          </motion.div>
        </div>

        <motion.div
          className="hero-footer-bar"
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.05, duration: 0.8 }}
        >
          <dl className="hero-meta">
            {profile.show_availability && (
              <div className="meta-status">
                <dt className="sr-only">Status</dt>
                <dd><i className="pulse" aria-hidden="true" />{availabilityText}</dd>
              </div>
            )}
            <div><dt>{t.heroRole}</dt><dd>{headline}</dd></div>
            {profile.location ? (
              <div>
                <dt>{t.locationLabel}</dt>
                <dd className="meta-location"><MapPin size={14} aria-hidden="true" />{profile.location}</dd>
              </div>
            ) : (
              <div><dt>{t.heroFocus}</dt><dd>{t.heroFocusValue}</dd></div>
            )}
          </dl>

          <div className="hero-social-links" aria-label="Liens rapides / Quick links">
            {linkedinHref && (
              <a href={linkedinHref} target="_blank" rel="noreferrer" aria-label="LinkedIn" title="LinkedIn">
                <Linkedin size={17} strokeWidth={1.8} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            )}
            {githubHref && (
              <a href={githubHref} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub">
                <Github size={17} strokeWidth={1.8} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
            <a
              href="#contact"
              onClick={e => {
                e.preventDefault();
                scrollToSection("contact");
              }}
              aria-label={t.contact}
              title={t.contact}
            >
              <Mail size={17} strokeWidth={1.8} aria-hidden="true" />
              <span>{t.contact}</span>
            </a>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
