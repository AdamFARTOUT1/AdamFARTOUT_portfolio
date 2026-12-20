"use client";
import { useState, useRef, useEffect } from "react";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  ArrowDown,
  Download,
  MapPin,
  Copy,
  Check,
  ChevronLeft,
  ChevronRight,
  Volleyball,
  Trophy,
  ChessKnight,
  Table2,
  X,
  Pause,
  Play,
} from "lucide-react";
import { FaLinkedin, FaInstagram, FaGithub, FaWhatsapp } from "react-icons/fa";
import {
  asset,
  roles,
  skills,
  certificate,
  projects,
  email,
  github,
  linkedin,
} from "./data";
import { useLang, Mark } from "./components/Navbar";
import Projects from "./components/ProjectHoverReveal";
import CustomCursor from "./components/CustomCursor";
import Assistant from "./components/Assistant";
import Hero3D from "./components/Hero3D";
const Map = dynamic(() => import("./components/Map"), { ssr: false });
const socials = [
  ["GitHub", github, FaGithub],
  ["LinkedIn", linkedin, FaLinkedin],
  ["Instagram", "https://www.instagram.com/adam__frt_/", FaInstagram],
  ["WhatsApp", "https://wa.me/212696215160", FaWhatsapp],
];
function Heading({ n, title }) {
  return (
    <h2>
      <sup>{n}</sup>
      {title}
    </h2>
  );
}
function Timeline() {
  const l = useLang();
  return (
    <div className="timeline">
      {roles.map((r) => (
        <div key={r.org}>
          <small>{r.period[l]}</small>
          <h3>{r.title[l]}</h3>
          <strong>{r.org}</strong>
          {r.detail && <p>{r.detail[l]}</p>}
        </div>
      ))}
    </div>
  );
}
function Stats() {
  const l = useLang(),
    [stats, set] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("https://api.github.com/users/AdamFARTOUT1", {
      signal: controller.signal,
      referrerPolicy: "no-referrer",
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) set(data);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);
  return (
    <a className="stats" href={github} target="_blank" rel="noreferrer">
      <FaGithub /> AdamFARTOUT1{" "}
      {stats && (
        <span>
          {stats.public_repos} {l ? "dépôts publics" : "public repos"} ·{" "}
          {stats.followers} {l ? "abonnés" : "followers"}
        </span>
      )}{" "}
      <ArrowUpRight />
    </a>
  );
}
function Education() {
  const l = useLang();
  return (
    <div className="timeline">
      <div>
        <small>
          {l
            ? "Sept. 2023 — Juin 2028 (prévu)"
            : "Sep 2023 — Jun 2028 (expected)"}
        </small>
        <h3>ENSA Al Hoceima</h3>
        <p>
          {l
            ? "Diplôme d’ingénieur en transformation digitale et intelligence artificielle. Gestion de projet et entrepreneuriat social."
            : "Engineering degree in Digital Transformation and Artificial Intelligence. Project management and social entrepreneurship."}
        </p>
      </div>
      <div>
        <small>2026</small>
        <h3>Google AI</h3>
        <a href={certificate} target="_blank" rel="noreferrer">
          {l ? "Vérifier le certificat" : "Verify certificate"} ↗
        </a>
      </div>
      <div>
        <small>2022 — 2023</small>
        <h3>Lycée Ibnou Mandour</h3>
        <p>
          {l
            ? "Baccalauréat sciences mathématiques B, Casablanca"
            : "Baccalaureate in Mathematical Sciences B, Casablanca"}
        </p>
      </div>
    </div>
  );
}
function Resume({ dialog }) {
  const l = useLang();
  return (
    <dialog ref={dialog} aria-label="CV">
      <div className="row sticky">
        <h3>Adam Fartout</h3>
        <button
          onClick={() => dialog.current.close()}
          aria-label={l ? "Fermer" : "Close"}
        >
          <X />
        </button>
      </div>
      <p>{email} · Casablanca</p>
      <a
        className="btn"
        href={asset(l ? "resume.pdf" : "resume-en.pdf")}
        download
      >
        {l ? "Télécharger le CV" : "Download résumé"} <Download />
      </a>
      <details open>
        <summary>{l ? "Expérience" : "Experience"}</summary>
        <Timeline />
      </details>
      <details>
        <summary>{l ? "Formation" : "Education"}</summary>
        <Education />
      </details>
      <details>
        <summary>{l ? "Projets" : "Projects"}</summary>
        {projects.map((p) => (
          <div key={p.slug}>
            <a href={p.repo} target="_blank" rel="noreferrer">
              {p.name} ↗
            </a>
            <p>{p.summary[l]}</p>
          </div>
        ))}
      </details>
      <details>
        <summary>{l ? "Compétences" : "Skills"}</summary>
        {skills.map((g) => (
          <p key={g[0]}>
            {g[l]} · {g[2].join(", ")}
          </p>
        ))}
      </details>
    </dialog>
  );
}
function Gallery() {
  const l = useLang(),
    [index, set] = useState(0);
  const [en, fr, Icon] = [
    ["Volleyball", "Volley-ball", Volleyball],
    ["Basketball", "Basket-ball", Trophy],
    ["Chess", "Échecs", ChessKnight],
    ["Billiards", "Billard", Table2],
  ][index];
  return (
    <div className={"poster poster" + index}>
      <small>ENSA Al Hoceima • Olympics S02</small>
      <div className="art" aria-live="polite">
        <Icon strokeWidth={1} />
        <strong>{l ? fr : en}</strong>
      </div>
      <div className="row">
        <span>0{index + 1} / 04</span>
        <div className="controls">
          <button
            aria-label={l ? "Précédent" : "Previous"}
            onClick={() => set((index + 3) % 4)}
          >
            <ChevronLeft />
          </button>
          <button
            aria-label={l ? "Suivant" : "Next"}
            onClick={() => set((index + 1) % 4)}
          >
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}
function Contact() {
  const l = useLang(),
    [copied, set] = useState(false),
    [showMap, show] = useState(false);
  function send(e) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const text = encodeURIComponent(
      d.get("message") + "\n\n" + d.get("name") + " · " + d.get("email"),
    );
    const subject = encodeURIComponent("Portfolio · " + d.get("name"));
    window.location.href =
      e.nativeEvent.submitter?.value === "wa"
        ? "https://wa.me/212696215160?text=" + text
        : "mailto:" + email + "?subject=" + subject + "&body=" + text;
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      set(true);
      setTimeout(() => set(false), 2000);
    } catch {
      window.location.href = "mailto:" + email;
    }
  }
  return (
    <section className="split" id="contact">
      <div>
        <Heading n="08" title={l ? "Contact" : "Get in touch"} />
        <p>
          {l
            ? "Une proposition de stage, une idée de projet ou une question ?"
            : "Have an internship opportunity, a project idea or a question?"}
        </p>
        <div className="address">
          <a href={"mailto:" + email}>{email}</a>
          <button aria-label={l ? "Copier" : "Copy"} onClick={copy}>
            {copied ? <Check /> : <Copy />}
          </button>
        </div>
        <div className="social">
          {socials.map(([name, url, Icon]) => (
            <a
              key={name}
              aria-label={name}
              target="_blank"
              rel="noreferrer"
              href={url}
            >
              <Icon />
            </a>
          ))}
        </div>
        <button
          className="location"
          onClick={() => show(!showMap)}
          aria-expanded={showMap}
        >
          <MapPin /> Casablanca, {l ? "Maroc" : "Morocco"} {showMap ? "−" : "+"}
        </button>
        {showMap && <Map />}
      </div>
      <form onSubmit={send}>
        <label>
          {l ? "Nom" : "Name"}
          <input required maxLength={70} autoComplete="name" name="name" />
        </label>
        <label>
          Email
          <input
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            name="email"
          />
        </label>
        <label>
          Message
          <textarea name="message" required maxLength={800} rows={4} />
        </label>
        <div className="actions">
          <button className="btn" type="submit" value="email">
            Email <ArrowUpRight />
          </button>
          <button className="btn outline" type="submit" value="wa">
            WhatsApp <FaWhatsapp />
          </button>
        </div>
        <p className="hint">
          {l
            ? "Le message s’ouvre dans l’application choisie. Confirme l’envoi depuis celle-ci."
            : "Review and send your message in the app you choose."}
        </p>
      </form>
    </section>
  );
}
export default function Home() {
  const l = useLang(),
    t = (en, fr) => (l ? fr : en),
    dialog = useRef(null);
  const [pause, stop] = useState(false);
  return (
    <main id="main">
      <CustomCursor />
      <div className="intro" aria-hidden="true">
        <Mark />
      </div>
      <div className="wrap">
        <div id="hero">
          <div className="heroGrid">
            <div className="lead">
              <small className="available">
                <i />
                {t(
                  "Open to internship inquiries",
                  "Propositions de stage bienvenues",
                )}
              </small>
              <h1>
                Adam
                <br />
                Fartout<span>.</span>
              </h1>
              <p>
                {t("Engineering student in", "Élève ingénieur en")}{" "}
                <strong>
                  {t(
                    "Digital Transformation & AI",
                    "transformation digitale et IA",
                  )}
                </strong>{" "}
                {t("at ENSA Al Hoceima.", "à l’ENSA Al Hoceima.")}
              </p>
              <div className="actions">
                <a className="btn" href="#projects">
                  {t("View projects", "Mes projets")} <ArrowDown />
                </a>
                <a
                  className="btn outline"
                  href={asset(l ? "resume.pdf" : "resume-en.pdf")}
                  download
                >
                  {t("Résumé", "Mon CV")} <Download />
                </a>
              </div>
            </div>
            <Hero3D paused={pause} />
          </div>
          <div className="heroFoot">
            <a href="#about">
              <ArrowDown />
              {t("Scroll to explore", "Découvrir")}
            </a>
            <span>
              <MapPin />
              Casablanca, {t("Morocco", "Maroc")}
            </span>
            <button
              className="motion"
              aria-label={pause ? t("Play", "Lire") : t("Pause", "Pause")}
              onClick={() => stop(!pause)}
            >
              {pause ? <Play /> : <Pause />}
            </button>
          </div>
        </div>
        <Resume dialog={dialog} />
        <section id="about" className="split">
          <div>
            <Heading n="01" title={t("About me", "Mon profil")} />
            <Stats />
          </div>
          <div>
            <p className="large">
              {t(
                "I build software that helps people make sense of data, from a single film search to thousands of sensor readings.",
                "Je développe des logiciels qui rendent les données plus faciles à comprendre, de la recherche d’un film à l’analyse de mesures industrielles.",
              )}
            </p>
            <p>
              {t(
                "I grew up in Casablanca and now study in Al Hoceima. I’m interested in how data moves from a device to a database and how a local AI model can turn those readings into useful answers.",
                "Originaire de Casablanca, j’étudie à Al Hoceima. Je m’intéresse au chemin des données, du capteur à la base de données, et à la façon dont un modèle d’IA local peut les interpréter.",
              )}
            </p>
            <button
              className="textLink"
              onClick={() => dialog.current.showModal()}
            >
              {t("Explore my résumé", "Consulter mon CV")} <ArrowUpRight />
            </button>
          </div>
        </section>
        <section id="projects">
          <Heading
            n="02"
            title={t("Selected projects", "Projets sélectionnés")}
          />
          <Projects />
        </section>
        <section id="experience" className="split">
          <Heading n="03" title={t("Experience", "Expérience")} />
          <Timeline />
        </section>
        <section id="skills">
          <Heading n="04" title={t("Technical skills", "Compétences")} />
          <div className="skillGrid">
            {skills.map((g) => (
              <div className="skill" key={g[0]}>
                <h3>{g[l]}</h3>
                <div className="tags">
                  {g[2].map((a) => (
                    <span key={a}>{a}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
        <section id="education" className="split">
          <Heading n="05" title={t("Education", "Formation")} />
          <Education />
        </section>
        <section id="beyond" className="split">
          <div>
            <Heading n="06" title={t("Beyond code", "Vie associative")} />
            <h3>Olympics Season 2</h3>
            <p>
              {t(
                "I helped organize the second edition of the Olympics at ENSA Al Hoceima. Students competed on the volleyball and basketball courts, at chessboards and around the billiard tables.",
                "J’ai participé à l’organisation de la deuxième édition des Olympics à l’ENSA Al Hoceima. Les étudiants se sont affrontés au volley-ball, au basket-ball, aux échecs et au billard.",
              )}
            </p>
            <p>
              {t(
                "Away from the organizing team, I play volleyball, go hiking and follow PC hardware.",
                "En dehors de l’organisation, je pratique le volley-ball et la randonnée et je suis l’actualité du matériel informatique.",
              )}
            </p>
            <a
              className="textLink"
              target="_blank"
              rel="noreferrer"
              href={linkedin + "recent-activity/all/"}
            >
              {t("Photos on LinkedIn", "Photos sur LinkedIn")} <ArrowUpRight />
            </a>
          </div>
          <Gallery />
        </section>
        <section id="ask" className="split">
          <div>
            <Heading n="07" title="Ask Adam AI" />
            <p>
              {t(
                "Ask a question in English or French. A local classifier looks up answers in my résumé and project notes. Your questions stay in this browser.",
                "Pose une question en français ou en anglais. Un classificateur local retrouve les réponses dans mon CV et mes fiches projets. Tes questions restent dans ton navigateur.",
              )}
            </p>
          </div>
          <Assistant key={l} />
        </section>
        <Contact />
      </div>
    </main>
  );
}
