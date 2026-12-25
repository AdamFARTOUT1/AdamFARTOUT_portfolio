export const asset = (path) =>
  (process.env.NEXT_PUBLIC_BASE_PATH || "") + "/" + path;
export const cvDownload = {
  href: asset("resume.pdf?v=tdia"),
  download: "CV-Adam-Fartout-TDIA.pdf",
};
export const email = "adamfartout1@gmail.com";
export const github = "https://github.com/AdamFARTOUT1";
export const linkedin = "https://www.linkedin.com/in/adam-fartout-4042972b0/";
export const certificate =
  "https://www.coursera.org/account/accomplishments/professional-cert/certificate/LHBLIGLQSDX7";
export const roles = [
  {
    title: ["Treasurer", "Trésorier"],
    org: "Club Sport et Loisirs ENSA Al Hoceima",
    period: ["Sep 2026 — Present", "Sept. 2026 — Aujourd’hui"],
  },
  {
    title: ["Intern", "Stagiaire"],
    org: "N+ONE Datacenters",
    period: ["Jul — Aug 2026", "Juil. — Août 2026"],
    detail: [
      "Full-time, on site in the Casablanca area for two months.",
      "Deux mois à temps plein, sur site dans la région de Casablanca.",
    ],
  },
  {
    title: ["Vice President", "Vice-président"],
    org: "CCT ENSAH",
    period: ["Oct 2025 — Jun 2026", "Oct. 2025 — Juin 2026"],
  },
];
export const skills = [
  [
    "Languages",
    "Langages",
    ["Python", "Java", "C", "PHP", "SQL", "HTML", "CSS"],
  ],
  [
    "AI & data",
    "IA et données",
    ["RAG", "Ollama", "Text-to-SQL", "TimescaleDB", "MySQL"],
  ],
  [
    "Web & infrastructure",
    "Web et infrastructure",
    ["Flask", "Laravel", "Streamlit", "Docker", "Git", "MQTT", "Grafana"],
  ],
  ["Methods", "Méthodes", ["Scrum", "Agile", "OOP"]],
];
export const projects = [
  {
    slug: "iot-assistant",
    name: "IoT Operations Assistant",
    category: 1,
    repo: "https://github.com/hibaaa11/iot-assistant",
    stack: [
      "Python",
      "MQTT",
      "TimescaleDB",
      "Streamlit",
      "Ollama",
      "RAG",
      "Grafana",
      "Docker",
    ],
    summary: [
      "An operator can ask a question about a machine in plain language and get an answer from its sensor history.",
      "Un opérateur peut interroger l’historique des capteurs d’une machine en langage naturel.",
    ],
    challenge: [
      "“Which machine ran hottest yesterday?” needs measured values. “What does a vibration alert mean?” needs documentation. A single chat interface has to distinguish the two.",
      "« Quelle machine a le plus chauffé hier ? » exige des mesures. « Que signifie une alerte de vibration ? » exige de la documentation. L’assistant doit distinguer ces deux demandes.",
    ],
    flow: ["MQTT", "TimescaleDB", "Text-to-SQL / RAG", "Streamlit"],
    solution: [
      "Our team connected MQTT readings to TimescaleDB. A local model translates measurement questions into SQL and retrieves relevant passages for questions about the equipment. The dashboard distinguishes simulated data from physical sensor readings.",
      "Notre équipe a relié les mesures MQTT à TimescaleDB. Un modèle local traduit les questions sur les mesures en SQL et recherche les passages pertinents dans la documentation technique. Le tableau de bord distingue les données simulées de celles des capteurs physiques.",
    ],
  },
  {
    slug: "pfe-scheduler",
    name: "PFE Scheduler",
    category: 2,
    repo: github + "/PFE_Scheduler",
    image: "pfe-scheduler.png",
    stack: ["Laravel", "MySQL", "PHP", "Scrum"],
    summary: [
      "A web application for scheduling tasks and following the progress of a final-year project.",
      "Une application web pour planifier les tâches et suivre l’avancement d’un projet de fin d’études.",
    ],
    challenge: [
      "Teams need to see how individual tasks fit into a shared project schedule.",
      "Chaque membre de l’équipe doit pouvoir situer ses tâches dans le calendrier du projet.",
    ],
    flow: ["Laravel", "PHP", "MySQL"],
    solution: [
      "I modelled the relationships between tasks in MySQL and implemented scheduling logic in Laravel. Two-week Scrum sprints gave us regular checkpoints to review the workflow.",
      "J’ai modélisé les relations entre tâches dans MySQL et développé la logique de planification avec Laravel. Des sprints Scrum de deux semaines ont rythmé les revues du projet.",
    ],
  },
  {
    slug: "music-mind-tracker",
    name: "Music Mind Tracker",
    category: 3,
    repo: github + "/music_mind_tracker",
    stack: ["Python", "MySQL", "SQL"],
    summary: [
      "A Python data layer for a personal music library, with artists, albums and song ratings.",
      "Une couche de données Python pour organiser les artistes, les albums et les notes d’une bibliothèque musicale.",
    ],
    challenge: [
      "A music catalogue needs to keep album and artist information consistent as new tracks are added.",
      "Dans un catalogue musical, les informations sur les albums et les artistes doivent rester cohérentes à chaque ajout de morceau.",
    ],
    flow: ["Python", "MySQL Connector", "MySQL"],
    solution: [
      "The current prototype uses linked tables for artists, albums and songs. Python routines create the schema, add songs with duration, genre and rating, and retrieve the catalogue.",
      "Le prototype actuel relie trois tables pour les artistes, les albums et les chansons. Les fonctions Python créent le schéma, ajoutent la durée, le genre et la note de chaque titre, puis lisent le catalogue.",
    ],
  },
  {
    slug: "translator",
    name: "Translator",
    category: 2,
    repo: github + "/Translator",
    stack: ["Flask", "Python", "Bootstrap", "googletrans"],
    summary: [
      "A simple translation interface with a choice of source and target languages.",
      "Une interface de traduction avec sélection des langues source et cible.",
    ],
    challenge: [
      "Keep the original text and language choices close to the result so the user can refine a translation.",
      "Garder le texte initial et les choix de langue à portée de main pour affiner une traduction.",
    ],
    flow: ["Bootstrap", "Flask", "googletrans"],
    solution: [
      "A Bootstrap form sends the text and language selection to Flask. Python calls googletrans and returns the translation to the web interface.",
      "Le formulaire Bootstrap transmet le texte et les langues à Flask. Python appelle googletrans puis renvoie la traduction à l’interface web.",
    ],
  },
  {
    slug: "movie-viewer",
    name: "Movie Viewer",
    category: 2,
    repo: github + "/movie_viewer",
    image: "movie-viewer.png",
    stack: ["Flask", "OMDb API", "Python", "Bootstrap"],
    summary: [
      "Search for films and browse their details using live results from OMDb.",
      "Un moteur de recherche de films qui affiche les fiches fournies par OMDb.",
    ],
    challenge: [
      "Retrieve current film information without maintaining a local copy of the catalogue.",
      "Consulter des fiches de films à jour sans maintenir de copie locale du catalogue.",
    ],
    flow: ["Bootstrap", "Flask", "OMDb REST API"],
    solution: [
      "I connected a Flask application to OMDb’s REST API. The interface requests film data asynchronously and displays the returned titles and details.",
      "J’ai connecté Flask à l’API REST d’OMDb. L’interface interroge le catalogue de manière asynchrone et affiche les titres et les fiches reçues.",
    ],
  },
  {
    slug: "gestion-conges",
    name: "Gestion Congés",
    category: 3,
    repo: github + "/Gestion_Conges",
    image: "gestion-conges.png",
    stack: ["C", "CLI", "File I/O"],
    summary: [
      "A terminal application that keeps leave records between sessions using local files.",
      "Un outil en ligne de commande qui conserve les données de congés dans des fichiers locaux.",
    ],
    challenge: [
      "Keep leave records available after the program exits, without a separate database server.",
      "Retrouver les congés après la fermeture du programme sans dépendre d’un serveur de base de données.",
    ],
    flow: ["CLI", "C", "File I/O"],
    solution: [
      "I split the C program into modules that handle terminal input, leave management and file operations. Records can be saved and read again when the application starts.",
      "J’ai séparé la saisie, la gestion des congés et la lecture des fichiers en modules C. Les données enregistrées sont accessibles au prochain lancement.",
    ],
  },
];
