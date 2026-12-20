"use client";
import { useState } from "react";
import { ArrowUpRight, BrainCircuit, Globe2, Database } from "lucide-react";
import { projects } from "../data";
import { useLang } from "../components/Navbar";
import { branches } from "./places";
const symbols = [BrainCircuit, Globe2, Database];
export default function SkillTree() {
  const l = useLang(),
    [skill, choose] = useState("Python");
  return (
    <div className="tree">
      <strong>{l ? "Ingénierie" : "Engineering"}</strong>
      <div className="branches">
        {branches.map((branch, i) => {
          const Icon = symbols[i];
          return (
            <div key={branch[0]}>
              <Icon />
              <h4>{branch[l]}</h4>
              {branch[2].map((token) => (
                <button
                  key={token}
                  aria-pressed={token === skill}
                  onClick={() => choose(token)}
                >
                  {token}
                </button>
              ))}
            </div>
          );
        })}
      </div>
      <div className="matches" aria-live="polite">
        <small>
          {skill} · {l ? "Projets" : "Projects"}
        </small>
        {projects
          .filter((p) => p.stack.includes(skill))
          .map((p) => (
            <a key={p.slug} href={p.repo} target="_blank" rel="noreferrer">
              {p.name} <ArrowUpRight size={15} />
            </a>
          ))}
      </div>
    </div>
  );
}
