import { useEffect, useState } from "react";
import { copy, sectionIds, type Lang } from "../content";
import { CertificatesSection } from "../components/CertificatesSection";
import { Header } from "../components/Header";
import { Hero } from "../components/Hero";
import { SectionDivider } from "../components/motion";
import { About, Contact, Expertise, Footer, Journey, Lab, Projects, Toolkit } from "../components/Sections";
import { usePortfolioData } from "../hooks/usePortfolioData";

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "FR" || saved === "EN") return saved;
  } catch { /* storage unavailable */ }
  return "FR";
}

export function PortfolioPage() {
  const [lang, setLang] = useState<Lang>(initialLang);
  const [active, setActive] = useState<string>("");
  const t = copy[lang];
  const { projects, journey, certificates, profile } = usePortfolioData();

  useEffect(() => {
    document.documentElement.lang = lang.toLowerCase();
    const displayName = profile.full_name || "Myria255";
    document.title =
      lang === "FR"
        ? `${displayName} — Cybersécurité & Intelligence artificielle`
        : `${displayName} — Cybersecurity & Artificial Intelligence`;
    try { localStorage.setItem("lang", lang); } catch { /* ignore */ }
  }, [lang, profile.full_name]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    const els = ["home", ...sectionIds]
      .map(id => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    els.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <a
        className="skip-link"
        href="#main"
        onClick={e => {
          e.preventDefault();
          const main = document.getElementById("main");
          main?.focus();
          main?.scrollIntoView({ behavior: "smooth" });
        }}
      >
        {t.skip}
      </a>
      <div className="site-shell">
        <Header t={t} lang={lang} setLang={setLang} active={active} fullName={profile.full_name} />
        <main id="main" tabIndex={-1}>
          <Hero t={t} lang={lang} profile={profile} />
          <SectionDivider />
          <About t={t} lang={lang} profile={profile} />
          <Expertise t={t} />
          <Lab t={t} />
          <Projects t={t} lang={lang} items={projects} />
          <SectionDivider />
          <Journey t={t} lang={lang} entries={journey} />
          <CertificatesSection t={t} lang={lang} items={certificates} />
          <SectionDivider />
          <Toolkit t={t} />
          <Contact t={t} lang={lang} profile={profile} />
        </main>
        <Footer t={t} fullName={profile.full_name} />
      </div>
    </>
  );
}
