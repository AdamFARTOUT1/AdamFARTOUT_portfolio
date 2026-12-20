"use client";
import { useState } from "react";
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
    [active, set] = useState(0);
  return (
    <>
      <div className="filters">
        {categories.map((item, i) => (
          <button key={i} aria-pressed={active === i} onClick={() => set(i)}>
            {item[l]}
          </button>
        ))}
      </div>
      <div className="cards">
        {projects
          .filter((p) => !active || p.category === active)
          .map((p) => (
            <Link
              className="card"
              key={p.slug}
              href={"/projects/" + p.slug + "/"}
            >
              <Preview p={p} />
              <div className="info">
                <div className="row">
                  <h3>{p.name}</h3>
                  <ArrowUpRight />
                </div>
                <p>{p.summary[l]}</p>
                <div className="tags">
                  {p.stack.slice(0, 4).map((a) => (
                    <span key={a}>{a}</span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
      </div>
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
