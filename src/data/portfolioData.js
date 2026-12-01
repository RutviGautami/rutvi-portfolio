export const PROFILE = {
  name: "Rutvi Gautami",
  handle: "Explore Projects",
  role: "SOFTWARE · ML · DATA ENGINEER",
  headline: "RUTVI GAUTAMI",
  bio: "B.Tech Computer Science student at Darshan University (8.64 CGPA, graduating 2028) with hands-on experience building full-stack web apps and APIs in React, ASP.NET Core, Node.js, and Python FastAPI. Teaching Assistant for T-SQL and Data Structures - I, SIH 2026 participant, and competitive programmer.",
  institution: "Darshan University · B.Tech CSE '28",
  cgpa: "8.64 / 10",
  location: "Gondal, Gujarat, India",
  coords: "21.961° N, 70.794° E",
  email: "Rutvigautami1@gmail.com",
  phone: "+91 8320325774",
  linkedin: "https://www.linkedin.com/in/rutvi-g-6229153ab",
  github: "https://github.com/RutviGautami",
  leetcode: "https://leetcode.com/u/Rutvi_Gautami",
  codeforces: "https://codeforces.com/profile/Rutvi_G",
  hackerrank: "https://hackerrank.com/h24010101077",
  techfestDrive: "https://drive.google.com/drive/folders/18NwYG5ozi4XSRpTpFOR3gVWNyF49DBDa?usp=sharing"
};

export const PROJECTS = [
  {
    code: "01",
    title: "Student Project Management System (SPMS)",
    category: "FULL-STACK",
    badge: "ASP.NET Core 10 + SQL Server + React",
    repoUrl: "https://github.com/RutviGautami/SPMS-FullStack",
    liveUrl: "https://rutvigautami.github.io/SPMS-FullStack/",
    stack: ["C#", "ASP.NET Core 10", "EF Core", "SQL Server", "JWT + Refresh Tokens", "FluentValidation", "OpenAPI / Scalar", "React", "Recharts"],
    summary: "Built a full-stack academic project and task tracking portal with 12 ASP.NET Core REST controllers, Entity Framework Core, FluentValidation filters, and OpenAPI/Scalar docs. Implemented JWT and refresh-token authentication, role-based dashboards (Admin, Faculty, Student), and task progress charts with Recharts."
  },
  {
    code: "02",
    title: "BeatSync AI — Music Genre Classification",
    category: "AI & ML",
    badge: "91.34% SVM Accuracy",
    repoUrl: "https://github.com/RutviGautami/BeatSync-AI",
    liveUrl: "https://rutvigautami.github.io/BeatSync-AI/",
    stack: ["Python", "FastAPI", "Scikit-learn", "Librosa", "React", "Framer Motion", "Web Audio API"],
    summary: "Trained and compared 7 ML models on 10 GTZAN genres using 57 audio features extracted with Librosa, reaching 91.34% accuracy with an SVM (RBF) model saved in best_model.pkl. Connected a FastAPI prediction API to a React + Framer Motion frontend with waveform visuals, radar charts, and Web Audio fallback."
  },
  {
    code: "03",
    title: "POLARIS — Polar Science Outreach & Knowledge Portal (SIH 2026)",
    category: "AI & ML",
    badge: "SIH26063 · Team AUTOMINDS",
    repoUrl: "https://github.com/RutviGautami/sih-polar-science-hub",
    stack: ["React", "Leaflet GIS", "Node.js", "Express", "MongoDB", "FastAPI", "PyPDF2", "Gemini 1.5 Flash (RAG)"],
    summary: "Built for Smart India Hackathon 2026 (Team AUTOMINDS, MoES) with a dual-pole Leaflet GIS map of Indian polar stations and weather telemetry alerts (wind chill and pressure change). Added a Python FastAPI RAG service (PyPDF2 + Gemini 1.5 Flash) answering questions with exact NCPOR page citations alongside a Node.js/Express + MongoDB backend and EN/HI UI."
  },
  {
    code: "04",
    title: "MCQ Hub AI — Exam & Study Generator",
    category: "AI & ML",
    badge: "React + PDF.js + JSZip",
    repoUrl: "https://github.com/RutviGautami/MCQ-Hub-AI",
    liveUrl: "https://rutvigautami.github.io/MCQ-Hub-AI/",
    stack: ["React", "Vite", "Tailwind CSS", "PDF.js", "JSZip", "Gemini API", "OpenAI API"],
    summary: "Built a browser study app that parses PDF and PowerPoint (PPTX) files to extract topics and generate MCQs with explanations using Gemini, OpenAI, or Smart NLP. Included practice, timed exam, Typeform quiz, flashcards, and AI chat modes with saved test history and JSON, CSV, and printable PDF export."
  },
  {
    code: "05",
    title: "Student Mentoring Management System (SMMS)",
    category: "FULL-STACK",
    badge: "React + Express.js + SQL",
    repoUrl: "https://github.com/RutviGautami/SMMS-FullStack",
    liveUrl: "https://rutvigautami.github.io/SMMS-FullStack/",
    stack: ["React", "React Router", "Bootstrap", "Node.js", "Express.js", "SQL"],
    summary: "Created Admin, Mentor, and Student portals to assign mentors, import students via CSV, log mentoring sessions and bidirectional feedback, and export progress reports to CSV/PDF."
  },
  {
    code: "06",
    title: "Retail Revenue, RFM & Customer Analytics",
    category: "DATA ANALYTICS",
    badge: "₹65.19L · 2,178 Orders",
    repoUrl: "https://github.com/RutviGautami/Retail-Customer-Analytics",
    liveUrl: "https://rutvigautami.github.io/Retail-Customer-Analytics/",
    stack: ["SQLite CTEs", "LAG / DENSE_RANK", "Python Pandas", "Scikit-learn K-Means", "Seaborn", "Chart.js"],
    summary: "Analyzed 2,178 retail orders (INR 65.19L revenue, 80.62% repeat buyer rate) using SQL CTEs (LAG, DENSE_RANK), quartile RFM segmentation, K-Means (K=5) clustering on Mall Customers, and a live Chart.js dashboard."
  },
  {
    code: "07",
    title: "Clinical & Education Statistical EDA Suite",
    category: "DATA ANALYTICS",
    badge: "2,793 Records · SciPy",
    repoUrl: "https://github.com/RutviGautami/Statistical-EDA-Analytics",
    liveUrl: "https://rutvigautami.github.io/Statistical-EDA-Analytics/",
    stack: ["Python", "Pandas", "SciPy", "SQLite", "Seaborn", "Chart.js"],
    summary: "Analyzed 2,793 real records (heart disease, diabetes, student performance), imputed 652 zero anomalies, and validated key drivers with Welch's t-test and Mann-Whitney U tests (p < 1e-16)."
  },
  {
    code: "08",
    title: "TechFest Web Projects & Earlier Web Apps",
    category: "CREATIVE WEB",
    badge: "3D, Parallax & Web Apps",
    externalUrl: "https://drive.google.com/drive/folders/18NwYG5ozi4XSRpTpFOR3gVWNyF49DBDa?usp=sharing",
    stack: ["HTML5", "CSS3", "JavaScript", "3D Showcase", "Parallax Motion", "CoinGecko API"],
    summary: "Built interactive showcase pages for TechFest (techfest-official, techfest-3d, cyborg-landing-page, parallax-odyssey), plus CoinGecko crypto tracker, ride-booking, and attendance web applications."
  }
];

