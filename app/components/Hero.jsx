"use client";
import { useRef, useState, useSyncExternalStore } from "react";

import { motion } from "framer-motion";
import {
  Pause,
  Play,
  Eye,
  EyeOff,
  ChevronsDown,
  BriefcaseBusiness,
} from "lucide-react";
import { asset, cvDownload } from "../data";
import { useLang, Mark } from "./Navbar";
import { useLens } from "./useLens";

const media = "(prefers-reduced-motion: reduce)";
function subscribe(listener) {
  const pref = matchMedia(media);
  pref.addEventListener("change", listener);
  return () => pref.removeEventListener("change", listener);
}
export default function Hero({ recruiter, switchMode }) {
  const l = useLang(),
    t = (en, fr) => (l ? fr : en);
  const video = useRef(null),
    hero = useRef(null);
  const [paused, pause] = useState(null),
    [clean, toggle] = useState(false);
  const reduce = useSyncExternalStore(
    subscribe,
    () => matchMedia(media).matches,
    () => false,
  );
  const stop = paused ?? reduce;
  useLens(hero, video, stop, reduce, clean);
  return (
    <div className={"reel " + (clean ? "cinema " : "")} ref={hero} id="hero">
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
        <div className="heroText" inert={clean}>
          <a
            className="titleLink"
            {...cvDownload}
            aria-label={t(
              "Adam Fartout — download CV in French",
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
            <span aria-hidden="true" className="cvHint">
              {t("Click to download my CV", "Clique pour télécharger mon CV")}
            </span>
          </a>
          <p>
            {t(
              "Digital Transformation & AI Student at ENSAH",
              "Élève ingénieur en transformation digitale et IA à l’ENSAH",
            )}
          </p>
          <div className="tourCue">
            <a href={recruiter ? "#about" : "#atlas"}>
              <ChevronsDown size={20} />
              {recruiter
                ? t("Scroll to read", "Défiler pour lire")
                : t(
                    "Scroll to ride the coast",
                    "Défiler pour longer la côte",
                  )}
            </a>
            <button onClick={() => switchMode(recruiter ? "atlas" : "about")}>
              <BriefcaseBusiness size={15} />
              {recruiter
                ? t("Explore Atlas Ride", "Explorer Atlas Ride")
                : t("Recruiter mode", "Mode recruteur")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
