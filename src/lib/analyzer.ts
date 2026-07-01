// Deterministic resume/JD analyzer. No external APIs.

export type SkillDef = { name: string; aliases: string[] };

export const SKILLS: SkillDef[] = [
  { name: "Python", aliases: ["python"] },
  { name: "JavaScript", aliases: ["javascript", "js", "es6"] },
  { name: "TypeScript", aliases: ["typescript", "ts"] },
  { name: "SQL", aliases: ["sql", "postgres", "postgresql", "mysql", "sqlite", "mssql"] },
  { name: "NoSQL", aliases: ["nosql", "mongodb", "mongo", "dynamodb", "cassandra", "redis"] },
  { name: "React", aliases: ["react", "react.js", "reactjs"] },
  { name: "Node.js", aliases: ["node", "node.js", "nodejs"] },
  { name: "Django", aliases: ["django"] },
  { name: "Flask", aliases: ["flask"] },
  { name: "FastAPI", aliases: ["fastapi", "fast api"] },
  { name: "Pandas", aliases: ["pandas"] },
  { name: "NumPy", aliases: ["numpy"] },
  { name: "Scikit-learn", aliases: ["scikit-learn", "sklearn", "scikit learn"] },
  { name: "TensorFlow", aliases: ["tensorflow", "tf"] },
  { name: "PyTorch", aliases: ["pytorch", "torch"] },
  { name: "Machine Learning", aliases: ["machine learning", "ml"] },
  { name: "Deep Learning", aliases: ["deep learning", "dl", "neural network", "neural networks"] },
  { name: "NLP", aliases: ["nlp", "natural language processing"] },
  { name: "Data Analysis", aliases: ["data analysis", "data analytics", "analytics"] },
  { name: "Data Visualization", aliases: ["data visualization", "data viz", "visualization", "tableau"] },
  { name: "AWS", aliases: ["aws", "amazon web services", "ec2", "s3", "lambda"] },
  { name: "Azure", aliases: ["azure", "microsoft azure"] },
  { name: "GCP", aliases: ["gcp", "google cloud", "google cloud platform"] },
  { name: "Docker", aliases: ["docker", "containers"] },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { name: "Git", aliases: ["git", "github", "gitlab", "bitbucket"] },
  { name: "CI/CD", aliases: ["ci/cd", "cicd", "continuous integration", "continuous deployment", "jenkins", "github actions"] },
  { name: "REST APIs", aliases: ["rest", "rest api", "rest apis", "restful"] },
  { name: "GraphQL", aliases: ["graphql"] },
  { name: "Microservices", aliases: ["microservices", "microservice"] },
  { name: "Linux", aliases: ["linux", "unix", "bash", "shell scripting"] },
  { name: "HTML", aliases: ["html", "html5"] },
  { name: "CSS", aliases: ["css", "css3", "sass", "scss", "tailwind"] },
  { name: "Agile", aliases: ["agile", "scrum", "kanban"] },
  { name: "Testing", aliases: ["testing", "unit testing", "jest", "pytest", "qa", "test automation"] },
  { name: "Power BI", aliases: ["power bi", "powerbi"] },
  { name: "Excel", aliases: ["excel", "microsoft excel", "spreadsheets"] },
  { name: "Communication", aliases: ["communication", "communicator"] },
  { name: "Leadership", aliases: ["leadership", "led team", "team lead", "mentor", "mentored"] },
  { name: "Problem Solving", aliases: ["problem solving", "problem-solving", "analytical thinking"] },
];

export const SECTIONS: { key: string; label: string; patterns: string[] }[] = [
  { key: "summary", label: "Summary", patterns: ["summary", "profile", "objective", "about me"] },
  { key: "experience", label: "Experience", patterns: ["experience", "employment", "work history", "professional experience"] },
  { key: "education", label: "Education", patterns: ["education", "academic", "qualifications"] },
  { key: "skills", label: "Skills", patterns: ["skills", "technical skills", "technologies", "core competencies"] },
  { key: "projects", label: "Projects", patterns: ["projects", "portfolio", "selected projects"] },
  { key: "certifications", label: "Certifications", patterns: ["certifications", "certificates", "licenses"] },
];

const ACTION_VERBS = [
  "built", "created", "designed", "developed", "implemented", "improved",
  "optimized", "automated", "led", "managed", "delivered", "launched",
  "reduced", "increased", "analyzed", "integrated",
];

const STOP_WORDS = new Set([
  "the","a","an","and","or","but","if","then","else","for","of","to","in","on","at","by","with","from",
  "is","are","was","were","be","been","being","am","this","that","these","those","it","its","as","we",
  "you","your","our","their","they","he","she","his","her","them","us","i","me","my","mine",
  "will","would","should","could","can","may","might","must","shall","do","does","did","done","doing",
  "have","has","had","having","not","no","yes","so","than","too","very","just","also","about","into",
  "over","under","up","down","out","off","again","more","most","some","any","each","all","other",
  "such","only","own","same","how","what","when","where","why","who","which","while","during","after","before",
  "us","use","using","used","one","two","three","new","work","working","role","team","company",
  "job","position","candidate","looking","seeking","required","requirements","responsibilities","preferred",
  "ability","strong","excellent","good","great","years","year","experience","including","etc","across",
]);

function normalize(text: string) {
  return text.toLowerCase().replace(/\s+/g, " ");
}