export const EXPERIENCE = [
  {
    role: "Teaching Assistant — T-SQL",
    org: "Darshan University",
    duration: "6 Months",
    detail: "Assisted undergraduate students during T-SQL lab sessions with writing SQL queries, debugging errors, and understanding relational database concepts."
  },
  {
    role: "Teaching Assistant — Data Structures - I",
    org: "Darshan University",
    duration: "6 Months",
    detail: "Guided students in Data Structures - I labs with implementing core data structures, tracing program logic, and fixing code issues."
  },
  {
    role: "College Ambassador (Offer Letter)",
    org: "TechFest",
    duration: "Campus Leadership",
    detail: "Selected as Campus Ambassador to represent TechFest on campus and coordinate student participation."
  }
];

export const STATS = [
  { label: "B.TECH CSE CGPA", value: "8.64 / 10" },
  { label: "TA MENTORSHIP", value: "1 YEAR" },
  { label: "SVM ACCURACY", value: "91.34%" },
  { label: "HACKERRANK", value: "1ST PLACE" }
];

export const SKILLS = [
  { group: "LANGUAGES", items: ["C#", "Java", "Python", "JavaScript", "C", "SQL"] },
  { group: "FRONTEND", items: ["React", "Vite", "Tailwind CSS", "Bootstrap", "Framer Motion", "HTML5", "CSS3", "Leaflet GIS", "Recharts"] },
  { group: "BACKEND, DATA & ML", items: ["ASP.NET Core (.NET 10)", "EF Core", "Node.js", "Express", "FastAPI", "Scikit-learn", "Pandas", "SciPy", "Seaborn", "Librosa", "Chart.js", "JWT"] },
  { group: "DATABASES & TOOLS", items: ["SQL Server", "PostgreSQL", "MongoDB", "SQLite", "Git", "GitHub", "Visual Studio", "VS Code"] },
  { group: "COURSEWORK", items: ["Data Structures & Algorithms", "OOP", "DBMS", "Computer Networks", "Software Engineering", "Machine Learning"] }
];

export const EDUCATION = [
  {
    degree: "B.Tech in Computer Science and Engineering",
    institution: "Darshan University",
    period: "Expected 2028",
    score: "CGPA: 8.64 / 10",
    detail: "Coursework: Data Structures & Algorithms, OOP, DBMS, Computer Networks, Software Engineering, Machine Learning."
  },
  {
    degree: "Class 12 (CBSE, Science — PCM)",
    institution: "Gangotri International School, Gondal",
    period: "Higher Secondary",
    score: "76%",
    detail: "Physics, Chemistry, and Mathematics (PCM) stream."
  },
  {
    degree: "Class 10 (CBSE)",
    institution: "Auro English School, Gondal",
    period: "Secondary",
    score: "86%",
    detail: "CBSE Secondary School Examination."
  }
];

export const ACHIEVEMENTS = [
  "College Ambassador (Offer Letter) — TechFest: Selected as Campus Ambassador to represent TechFest and coordinate student participation",
  "1st Position in a competitive HackerRank coding contest",
  "Smart India Hackathon 2026 (SIH26063 — Team AUTOMINDS, MoES) participant",
  "Competitive participant in CodeVita and Logic Nova"
];

export const SPOKEN_LANGUAGES = ["English", "Hindi", "Gujarati"];
