"use client";
import { useState } from "react";
import { ArrowUp, Sparkles } from "lucide-react";
import { useLang } from "./Navbar";
import { projects, roles, email } from "../data";

// A bilingual intent classifier using TF-IDF cosine similarity, entirely on-device.
const words = (text) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replaceAll("n+one", "none")
    .match(/[a-z0-9]{2,}/g) || [];
const intents = [
  [
    "contact contacter joindre ecrire email mail reach hire recruter linkedin telephone",
    "Contact",
    "Contact",
    "You can reach Adam at " + email + ".",
    "Tu peux écrire à Adam à " + email + ".",
    "contact",
  ],
  [
    "intern internship interned worked work stage stagiaire entreprise datacenters none n1 missions tasks mission summer ete",
    "Internship",
    "Stage",
    "Adam completed a full-time, on-site internship at N+ONE Datacenters in the Casablanca area in July and August 2026. Contact him for details about his assignments.",
    "Adam a effectué un stage à temps plein sur site chez N+ONE Datacenters dans la région de Casablanca en juillet et août 2026. Contacte-le pour le détail des missions.",
    "experience",
  ],
  [
    "tech technology technologies tools programming stack competences skills outils langages frameworks python java php cloud docker",
    "Tech stack",
    "Technologies",
    "Adam works with Python, Java, C, PHP and SQL. His projects use Flask, Laravel, Docker, MQTT and TimescaleDB.",
    "Adam utilise Python, Java, C, PHP et SQL. Ses projets s’appuient sur Flask, Laravel, Docker, MQTT et TimescaleDB.",
    "skills",
  ],
  [
    "experiences experience leadership club clubs sport cct president treasurer tresorier association associatif parcours olympics",
    "Experience",
    "Parcours",
    ...[0, 1].map((l) =>
      roles
        .map((r) => r.title[l] + " · " + r.org + " (" + r.period[l] + ")")
        .join(" · "),
    ),
    "experience",
  ],
  [
    "education studies student training graduation school degree formation etudes ecole diplome etudiant ensah ensa certification google who qui adamfartout about profil profile",
    "Education",
    "Formation",
    "Adam studies Digital Transformation and AI at ENSA Al Hoceima. He expects to graduate in June 2028 and holds a Google AI certificate.",
    "Adam étudie la transformation digitale et l’IA à l’ENSA Al Hoceima. Il prévoit d’obtenir son diplôme en juin 2028 et détient la certification Google AI.",
    "education",
  ],
  [
    "projects project projets projet portfolio software applications work examples realisations",
    "Projects",
    "Projets",
    projects.map((p) => p.name).join(" · "),
    projects.map((p) => p.name).join(" · "),
    "projects",
  ],
  [
    "cv resume download telecharger",
    "Résumé",
    "CV",
    "Open the résumé in About to see Adam’s projects and experience or download the PDF.",
    "Ouvre le CV dans la section Profil pour consulter les projets et les expériences d’Adam ou télécharger le PDF.",
    "about",
  ],
  ...projects.map((p) => [
    p.name +
      " " +
      p.stack.join(" ") +
      (p.category === 1
        ? " intelligence artificial ai ia artificielle capteurs machines sensors llm iot"
        : "") +
      (p.slug === "music-mind-tracker" ? " musique chansons songs" : "") +
      (p.slug === "translator" ? " traduction translate traduire" : "") +
      (p.slug === "movie-viewer" ? " cinema films" : ""),
    p.name,
    p.name,
    p.name + ". " + p.summary[0] + " " + p.solution[0],
    p.name + ". " + p.summary[1] + " " + p.solution[1],
    "projects",
  ]),
];
const corpus = intents.map(([tokens]) => new Set(words(tokens)));
const weight = (w) =>
  1 +
  Math.log(
    (corpus.length + 1) / (1 + corpus.filter((doc) => doc.has(w)).length),
  );
function match(text) {
  const q = new Set(words(text));
  // Ignore generic project words if the question names a specific subject.
  const generic = ["projects", "projets", "project", "projet"];
  if (
    corpus.some((doc) => [...q].some((w) => !generic.includes(w) && doc.has(w)))
  ) {
    generic.forEach((w) => q.delete(w));
  }
  let best = -1,
    score = 0;
  corpus.forEach((doc, i) => {
    let dot = 0,
      norm = 0;
    for (const w of doc) {
      const v = weight(w) ** 2;
      norm += v;
      if (q.has(w)) dot += v;
    }
    const value = dot / Math.sqrt(norm);
    if (value > score) {
      best = i;
      score = value;
    }
  });
  return intents[best];
}
export default function Assistant() {
  const l = useLang(),
    [history, set] = useState([]),
    [input, type] = useState("");
  const ask = (q) => {
    if (!q.trim()) return;
    set((old) => [...old.slice(-2), [q, match(q)]]);
    type("");
  };
  const options = l
    ? ["Ses projets IA ?", "Son stage chez N+ONE ?", "Quelles compétences ?"]
    : ["AI projects?", "Internship at N+ONE?", "Which technologies?"];
  return (
    <div className="chat">
      <div className="row">
        <Sparkles />
        <small>
          {l
            ? "Recherche locale · CV et projets"
            : "Local search · Résumé & projects"}
        </small>
      </div>
      <div aria-live="polite">
        {history.map(([q, a], i) => (
          <div key={i}>
            <b>{q}</b>
            <p>
              {a ? (
                <>
                  {a[3 + l]} <a href={"#" + a[5]}>{a[1 + l]} ↗</a>
                </>
              ) : l ? (
                "Je n’ai pas cette information. Essaie une question sur un projet ou le parcours d’Adam."
              ) : (
                "I don’t have that information. Try a question about Adam’s projects or experience."
              )}
            </p>
          </div>
        ))}
      </div>
      <div className="filters">
        {options.map((q) => (
          <button key={q} onClick={() => ask(q)}>
            {q}
          </button>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <input
          required
          maxLength={260}
          value={input}
          onChange={(e) => type(e.target.value)}
          aria-label="Question"
          placeholder={l ? "Pose ta question…" : "Ask about Adam…"}
        />
        <button aria-label={l ? "Demander" : "Ask"}>
          <ArrowUp />
        </button>
      </form>
    </div>
  );
}
