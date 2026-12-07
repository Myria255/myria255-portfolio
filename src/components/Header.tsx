import { useEffect, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { sectionIds, type Copy, type Lang } from "../content";
import { ease } from "./motion";

type Props = { t: Copy; lang: Lang; setLang: (l: Lang) => void; active: string; fullName?: string };

export function scrollToSection(id: string) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: "smooth" });
}

export function Brand({ small = false, fullName }: { small?: boolean; fullName?: string }) {
  const cleanName = fullName?.trim();
  const isDefault = !cleanName || cleanName.toLowerCase() === "myria255";
  const parts = !isDefault ? cleanName.split(/\s+/) : [];
  const first = parts[0] ?? "";
  const rest = parts.slice(1).join(" ");

  return (
    <a
      className={`brand${small ? " brand-small" : ""}`}
      href="#home"
      onClick={e => {
        e.preventDefault();
        scrollToSection("home");
      }}
      aria-label={`${cleanName || "Myria255"} — accueil / home`}
    >
      {isDefault ? (
        <>myria<span>255</span><i>.</i></>
      ) : (
        <>
          {first}
          {rest ? <> <span>{rest}</span></> : null}
          <i>.</i>
        </>
      )}
    </a>
  );
}

function LangSwitch({ lang, setLang, label }: { lang: Lang; setLang: (l: Lang) => void; label: string }) {
  return (
    <div className="lang-switch" role="group" aria-label={label}>
      {(["FR", "EN"] as Lang[]).map(l => (
        <button
          key={l}
          type="button"
          aria-pressed={lang === l}
          className={lang === l ? "is-active" : ""}
          onClick={() => setLang(l)}
          lang={l.toLowerCase()}
        >
          {lang === l && <motion.span layoutId="lang-pill" className="lang-pill" transition={{ type: "spring", stiffness: 420, damping: 32 }} />}
          <span className="lang-label">{l}</span>
        </button>
      ))}
    </div>
  );
}

export function Header({ t, lang, setLang, active, fullName }: Props) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  useMotionValueEvent(scrollY, "change", v => setScrolled(v > 24));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <motion.div className="top-progress" style={{ scaleX: progress }} aria-hidden="true" />
      <header className={`header${scrolled ? " is-scrolled" : ""}`}>
        <Brand fullName={fullName} />
        <nav className="desktop-nav" aria-label="Navigation principale / Main navigation">
          {t.nav.map((label, i) => {
            const id = sectionIds[i];
            const isActive = active === id;
            return (
              <a
                key={id}
                href={`#${id}`}
                onClick={e => {
                  e.preventDefault();
                  scrollToSection(id);
                }}
                className={isActive ? "is-active" : ""}
                aria-current={isActive ? "true" : undefined}
              >
                {isActive && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="nav-label">{label}</span>
              </a>
            );
          })}
        </nav>
        <div className="header-actions">
          <LangSwitch lang={lang} setLang={setLang} label={t.switchLang} />
          <a
            className="header-cta"
            href="#contact"
            onClick={e => {
              e.preventDefault();
              scrollToSection("contact");
            }}
          >
            {t.contact}<ArrowUpRight size={16} strokeWidth={2} aria-hidden="true" />
          </a>
          <button
            type="button"
            className="menu-toggle"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? t.menuClose : t.menuOpen}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={open ? "x" : "m"} initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                {open ? <X size={24} /> : <Menu size={24} />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-nav"
            className="mobile-nav"
            aria-label="Navigation mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease }}
          >
            {t.nav.map((label, i) => (
              <motion.a
                key={sectionIds[i]}
                href={`#${sectionIds[i]}`}
                onClick={e => {
                  e.preventDefault();
                  setOpen(false);
                  scrollToSection(sectionIds[i]);
                }}
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i, duration: 0.35, ease }}
                className={active === sectionIds[i] ? "is-active" : ""}
              >
                <span><small>0{i + 1}</small>{label}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </motion.a>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
