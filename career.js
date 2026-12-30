import {lapIds,destinationNames} from "./timeline.js?v=nfp3";

const bays = [
  ["SAP Nexus AI","Nexus_ai","Enterprise operations","Records → Drizzle / PostgreSQL → specialist checks → operations dashboard","Inventory, purchase orders, vendors and invoices feed operational KPIs. Specialist checks surface duplicate invoices, stock shortages and delayed orders. An agent command center records actions and leaves payment-block and requisition recommendations subject to human approval.","Next.js · TypeScript · PostgreSQL · Drizzle ORM · Groq · Docker"],
  ["ClaimFlow","claimflow-expense-management-system","Expense operations","Expense claim / receipt → policy checks → manager approval → finance payment → audit history","A role-based expense-management system for staff, managers, and finance. It keeps claims, receipts, limits, and audit events in PostgreSQL and validates workflow transitions on the server.","Next.js · React · TypeScript · Better Auth · Neon PostgreSQL · Tailwind CSS"],
  ["AI Refund Agent","ai-refund-agent","Refund eligibility","Request → policy retrieval → LangGraph routing → decision or escalation","The workflow searches refund policies with FAISS or ChromaDB, grounds decisions in the returned context and escalates uncertain requests. Schema-validated outputs support downstream integrations.","Python · LangChain · LangGraph · FAISS · ChromaDB · OpenAI API"],
  ["StudyAI","study_ai_os","Personalized learning","Study inputs → scheduling model → study plan → calendar or PDF","The planner uses subject complexity, urgency and productivity trends to produce adaptive study schedules. It pairs analytics with speech input, calendar synchronization and PDF exports.","Python · Streamlit · OpenAI API · Speech Recognition · Pandas"],
  ["Prime Trade AI","ai-trading-platform","Trading dashboard","React dashboard → NestJS API → WebSocket updates → Prisma / SQLite","The related public AI Trading Interface repository documents a dashboard with market views, AI-generated signals, portfolio activity, and trade history. The frontend receives live updates over WebSockets.","React · Vite · Tailwind CSS · NestJS · Prisma · SQLite · WebSockets"],
  ["Azzurro Intelligence",null,"Project details pending"],
  ["Vox Dub Studio","Guest_Dubbing","Video localization","Upload → Whisper transcription → Llama translation → speech synthesis → FFmpeg","The dubbing studio assembles downloadable localized video with Google Cloud TTS or eSpeak NG. Persisted job stages preserve history and surface interrupted jobs.","React · TypeScript · Express · Groq · Whisper · FFmpeg"],
  ["Allo AI Operations","Allo-OPERATIONS-STUDIO","Recurring work","Workboard → task cycle → manager review → timed escalation","The workboard tracks recurring tasks, completion evidence and manager acknowledgements. Timed triggers handle SLA-based alerts, delivery recovery and duplicate-safe escalation.","Google Sheets · Apps Script · JavaScript · Node.js · Python"],
  ["Knowledge Desk","knowledge-desk-rag","PDF research","PDF → page chunks → hybrid TF-IDF → Groq → source-validated citations","The workspace accepts up to 20 documents and preserves page citations. It validates source IDs, handles malformed output and saves conversations and documents to SQLite.","Python · FastAPI · Groq · Scikit-learn · pypdf · SQLite"]
];
const tuning=[
  ["Intelligence system",["Large Language Models","LangGraph","LangChain","Retrieval-Augmented Generation","AI Agents","Vector Databases","Prompt Engineering"],["refund","nexus","knowledge"]],
  ["Machine learning system",["Python","PyTorch","Transformers","NLP","Deep Learning","Model Integration"],["health","agri","messages"]],
  ["Backend engine",["Python","FastAPI","Node.js","REST APIs","Authentication","Workflow Orchestration"],["knowledge","nexus","vox","enterprise"]],
  ["Frontend control",["React","Next.js","TypeScript","JavaScript","Tailwind CSS"],["nexus","claim","vox","knowledge"]],
  ["Data infrastructure",["PostgreSQL","SQL","SQLite","Database Design","Data Pipelines"],["nexus","knowledge","enterprise"]],
  ["Deployment system",["Docker","Git","GitHub","Deployment Workflows","Testing","Observability"],["nexus","knowledge","allo"]]
];
const evidence={
  nexus:["SAP Nexus AI","#projects","Next.js and TypeScript interface, PostgreSQL persistence, Docker, and recorded workflow diagnostics."],
  refund:["AI Refund Agent","#lap-refund","The agent routes policy decisions through LangGraph with LangChain and retrieval over FAISS and ChromaDB."],
  knowledge:["Knowledge Desk","https://github.com/morpheus-3/knowledge-desk-rag","FastAPI and SQLite support document retrieval, source validation, automated tests, and GitHub CI."],
  health:["AI Health Risk Prediction","https://github.com/morpheus-3/multimodal-ai-health-risk-suite","The predictive modeling suite uses Scikit-learn, TensorFlow and SHAP."],
  agri:["AgriAI","https://github.com/morpheus-3/agriai-crop-disease-detection","The crop classification project uses convolutional networks, TensorFlow, PyTorch and OpenCV."],
  messages:["Message Classification","https://github.com/morpheus-3/real-time-message-classification","TensorFlow, LSTM and GRU models classify messages after an NLP preprocessing pipeline."],
  vox:["Vox Dub Studio","https://github.com/morpheus-3/Guest_Dubbing","React, TypeScript and Express coordinate transcription, translation, and speech synthesis."],
  claim:["ClaimFlow","#lap-claimflow","Better Auth, role-specific workflows, PostgreSQL persistence, and end-to-end tests support expense processing."],
  enterprise:["Enterprise Business Operations","https://github.com/morpheus-3/enterprise-business-operations-platform","Java, JDBC and SQL support inventory and transaction workflows behind role-based API access."],
  allo:["Allo AI Operations","https://github.com/morpheus-3/Allo-OPERATIONS-STUDIO","Automated tests and delivery diagnostics cover recurring workflow and escalation scenarios."]
};
const skillEvidence={
  "Large Language Models":["refund","knowledge","vox"],
  "LangGraph":["refund"],"LangChain":["refund"],"Retrieval-Augmented Generation":["refund","knowledge"],
  "AI Agents":["nexus","refund"],"Vector Databases":["refund"],
  "Python":["refund","knowledge","agri"],"PyTorch":["agri"],"NLP":["messages","knowledge"],
  "Deep Learning":["health","agri","messages"],"Model Integration":["refund","knowledge","vox"],
  "FastAPI":["knowledge"],"Node.js":["vox","allo"],"REST APIs":["enterprise","knowledge"],
  "Authentication":["claim"],"Workflow Orchestration":["nexus","refund","allo"],
  "React":["vox"],"Next.js":["nexus"],"TypeScript":["nexus","vox"],"JavaScript":["knowledge","allo"],
  "Tailwind CSS":["claim"],"PostgreSQL":["nexus","claim"],"SQL":["nexus","knowledge","enterprise"],"SQLite":["knowledge"],
  "Database Design":["nexus","knowledge"],"Data Pipelines":["knowledge","vox"],
  "Docker":["nexus"],"GitHub":["nexus","knowledge","vox"],"Deployment Workflows":["knowledge","allo"],
  "Testing":["nexus","knowledge","allo"],"Observability":["nexus","allo"]
};
const upgradeModules=[
  ["PY","Python","Core engine","Build retrieval, evaluation, and decision workflows.",1,"Python"],
  ["AG","LangGraph / LangChain","Agent orchestration","Route policy decisions and escalate uncertain cases.",0,"LangGraph"],
  ["AI","LLMs / Generative AI","Intelligence processor","Power document answers, translation, and agent decisions.",0,"Large Language Models"],
  ["RAG","RAG / Vector Databases","Knowledge system","Retrieve relevant policy evidence with FAISS and ChromaDB.",0,"Retrieval-Augmented Generation"],
  ["PT","PyTorch","Deep learning","Train and integrate models for crop disease classification.",1,"PyTorch"],
  ["UI","React / Next.js","Frontend interface","Build operations dashboards and media workspaces.",3,"System overview"],
  ["API","FastAPI / Node.js","Backend systems","Expose retrieval, media processing, and workflow APIs.",2,"System overview"],
  ["SQL","PostgreSQL / SQL","Data layer","Store operational records, claims, and auditable decisions.",4,"PostgreSQL"],
  ["DO","Docker / Deployment","Infrastructure","Package application services and run automated checks.",5,"System overview"],
  ["WF","Automation","Workflow optimization","Route recurring tasks and approvals with escalation paths.",2,"Workflow Orchestration"]
];
const diagrams=["M42 28h30l15 13-9 15H36l-5-14Z","M93 29h38v26H93Z","M47 64h70v14H47Z",
  "M129 58h43v22h-43Z","M90 79h35v22H90Z","M32 79h45v19H32Z"];
