"use client";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Moon,
  Sun,
  Home,
  UserRound,
  BookOpen,
  Layers3,
  Hexagon,
  Sparkles,
  Send,
} from "lucide-react";
import { usePathname } from "next/navigation";
import { MotionConfig, motion } from "framer-motion";
import SmoothScroll from "./SmoothScroll";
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
  ["hero", "Home", "Accueil", Home],
  ["about", "About", "Profil", UserRound],
  ["book", "My story", "Parcours", BookOpen],
  ["projects", "Projects", "Projets", Layers3],
  ["skills", "Skills", "Compétences", Hexagon],
  ["ask", "Ask Adam", "Ask Adam", Sparkles],
  ["contact", "Contact", "Contact", Send],
];
function Dock({ lang }) {
  const [active, set] = useState("hero"),
    [hover, focus] = useState(null);
  useEffect(() => {
    const sync = () => {
      const match = links.findLast(
        ([id]) =>
          document.getElementById(id)?.getBoundingClientRect().top <=
          innerHeight * 0.47,
      );
      set(match?.[0] || "hero");
    };
    const frame = requestAnimationFrame(sync);
    window.addEventListener("scroll", sync, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
    };
  }, []);
  return (
    <nav
      className="dock"
      aria-label={lang ? "Navigation principale" : "Main navigation"}
    >
      {links.map(([id, en, fr, Icon], i) => (
        <motion.a
          key={id}
          href={"#" + id}
          aria-label={lang ? fr : en}
          aria-current={active === id ? "location" : undefined}
          onMouseEnter={() => focus(i)}
          onMouseLeave={() => focus(null)}
          onFocus={() => focus(i)}
          onBlur={() => focus(null)}
          animate={{
            scale:
              hover === i
                ? 1.2
                : hover !== null && Math.abs(i - hover) === 1
                  ? 1.06
                  : 1,
            y: hover === i ? -6 : 0,
          }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
        >
          <Icon size={19} strokeWidth={1.75} />
          {active === id && <motion.i layoutId="active-dock" />}
          {hover === i && (
            <motion.span
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {lang ? fr : en}
            </motion.span>
          )}
        </motion.a>
      ))}
    </nav>
  );
}
export default function Navbar({ children }) {
  const [lang, language] = useState(0),
    [light, theme] = useState(false),
    path = usePathname();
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
    const frame = requestAnimationFrame(() => {
      try {
        language(Number(localStorage.lang === "fr"));
        theme(localStorage.theme === "light");
      } catch {}
      sync();
    });
    window.addEventListener("scroll", sync, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", sync);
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
      <MotionConfig reducedMotion="user">
        <div className="tools">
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
          </div>
        </div>
        <div className="progress" ref={progress} />
        {path === "/" && <Dock lang={lang} />}
        <SmoothScroll key={path}>{children}</SmoothScroll>
        {path === "/" && (
          <div className="love">{t("Made with love", "Fait avec amour")}</div>
        )}
        <footer className="wrap">
          <span>© 2026 Adam Fartout</span>
          <Link href="/#hero">{t("Back to top", "Retour en haut")} ↑</Link>
        </footer>
      </MotionConfig>
    </Locale.Provider>
  );
}
