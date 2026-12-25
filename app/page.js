"use client";
import { useCallback, useState, useRef, useEffect } from "react";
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
} from "lucide-react";
import { FaLinkedin, FaInstagram, FaGithub, FaWhatsapp } from "react-icons/fa";
import {
  cvDownload,
  roles,
  skills,
  certificate,
  projects,
  email,
  github,
  linkedin,
} from "./data";
import { useLang } from "./components/Navbar";
import Projects from "./components/ProjectHoverReveal";
import CustomCursor from "./components/CustomCursor";
import Assistant from "./components/Assistant";
import SkillTree from "./game/SkillTree";
import Hero from "./components/Hero";
import Story from "./components/Story";
import { motion } from "framer-motion";
import {
  SiPython,
  SiC,
  SiPhp,
  SiMysql,
  SiFlask,
  SiLaravel,
  SiDocker,
  SiGit,
  SiStreamlit,
  SiGrafana,
  SiMqtt,
  SiHtml5,
  SiCss,
  SiOllama,
} from "react-icons/si";
import { FaJava, FaEnvelope } from "react-icons/fa";
import { Code2 } from "lucide-react";
const icons = {
  Python: SiPython,
  C: SiC,
  PHP: SiPhp,
  MySQL: SiMysql,
  Java: FaJava,
  Flask: SiFlask,
  Laravel: SiLaravel,
  Docker: SiDocker,
  Git: SiGit,
  Streamlit: SiStreamlit,
  Grafana: SiGrafana,
  MQTT: SiMqtt,
  HTML: SiHtml5,
  CSS: SiCss,
  Ollama: SiOllama,
};
const Map = dynamic(() => import("./components/Map"), { ssr: false });
const socials = [
  ["GitHub", github, FaGithub],
  ["LinkedIn", linkedin, FaLinkedin],
  ["Email", "mailto:" + email, FaEnvelope],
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
    <dialog data-lenis-prevent="" ref={dialog} aria-label="CV">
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
      <a className="btn" {...cvDownload}>
        {l ? "Télécharger le CV" : "Download CV (French)"} <Download />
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
    [write, show] = useState(false);
  const bounds = useRef(null),
    city = useRef(null);
  const [loadMap, load] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          load(true);
          observer.disconnect();
        }
      },
      { rootMargin: "400px" },
    );
    observer.observe(city.current);
    return () => observer.disconnect();
  }, []);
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
      <div className="city" ref={city}>
        {loadMap && <Map />}
      </div>
      <div>
        <h2>
          {l ? "Créons" : "Let’s build"}
          <br />
          <em>{l ? "un projet ensemble." : "something great."}</em>
        </h2>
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
        <span className="location">
          <MapPin />
          Casablanca, {l ? "Maroc" : "Morocco"}
        </span>
        <div className="actions">
          <button className="btn" onClick={() => show(!write)}>
            {write
              ? l
                ? "Réseaux"
                : "Social links"
              : l
                ? "Écrire un message"
                : "Write a message"}{" "}
            <ArrowUpRight />
          </button>
        </div>
      </div>
      {!write ? (
        <div ref={bounds} className="orbit">
          {socials.map(([name, url, Icon], i) => (
            <motion.a
              href={url}
              key={name}
              aria-label={name}
              target="_blank"
              rel="noreferrer"
              drag
              dragMomentum={false}
              dragConstraints={bounds}
              dragElastic={0.12}
              style={{
                left: [17, 60, 42, 78, 28][i] + "%",
                top: [23, 9, 45, 60, 76][i] + "%",
              }}
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 215, damping: 16 }}
              whileHover={{ scale: 1.22, rotate: i % 2 ? 12 : -12 }}
              whileDrag={{ scale: 1.14 }}
            >
              <Icon />
            </motion.a>
          ))}
          <small>{l ? "Déplacer ou ouvrir" : "Drag or open"}</small>
        </div>
      ) : (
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
      )}
    </section>
  );
}
const Game = dynamic(() => import("./game/Game"), { ssr: false });
export default function Home() {
  const [destination, setDestination] = useState("hero");
  const recruiter = !["hero", "atlas"].includes(destination);
  const switchMode = useCallback((id) => {
    history.pushState(null, "", "#" + id);
    setDestination(id);
  }, []);
  useEffect(() => {
    const sync = () => setDestination(location.hash.slice(1) || "hero");
    const frame = requestAnimationFrame(sync);
    window.addEventListener("popstate", sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", sync);
    };
  }, []);
  useEffect(() => {
    if (destination === "hero") return;
    const frame = requestAnimationFrame(() =>
      document.getElementById(destination)?.scrollIntoView({ block: "start" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [destination]);
  return (
    <main id="main" className={recruiter ? "classic" : "journey"}>
      <Hero recruiter={recruiter} switchMode={switchMode} />
      {recruiter ? (
        <>
          <button className="returnCity" onClick={() => switchMode("atlas")}>
            ← Atlas Ride
          </button>
          <Classic />
        </>
      ) : (
        <div id="atlas">
          <Game exit={switchMode} />
        </div>
      )}
    </main>
  );
}
function Classic() {
  const l = useLang(),
    t = (en, fr) => (l ? fr : en),
    dialog = useRef(null);
  return (
    <>
      <CustomCursor />

      <div className="wrap">
        {" "}
        <Resume dialog={dialog} />
        <div className="sectionHold">
          <section id="about">
            <div>
              <Heading n="01" title={t("About me", "Mon profil")} />
            </div>
            <div>
              <p className="large">
                {l
                  ? "À l’ENSA Al Hoceima, j’étudie la "
                  : "At ENSA Al Hoceima, I study "}
                <strong>
                  {t(
                    "digital transformation and AI",
                    "transformation digitale et l’IA",
                  )}
                </strong>
                {t(
                  ". I build software that turns ",
                  ". Je crée des logiciels qui transforment les ",
                )}
                <em>{t("sensor readings", "mesures des capteurs")}</em>
                {t(
                  " into answers people can use.",
                  " en réponses utiles sur le terrain.",
                )}
              </p>
              <div className="actions">
                <a className="textLink" href="#experience">
                  {t("View experience", "Voir mon expérience")} ↓
                </a>{" "}
                <button
                  className="textLink"
                  onClick={() => dialog.current.showModal()}
                >
                  {t("Explore my résumé", "Consulter mon CV")} <ArrowUpRight />
                </button>
              </div>
              <Stats />
            </div>
          </section>
        </div>
        <div className="sectionHold">
          <Story />
        </div>
        <div className="sectionHold">
          <section id="projects">
            <Heading
              n="02"
              title={t("Featured projects", "Projets sélectionnés")}
            />
            <Projects />
          </section>
        </div>
        <div className="sectionHold">
          <section id="experience" className="split">
            <Heading n="03" title={t("Experience", "Expérience")} />
            <Timeline />
          </section>
        </div>
        <div className="sectionHold">
          <section id="skills">
            <Heading n="04" title={t("My arsenal", "Compétences")} />
            <SkillTree />
            <div className="skillGrid">
              {skills.map((g) => (
                <div className="skill" key={g[0]}>
                  <h3>{g[l]}</h3>
                  <div className="tech">
                    {g[2].map((a) => {
                      const Icon = icons[a] || Code2;
                      return (
                        <span key={a}>
                          <Icon />
                          {a}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
        <div className="sectionHold">
          <section id="education" className="split">
            <Heading n="05" title={t("Education", "Formation")} />
            <Education />
          </section>
        </div>
        <div className="sectionHold">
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
                {t("Photos on LinkedIn", "Photos sur LinkedIn")}{" "}
                <ArrowUpRight />
              </a>
            </div>
            <Gallery />
          </section>
        </div>
        <div className="sectionHold">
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
        </div>
        <div className="sectionHold">
          <Contact />
        </div>
      </div>
    </>
  );
}