function containsPhrase(haystack: string, needle: string) {
  const pattern = new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}([^a-z0-9]|$)`, "i");
  return pattern.test(haystack);
}

export function detectSkills(text: string): string[] {
  const t = normalize(text);
  const found = new Set<string>();
  for (const s of SKILLS) {
    for (const alias of s.aliases) {
      if (containsPhrase(t, alias)) {
        found.add(s.name);
        break;
      }
    }
  }
  return [...found];
}

export function detectSections(text: string) {
  const t = normalize(text);
  const present: string[] = [];
  const missing: string[] = [];
  for (const s of SECTIONS) {
    const hit = s.patterns.some((p) => new RegExp(`(^|\\n|\\r|\\s)${p}\\s*[:\\-\\n]`, "i").test(t) || new RegExp(`\\b${p}\\b`, "i").test(t));
    if (hit) present.push(s.label);
    else missing.push(s.label);
  }
  return { present, missing };
}

export function extractKeywords(text: string, limit = 40): { term: string; count: number }[] {
  const words = normalize(text).match(/[a-z][a-z+.#/-]{2,}/g) || [];
  const counts = new Map<string, number>();
  for (const w of words) {
    if (STOP_WORDS.has(w)) continue;
    if (w.length < 3) continue;
    counts.set(w, (counts.get(w) || 0) + 1);
  }
  return [...counts.entries()]
    .map(([term, count]) => ({ term, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

export function keywordOverlap(resume: string, jd: string) {
  const jdKeywords = extractKeywords(jd, 30);
  const resumeText = normalize(resume);
  const matched: string[] = [];
  const missing: string[] = [];
  for (const { term } of jdKeywords) {
    if (containsPhrase(resumeText, term)) matched.push(term);
    else missing.push(term);
  }
  return { matched, missing, total: jdKeywords.length };
}

export function formattingSignal(resume: string) {
  const notes: string[] = [];
  let score = 100;
  const wordCount = (resume.match(/\S+/g) || []).length;
  if (wordCount < 200) { score -= 30; notes.push("Resume is quite short — aim for 400+ words."); }
  else if (wordCount > 1200) { score -= 15; notes.push("Resume is long — consider tightening to under 2 pages."); }

  if (!/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(resume)) { score -= 20; notes.push("No email address detected."); }
  if (!/(\+?\d[\d\s().-]{7,}\d)/.test(resume)) { score -= 15; notes.push("No phone number detected."); }
  if (!/(\b(19|20)\d{2}\b|\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+\d{4}\b)/i.test(resume)) {
    score -= 15; notes.push("No clear dates found — add month/year for roles.");
  }
  const decorative = (resume.match(/[◆◇■□●○★☆✦✧❖▪►▶✓✔➤]/g) || []).length;
  if (decorative > 5) { score -= 15; notes.push("Decorative bullets may confuse ATS parsers."); }

  score = Math.max(0, Math.min(100, score));
  return { score, notes };
}

export function actionVerbSignal(resume: string) {
  const t = normalize(resume);
  const found = ACTION_VERBS.filter((v) => new RegExp(`\\b${v}\\b`, "i").test(t));
  const score = Math.min(100, Math.round((found.length / 8) * 100));
  return { score, found };
}

export type AnalysisResult = ReturnType<typeof analyze>;

export function analyze(resume: string, jd: string) {
  const jdSkills = detectSkills(jd);
  const resumeSkills = detectSkills(resume);
  const matchedSkills = jdSkills.filter((s) => resumeSkills.includes(s));
  const missingSkills = jdSkills.filter((s) => !resumeSkills.includes(s));
  const extraSkills = resumeSkills.filter((s) => !jdSkills.includes(s));

  const skillScore = jdSkills.length === 0
    ? Math.min(100, resumeSkills.length * 10)
    : Math.round((matchedSkills.length / jdSkills.length) * 100);

  const kw = keywordOverlap(resume, jd);
  const keywordScore = kw.total === 0 ? 60 : Math.round((kw.matched.length / kw.total) * 100);

  const sections = detectSections(resume);
  const sectionScore = Math.round((sections.present.length / SECTIONS.length) * 100);

  const fmt = formattingSignal(resume);
  const verbs = actionVerbSignal(resume);

  const overall = Math.round(
    skillScore * 0.4 +
    keywordScore * 0.25 +
    sectionScore * 0.20 +
    fmt.score * 0.10 +
    verbs.score * 0.05
  );

  const verdict =
    overall >= 80 ? { title: "Strong match", tone: "success" as const }
    : overall >= 60 ? { title: "Good base", tone: "primary" as const }
    : { title: "Needs tailoring", tone: "warning" as const };

  const recommendations: string[] = [];
  if (missingSkills.length) recommendations.push(`Add job-relevant skills you truthfully have: ${missingSkills.slice(0, 6).join(", ")}.`);
  if (kw.missing.length) recommendations.push(`Mirror important terms from the job description where accurate: ${kw.missing.slice(0, 6).join(", ")}.`);
  if (sections.missing.length) recommendations.push(`Add missing resume sections: ${sections.missing.join(", ")}.`);
  if (fmt.notes.length) recommendations.push(`Improve ATS-friendly formatting: ${fmt.notes.join(" ")}`);
  if (verbs.found.length < 5) recommendations.push("Start bullets with strong action verbs (built, led, improved, reduced) and add measurable outcomes.");
  if (recommendations.length === 0) recommendations.push("Great alignment — proofread once more and tailor your summary to the exact role title.");

  return {
    overall,
    verdict,
    breakdown: [
      { label: "Skill match", weight: 40, score: skillScore },
      { label: "Keyword alignment", weight: 25, score: keywordScore },
      { label: "Resume sections", weight: 20, score: sectionScore },
      { label: "ATS formatting", weight: 10, score: fmt.score },
      { label: "Action verbs", weight: 5, score: verbs.score },
    ],
    matchedSkills,
    missingSkills,
    extraSkills,
    keywords: kw,
    sections,
    formattingNotes: fmt.notes,
    actionVerbsFound: verbs.found,
    recommendations,
  };
}