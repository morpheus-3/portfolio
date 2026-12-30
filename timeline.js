export const lapIds=["projects","lap-claimflow","lap-refund","lap-studyai","lap-prime-trade","lap-azzurro"];
export const destinationIds=["garage","about",...lapIds,"skills","experience","playbook","collection","contact"];
export const destinationNames=["Underground Garage","Driver Ignition","Enterprise Intelligence","Financial Operations",
  "Autonomous Decision","Learning Intelligence","Market Intelligence","Hospitality Intelligence",
  "Performance Tuning","Career Summit","Engineering Playbook","Trophy Garage","Finish Line"];
export const workshopLeg=2+lapIds.length;
export const finishLeg=destinationIds.length-1;

const clamp=(value)=>Math.min(1,Math.max(0,value));
export const ease=(value)=>{const t=clamp(value);return t*t*(3-2*t);};
export const band=(value,start,end)=>ease((value-start)/(end-start));

export function makeTimeline(stops) {
  const panels=destinationIds.map((id)=>document.getElementById(id));
  const legs=panels.map((panel,index)=>{
    if (!index) return null;
    const road=document.createElement("div");
    road.className=index===1?"race-leg launch-leg":"race-leg";
    road.setAttribute("aria-hidden","true");
    if(index===1) {
      const track=document.createElement("div");
      track.className="ignition-track";
      panel.before(track);
      track.append(road,panel);
    } else panel.before(road);
    return road;
  });
  let coordinates=[];
  let panelBounds=[];
  const shape=()=>{
    const offset=scrollY;
    const height=innerHeight;
    let priorEnd=0;
    coordinates=legs.map((leg,index)=>{
      if (!leg) return null;
      const rect=leg.getBoundingClientRect();
      const end=rect.bottom+offset-height*.21;
      const start=Math.max(priorEnd,rect.top+offset-height*(index===1?1:.63));
      priorEnd=end;
      return {start,end};
    });
    panelBounds=panels.slice(2).map((panel)=>{
      const rect=panel.getBoundingClientRect();
      return {top:rect.top+offset,bottom:rect.bottom+offset};
    });
  };
  function coversFilm(y,top,bottom) {
    const start=y+top,end=y+bottom;
    return panelBounds.some((panel)=>panel.top<end&&panel.bottom>start);
  }

  function sample(y) {
    let leg=1;
    while (leg<stops.length-1&&y>coordinates[leg+1].start) leg++;
    const {start,end}=coordinates[leg];
    const t=clamp((y-start)/Math.max(end-start,1));
    const intro=leg===1;
    const launch=leg===2?.28:.08;
    const drive=clamp((t-launch)/(.88-launch));
    const distance=stops[leg-1]+(stops[leg]-stops[leg-1])*ease(drive);
    const ignite=intro?band(t,.775,.92):1;
    const burnout=leg===2?band(t,.028,.16)*(1-band(t,.22,.39)):0;
    const drift=intro?0:band(t,.66,.75)*(1-band(t,.84,.94));
    const cover=intro?0:band(t,.74,.81)*(1-band(t,.86,.966));
    const active=leg===finishLeg?"CONTACT_FINALE":leg===workshopLeg?"TECH_WORKSHOP":
      leg===workshopLeg+1?"CAREER_MAP":leg===workshopLeg+2?"ENGINEERING_PLAYBOOK":leg===workshopLeg+3?"COLLECTION":"PROJECT_INSPECTION";
    const phase=intro
      ?(t<.012?"GARAGE":t<.15?"CHARACTER_INTRO":t<.35?"HELMET_EQUIP":t<.55?"WALK_TO_CAR":t<.75?"ENTER_VEHICLE":"IGNITION")
      :leg===2&&t<.28?(t<.028?"IGNITION":"BURNOUT")
      :t<.06?"SECTION_EXIT":t<.62?"RACING":t<.72?"PROJECT_LAP":
        t<.78?"DRIFT":t<.90?"SMOKE_TRANSITION":t<.979?"SECTION_REVEAL":active;
    return {leg,t,distance,ignite,burnout,drift,cover,phase};
  }
  return {shape,sample,coversFilm,driverPoint:()=>Math.floor(coordinates[1].end),ignitionPoint:()=>coordinates[1].start+(coordinates[1].end-coordinates[1].start)*.056};
}
