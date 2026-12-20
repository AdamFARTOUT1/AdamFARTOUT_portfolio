"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import {
  X,
  Volume2,
  VolumeX,
  Trophy,
  Terminal,
  Network,
  MapPin,
  Check,
  ArrowUpRight,
} from "lucide-react";
import { useLang } from "../components/Navbar";
import Assistant from "../components/Assistant";
import {
  asset,
  projects,
  email,
  linkedin,
  github,
  roles,
  certificate,
} from "../data";
import { places } from "./places";
import SkillTree from "./SkillTree";
import Volley from "./Volley";
import { city } from "./city";

const badges = [
  ["First steps", "Premiers pas"],
  ["Atlas explorer", "Explorateur de l’Atlas"],
  ["Court champion", "Champion du terrain"],
  ["Hidden frequency", "Fréquence cachée"],
  ["Night owl", "Oiseau de nuit"],
];
function Console({ open, award }) {
  const l = useLang(),
    [lines, log] = useState([]),
    [value, type] = useState("");
  const commands = {
    education: 0,
    projects: 1,
    experience: 2,
    arena: 3,
    ai: 4,
    contact: 5,
    skills: 6,
  };
  function run(e) {
    e.preventDefault();
    const cmd = value.trim().toLowerCase();
    type("");
    if (!cmd) return;
    if (Object.hasOwn(commands, cmd)) {
      open(commands[cmd]);
      return;
    }
    if (cmd === "clear") {
      log([]);
      return;
    }
    const answer =
      cmd === "help"
        ? "whoami · " + Object.keys(commands).join(" · ") + " · clear"
        : cmd === "whoami"
          ? l
            ? "Adam Fartout · Élève ingénieur à l’ENSAH"
            : "Adam Fartout · Engineering student at ENSAH"
          : cmd === "212"
            ? "✦ +212 · Morocco · المغرب"
            : l
              ? "Commande inconnue. Essaie help."
              : "Unknown command. Try help.";
    if (cmd === "212") award("frequency");
    log((old) => [...old.slice(-3), [cmd, answer]]);
  }
  return (
    <div className="console">
      <p>
        AF://atlas ·{" "}
        {l
          ? "Tape help pour découvrir les commandes."
          : "Type help to list commands."}
      </p>
      {lines.map(([q, a], i) => (
        <div key={i}>
          <b>$ {q}</b>
          <p>{a}</p>
        </div>
      ))}
      <form onSubmit={run}>
        <input
          maxLength={72}
          value={value}
          onChange={(e) => type(e.target.value)}
          aria-label="Command"
          placeholder="whoami"
          autoComplete="off"
        />
        <button>↵</button>
      </form>
    </div>
  );
}
function Place({ id, open, go, win }) {
  const l = useLang(),
    t = (en, fr) => (l ? fr : en);
  if (id === 0)
    return (
      <>
        <p>
          {t(
            "Digital Transformation & AI · ENSA Al Hoceima, 2023–2028 (expected).",
            "Transformation digitale et IA · ENSA Al Hoceima, 2023–2028 (prévu).",
          )}
        </p>
        <a href={certificate} target="_blank" rel="noreferrer">
          Google AI · {t("Verify certificate", "Vérifier le certificat")} ↗
        </a>
        <button onClick={() => open(6)}>
          <Network />
          {t("Skill tree", "Arbre des compétences")}
        </button>
      </>
    );
  if (id === 1)
    return (
      <>
        {projects.map((p) => (
          <a
            key={p.slug}
            href={asset("projects/" + p.slug + "/")}
            target="_blank"
            rel="noreferrer"
          >
            <span>
              {p.name}
              <small>{p.stack.slice(0, 3).join(" · ")}</small>
            </span>
            <ArrowUpRight />
          </a>
        ))}
      </>
    );
  if (id === 2)
    return (
      <>
        {roles.map((r) => (
          <p key={r.org}>
            <small>{r.period[l]}</small>
            <strong>{r.org}</strong> · {r.title[l]}
            <br />
            {r.detail?.[l]}
          </p>
        ))}
      </>
    );
  if (id === 3)
    return (
      <>
        <p>
          {t(
            "I helped organize Olympics Season 2 at ENSA Al Hoceima.",
            "J’ai participé à l’organisation des Olympics Season 2 à l’ENSA Al Hoceima.",
          )}
        </p>
        <Volley win={win} />
      </>
    );
  if (id === 4)
    return (
      <>
        <p>
          {t(
            "My IoT team connected a local model to factory sensor data. This portfolio guide uses local text matching. Ask about the project below.",
            "Notre équipe IoT a relié un modèle local aux mesures des machines. Ce guide utilise une recherche locale. Pose une question sur le projet.",
          )}
        </p>
        <div
          onClick={(e) => {
            const anchor = e.target.closest('a[href^="#"]');
            if (anchor) {
              e.preventDefault();
              go(anchor.hash);
            }
          }}
        >
          <Assistant />
        </div>
      </>
    );
  return (
    <>
      <a href={"mailto:" + email}>{email}</a>
      <a href={linkedin} target="_blank" rel="noreferrer">
        LinkedIn ↗
      </a>
      <a href={github} target="_blank" rel="noreferrer">
        GitHub ↗
      </a>
      <a href={asset(l ? "resume.pdf" : "resume-en.pdf")} download>
        {t("Download résumé", "Télécharger le CV")} ↓
      </a>
    </>
  );
}
function CityView({ open, paused }) {
  const l = useLang(),
    host = useRef(null),
    labels = useRef([]),
    controls = useRef({ axis: [0, 0] });
  const [near, nearby] = useState(-1),
    [offline, fallback] = useState(false);
  useEffect(() => {
    controls.current.paused = paused;
  }, [paused]);
  useEffect(() => {
    const c = controls.current;
    c.open = open;
    c.near = nearby;
    let dispose;
    const screen = matchMedia("(max-aspect-ratio: 9/10)");
    function mount() {
      dispose?.();
      nearby(-1);
      try {
        dispose = city(
          host.current,
          labels.current,
          c,
          screen.matches,
          matchMedia("(prefers-reduced-motion: reduce)").matches,
        );
      } catch {
        fallback(true);
      }
    }
    const id = requestAnimationFrame(mount);
    screen.addEventListener("change", mount);
    return () => {
      cancelAnimationFrame(id);
      screen.removeEventListener("change", mount);
      dispose?.();
    };
  }, [open]);
  function steer(e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const b = e.currentTarget.getBoundingClientRect(),
      dx = e.clientX - b.x - b.width / 2,
      dz = e.clientY - b.y - b.height / 2;
    const n = Math.max(24, Math.hypot(dx, dz));
    controls.current.axis = [dx / n, dz / n];
    e.currentTarget.firstChild.style.translate =
      (dx / n) * 23 + "px " + (dz / n) * 23 + "px";
  }
  return (
    <div className={"cityView " + (offline ? "offline" : "")}>
      <div className="world" ref={host} />
      {offline && (
        <p>
          {l
            ? "WebGL indisponible. Choisis une destination."
            : "WebGL unavailable. Choose a destination."}
        </p>
      )}
      {places.map((place, i) => (
        <button
          ref={(el) => {
            labels.current[i] = el;
          }}
          className={"pin " + (i === near ? "near" : "")}
          key={i}
          onClick={(e) => {
            e.currentTarget.blur();
            if (offline || !controls.current.travel || i === near) open(i);
            else controls.current.travel(i);
          }}
        >
          <MapPin size={13} />
          {place[l]}
        </button>
      ))}
      {!offline && (
        <>
          <div
            className="joystick"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              steer(e);
            }}
            onPointerMove={steer}
            onLostPointerCapture={(e) => {
              controls.current.axis = [0, 0];
              e.currentTarget.firstChild.style.translate = "0 0";
            }}
          >
            <i />
          </div>
          {near >= 0 && (
            <button className="interact" onClick={() => open(near)}>
              E · {places[near][l]}
            </button>
          )}
        </>
      )}
    </div>
  );
}
export default function Game({ exit }) {
  const l = useLang(),
    t = (en, fr) => (l ? fr : en);
  const modal = useRef(null),
    audio = useRef(null),
    closePanel = useRef(null);
  const [panel, set] = useState(null),
    [sound, enable] = useState(false),
    [visited, save] = useState(() => {
      try {
        const items = JSON.parse(localStorage.atlas || "[]");
        return Array.isArray(items) ? items : [];
      } catch {
        return [];
      }
    });
  const total = places.filter((_, i) => visited.includes(i)).length;
  const flags = [
    total > 0,
    total === 6,
    visited.includes("win"),
    visited.includes("frequency"),
    visited.includes("moon"),
  ];
  const titles = [
    ...places.map((p) => p[l]),
    t("Skill tree", "Compétences"),
    "Terminal",
    t("Achievements", "Succès"),
  ];
  const award = useCallback(
    (i) => save((old) => (old.includes(i) ? old : [...old, i])),
    [],
  );
  const win = useCallback(() => award("win"), [award]);
  const ping = useCallback(() => {
    const ctx = audio.current;
    if (!ctx || ctx.state !== "running") return;
    for (let i = 0; i < 3; i++) {
      const note = ctx.createOscillator(),
        gain = ctx.createGain(),
        start = ctx.currentTime + i * 0.068;
      note.frequency.value = [392, 587, 784][i];
      gain.gain.setValueAtTime(0.052, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.3);
      note.connect(gain).connect(ctx.destination);
      note.start(start);
      note.stop(start + 0.31);
    }
  }, []);
  const open = useCallback(
    (i) => {
      set(i);
      if (i < 6) award(i);
      ping();
    },
    [award, ping],
  );
  useEffect(() => {
    const dialog = modal.current;
    dialog.showModal();
    return () => {
      dialog.close();
      audio.current?.close();
    };
  }, []);
  useEffect(() => {
    try {
      localStorage.atlas = JSON.stringify(visited);
    } catch {}
  }, [visited]);
  useEffect(() => {
    if (panel === 3)
      modal.current
        .querySelector(".volley canvas")
        ?.focus({ preventScroll: true });
    else if (panel !== null) closePanel.current?.focus();
  }, [panel]);
  const go = (hash) => {
    exit();
    requestAnimationFrame(() => document.querySelector(hash)?.scrollIntoView());
  };
  async function toggle() {
    if (!audio.current) audio.current = new AudioContext();
    if (sound) await audio.current.suspend();
    else {
      await audio.current.resume();
      ping();
    }
    enable(!sound);
  }
  const back = () => (panel === null ? exit() : set(null));
  return (
    <dialog
      ref={modal}
      className="atlas"
      aria-label="Atlas City"
      data-lenis-prevent=""
      onCancel={(e) => {
        e.preventDefault();
        back();
      }}
    >
      <div className="gameBase" inert={panel !== null}>
        <CityView open={open} paused={panel !== null} />
        <div className="hud">
          <div>
            <small>AF / 01</small>
            <strong>Atlas City</strong>
          </div>
          <button
            className="tracker"
            aria-label={titles[8] + " " + total + "/6"}
            onClick={() => open(8)}
          >
            <Trophy />
            <span>{total} / 6</span>
          </button>
          <button
            aria-label={t("Sound", "Son")}
            aria-pressed={sound}
            onClick={toggle}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button onClick={exit} aria-label={t("Exit game", "Quitter le jeu")}>
            <X />
          </button>
        </div>
        <button
          className="moonEgg"
          aria-label={t("Moon", "Lune")}
          onClick={() => {
            award("moon");
            open(8);
          }}
        >
          ☾
        </button>
        <div className="gameBar">
          <p>
            {t(
              "WASD / arrows to move · E to enter · Or select a destination",
              "ZQSD / flèches · E pour entrer · Ou choisir une destination",
            )}
          </p>
          <button onClick={() => open(6)}>
            <Network />
            {titles[6]}
          </button>
          <button onClick={() => open(7)}>
            <Terminal />
            Terminal
          </button>
        </div>
      </div>
      {panel !== null && (
        <div
          className="veil"
          onClick={(e) => {
            if (e.target === e.currentTarget) set(null);
          }}
        >
          <div
            className="place"
            key={panel}
            role="dialog"
            aria-modal="true"
            aria-label={titles[panel]}
          >
            <div className="panelTop">
              <small>Atlas City / 0{panel + 1}</small>
              <button
                ref={closePanel}
                aria-label={t("Back to city", "Retour en ville")}
                onClick={() => set(null)}
              >
                <X />
              </button>
            </div>
            <h2>{titles[panel]}</h2>
            {panel < 6 ? (
              <Place id={panel} open={open} go={go} win={win} />
            ) : panel === 6 ? (
              <SkillTree />
            ) : panel === 7 ? (
              <Console open={open} award={award} />
            ) : (
              <>
                <p>
                  {total}/6 {t("destinations visited", "lieux visités")} ·{" "}
                  {flags.filter(Boolean).length}/5 {titles[8]}
                </p>
                <div className="badges">
                  {badges.map((b, i) => (
                    <div key={i} className={flags[i] ? "earned" : ""}>
                      {flags[i] ? <Check /> : <Trophy />}
                      {b[l]}
                      <small>
                        {
                          [
                            t("Enter a location", "Entrer dans un lieu"),
                            t("Visit all six", "Visiter les six lieux"),
                            t("Win at volleyball", "Gagner au volley"),
                            t(
                              "Try Morocco’s calling code in Terminal",
                              "Essayer l’indicatif du Maroc dans le terminal",
                            ),
                            t("Find the moon", "Trouver la lune"),
                          ][i]
                        }
                      </small>
                    </div>
                  ))}
                </div>
                {places.map((p, i) => (
                  <button key={i} onClick={() => open(i)}>
                    {p[l]} {visited.includes(i) ? <Check /> : <MapPin />}
                  </button>
                ))}
              </>
            )}
            {panel < 6 && (
              <button
                className="leaveGame"
                onClick={() => go("#" + places[panel][2])}
              >
                {t("View in portfolio", "Voir dans le portfolio")}{" "}
                <ArrowUpRight />
              </button>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
