import {mountPortfolio} from "./career.js?v=nfp3";
import {makeTimeline,lapIds,destinationIds,destinationNames,band,workshopLeg,finishLeg} from "./timeline.js?v=nfp3";
import {makeFilmDeck} from "./film-deck.js?v=nfp3";
import {editAt} from "./cinema-edit.js?v=nfp3";

const gsap=window.gsap;
const ScrollTrigger=window.ScrollTrigger;
if (gsap&&ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

const byId=(id)=>document.getElementById(id);
const selection=mountPortfolio();
const panels=destinationIds.map(byId);
const timeline=makeTimeline(destinationIds.map((_,index)=>index));
const host=byId("cinema-world");
const hud=byId("cinema-hud");
const motion=byId("motion");
const pause=byId("cinema-pause");
const enableButtons=[byId("enable-videos"),byId("garage-play-videos")];
const portrait=matchMedia("(max-width: 760px)");
const header=byId("main-nav").closest("header");
const careerCircuit=byId("career-checkpoints");
const loading=byId("film-loading");
const mapPoints=[[17,38],[39,17],[69,30],[62,51],[97,50],[112,18]];
const checkpointNav=byId("cinema-checkpoints");
checkpointNav.innerHTML=`<svg viewBox="0 0 130 64" role="group" aria-label="Grand Prix circuit">
  <path d="M17 38Q3 31 16 18T39 17L69 30Q87 38 67 49L62 51Q46 63 91 54Q129 48 112 18T87 10L54 10Q39 9 31 25L17 38Z"/>
  ${lapIds.map((id,i)=>`<a href="#${id}" aria-label="Go to lap ${i+1}: ${destinationNames[i+2]}"><circle cx="${mapPoints[i][0]}" cy="${mapPoints[i][1]}" r="7"/><text x="${mapPoints[i][0]}" y="${mapPoints[i][1]+.25}">${i+1}</text></a>`).join("")}</svg>`;
const checkpointLinks=Array.from(checkpointNav.querySelectorAll("a"));
const checkpointRoads=Array.from(document.querySelectorAll(".race-leg"));
const approach=checkpointRoads.map((node,i)=>{
  node.dataset.preload=i===0?"garage-entry":i<workshopLeg-1?(i%2?"track-acceleration":"checkpoint-racing"):"driver-reveal";
  return node;
});
const filmDeck=makeFilmDeck(host,schedule);
const observers=new Map();
let preloadObserver=null, layoutObserver=null, routeTrigger=null;
const profile=byId("about");
const hero=byId("garage");
const profileParts=Array.from(profile.children);
const contentAnimations=new Map();
let request=0, paused=false, directAbout=false, lastLeg=-1, lastPercent=-1;
let y=scrollY, refreshId=0, lastBrief=null, anchorAnimation=null;
let previewPending=false, preview=null, initialPreviewStarted=false;
let headerHeight=0,filmBottom=0,previousPanel=-1,profileProgress=-1,lastCompleted=-1;
let scrollStamp=performance.now(), fastUntil=0, settleTimer=0;
let lastCareer=-1,lastAccent="",lastBeat="",lastSide="",lastMediaHidden=null;
const panelProgress=new Map();
const postersSelected=()=>motion.checked;

function prepareAnimations() {
  if (!gsap) return;
  const sequence=gsap.timeline({paused:true,defaults:{ease:"power2.out",duration:.33}});
  profileParts.forEach((node,i)=>{
    sequence.fromTo(node,{autoAlpha:0,y:12},{autoAlpha:1,y:0,immediateRender:false},i*.12);
  });
  contentAnimations.set(profile,sequence);
  panels.slice(2).forEach((panel)=>{
    const heading=panel.querySelector("h2");
    const card=panel.querySelector(".lap-inspection");
    const offset=Number(panel.dataset.direction??1)*-14;
    const sequence=gsap.timeline({paused:true});
    sequence.fromTo(heading,{opacity:.52,x:offset},{opacity:1,x:0,duration:.74,ease:"power2.out",immediateRender:false},0);
    if(card) sequence.fromTo(card,{opacity:.58,x:offset*.7},{opacity:1,x:0,duration:.86,ease:"power2.out",immediateRender:false},.14);
    contentAnimations.set(panel,sequence);
  });
}
for (const [index,id] of lapIds.entries()) {
  const panel=byId(id);
  panel.dataset.direction=index%2?"-1":"1";
  const inspection=panel.querySelector(".lap-inspection");
  if (!inspection) continue;
  const indicator=document.createElement("span");
  indicator.className="lap-scan";
  indicator.setAttribute("aria-hidden","true");
  inspection.prepend(indicator);
  const stack=inspection.querySelector(".stack-line");
  if (stack) {
    const names=stack.textContent.split(" · ");
    stack.replaceChildren(...names.map((name)=>{
      const badge=document.createElement("span");
      badge.textContent=name;
      return badge;
    }));
    stack.classList.add("cinema-badges");
  }
}

function updateHud(sample) {
  const {leg,t}=sample;
  const current=leg>=2&&leg<workshopLeg?leg-2:-1;
  const completed=leg<2?0:Math.min(lapIds.length,leg-2+(t>=.96?1:0));
  const percentage=leg>=workshopLeg?100:leg<2?0:Math.round((leg-2+t)*100/lapIds.length);
  const activeLeg=leg===1&&t<=.012?0:leg;
  if (lastLeg!==activeLeg) {
    lastLeg=activeLeg;
    selection.selectLap(leg);
    byId("cinema-lap").textContent=current>=0?`LAP ${String(current+1).padStart(2,"0")} / ${String(lapIds.length).padStart(2,"0")}`:
      leg>=workshopLeg?"GRAND PRIX COMPLETE":"NEED FOR PORTFOLIO";
    byId("cinema-destination").textContent=destinationNames[activeLeg]+(current>=0?" Circuit":"");
    checkpointLinks.forEach((link,index)=>{
      if (index===current) link.setAttribute("aria-current","location");
      else link.removeAttribute("aria-current");
    });
  }
  if (lastPercent!==percentage) {
    lastPercent=percentage;
    byId("cinema-progress").value=percentage;
    byId("cinema-progress-text").value=`${percentage}%`;
  }
  if(lastCompleted!==completed) {
    lastCompleted=completed;
    checkpointLinks.forEach((link,index)=>link.classList.toggle("complete",index<completed));
  }
}

function paint() {
  request=0;
  if (document.hidden) return;
  const sample=timeline.sample(y);
  if(sample.leg!==1) directAbout=false;
  const {leg,t}=sample;
  const anchored=leg===1&&(t>.795||directAbout);
  document.body.toggleAttribute("data-cinema-profile",anchored);
  const garage=leg===1&&t<=.012&&!directAbout;
  const side=leg===1?"right":leg<workshopLeg&&leg%2===1?"left":"right";
  const spaceAvailable=!portrait.matches||garage||!timeline.coversFilm(y,headerHeight,filmBottom);
  if(lastMediaHidden!==!spaceAvailable) {
    lastMediaHidden=!spaceAvailable;
    host.classList.toggle("film-space-limited",!spaceAvailable);
  }
  if(lastSide!==side) {
    lastSide=side;
    host.dataset.side=side;
  }
  let desired=editAt(sample,directAbout);
  if(lastAccent!==desired.accent) {
    lastAccent=desired.accent;
    host.style.setProperty("--scene-accent",desired.accent);
    hud.style.setProperty("--scene-accent",desired.accent);
  }
  if(lastBeat!==desired.beat) {
    lastBeat=desired.beat;
    host.dataset.beat=desired.beat;
  }
  const postersOnly=postersSelected();
  if (preview&&Math.abs(y-preview.y)>2) preview=null;
  if (previewPending) {
    previewPending=false;
    if (!postersOnly&&!paused) {
      const start=garage?0:Math.min(desired.time,3.22);
      preview={y,start,end:garage?3.94:start+.7,garage};
    }
  }
  if(preview?.garage) desired={...desired,clip:"garage-entry",next:"ignition-race",time:0};
  const active=!garage||!!preview?.garage;
  host.classList.toggle("is-screen",active);
  host.classList.toggle("garage-screen",garage);
  host.classList.toggle("finish-screen",!!desired.finish);
  document.body.toggleAttribute("data-cinema-running",active);
  document.body.toggleAttribute("data-garage-preview",garage&&active);
  const next=paused?lastBrief??desired:desired;
  lastBrief=next;
  const fastScrub=!preview&&performance.now()<fastUntil;
  const plan={...next,postersOnly,paused:paused||!spaceAvailable||!!desired.finish,preview,fastScrub};
  const needsFrame=active&&filmDeck.update(plan);
  if (!active&&!paused) filmDeck.update({...plan,clip:null});
  if (contentAnimations.size) {
    const progress=directAbout||leg>1||motion.checked?1:band(t,.77,.99);
    if(progress!==profileProgress) {
      profileProgress=progress;
      contentAnimations.get(profile).progress(progress);
    }
    if(previousPanel!==leg) {
      const first=Math.max(2,Math.min(previousPanel<0?2:previousPanel,leg));
      const last=Math.max(previousPanel,leg);
      for(let index=first;index<=last;index++) {
        if(index!==leg) paintPanel(index,index<leg||motion.checked?1:0);
      }
      previousPanel=leg;
    }
    if(leg>1) paintPanel(leg,motion.checked?1:band(t,.68,.98));
  }
  const routeFill=leg<workshopLeg+1?0:leg>workshopLeg+1?1:band(t,.58,1);
  if(lastCareer!==routeFill) {
    lastCareer=routeFill;
    careerCircuit.style.setProperty("--route-fill",routeFill);
  }
  const showLoading=active&&spaceAvailable&&!postersOnly&&!paused&&!desired.finish&&filmDeck.loading();
  if(loading.hidden===showLoading) loading.hidden=!showLoading;
  updateHud(sample);
  if(needsFrame) schedule();
}

function paintPanel(index,progress) {
  if(panelProgress.get(index)===progress) return;
  panelProgress.set(index,progress);
  const panel=panels[index];
  if(index<workshopLeg) panel.style.setProperty("--lap-reveal",progress);
  contentAnimations.get(panel).progress(progress);
}

function measure() {
  headerHeight=header.getBoundingClientRect().bottom;
  filmBottom=headerHeight+Math.min(Math.max(160,innerHeight*.31),330);
  timeline.shape();
}

function onScroll(position) {
  const time=performance.now();
  const distance=Math.abs(y-position);
  if(distance>48&&distance/Math.max(12,time-scrollStamp)>1.45) {
    fastUntil=time+215;
    clearTimeout(settleTimer);
    settleTimer=setTimeout(schedule,225);
  }
  scrollStamp=time;
  y=position;
  schedule();
}

function schedule() {
  if(!request) request=requestAnimationFrame(paint);
}

function refresh() {
  if(refreshId)return;
  refreshId=requestAnimationFrame(()=>{
    refreshId=0;
    measure();
    ScrollTrigger?.refresh();
    y=scrollY;
    schedule();
  });
}

function navigate(hash,{smooth=false,push=true}={}) {
  const target=byId(hash.slice(1));
  if (!target) return;
  if (push&&location.hash!==hash) history.pushState(null,"",hash);
  directAbout=target===profile;
  preview=null;
  previewPending=target===hero;
  if (target===hero) {
    filmDeck.reset();
    lastBrief=null;
    paused=false;
    pause.setAttribute("aria-pressed","false");
    pause.textContent="Pause footage";
  }
  const top=target===profile&&!motion.checked?timeline.driverPoint():
    target===hero?0:target.getBoundingClientRect().top+scrollY-header.getBoundingClientRect().height-14;
  scrollToPosition(top,smooth?.68:0);
  y=scrollY;
  schedule();
}
const scrollAudio=new Audio("./assets/car-engine.mp3");
scrollAudio.preload="auto";
scrollAudio.loop=true;
scrollAudio.volume=Number(byId("race-volume")?.value??.35);
const engineSound=byId("engine-sound");
let audioStarting=false,audioBlocked=false,audioStopTimer=0,lastAudioScroll=scrollY,touchY=null;
function startScrollAudio(userGesture=false) {
  if(audioStarting||(audioBlocked&&!userGesture)||!scrollAudio.paused||document.hidden)return;
  audioStarting=true;
  scrollAudio.play().then(()=>{
    audioBlocked=false;
    engineSound.hidden=true;
  }).catch(()=>{
    audioBlocked=true;
    engineSound.hidden=false;
  }).finally(()=>{audioStarting=false;});
}
function noteScrollActivity(userGesture=false) {
  startScrollAudio(userGesture);
  clearTimeout(audioStopTimer);
  audioStopTimer=setTimeout(()=>scrollAudio.pause(),15000);
}
engineSound.addEventListener("click",()=>{
  audioBlocked=false;
  noteScrollActivity(true);
});
noteScrollActivity();
function updateScrollAudio() {
  if(Math.abs(scrollY-lastAudioScroll)>1)noteScrollActivity();
  lastAudioScroll=scrollY;
}
addEventListener("wheel",(event)=>{if(event.deltaY)noteScrollActivity(true);},{passive:true});
document.addEventListener("click",(event)=>{
  if(event.target.closest('a[href^="#"]')) noteScrollActivity(true);
});
addEventListener("touchstart",(event)=>{touchY=event.touches[0]?.clientY??null;},{passive:true});
addEventListener("touchmove",(event)=>{
  const nextY=event.touches[0]?.clientY;
  if(touchY!==null&&nextY!==undefined&&Math.abs(nextY-touchY)>2)noteScrollActivity(true);
  if(nextY!==undefined)touchY=nextY;
},{passive:true});
addEventListener("touchend",()=>{touchY=null;},{passive:true});
addEventListener("scroll",updateScrollAudio,{passive:true});
addEventListener("keydown",(event)=>{
  if(["ArrowDown","ArrowUp","PageDown","PageUp","Space"].includes(event.code)&&
     !event.target.closest?.("button,a,input,select,textarea"))noteScrollActivity(true);
});
byId("race-volume")?.addEventListener("input",(event)=>{scrollAudio.volume=Number(event.target.value);});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){scrollAudio.pause();clearTimeout(audioStopTimer);}
});
function scrollToPosition(top,duration) {
  anchorAnimation?.kill();
  if (!duration||motion.checked||!gsap) {
    scrollTo({top,behavior:"instant"});
    return;
  }
  const position={y:scrollY};
  anchorAnimation=gsap.to(position,{y:top,duration,ease:"power1.inOut",onUpdate:()=>{
    scrollTo({top:position.y,behavior:"instant"});
  },onComplete:()=>{anchorAnimation=null;},onInterrupt:()=>{anchorAnimation=null;}});
}
document.addEventListener("click",(event)=>{
  const anchor=event.target.closest("a");
  const hash=anchor?.getAttribute("href");
  if(!hash?.startsWith("#")||!byId(hash.slice(1))||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(anchor.classList.contains("start")&&!motion.checked) {
    event.preventDefault();
    preview=null;
    previewPending=false;
    scrollToPosition(timeline.driverPoint(),7.3);
    return;
  }
  if(anchor.classList.contains("drive")&&!motion.checked) {
    event.preventDefault();
    preview=null;
    previewPending=false;
    scrollToPosition(timeline.ignitionPoint(),.58);
    return;
  }
  event.preventDefault();
  navigate(hash,{smooth:!!anchor.closest(".grand-prix-map,#cinema-checkpoints")});
});
for (const eventName of ["wheel","touchstart","keydown"]) {
  addEventListener(eventName,()=>anchorAnimation?.kill(),{passive:true});
}
addEventListener("popstate",()=>navigate(location.hash||"#garage",{push:false}));
addEventListener("resize",refresh,{passive:true});
document.addEventListener("visibilitychange",()=>{
  if(document.hidden) host.querySelectorAll("video").forEach((video)=>video.pause());
  else {
    preview=null;
    y=scrollY;
    schedule();
  }
});
function startPagePreview() {
  if (initialPreviewStarted) return;
  initialPreviewStarted=true;
  requestAnimationFrame(()=>{
    measure();
    y=scrollY;
    previewPending=true;
    schedule();
  });
}
addEventListener("pageshow",startPagePreview);
document.addEventListener("toggle",(event)=>{
  if(event.target instanceof HTMLDetailsElement) refresh();
},true);
motion.addEventListener("change",()=>{
  applyPreferences();
  if (location.hash) navigate(location.hash,{push:false});
});
pause.addEventListener("click",()=>{
  paused=!paused;
  pause.setAttribute("aria-pressed",String(paused));
  pause.textContent=paused?"Resume footage":"Pause footage";
  schedule();
});

function updateControls() {
  const disabled=postersSelected();
  for (const button of enableButtons) button.hidden=!disabled;
  pause.hidden=disabled;
}

function enableVideos() {
  if (motion.checked) motion.click();
  else {
    applyPreferences();
    previewPending=true;
  }
  paused=false;
  preview=null;
  previewPending=true;
  y=scrollY;
  pause.setAttribute("aria-pressed","false");
  pause.textContent="Pause footage";
  schedule();
}

for (const button of enableButtons) button.addEventListener("click",enableVideos);

function applyPreferences() {
  document.body.classList.toggle("cinema-active",!motion.checked);
  host.hidden=motion.checked;
  hud.hidden=false;
  updateControls();
  if(motion.checked) filmDeck.reset();
  previousPanel=-1;
  panelProgress.clear();
  measure();
  refresh();
}

if (typeof IntersectionObserver==="function") {
  const observed=(entries)=>{
    for(const entry of entries) observers.set(entry.target,entry);
    filmDeck.observe([...observers.values()]);
  };
  preloadObserver=new IntersectionObserver(observed,{rootMargin:"80% 0px 80% 0px"});
  approach.forEach((node)=>preloadObserver.observe(node));
  for(const name of ["ignition-race","driver-reveal"]) {
    const marker=document.createElement("span");
    marker.className="cinema-preload";
    marker.dataset.preload=name;
    approach[0].append(marker);
    preloadObserver.observe(marker);
  }
}
prepareAnimations();
applyPreferences();
if(ScrollTrigger) {
  routeTrigger=ScrollTrigger.create({
    start:0,end:()=>Math.max(1,document.documentElement.scrollHeight-innerHeight),
    invalidateOnRefresh:true,
    onUpdate:(self)=>onScroll(self.scroll())
  });
}
if(!ScrollTrigger) addEventListener("scroll",()=>onScroll(scrollY),{passive:true});
if (typeof ResizeObserver==="function") {
  layoutObserver=new ResizeObserver(refresh);
  layoutObserver.observe(document.querySelector("main"));
}
addEventListener("pagehide",(event)=>{
  if(event.persisted) return;
  routeTrigger?.kill();
  layoutObserver?.disconnect();
  preloadObserver?.disconnect();
  anchorAnimation?.kill();
  for(const animation of contentAnimations.values()) animation.kill();
  cancelAnimationFrame(request);
  cancelAnimationFrame(refreshId);
  clearTimeout(settleTimer);
  filmDeck.reset();
});
if(location.hash) navigate(location.hash,{push:false});
if(document.readyState==="complete") startPagePreview();
schedule();
