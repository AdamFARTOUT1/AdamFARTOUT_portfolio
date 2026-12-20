"use client";
import { useState } from "react";
import { motion, AnimatePresence, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  ArrowRight,
  Activity,
  Languages,
  Disc3,
} from "lucide-react";
import { useLang } from "./Navbar";
import { asset, projects } from "../data";
const categories = [
  ["All", "Tous"],
  ["AI & IoT", "IA et IoT"],
  ["Web", "Web"],
  ["Software", "Logiciels"],
];
function Preview({ p }) {
  const Icon =
    p.category === 1 ? Activity : p.category === 2 ? Languages : Disc3;
  return (
    <div className={"preview " + p.slug}>
      {p.image ? (
        <Image src={asset(p.image)} alt={p.name} width={540} height={540} />
      ) : (
        <div className="diagram" aria-hidden="true">
          <Icon strokeWidth={1} />
          {p.category === 1 ? (
            <div className="signal">
              {Array.from({ length: 60 }, (_, i) => (
                <i
                  key={i}
                  style={{
                    height:
                      15 +
                      75 * Math.abs(Math.sin(i * 0.21) * Math.cos(i * 0.39)) +
                      "%",
                  }}
                />
              ))}
            </div>
          ) : p.category === 2 ? (
            <strong>
              Bonjour <span>→</span> Hello
            </strong>
          ) : (
            <strong>♪ &nbsp; 02:36 ━━●──── 04:10</strong>
          )}
        </div>
      )}
    </div>
  );
}
export default function Projects() {
  const l = useLang(),
    [active, set] = useState(0),
    [preview, show] = useState(null);
  const x = useSpring(0, { stiffness: 350, damping: 34 }),
    y = useSpring(0, { stiffness: 350, damping: 34 });
  function follow(e, p) {
    if (
      e.pointerType !== "mouse" ||
      innerWidth < 900 ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const title = e.currentTarget.querySelector("h3").getBoundingClientRect();
    const left = Math.min(
      innerWidth - 340,
      title.right + 10 + e.clientX * 0.045,
    );
    const top = Math.max(15, Math.min(innerHeight - 220, e.clientY - 84));
    if (preview === null) {
      x.jump(left);
      y.jump(top);
    } else {
      x.set(left);
      y.set(top);
    }
    show(p);
  }
  return (
    <>
      <div className="filters">
        {categories.map((item, i) => (
          <button key={i} aria-pressed={active === i} onClick={() => set(i)}>
            {item[l]}
          </button>
        ))}
      </div>
      <div className="projectRows" onPointerLeave={() => show(null)}>
        <AnimatePresence initial={false} mode="popLayout">
          {projects.map(
            (p, i) =>
              (!active || p.category === active) && (
                <motion.div
                  layout="position"
                  key={p.slug}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{ duration: 0.24 }}
                >
                  <Link
                    href={"/projects/" + p.slug + "/"}
                    className="projectLink"
                    onPointerMove={(e) => follow(e, p)}
                    onPointerLeave={() => show(null)}
                    onClick={() => show(null)}
                  >
                    <small>0{i + 1}</small>
                    <div>
                      <h3>{p.name}</h3>
                      <p>{p.summary[l]}</p>
                    </div>
                    <div className="tags">
                      {p.stack.slice(0, 4).map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                    <ArrowUpRight />
                    <div className="mobilePreview">
                      <Preview p={p} />
                    </div>
                  </Link>
                </motion.div>
              ),
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence>
        {preview && (
          <motion.div
            aria-hidden="true"
            className="floatingPreview"
            style={{ x, y }}
            initial={{ scale: 0.7, opacity: 0, rotate: -5 }}
            animate={{ scale: 1, opacity: 1, rotate: 3 }}
            exit={{ scale: 0.7, opacity: 0 }}
          >
            <Preview p={preview} />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
export function CaseStudy({ slug }) {
  const l = useLang(),
    index = projects.findIndex((p) => p.slug === slug),
    p = projects[index],
    next = projects[(index + 1) % projects.length];
  return (
    <main id="main" className="wrap study">
      <Link href="/#projects">← {l ? "Projets" : "Projects"}</Link>
      <div className="split">
        <div>
          <small>{categories[p.category][l]}</small>
          <h1>{p.name}</h1>
          <p>{p.summary[l]}</p>
          <a className="btn" href={p.repo} target="_blank" rel="noreferrer">
            GitHub <ArrowUpRight />
          </a>
        </div>
        <Preview p={p} />
      </div>
      <article>
        <h2>{l ? "Défi" : "Challenge"}</h2>
        <p>{p.challenge[l]}</p>
        <h2>Architecture</h2>
        <div className="flow">
          {p.flow.map((part, i) => (
            <span key={part}>
              {i > 0 && <ArrowRight />}
              {part}
            </span>
          ))}
        </div>
        <h2>{l ? "Mise en œuvre" : "Implementation"}</h2>
        <p>{p.solution[l]}</p>
        <div className="tags">
          {p.stack.map((a) => (
            <span key={a}>{a}</span>
          ))}
        </div>
        <Link className="next" href={"/projects/" + next.slug + "/"}>
          {l ? "Projet suivant" : "Next project"} · {next.name} →
        </Link>
      </article>
    </main>
  );
}
