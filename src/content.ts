export type Lang = "FR" | "EN";

export const copy = {
  FR: {
    skip: "Aller au contenu",
    nav: ["À propos", "Expertises", "Projets", "Parcours", "Certificats", "Technologies", "Contact"],
    menuOpen: "Ouvrir le menu",
    menuClose: "Fermer le menu",
    switchLang: "Switch to English",
    eyebrow: "Cybersecurity & AI",
    heroA: "Comprendre.",
    heroB: "Sécuriser.",
    heroC: "Innover.",
    intro: "Je suis étudiante en Master Cybersécurité et Intelligence Artificielle, passionnée par la sécurité des systèmes d'information et les technologies d'intelligence artificielle. Je développe mes compétences à travers des projets, des expérimentations et des travaux pratiques, avec l'ambition de contribuer à des solutions numériques plus intelligentes et plus sûres.",
    cta: "Découvrir mon parcours",
    downloadCv: "Télécharger mon CV",
    downloadingCv: "Téléchargement…",
    locationLabel: "Localisation",
    contact: "Contact",
    scroll: "Défiler pour explorer",
    availability: "Ouverte aux opportunités",
    heroRole: "Positionnement",
    heroRoleValue: "Master Cybersécurité & IA",
    heroFocus: "Domaines",
    heroFocusValue: "Blue Team · ML · GenAI",

    aboutLabel: "01 — À propos",
    aboutTitle: "Curiosité technique. Vision transversale.",
    about: "Je suis étudiante en Master Cybersécurité et Intelligence Artificielle, passionnée par la sécurité des systèmes d'information et les technologies d'intelligence artificielle. Je développe mes compétences à travers des projets, des expérimentations et des travaux pratiques, avec l'ambition de contribuer à des solutions numériques plus intelligentes et plus sûres.",
    focus: "Mon fil conducteur",
    focusText: "Comprendre les systèmes, identifier les risques et exploiter intelligemment les données pour renforcer la sécurité.",
    interestsLabel: "Centres d’intérêt",
    interests: ["Cybersécurité", "Blue Team", "SOC & analyse de sécurité", "Audit des SI", "Machine Learning", "NLP", "IA générative", "RAG & LLM"],

    expertiseLabel: "02 — Domaines d’expertise",
    expertiseTitle: "Deux disciplines. Un même objectif.",
    expertiseIntro: "Une approche complémentaire entre défense, investigation et systèmes intelligents.",
    cyber: "Cybersécurité",
    cyberText: "Surveillance, analyse et compréhension des menaces dans des environnements de laboratoire.",
    ai: "Intelligence artificielle",
    aiText: "Exploration du machine learning, du NLP et des modèles génératifs pour résoudre des problèmes ciblés.",
    data: "Data & ingénierie",
    dataText: "Préparation, exploration et structuration des données pour produire des analyses exploitables.",
    build: "Conception & développement",
    buildText: "Prototypage d’applications et intégration de services autour de besoins métier.",

    toolsLabel: "06 — Technologies & outils",
    toolsTitle: "Les outils que je pratique.",
    toolsIntro: "Technologies utilisées dans le cadre de ma formation, de travaux pratiques en laboratoire et de projets personnels. Elles reflètent un apprentissage en cours, pas une expertise professionnelle.",
    groups: {
      ai: { title: "IA & Data", context: "Projets & bootcamp" },
      security: { title: "Sécurité & analyse", context: "Labs & travaux pratiques" },
      engineering: { title: "Ingénierie & données", context: "Projets académiques" }
    },

    projectsLabel: "03 — Projets sélectionnés",
    projectsTitle: "Apprendre en construisant.",
    projectsIntro: "Une sélection volontairement concise qui distingue les formations pratiques des projets logiciels en cours de développement.",
    viewCode: "Voir sur GitHub",
    viewDemo: "Voir la démo",
    viewScreenshots: "Captures",
    featuredLabel: "Mis en avant",
    projectInDev: "Projet en développement",
    projectStatuses: {
      in_development: "En développement",
      completed: "Terminé",
      active: "Actif",
      archived: "Archivé"
    },
    projectKinds: {
      training: "Formation",
      project: "Projet logiciel"
    },
    projectNote: "* Les liens de projets pointent provisoirement vers le profil GitHub. Remplace-les par les dépôts correspondants avant publication.",
    project1: "Détection de phishing par IA",
    project1d: "Concept de détecteur combinant NLP, machine learning et règles pour identifier des messages suspects.",
    project2: "Classification de SMS",
    project2d: "Expérimentation de classification ham/spam avec TF-IDF, régression logistique et LSTM, avec comparaison des métriques.",
    project3: "CyberQuiz",
    project3d: "Plateforme de quiz inspirée des parcours d’apprentissage en cybersécurité, avec Supabase.",
    project4: "Architecture Big Data sécurisée",
    project4d: "Étude de conception d’une architecture Big Data sécurisée pour un contexte clinique, avec contrôle des accès, chiffrement et audit.",

    lab: "Labs & investigation · Blue Team",
    labTitle: "La pratique au cœur de l’apprentissage.",
    labText: "Travaux pratiques Blue Team et environnements de laboratoire : analyse de journaux, détection, investigation et compréhension des mécanismes d’attaque et de défense.",
    labSteps: [
      { title: "Collecter", text: "Journaux système, réseau et endpoints" },
      { title: "Détecter", text: "Règles, alertes et signaux faibles" },
      { title: "Investiguer", text: "Corrélation et reconstitution des faits" },
      { title: "Comprendre", text: "Mécanismes d’attaque et de défense" }
    ],

    timelineLabel: "04 — Parcours académique & formations",
    timelineTitle: "Un parcours à l’intersection de deux domaines.",
    journeyTypes: {
      education: "Formation",
      experience: "Expérience"
    },
    journeyStatuses: {
      in_progress: "En cours",
      completed: "Terminé"
    },
    journeyPresent: "Aujourd’hui",
    education: "Formation",
    educationMeta: "Parcours académique",
    educationText: "Master Cybersécurité et Intelligence Artificielle",
    bootcamp: "Bootcamp",
    bootcampMeta: "Apprentissage continu",
    bootcampText: "GenAI & Machine Learning — NLP, RAG, prompt engineering et modèles open source.",
    approach: "Ma méthode",
    approachMeta: "État d’esprit",
    approachText: "Expérimenter · analyser · documenter · améliorer",

    certificatesLabel: "05 — Certifications",
    certificatesTitle: "Certifications et attestations.",
    certificatesIntro: "Documents officiels, formations validées et certificats vérifiables.",
    certificatesEmpty: "Les certificats publiés apparaîtront ici dès leur ajout depuis l’espace d’administration.",
    certIssued: "Obtenu en",
    certExpires: "Expire en",
    certViewDoc: "Consulter",
    certVerify: "Vérifier",
    certOpenNewTab: "Ouvrir dans un onglet",

    contactLabel: "07 — Contact",
    contactTitle: "Une idée à explorer ensemble ?",
    contactText: "Je suis ouverte aux échanges autour de la cybersécurité, de l’IA, des projets collaboratifs et des opportunités professionnelles.",
    email: "M’écrire",
    connect: "Retrouvez-moi",
    footer: "Conçu avec intention, curiosité et précision.",
    top: "Retour en haut"
  },
  EN: {
    skip: "Skip to content",
    nav: ["About", "Expertise", "Projects", "Journey", "Certificates", "Toolkit", "Contact"],
    menuOpen: "Open menu",
    menuClose: "Close menu",
    switchLang: "Passer en français",
    eyebrow: "Cybersecurity & AI",
    heroA: "Understand.",
    heroB: "Secure.",
    heroC: "Innovate.",
    intro: "I am a Master's student in Cybersecurity and Artificial Intelligence, passionate about information systems security and artificial intelligence technologies. I develop my skills through projects, experiments, and hands-on practice, with the ambition of contributing to smarter and more secure digital solutions.",
    cta: "Explore my journey",
    downloadCv: "Download my Resume",
    downloadingCv: "Downloading…",
    locationLabel: "Location",
    contact: "Contact",
    scroll: "Scroll to explore",
    availability: "Open to opportunities",
    heroRole: "Positioning",
    heroRoleValue: "Master's in Cybersecurity & AI",
    heroFocus: "Focus",
    heroFocusValue: "Blue Team · ML · GenAI",

    aboutLabel: "01 — About",
    aboutTitle: "Technical curiosity. A cross-disciplinary vision.",
    about: "I am a Master's student in Cybersecurity and Artificial Intelligence, passionate about information systems security and artificial intelligence technologies. I develop my skills through projects, experiments, and hands-on practice, with the ambition of contributing to smarter and more secure digital solutions.",
    focus: "My guiding principle",
    focusText: "Understand systems, identify risks and use data intelligently to strengthen security.",
    interestsLabel: "Areas of interest",
    interests: ["Cybersecurity", "Blue Team", "SOC & security analysis", "IS auditing", "Machine Learning", "NLP", "Generative AI", "RAG & LLMs"],

    expertiseLabel: "02 — Areas of expertise",
    expertiseTitle: "Two disciplines. One shared goal.",
    expertiseIntro: "A complementary approach across defense, investigation and intelligent systems.",
    cyber: "Cybersecurity",
    cyberText: "Monitoring, analysis and threat understanding in hands-on lab environments.",
    ai: "Artificial intelligence",
    aiText: "Exploring machine learning, NLP and generative models to solve focused problems.",
    data: "Data & engineering",
    dataText: "Preparing, exploring and structuring data to produce actionable analysis.",
    build: "Product & development",
    buildText: "Prototyping applications and integrating services around practical needs.",

    toolsLabel: "06 — Technologies & tools",
    toolsTitle: "The tools I practice with.",
    toolsIntro: "Technologies used throughout my studies, hands-on lab work and personal projects. They reflect ongoing learning, not professional-level expertise.",
    groups: {
      ai: { title: "AI & Data", context: "Projects & bootcamp" },
      security: { title: "Security & analysis", context: "Labs & hands-on work" },
      engineering: { title: "Engineering & data", context: "Academic projects" }
    },

    projectsLabel: "03 — Selected projects",
    projectsTitle: "Learning by building.",
    projectsIntro: "A focused selection that clearly distinguishes hands-on training from software projects currently in development.",
    viewCode: "View on GitHub",
    viewDemo: "Live demo",
    viewScreenshots: "Screenshots",
    featuredLabel: "Featured",
    projectInDev: "Project in development",
    projectStatuses: {
      in_development: "In development",
      completed: "Completed",
      active: "Active",
      archived: "Archived"
    },
    projectKinds: {
      training: "Training",
      project: "Software project"
    },
    projectNote: "* Project links temporarily point to the GitHub profile. Replace them with the matching repositories before publishing.",
    project1: "AI phishing detection",
    project1d: "A detector concept combining NLP, machine learning and rules to identify suspicious messages.",
    project2: "SMS spam classification",
    project2d: "Ham/spam classification experiments using TF-IDF, logistic regression and LSTM, with metric comparisons.",
    project3: "CyberQuiz",
    project3d: "A cybersecurity learning quiz platform inspired by hands-on learning paths, powered by Supabase.",
    project4: "Secure Big Data architecture",
    project4d: "A secure Big Data architecture study for a clinical context, covering access control, encryption and auditing.",

    lab: "Labs & investigation · Blue Team",
    labTitle: "Practice at the heart of learning.",
    labText: "Blue Team exercises and lab environments: log analysis, detection, investigation and understanding attack and defense mechanisms.",
    labSteps: [
      { title: "Collect", text: "System, network and endpoint logs" },
      { title: "Detect", text: "Rules, alerts and weak signals" },
      { title: "Investigate", text: "Correlation and timeline reconstruction" },
      { title: "Understand", text: "Attack and defense mechanisms" }
    ],

    timelineLabel: "04 — Academic journey & training",
    timelineTitle: "A path at the intersection of two fields.",
    journeyTypes: {
      education: "Education",
      experience: "Experience"
    },
    journeyStatuses: {
      in_progress: "In progress",
      completed: "Completed"
    },
    journeyPresent: "Present",
    education: "Education",
    educationMeta: "Academic path",
    educationText: "Master's in Cybersecurity and Artificial Intelligence",
    bootcamp: "Bootcamp",
    bootcampMeta: "Continuous learning",
    bootcampText: "GenAI & Machine Learning — NLP, RAG, prompt engineering and open-source models.",
    approach: "My approach",
    approachMeta: "Mindset",
    approachText: "Experiment · analyze · document · improve",

    certificatesLabel: "05 — Certifications",
    certificatesTitle: "Certifications & credentials.",
    certificatesIntro: "Official documents, completed trainings and verifiable certificates.",
    certificatesEmpty: "Published certificates will appear here as soon as they are added from the admin dashboard.",
    certIssued: "Issued",
    certExpires: "Expires",
    certViewDoc: "View document",
    certVerify: "Verify",
    certOpenNewTab: "Open in new tab",

    contactLabel: "07 — Contact",
    contactTitle: "Have an idea to explore together?",
    contactText: "I welcome conversations about cybersecurity, AI, collaborative projects and professional opportunities.",
    email: "Send me an email",
    connect: "Find me online",
    footer: "Built with intention, curiosity and precision.",
    top: "Back to top"
  }
};

export type Copy = (typeof copy)["FR"];

/** Replace with your real contact details before publishing. */
export const links = {
  github: "https://github.com/myria255",
  linkedin: "#",
  email: "mailto:YOUR_EMAIL@example.com"
};

export const sectionIds = [
  "about",
  "expertise",
  "projects",
  "journey",
  "certificates",
  "toolkit",
  "contact"
] as const;
