import {band,workshopLeg,finishLeg} from "./timeline.js?v=nfp3";

const garage=["garage-entry",0,3.93];
const ignition=["ignition-race",0,3.93];
const driver=["driver-reveal",0,3.90];
const track="track-acceleration";
const city="checkpoint-racing";

const laps=[
  {cuts:[[track,.05,3.62,.36],[city,.03,2.78,.92]], accent:"#45c8ff", beat:"gate"},
  {cuts:[[city,.65,2.86,.38],[track,2.20,3.68,.91]], accent:"#50d7bd", beat:"sweep"},
  {cuts:[["ignition-race",1.65,3.82,.36],[city,1.15,3.48,.93]], accent:"#ff5878", beat:"brake"},
  {cuts:[[track,.92,3.20,.30],[city,1.92,3.84,.89]], accent:"#b69cff", beat:"apex"},
  {cuts:[[city,.08,2.34,.54],[track,1.65,3.75,.95]], accent:"#ffc074", beat:"boost"},
  {cuts:[[track,2.08,3.84,.27],[city,2.10,3.87,.90]], accent:"#dac5ff", beat:"coast"}
];
const stages=[
  {cuts:[[track,.28,1.34,.68],["driver-reveal",1.64,3.72,.95]],accent:"#72cfff",beat:"pit"},
  {cuts:[[city,1.42,3.18,.72],["driver-reveal",2.24,3.58,.94]],accent:"#69e1ca",beat:"sector"},
  {cuts:[[city,.30,1.78,.85]],accent:"#a8a6ff",beat:"strategy"},
  {cuts:[[track,.15,1.77,.56],["driver-reveal",1.65,3.82,.96]],accent:"#e9b885",beat:"showcase"},
  {cuts:[[city,2.18,3.81,.86]],accent:"#ff637c",beat:"finish"}
];
const intro={cuts:[[...garage,.365],[...ignition,.655],[...driver,1]],accent:"#ff4969",beat:"ignition"};
const holdIntro={clip:"driver-reveal",time:3.88,next:track,accent:intro.accent,beat:intro.beat};

function selectCut({cuts,accent,beat},progress,nextDefault) {
  const found=cuts.findIndex((cut)=>progress<=cut[3]);
  const index=found<0?cuts.length-1:found;
  const [clip,start,end,edge]=cuts[index];
  const entry=index?cuts[index-1][3]:0;
  const u=Math.max(0,Math.min(1,(progress-entry)/(edge-entry)));
  const speedRamp=u*.78+(u*u*(3-2*u))*.22;
  return {clip,time:start+(end-start)*speedRamp,next:cuts[index+1]?.[0]??nextDefault,accent,beat};
}

export function editAt({leg,t},directAbout) {
  if (leg===1) {
    if (directAbout) return holdIntro;
    if (t<.012) return {clip:null,time:0,next:garage[0],accent:intro.accent,beat:"garage"};
    return selectCut(intro,t,track);
  }
  const index=leg-2;
  const edit=leg<workshopLeg?laps[index]:stages[leg-workshopLeg];
  const nextEdit=leg<workshopLeg?laps[index+1]??stages[0]:stages[leg-workshopLeg+1];
  const shot=selectCut(edit,t,nextEdit?.cuts[0][0]??null);
  return {...shot,checkpoint:band(t,.57,.84),finish:leg===finishLeg&&t>.80};
}
