"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion, useScroll, useTransform } from "framer-motion";
import { Pause, Play, Eye, EyeOff, ArrowDown, Download } from "lucide-react";
import { asset } from "../data";
import { useLang, Mark } from "./Navbar";
const Hero3D = dynamic(() => import("./Hero3D"), { ssr: false });
const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribe(listener) {
  const media = window.matchMedia(motionQuery);
  media.addEventListener("change", listener);
  return () => media.removeEventListener("change", listener);
}
const letters = {
  hidden: { y: "108%", opacity: 0, rotateX: -80 },
  visible: (i) => ({
    y: 0,
    opacity: 1,
    rotateX: 0,
    transition: {
      delay: 0.24 + i * 0.055,
      duration: 0.75,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};
export default function Hero() {
  const l = useLang(),
    t = (en, fr) => (l ? fr : en);
  const video = useRef(null),
    hero = useRef(null);
  const [paused, pause] = useState(null),
    [active, set] = useState(false),
    [clean, toggle] = useState(false);
  const reduce = useSyncExternalStore(
      subscribe,
      () => window.matchMedia(motionQuery).matches,
      () => false,
    ),
    stop = paused ?? reduce;
  const { scrollYProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const offset = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const fade = useTransform(scrollYProgress, [0, 0.62], [1, 0]);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      set(entry.isIntersecting),
    );
    observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const v = video.current;
    if (stop || !active) {
      v.pause();
      return;
    }
    v.play().catch((error) => {
      if (error.name !== "AbortError") pause(true);
    });
  }, [stop, active]);
  return (
    <div ref={hero} id="hero" className={clean ? "cinema" : ""}>
      <motion.video
        ref={video}
        loop
        muted
        playsInline
        preload="metadata"
        poster={asset("hero-bg.png")}
        src={asset("hero-bg.mp4")}
        style={{ y: reduce ? 0 : offset }}
        aria-hidden="true"
      />
      <div className="shade" />
      {active && !stop && !clean && <Hero3D />}
      <div className="filmTools controls">
        <Mark />
        <button
          onClick={() => pause(!stop)}
          aria-label={stop ? t("Play", "Lire") : "Pause"}
        >
          {stop ? <Play /> : <Pause />}
        </button>
        <button
          onClick={() => toggle(!clean)}
          aria-label={
            clean
              ? t("Show title", "Afficher le titre")
              : t("Watch video", "Voir la vidéo")
          }
          aria-pressed={clean}
        >
          {clean ? <EyeOff /> : <Eye />}
        </button>
      </div>
      <motion.div
        className="heroText"
        inert={clean}
        style={{ opacity: reduce ? 1 : fade }}
      >
        <a
          href={asset(l ? "resume.pdf" : "resume-en.pdf")}
          download
          aria-label={t(
            "Adam Fartout — download résumé",
            "Adam Fartout — télécharger le CV",
          )}
        >
          <h1>
            {["ADAM", "FARTOUT"].map((word, j) => (
              <span key={word}>
                {[...word].map((letter, i) => (
                  <motion.b
                    key={i}
                    custom={i + j * 4}
                    variants={letters}
                    initial={reduce ? false : "hidden"}
                    animate="visible"
                    whileHover={{
                      y: "-7%",
                      color: "#f5cd63",
                      transition: { duration: 0.18 },
                    }}
                  >
                    {letter}
                  </motion.b>
                ))}
              </span>
            ))}
          </h1>
          <span className="download">
            <Download size={14} />
            {t("Click to download résumé", "Cliquer pour télécharger le CV")}
          </span>
        </a>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: reduce ? 0 : 1.05, duration: 0.55 }}
        >
          <p>
            {t(
              "Digital Transformation & AI Student at ENSAH",
              "Élève ingénieur en transformation digitale et IA à l’ENSAH",
            )}
          </p>
          <div className="actions">
            <a className="btn" href="#projects">
              {t("View projects", "Mes projets")} <ArrowDown />
            </a>
            <a className="btn outline" href="#book">
              {t("My story", "Mon histoire")}
            </a>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