const lapColors=["#35bfff","#4adbba","#ff315b","#9c85ff","#ffac5e","#c6aeea"];
const problems=[
  "Operations teams need to spot supply-chain and invoice exceptions across separate business records.",
  "Expense approvals need consistent policy checks and a record of who approved or paid each claim.",
  "Support teams need refund decisions grounded in the applicable policy, with a route for uncertain cases.",
  "Students need a study schedule that adapts as deadlines and priorities change.",
  "Market data, positions, and trade activity need to stay in sync in a single dashboard."
];
const projectDialog=document.createElement("dialog");
projectDialog.className="project-dossier";
projectDialog.setAttribute("aria-labelledby","dossier-title");
projectDialog.innerHTML=`<article><header><div><p class="eyebrow" id="dossier-lap"></p><h2 id="dossier-title"></h2></div><form method="dialog"><button type="submit" aria-label="Close project details">Close</button></form></header><div class="dossier-content"></div></article>`;
let detailsTrigger=null;
projectDialog.addEventListener("close",()=>detailsTrigger?.focus({preventScroll:true}));
projectDialog.addEventListener("click",(event)=>{if(event.target===projectDialog) projectDialog.close();});

function openProject(event,{name,number,circuit,details,stack,repository}) {
  if(typeof projectDialog.showModal!=="function") return;
  event.preventDefault();
  detailsTrigger=event.currentTarget;
  if(!projectDialog.isConnected) document.body.append(projectDialog);
  projectDialog.querySelector("#dossier-title").textContent=name;
  projectDialog.querySelector("#dossier-lap").textContent=`Lap ${number} / ${circuit}`;
  const content=projectDialog.querySelector(".dossier-content");
  const copy=Array.from(details.children).filter((child)=>!["SUMMARY","FIGURE"].includes(child.tagName)).map((child)=>child.cloneNode(true));
  const screenshot=details.querySelector("figure");
  content.replaceChildren(...copy);
  if(screenshot) content.append(screenshot.cloneNode(true));
  if(stack) {
    const heading=document.createElement("h3");
    heading.textContent="Technology stack";
    const description=document.createElement("p");
    description.textContent=stack;
    content.append(heading,description);
  }
  if(repository) content.append(repository.cloneNode(true));
  projectDialog.showModal();
  content.scrollTop=0;
}

