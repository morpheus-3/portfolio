const projects = [
  ["SAP Nexus AI", "Nexus_ai", "Enterprise operations prototype that turns inventory, vendors, purchase orders, and invoices into dashboard KPIs. Specialist checks flag stock shortages, late orders, and invoice mismatches, with audit records and human approvals.", "Next.js, TypeScript, PostgreSQL, Drizzle ORM, Groq, Docker"],
  ["AI-Powered Refund Automation Engine", "ai-refund-agent", "An LLM-driven refund eligibility engine that retrieves relevant policy context, routes cases by confidence, and escalates uncertain decisions. Schema-validated responses support downstream integrations.", "Python, LangChain, LangGraph, FAISS, ChromaDB, OpenAI API"],
  ["Vox Dub Studio", "Guest_Dubbing", "Full-stack video dubbing studio that transcribes uploads, translates speech, synthesizes voices, and assembles downloadable video. Includes staged job progress and persisted job history.", "React, TypeScript, Express, Groq, Whisper, FFmpeg, Google Cloud TTS"],
  ["StudyAI", "study_ai_os", "Adaptive study planner that uses subject complexity, deadlines, and productivity trends to build personalized schedules. Includes voice input, progress analytics, calendar sync, and PDF export.", "Python, Streamlit, OpenAI API, Speech Recognition, Pandas"],
  ["Allo AI Operations", "Allo-OPERATIONS-STUDIO", "Recurring operations tracker with completion evidence, manager acknowledgement, SLA-based escalation, and delivery recovery.", "Google Sheets, Apps Script, JavaScript, Node.js, Python"],
  ["Knowledge Desk", "knowledge-desk-rag", "Research workspace for querying up to 20 PDFs at once. Hybrid TF-IDF retrieval, source validation, and page citations connect answers to the original documents.", "Python, FastAPI, Groq, Scikit-learn, pypdf, SQLite"]
];
const collection = [
  ["Multimodal AI Health Risk Prediction Suite", "multimodal-ai-health-risk-suite", "Ensemble ML pipelines for cardiovascular and diabetes risk stratification with SHAP explainability.", "Scikit-learn, TensorFlow, SHAP, SMOTE"],
  ["AgriAI", "agriai-crop-disease-detection", "Plant disease classification using crop images and metadata, with treatment recommendation workflows.", "CNN, TensorFlow, PyTorch, OpenCV"],
  ["Personalized Movie Recommendation Engine", "personalized-movie-recommendation-engine", "Hybrid collaborative and content-based movie recommendations.", "Scikit-learn, SVD, TF-IDF"],
  ["Real-Time Message Classification System", "real-time-message-classification", "Recurrent neural network pipeline for intent detection and sentiment analysis.", "TensorFlow, LSTM, GRU, Word Embeddings"],
  ["Enterprise Business Operations Platform", "enterprise-business-operations-platform", "Modular inventory and transaction platform with role-based access control.", "Java, SQL, REST APIs, JDBC, RBAC"]
];
const skills = [
  ["AI / LLM", "OpenAI API, LangChain, LangGraph, RAG, AI Agents, Prompt Engineering, Transformers, Fine-Tuning, BPE, Embeddings"],
  ["NLP / ML", "PyTorch, TensorFlow, Seq2Seq, Attention, LSTM, GRU, CNN, BLEU, SHAP, Scikit-learn, Pandas, NumPy, SMOTE, SVD, TF-IDF"],
  ["Backend", "Python, FastAPI, Async REST, Node.js, Express.js, RBAC, Structured Output Parsing"],
  ["Frontend", "React, Next.js, JavaScript, TypeScript, Tailwind CSS, Streamlit"],
  ["Databases", "PostgreSQL, MySQL, MongoDB, FAISS, ChromaDB"],
  ["DevOps", "Docker, Docker Compose, Git, GitHub, CI/CD, Linux"]
];

