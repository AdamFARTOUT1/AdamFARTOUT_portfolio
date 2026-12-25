import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useLang } from "../components/Navbar";

export const route = [
  [
    -1,
    9,
    "Adam Fartout",
    "Adam Fartout",
    "I study digital transformation and AI at ENSA Al Hoceima. I build tools that turn sensor data into answers.",
    "J’étudie la transformation digitale et l’IA à l’ENSA Al Hoceima. Je crée des outils pour interpréter les données de capteurs.",
    "My story",
    "Mon parcours",
  ],
  [
    0,
    0,
    "ENSA Al Hoceima",
    "ENSA Al Hoceima",
    "My engineering degree combines software, data and artificial intelligence. I started in 2023 and expect to graduate in 2028.",
    "Mon cursus d’ingénieur réunit logiciel, données et intelligence artificielle. Entré en 2023, je vise le diplôme en 2028.",
    "Visit campus",
    "Visiter le campus",
  ],
  [
    2,
    2,
    "N+ONE",
    "N+ONE",
    "I spent July and August 2026 on site at N+ONE Datacenters in Casablanca. On campus, I’ve also held two club leadership roles.",
    "J’ai passé juillet et août 2026 chez N+ONE Datacenters à Casablanca. J’ai aussi occupé deux postes au sein de clubs étudiants.",
    "View experience",
    "Voir mon expérience",
  ],
  [
    1,
    1,
    "Projects lab",
    "Laboratoire",
    "How do you ask a machine about its last shift? Our IoT assistant connects a local language model to sensor readings.",
    "Comment interroger une machine sur son dernier service ? Notre assistant IoT relie un modèle local aux données de capteurs.",
    "Explore projects",
    "Voir les projets",
  ],
  [
    -1,
    6,
    "Skill tree",
    "Compétences",
    "Follow a branch from Python and AI to web applications or the systems that store and deliver data.",
    "Explore les branches du développement web, de l’IA et des systèmes de données.",
    "Explore skills",
    "Voir les compétences",
  ],
  [
    0,
    10,
    "Trophy room",
    "Trophées",
    "My Google AI certificate lives here alongside the badges you collect as you explore the coast.",
    "Retrouve ma certification Google AI et les badges que tu gagnes en explorant la côte.",
    "View trophies",
    "Voir les trophées",
  ],
  [
    3,
    3,
    "Sports arena",
    "Arène sportive",
    "I helped organize Olympics Season 2 at ENSAH. Volleyball is my game. Can you beat me on the court?",
    "J’ai participé à l’organisation des Olympics Season 2 à l’ENSAH. Mon sport, c’est le volley. On joue ?",
    "Play volleyball",
    "Jouer au volley",
  ],
  [
    4,
    4,
    "Ask Adam AI",
    "Ask Adam AI",
    "Ask about my projects or my background in English or French. The guide runs locally in your browser.",
    "Pose tes questions sur mon parcours et mes projets en français ou en anglais. Le guide fonctionne dans ton navigateur.",
    "Ask a question",
    "Poser une question",
  ],
  [
    5,
    5,
    "Get in touch",
    "Contact",
    "You’ve reached the coast. Have a project in mind or an opportunity you’d like to discuss?",
    "Tu as atteint la côte. Un projet en tête ou une opportunité à partager ?",
    "Contact me",
    "Me contacter",
  ],
];
export default function Tour({ step, jump, open, exit }) {
  const l = useLang(),
    item = route[step];
  return (
    <aside className="tour">
      <div className="chapter" key={step} aria-live="polite">
        <small>
          {step % 2 === 0 ? "← " : ""}
          {l ? "ÉTAPE" : "STOP"} 0{step + 1} / 09 {step % 2 ? " →" : ""}
        </small>
        <h2>{item[2 + l]}</h2>
        <p>{item[4 + l]}</p>
        <button onClick={() => open(item[1])}>
          {item[6 + l]} <ArrowUpRight size={17} />
        </button>
      </div>
      <div className="route">
        <button
          disabled={!step}
          aria-label={l ? "Précédent" : "Previous"}
          onClick={() => jump(step - 1)}
        >
          <ChevronLeft />
        </button>
        {route.map((r, i) => (
          <button
            key={i}
            title={r[2 + l]}
            aria-label={r[2 + l]}
            aria-current={step === i ? "step" : undefined}
            onClick={() => jump(i)}
          />
        ))}
        <button
          disabled={step === 8}
          aria-label={l ? "Suivant" : "Next"}
          onClick={() => jump(step + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <button className="quickRead" onClick={() => exit("about")}>
        {l ? "Mode recruteur" : "Recruiter mode"} ↗
      </button>
    </aside>
  );
}
