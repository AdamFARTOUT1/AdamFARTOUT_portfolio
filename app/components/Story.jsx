"use client";
import { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  GraduationCap,
  BrainCircuit,
  Network,
  BriefcaseBusiness,
  Volleyball,
} from "lucide-react";
import { certificate } from "../data";
import { useLang } from "./Navbar";

const pages = [
  [
    MapPin,
    "Casablanca",
    ["The beginning", "Les débuts"],
    [
      "I grew up in Casablanca. My curiosity about how computers work took me from following PC hardware to writing my first programs.",
      "J’ai grandi à Casablanca. Ma curiosité pour le fonctionnement des ordinateurs m’a fait passer de la veille sur le matériel informatique à mes premiers programmes.",
    ],
  ],
  [
    GraduationCap,
    "2022 — 2023",
    ["The foundation", "Les fondations"],
    [
      "At Lycée Ibnou Mandour, I earned my baccalaureate in Mathematical Sciences B. I still use the same habit when I code, breaking a problem into smaller questions.",
      "Au lycée Ibnou Mandour, j’ai obtenu mon baccalauréat en sciences mathématiques B. En programmation, je garde le réflexe de décomposer un problème en questions plus simples.",
    ],
  ],
  [
    Network,
    "2023 — 2028",
    ["ENSA Al Hoceima", "ENSA Al Hoceima"],
    [
      "I moved from mathematics into engineering. At ENSAH I’m studying digital transformation and AI, with graduation expected in June 2028.",
      "Je suis passé des mathématiques à l’ingénierie. À l’ENSAH, j’étudie la transformation digitale et l’IA. Mon diplôme est prévu pour juin 2028.",
    ],
    ["Education", "Formation"],
    "#education",
  ],
  [
    BrainCircuit,
    "2026",
    ["Google AI", "Google AI"],
    [
      "I earned the Google AI certificate through Coursera. In our IoT project, I helped connect a local AI assistant to machine readings and technical documentation.",
      "J’ai obtenu la certification Google AI via Coursera. Dans notre projet IoT, j’ai contribué à relier un assistant IA local aux mesures des machines et à la documentation technique.",
    ],
    ["Verify certificate", "Vérifier le certificat"],
    certificate,
  ],
  [
    BriefcaseBusiness,
    "2026",
    ["N+ONE Datacenters", "N+ONE Datacenters"],
    [
      "In July and August, I spent two months on site in the Casablanca area as a full-time intern at N+ONE Datacenters.",
      "En juillet et août, j’ai effectué un stage de deux mois à temps plein sur site chez N+ONE Datacenters dans la région de Casablanca.",
    ],
    ["View experience", "Voir mon expérience"],
    "#experience",
  ],
  [
    Volleyball,
    "ENSAH",
    ["Beyond code", "Vie associative"],
    [
      "After serving as vice president of CCT ENSAH, I became treasurer of Club Sport et Loisirs. I also helped organize Olympics Season 2.",
      "Après la vice-présidence du CCT ENSAH, j’ai pris la fonction de trésorier du Club Sport et Loisirs. J’ai aussi participé à l’organisation des Olympics Season 2.",
    ],
    ["Olympics Season 2", "Olympics Season 2"],
    "#beyond",
  ],
];
export default function Story() {
  const l = useLang(),
    reduce = useReducedMotion(),
    [[index, dir], set] = useState([0, 1]);
  const [Icon, year, title, copy, label, href] = pages[index];
  const go = (i) => {
    if (i >= 0 && i < pages.length && i !== index)
      set([i, Math.sign(i - index)]);
  };
  const pageNumber = String(index + 1).padStart(2, "0");
  return (
    <section
      id="book"
      aria-label={l ? "Mon histoire" : "My story"}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          go(index + (e.key === "ArrowLeft" ? -1 : 1));
        }
      }}
    >
      <h2>{l ? "Mon histoire" : "My story"}</h2>
      <div className="bookFrame">
        <AnimatePresence initial={false} mode="wait" custom={dir}>
          <motion.article
            key={index}
            custom={dir}
            variants={{
              out: (d) => ({ rotateY: reduce ? 0 : -d * 65, opacity: 0 }),
            }}
            initial={{ rotateY: reduce ? 0 : dir * 60, opacity: 0 }}
            animate={{ rotateY: 0, opacity: 1 }}
            exit="out"
            transition={{ duration: reduce ? 0 : 0.26 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.16}
            onDragEnd={(_, data) => {
              if (Math.abs(data.offset.x) > 44)
                go(index - Math.sign(data.offset.x));
            }}
            aria-live="polite"
          >
            <div className="folio" aria-hidden="true">
              <Icon size={40} strokeWidth={1.2} />
              {pageNumber}
            </div>
            <div>
              <small>
                {l ? "Chapitre" : "Chapter"} {pageNumber} · {year}
              </small>
              <h3>{title[l]}</h3>
              <p>{copy[l]}</p>
              {href && (
                <a
                  className="textLink"
                  href={href}
                  target={href.startsWith("https") ? "_blank" : undefined}
                  rel="noreferrer"
                >
                  {label[l]} ↗
                </a>
              )}
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
      <div className="turns controls">
        <button
          onClick={() => go(index - 1)}
          disabled={!index}
          aria-label={l ? "Chapitre précédent" : "Previous chapter"}
        >
          <ChevronLeft />
        </button>
        {pages.map((item, i) => (
          <button
            key={i}
            aria-label={item[2][l]}
            onClick={() => go(i)}
            aria-pressed={index === i}
          >
            {String(i + 1).padStart(2, "0")}
          </button>
        ))}
        <button
          onClick={() => go(index + 1)}
          disabled={index === pages.length - 1}
          aria-label={l ? "Chapitre suivant" : "Next chapter"}
        >
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