const tags = (list) => '<div class="tags">' + list.split(", ").map((item) => '<span>' + item + '</span>').join("") + '</div>';
const renderProjects = (id, entries) => {
  document.getElementById(id).innerHTML = entries.map(([title, repo, description, stack]) => `
    <article><h3>${title}</h3><p>${description}</p>${tags(stack)}
      <a class="action" href="https://github.com/morpheus-3/${repo}" aria-label="View ${title} on GitHub">GitHub ↗</a>
    </article>`).join("");
};
renderProjects("project-grid", projects);
renderProjects("collection-grid", collection);
document.getElementById("skill-grid").innerHTML = skills.map(([title, stack]) =>
  `<article><h3>${title}</h3>${tags(stack)}</article>`).join("");

const icons = {
  play: '<path fill="currentColor" d="m7 3 15 9-15 9Z"/>',
  user: '<circle cx="12" cy="7" r="4"/><path d="M3 22v-2a9 9 0 0 1 18 0v2Z"/>',
  layers: '<path d="m12 2 10 6-10 6L2 8Zm-10 10 10 6 10-6M2 16l10 6 10-6"/>',
  chip: '<rect x="5" y="5" width="14" height="14" rx="1"/><rect x="9" y="9" width="6" height="6"/><path d="M8 2v3m4-3v3m4-3v3M8 19v3m4-3v3m4-3v3M2 8h3m-3 4h3m-3 4h3m14-8h3m-3 4h3m-3 4h3"/>',
  trophy: '<path d="M6 3h12v7a6 6 0 0 1-12 0Zm0 2H2v3a5 5 0 0 0 5 5m11-8h4v3a5 5 0 0 1-5 5m-5 3v5m-5 0h10"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7M3 19l6-7m12 7-6-7"/>'
};
document.querySelectorAll("[data-icon]").forEach((element) => {
  element.insertAdjacentHTML("afterbegin", `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[element.dataset.icon]}</svg>`);
});

const stageIds = ["garage", "about", "projects", "skills", "experience", "contact"];
const stages = Array.from(document.querySelectorAll(".stage"));
const topLinks = Array.from(document.querySelectorAll(".bar nav a"));
let framePending = false;

function updateJourney() {
  framePending = false;
  const atBottom = window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const threshold = atBottom ? window.innerHeight : Math.max(window.innerHeight * .46, 125);
  const current = Array.from(document.querySelectorAll("main section[id]"))
    .filter((section) => section.getBoundingClientRect().top <= threshold).at(-1)?.id ?? "garage";
  const navigationId = current.startsWith("lap-") ? "projects" : current;
  const index = stageIds.indexOf(navigationId);
  const currentStage = index < 0 ? stageIds.indexOf("experience") : index;
  stages.forEach((stage, position) => {
    if (position === currentStage) stage.setAttribute("aria-current", "step");
    else stage.removeAttribute("aria-current");
  });
  topLinks.forEach((link) => {
    if (link.hash === `#${navigationId}`) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });

}
function scheduleUpdate() {
  if (!framePending) {
    framePending = true;
    requestAnimationFrame(updateJourney);
  }
}
window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
window.addEventListener("load", scheduleUpdate);
updateJourney();

const settings = document.getElementById("preferences");
const motion = document.getElementById("motion");
const systemMotion = matchMedia("(prefers-reduced-motion: reduce)");
let applyingSystemMotion = false;
document.getElementById("settings").addEventListener("click", () => settings.showModal());
try {
  const saved = localStorage.getItem("redline-reduced-motion");
  motion.checked = saved === null ? systemMotion.matches : saved === "true";
} catch {
  motion.checked = systemMotion.matches;
}
document.documentElement.classList.toggle("reduced-motion", motion.checked);
systemMotion.addEventListener("change", (event) => {
  try {
    if (localStorage.getItem("redline-reduced-motion") !== null) return;
  } catch {
    // Without storage, keep following the operating system preference.
  }
  motion.checked = event.matches;
  document.documentElement.classList.toggle("reduced-motion", motion.checked);
  applyingSystemMotion = true;
  motion.dispatchEvent(new Event("change", { bubbles: true }));
});
motion.addEventListener("change", () => {
  document.documentElement.classList.toggle("reduced-motion", motion.checked);
  if (applyingSystemMotion) {
    applyingSystemMotion = false;
    return;
  }
  try {
    localStorage.setItem("redline-reduced-motion", String(motion.checked));
  } catch {
    // The preference still applies in this tab when storage is unavailable.
  }
});