const challenges=[
  "Combine specialist checks across purchasing, inventory, and invoices while keeping financial actions reviewable.",
  "Persist role-specific decisions and payment transitions without losing the claim history.",
  "Combine retrieved policy context with a structured, machine-readable decision and an explicit escalation path.",
  "Keep personalized plans usable across schedule changes, calendar sync, and PDF export.",
  "Keep live market updates, stored history, and the portfolio view consistent across the frontend and backend."
];
const mapPoints=[[34,76],[122,34],[230,52],[199,113],[324,106],[390,47]];
function grandPrix() {
  const original=document.querySelector("#projects");
  const map=document.createElement("nav");
  map.className="grand-prix-map";
  map.setAttribute("aria-label","Grand Prix racing circuit");
  map.innerHTML=`<svg viewBox="0 0 430 145" role="group" aria-label="Six project checkpoints">
    <path d="M34 76Q4 32 50 29L122 34Q163 46 230 52Q265 53 252 80T199 113Q171 138 247 126L324 106Q390 89 390 47T329 28L278 19Q251 12 202 22T115 59L34 76Z"/>
    ${mapPoints.map(([x,y],i)=>`<a href="#${lapIds[i]}" aria-label="Lap ${i+1}: ${bays[i][0]}"><circle cx="${x}" cy="${y}" r="13"/><text x="${x}" y="${y+1}">${i+1}</text></a>`).join("")}</svg>
    <ol>${lapIds.map((id,i)=>`<li><a href="#${id}">${bays[i][0]}</a></li>`).join("")}</ol>`;
  const first=document.querySelector("#project-bays");
  first.append(map);
  first.hidden=false;
  document.querySelector("#project-grid").hidden=true;
  let previous=original;
  for(const [i,id] of lapIds.entries()) {
    const panel=i?document.createElement("section"):original;
    const [name,repo,category,flow,description,stack]=bays[i];
    if (i) {
      panel.id=id;panel.className="lap";
      panel.innerHTML=`<p class="eyebrow">Lap ${String(i+1).padStart(2,"0")} / ${destinationNames[i+2]} Circuit</p><h2>${name}</h2>`;
      previous.after(panel);
    }
    panel.classList.add("project-stop");
    panel.style.setProperty("--lap-color",lapColors[i]);
    const content=document.createElement("article");
    content.className="lap-inspection";
    const architecture=flow?.split(" \u2192 ").map((step)=>`<li>${step}</li>`).join("");
    content.innerHTML=`<div class="lap-ident"><strong>${String(i+1).padStart(2,"0")}</strong><div><p class="eyebrow">${destinationNames[i+2]} Circuit</p>${i?"":`<h3>${name}</h3>`}</div></div>
      ${repo?`<p>${description}</p><p class="stack-line">${stack}</p><details><summary>View project</summary>
      ${i===0?'<figure class="project-screenshot"><img loading="lazy" src="assets/nexus-showcase.webp" width="1150" height="548" alt="SAP Nexus AI audit log showing searchable workflow and agent events"><figcaption>SAP Nexus AI audit log</figcaption></figure>':""}
      <h4>Problem</h4><p>${problems[i]}</p><h4>Architecture</h4><ol class="architecture-line">${architecture}</ol>
      <h4>Key features</h4><p>${[
        "Specialist agent orchestration, supply-chain checks, duplicate-invoice detection, audited approvals.",
        "Receipt and claim tracking, policy limits, manager approvals, finance payment, and auditable state changes.",
        "Policy retrieval, refund eligibility routing, confidence-based escalation and structured decisions.",
        "Personalized schedules, progress analytics, voice input, calendar sync and PDF exports.",
        "Market dashboard, AI-generated signals, portfolio tracking, historical trades, and live updates."
      ][i]}</p><h4>Engineering challenge</h4><p>${challenges[i]}</p></details><a class="action" href="https://github.com/morpheus-3/${repo}">${i===4?"Related trading repository":"GitHub repository"}</a>`
      :"<p>Project details and repository are awaiting verification.</p>"}
      <nav class="lap-actions" aria-label="Lap navigation"><a href="#projects">Circuit map</a>
      <a href="#${lapIds[i+1]??"skills"}">${i===5?"Performance tuning":"Next lap"} &rarr;</a></nav>`;
    const details=content.querySelector("details");
    if(details) details.querySelector("summary").addEventListener("click",(event)=>openProject(event,{
      name,number:String(i+1).padStart(2,"0"),circuit:destinationNames[i+2],details,stack,
      repository:content.querySelector("a.action")
    }));
    (i?panel:first).append(content);
    previous=panel;
  }
  return {select(leg){
    map.querySelectorAll("a").forEach((a)=>{
      if (a.getAttribute("href")==="#"+lapIds[leg-2]) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    });
  }};
}

