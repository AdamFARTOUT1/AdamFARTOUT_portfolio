"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Moon, Sun, Menu, X, ArrowUpRight } from "lucide-react";
const Locale = createContext(0);
export const useLang = () => useContext(Locale);
export function Mark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 92 57" width="48" fill="currentColor">
      <path d="M1 56 33 1h13l7 55H39l-1-10H24l7-12h6l-2-13-20 35zM55 1h35l-7 13H56zm2 23h22l-7 12H60z" />
    </svg>
  );
}
const links = [
  ["about", "About", "Profil"],
  ["projects", "Projects", "Projets"],
  ["experience", "Experience", "Parcours"],
  ["skills", "Skills", "Compétences"],
  ["beyond", "Beyond code", "Vie associative"],
  ["ask", "Ask Adam", "Ask Adam"],
];
export default function Navbar({ children }) {
  const [lang, language] = useState(0),
    [light, theme] = useState(false),
    [menu, toggle] = useState(false);
  const progress = useRef(null);
  useEffect(() => {
    const sync = () => {
      progress.current.style.transform =
        "scaleX(" +
        Math.min(
          1,
          scrollY /
            Math.max(1, document.documentElement.scrollHeight - innerHeight),
        ) +
        ")";
    };
    const close = (e) => {
      if (e.key === "Escape") toggle(false);
    };
    const frame = requestAnimationFrame(() => {
      try {
        language(Number(localStorage.lang === "fr"));
        theme(localStorage.theme === "light");
      } catch {}
      sync();
    });
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("keydown", close);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("keydown", close);
    };
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang ? "fr" : "en";
    document.documentElement.dataset.theme = light ? "light" : "dark";
  }, [lang, light]);
  const t = (en, fr) => (lang ? fr : en);
  return (
    <Locale.Provider value={lang}>
      <a className="skip" href="#main">
        {t("Skip to content", "Aller au contenu")}
      </a>
      <header>
        <div className="wrap top">
          <Link
            className="logo"
            href="/#hero"
            aria-label="Adam Fartout"
            onClick={() => toggle(false)}
          >
            <Mark />
          </Link>
          <nav id="menu" className={menu ? "open" : ""}>
            {links.map(([id, en, fr]) => (
              <Link key={id} href={"/#" + id} onClick={() => toggle(false)}>
                {t(en, fr)}
              </Link>
            ))}
          </nav>
          <div className="controls">
            <button
              aria-label={t("Français", "English")}
              onClick={() => {
                language(1 - lang);
                try {
                  localStorage.lang = lang ? "en" : "fr";
                } catch {}
              }}
            >
              {t("FR", "EN")}
            </button>
            <button
              aria-label={t("Change theme", "Changer de thème")}
              onClick={() => {
                theme(!light);
                try {
                  localStorage.theme = light ? "dark" : "light";
                } catch {}
              }}
            >
              {light ? <Moon /> : <Sun />}
            </button>
            <Link
              className="smallBtn"
              href="/#contact"
              onClick={() => toggle(false)}
            >
              Contact <ArrowUpRight />
            </Link>
            <button
              className="hamburger"
              aria-controls="menu"
              aria-expanded={menu}
              aria-label="Menu"
              onClick={() => toggle(!menu)}
            >
              {menu ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <div className="progress" ref={progress} />
      </header>
      {children}
      <footer className="wrap">
        <span>© 2026 Adam Fartout</span>
        <Link href="/#hero">{t("Back to top", "Retour en haut")} ↑</Link>
      </footer>
    </Locale.Provider>
  );
}
