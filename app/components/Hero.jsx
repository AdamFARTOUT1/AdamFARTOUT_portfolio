"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Pause,
  Play,
  Eye,
  EyeOff,
  Gamepad2,
  BriefcaseBusiness,
  ScanLine,
  Download,
} from "lucide-react";
import { asset } from "../data";
import { useLang, Mark } from "./Navbar";
import { useLens } from "./useLens";

const Game = dynamic(() => import("../game/Game"), {
  ssr: false,
  loading: () => (
    <div className="loadingCity" role="status">
      AF · Loading…
    </div>
  ),
});
const media = "(prefers-reduced-motion: reduce)";
function subscribe(listener) {
  const pref = matchMedia(media);
  pref.addEventListener("change", listener);
  return () => pref.removeEventListener("change", listener);
}
export default function Hero() {
  const l = useLang(),
    t = (en, fr) => (l ? fr : en);
  const video = useRef(null),
    hero = useRef(null);
  const [paused, pause] = useState(null),
    [clean, toggle] = useState(false),
    [state, phase] = useState("home");
  const reduce = useSyncExternalStore(
    subscribe,
    () => matchMedia(media).matches,
    () => false,
  );
  const stop = paused ?? reduce;
  useLens(hero, video, stop, reduce, clean, state);
  const enter = () => {
    if (state === "home") phase(reduce ? "game" : "scan");
  };
  useEffect(() => {
    if (state !== "scan") return;
    const token = setTimeout(() => phase("game"), 1150);
    function cancel(e) {
      if (e.key === "Escape") phase("home");
    }
    window.addEventListener("keydown", cancel);
    return () => {
      clearTimeout(token);
      window.removeEventListener("keydown", cancel);
    };
  }, [state]);
  return (
    <>
      <div
        className={"reel " + (clean ? "cinema " : "") + state}
        ref={hero}
        id="hero"
      >
        <div className="frame">
          <video
            ref={video}
            muted
            loop
            playsInline
            preload="auto"
            poster={asset("hero-bg.png")}
            src={asset("hero-bg.mp4")}
            aria-hidden="true"
          />
          <div className="shade" />
          <canvas className="dust" aria-hidden="true" />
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
          <button
            className="lensTarget"
            hidden={clean}
            onClick={enter}
            aria-label={t(
              "Scan glasses to enter the city",
              "Scanner les lunettes et entrer en ville",
            )}
          >
            <ScanLine />
            <span>{t("Scan", "Scanner")}</span>
          </button>
          <div className="heroText" inert={clean}>
            <a
              className="titleLink"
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
                        initial={{ y: "110%", opacity: 0, rotateX: -60 }}
                        animate={{ y: 0, opacity: 1, rotateX: 0 }}
                        transition={{
                          delay: reduce ? 0 : 0.15 + (i + 4 * j) * 0.046,
                          duration: reduce ? 0 : 0.6,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        whileHover={{
                          y: "-5%",
                          color: "#ffdb6a",
                          transition: { duration: 0.16 },
                        }}
                      >
                        {letter}
                      </motion.b>
                    ))}
                  </span>
                ))}
              </h1>
            </a>
            <p>
              {t(
                "Digital Transformation & AI Student at ENSAH",
                "Élève ingénieur en transformation digitale et IA à l’ENSAH",
              )}
            </p>
            <div className="actions">
              <button className="btn" onClick={enter}>
                <Gamepad2 />
                {t("Game mode", "Mode jeu")}
              </button>
              <a className="btn outline" href="#about">
                <BriefcaseBusiness />
                {t("Recruiter mode", "Mode recruteur")}
              </a>
              <a
                className="cvShort"
                href={asset(l ? "resume.pdf" : "resume-en.pdf")}
                download
              >
                <Download size={16} /> CV
              </a>
            </div>
          </div>
          {state === "scan" && (
            <div className="scanner" role="status">
              <ScanLine />
              {t("Entering", "Accès")} · Atlas City
            </div>
          )}
        </div>
      </div>
      {state === "game" && <Game exit={() => phase("home")} />}
    </>
  );
}