function selectors(names, onSelect, label) {
  const controls=document.createElement("div");
  controls.className="selectors";
  controls.setAttribute("role","group");
  controls.setAttribute("aria-label",label);
  const buttons=names.map((name,index)=>{
    const button=document.createElement("button");
    button.type="button";
    button.textContent=name;
    button.addEventListener("click",()=>select(index));
    controls.append(button);
    return button;
  });
  function select(index) {
    buttons.forEach((button,i)=>button.setAttribute("aria-pressed",i===index));
    onSelect(index);
  }
  return {controls,select};
}
const detail = (className) => {
  const node=document.createElement("article");
  node.className=className;
  node.setAttribute("aria-live","polite");
  return node;
};

export function mountPortfolio() {
  const circuitMap=grandPrix();
  const selection={tuning:0,selectLap:circuitMap.select};
  const workshop=document.querySelector("#tuning");
  const diagnostic=detail("diagnostic workshop-stat");
  const inspection=document.createElement("details");
  inspection.className="workshop-inspection";
  inspection.innerHTML="<summary>Inspect subsystems and project evidence</summary>";
  const tuningTabs=selectors(tuning.map(([name])=>name),(i)=>{
    selection.tuning=i;
    const [name,technologies,projects]=tuning[i];
    diagnostic.innerHTML=`<svg viewBox="0 0 205 126" aria-hidden="true"><path class="outline" d="M33 24h133l25 20v39l-25 21H36L14 80V48Z M57 22v85 M148 22v85 M20 63h166"/>
      ${diagrams.map((path,j)=>`<path class="subsystem ${i===j?"selected":""}" d="${path}"/>`).join("")}</svg>
      <div><p class="eyebrow">Engineering subsystem</p><h3>${name}</h3><div class="technology-picker"></div></div>
      <div class="system-evidence" aria-live="polite"></div>`;
    const skills=selectors(["System overview",...technologies],(j)=>{
      selection.tuning=i+j*.065;
      const skill=technologies[j-1];
      const matches=skill?skillEvidence[skill]??[]:projects;
      diagnostic.querySelector(".system-evidence").innerHTML=`<h4>${skill??"Project evidence"}</h4>
        ${matches.length?matches.map((key)=>{
          const [project,url,proof]=evidence[key];
          return `<p><a href="${url}">${project}</a> &middot; ${proof}</p>`;
        }).join(""):"<p>Listed in the r&eacute;sum&eacute; technical skills. A project-specific example is awaiting verification.</p>"}`;
    },"Technology evidence");
    diagnostic.querySelector(".technology-picker").append(skills.controls);
    skills.select(0);
  },"Vehicle subsystems");
  const modules=document.createElement("ul");
  modules.className="upgrade-modules";
  const moduleButtons=upgradeModules.map(([icon,name,category,application,system,technology])=>{
    const cell=document.createElement("li");
    const button=document.createElement("button");
    button.type="button";
    button.setAttribute("aria-pressed","false");
    button.innerHTML=`<span class="upgrade-icon" aria-hidden="true">${icon}</span><strong>${name}</strong><small>${category}</small><span class="module-copy">${application}</span>`;
    button.addEventListener("click",()=>{
      moduleButtons.forEach((item)=>item.setAttribute("aria-pressed",String(item===button)));
      inspection.open=true;
      tuningTabs.select(system);
      Array.from(diagnostic.querySelectorAll(".technology-picker button")).find((item)=>item.textContent===technology)?.click();
      diagnostic.focus({preventScroll:true});
      diagnostic.scrollIntoView({block:"nearest"});
    });
    cell.append(button);
    modules.append(cell);
    return button;
  });
  diagnostic.tabIndex=-1;
  inspection.append(tuningTabs.controls,diagnostic);
  workshop.append(modules,inspection);
  tuningTabs.select(0);
  workshop.hidden=false;
  document.querySelector("#skill-grid").hidden=true;

  const checkpoints=document.querySelector("#career-checkpoints");
  const milestones=Array.from(checkpoints.children).map((card)=>card.innerHTML);
  const checkpoint=detail("checkpoint");
  const route=selectors(["01 · Education","02 · Internship","03 · Engineering projects"],(i)=>{
    checkpoint.innerHTML=i===0?milestones[1]:i===1?milestones[0]:
      '<h3>Engineering projects</h3><p>Explore the systems in the project garage, from enterprise AI and automation to video dubbing and document retrieval.</p><a class="action" href="#projects">Open project garage</a>';
  },"Career checkpoints");
  const milestoneLabels=["2026 | Jaipur","Three months | Upflairs","Portfolio projects"];
  Array.from(route.controls.children).forEach((button,index)=>{
    const time=document.createElement("span");
    time.className="checkpoint-time";
    time.textContent=milestoneLabels[index];
    button.prepend(time);
  });
  const circuit=document.createElement("div");
  circuit.className="career-circuit";
  circuit.innerHTML='<svg viewBox="0 0 440 120" aria-hidden="true"><path d="M43 80C10 80 16 23 84 24L175 32Q223 44 204 68T239 98L351 94Q409 97 417 62T379 25L300 24Q272 25 266 57T220 81L43 80Z"/><circle cx="84" cy="24" r="7"/><circle cx="204" cy="68" r="7"/><circle cx="417" cy="62" r="7"/></svg>';
  checkpoints.className="checkpoint-layout";
  checkpoints.replaceChildren(circuit,route.controls,checkpoint);
  route.select(0);

  const original=document.querySelector("#collection-grid");
  const cards=Array.from(original.children);
  const exhibition=document.querySelector("#exhibition");
  const exhibit=detail("inspection exhibit");
  const categories=["Applied ML","Computer vision","Applied ML","NLP","Backend","Media","Automation","Applied AI"];
  for (const [name,repo,category,flow,description,stack] of bays.slice(6)) {
    const card=document.createElement("article");
    card.innerHTML=`<h3>${name}</h3><p>${description}</p><p class="stack-line">${stack}</p>
      <details><summary>View case study</summary><p>${flow}</p></details>
      <a class="action" href="https://github.com/morpheus-3/${repo}">GitHub repository</a>`;
    cards.push(card);
  }
  const filters=["All",...new Set(categories)];
  const showcase=document.createElement("div");
  showcase.className="showcase";
  let stand;
  function showCollection(filter) {
    stand?.remove();
    const matches=cards.filter((_,i)=>filter===0 || categories[i]===filters[filter]);
    const choice=selectors(matches.map((card)=>card.querySelector("h3").textContent),(i)=>{
      exhibit.innerHTML=matches[i].innerHTML;
      const exhibitName=exhibit.querySelector("h3").textContent;
      const crest=document.createElement("span");
      crest.className="exhibit-crest";
      crest.setAttribute("aria-hidden","true");
      crest.textContent=exhibitName.split(/\s+/).slice(0,2).map((word)=>word[0]).join("").toUpperCase();
      exhibit.prepend(crest);
      exhibit.style.setProperty("--bay-color",lapColors[cards.indexOf(matches[i])%lapColors.length]);
      exhibit.prepend(Object.assign(document.createElement("p"),{className:"eyebrow",textContent:categories[cards.indexOf(matches[i])]}));
    },"Collection exhibits");
    stand=choice.controls;
    stand.classList.add("showcase-index");
    exhibit.before(stand);
    choice.select(0);
  }
  const filter=selectors(filters,showCollection,"Filter collection");
  filter.controls.classList.add("showcase-filters");
  exhibition.append(filter.controls,showcase);
  showcase.append(exhibit);
  filter.select(0);
  exhibition.hidden=false;
  original.hidden=true;
  return selection;
}
