import * as T from "./vendor/three.module.min.js";
import {makeCar,makeTrack,roadX,roadSlope,stops} from "./world.js?v=nfp3";
import {makeTimeline,destinationIds,destinationNames,workshopLeg,finishLeg,band} from "./timeline.js?v=nfp3";
import {makeSmoke,makeRain} from "./smoke.js";
import {mountPortfolio} from "./career.js?v=nfp3";
import {makeRacer} from "./racer.js";

const byId = (id)=>document.getElementById(id);
const hud=byId("race-hud");
const host=byId("world");
const boot=byId("boot");
const quality=byId("graphics");
const reduced=byId("motion");
const selection=mountPortfolio();
const carAudio=new Audio("./assets/car-engine.mp3");
const volume=byId("race-volume");
carAudio.preload="auto";
carAudio.loop=true;
carAudio.volume=Number(volume.value);
const clamp=T.MathUtils.clamp;
const damp=T.MathUtils.damp;
const lerp=T.MathUtils.lerp;
const nextFrame=()=>new Promise((resolve)=>requestAnimationFrame(resolve));
const cameraNames=["Director","Chase","Wheel","Side","Aerial"];
const driveKeys=new Set(["KeyW","ArrowUp","KeyS","ArrowDown","KeyA","ArrowLeft","KeyD","ArrowRight","Space","ShiftLeft","ShiftRight"]);

function setLoading(step,message) {
  byId("boot-progress").value=step;
  byId("boot-status").textContent=message;
}

async function start() {
  if (reduced.checked) {
    await new Promise((resolve)=>reduced.addEventListener("change",resolve,{once:true}));
    return start();
  }
  let renderer;
  try {
    renderer=new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:"high-performance"});
  } catch {
    document.body.classList.add("webgl-fallback");
    return;
  }
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.22;
  renderer.domElement.setAttribute("aria-hidden","true");
  host.append(renderer.domElement);
  const scene=new T.Scene();
  scene.background=new T.Color(0x111b30);
  scene.fog=new T.FogExp2(0x111b30,.025);
  const sky=new T.HemisphereLight(0x9eb5f3,0x55445c,2.1);
  const key=new T.DirectionalLight(0xc2e2ff,3.4);
  key.position.set(-3,5,2);
  const fill=new T.DirectionalLight(0xfa2046,1.6);
  fill.position.set(5,1,-4);
  scene.add(sky,key,fill);

  boot.hidden=false;
  setLoading(0,"INITIALIZING ENGINE");
  await nextFrame();
  const reflectionScene=new T.Scene();
  reflectionScene.background=new T.Color(0x253149);
  const softboxes=new T.PlaneGeometry(1,1);
  const reflections=[
    [0,5,0,0xdcecff,10,2.8],
    [-5,2.8,3,0x246fff,5.5,1.4],
    [6,1.4,0,0xea1240,7,1],
    [0,1,6,0xff4971,4.9,.65],
  ];
  for (const [x,y,z,color,width,height] of reflections) {
    const panel=new T.Mesh(softboxes,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    panel.position.set(x,y,z);
    panel.scale.set(width,height,1);
    panel.lookAt(0,0,0);
    reflectionScene.add(panel);
  }
  const pmrem=new T.PMREMGenerator(renderer);
  const environment=pmrem.fromScene(reflectionScene,.06,.1,28,{size:128});
  scene.environment=environment.texture;
  scene.environmentIntensity=.68;
  softboxes.dispose();
  reflectionScene.traverse((object)=>object.material?.dispose());
  pmrem.dispose();
  const car=makeCar(scene);
  const racer=makeRacer(car);
  setLoading(1,"LOADING ENVIRONMENT");
  await nextFrame();
  const world=makeTrack(scene);
  const smoke=makeSmoke(scene);
  const rain=makeRain(scene);
  setLoading(2,"PREPARING RACE");
  await nextFrame();

  const camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,.09,170);
  const timeline=makeTimeline(stops);
  const drive=byId("drive-mode"), pause=byId("pause-mode");
  const progress=byId("journey-meter"), route=byId("hud-route"), dot=byId("hud-dot");
  const panels=destinationIds.map(byId);
  const routeLength=route.getTotalLength();
  const gl=renderer.getContext();
  const pointSize=gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE)[1];
  const keys=new Set();
  const portrait=matchMedia("(max-width:760px)");
  const lane=new T.Vector3(), look=new T.Vector3(), currentLook=new T.Vector3();
  const view=new T.Vector3(), wheelView=new T.Vector3();
  const vehicle={d:0,x:0,heading:0,speed:0,nitro:1,steer:0};
  let playing=false, paused=false, soundPlaying=false, audioStarting=false, audioStopTimer=0, lastAudioScroll=scrollY, cameraMode=0, orbit=0, orbitPointer=null, orbitStart=0;
  let inspecting=false, incoming=null, currentLap=-1;
  let time=0, last=0, lastHud=0, wheelTurn=0, distance=0, previousDistance=0, filteredSpeed=0;
  let cameraReady=false, ignitionPlayed=false, activeGear=0, phase="", tireSmoke=0;
  let running=true, pixelRatio=1, adaptive=1, nextFrameId=0, frameRate=60, lastAdapt=0;
  const session=new AbortController();
  const on=(target,event,handler,options={})=>target.addEventListener(event,handler,{...options,signal:session.signal});

  function startScrollAudio() {
    if (soundPlaying||audioStarting||document.hidden) return;
    audioStarting=true;
    carAudio.play().then(()=>{
      if (document.hidden) {
        carAudio.pause();
        soundPlaying=false;
      } else soundPlaying=true;
    }).catch(()=>{soundPlaying=false;}).finally(()=>{audioStarting=false;});
  }
  function noteScrollActivity() {
    startScrollAudio();
    clearTimeout(audioStopTimer);
    audioStopTimer=setTimeout(()=>{
      soundPlaying=false;
      carAudio.pause();
    },15000);
  }
  function updateScrollAudio() {
    if (Math.abs(scrollY-lastAudioScroll)>1) noteScrollActivity();
    lastAudioScroll=scrollY;
  }
  on(window,"wheel",noteScrollActivity,{passive:true});
  let touchY=null;
  on(window,"touchstart",(event)=>{touchY=event.touches[0]?.clientY??null;},{passive:true});
  on(window,"touchmove",(event)=>{
    const nextY=event.touches[0]?.clientY;
    if(touchY!==null&&nextY!==touchY)noteScrollActivity();
    if(nextY!==undefined)touchY=nextY;
  },{passive:true});
  on(window,"touchend",()=>{touchY=null;},{passive:true});
  on(window,"scroll",updateScrollAudio,{passive:true});
  on(window,"keydown",(event)=>{
    if (["ArrowDown","ArrowUp","PageDown","PageUp","Space"].includes(event.code)) noteScrollActivity();
  });
  on(volume,"input",()=>{carAudio.volume=Number(volume.value);});

  function fit() {
    const base=quality.value==="low" ? .7 : quality.value==="high" ? 1.55 : portrait.matches ? .85 : 1.05;
    pixelRatio=Math.min(devicePixelRatio,base)*adaptive;
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(innerWidth,innerHeight,false);
    camera.aspect=innerWidth/innerHeight;
    camera.updateProjectionMatrix();
    timeline.shape();
  }

  function inspect(value) {
    inspecting=value;
    orbitPointer=null;
    document.body.classList.toggle("inspecting",value);
    byId("inspect-car").setAttribute("aria-pressed",String(value));
    byId("inspect-car").textContent=value?"Exit inspection":"Inspect GS-01";
    if (!value) orbit=0;
  }
  function pauseRace(value) {
    paused=value;
    keys.clear();
    pause.textContent=value?"Resume":"Pause";
    pause.setAttribute("aria-pressed",String(value));
  }
  function playMode(value) {
    if (value===playing) return;
    if (value&&inspecting) inspect(false);
    if (value) {
      vehicle.d=distance; vehicle.x=car.root.position.x; vehicle.heading=-car.root.rotation.y;
      vehicle.speed=0; vehicle.nitro=1; vehicle.steer=0;
      byId("touch-drive").hidden=false;
      byId("driving-help").hidden=false;
    } else {
      byId("touch-drive").hidden=true;
      byId("driving-help").hidden=true;
    }
    playing=value;
    document.documentElement.classList.toggle("play-mode",value);
    drive.textContent=value?"Exit play mode":"Play mode";
    drive.setAttribute("aria-pressed",String(value));
    keys.clear();
    pauseRace(false);
  }
  function changeCamera() {
    cameraMode=(cameraMode+1)%cameraNames.length;
    byId("camera-mode").textContent=cameraNames[cameraMode];
  }
  function handleReduced() {
    if (reduced.checked) {
      playMode(false);
      inspect(false);
      pauseRace(false);
    }
    document.body.classList.toggle("world-active",!reduced.checked);
    hud.hidden=reduced.checked;
    cameraReady=false;
    fit();
  }
  function physics(dt) {
    const up=keys.has("KeyW")||keys.has("ArrowUp");
    const brake=keys.has("KeyS")||keys.has("ArrowDown");
    const left=keys.has("KeyA")||keys.has("ArrowLeft");
    const right=keys.has("KeyD")||keys.has("ArrowRight");
    const hand=keys.has("Space");
    const boost=up&&(keys.has("ShiftLeft")||keys.has("ShiftRight"))&&vehicle.nitro>.01;
    vehicle.nitro=clamp(vehicle.nitro+dt*(boost?-.29:.055),0,1);
    const drag=.18*vehicle.speed+.009*vehicle.speed*vehicle.speed;
    vehicle.speed=clamp(vehicle.speed+dt*((up?13:0)+(boost?15:0)-(brake?23:0)-(hand?4:0)-drag),0,boost?78:59);
    vehicle.steer=damp(vehicle.steer,Number(right)-Number(left),7,dt);
    const yaw=vehicle.steer*(hand?1.8:1.1)*clamp(vehicle.speed/10,0,1);
    vehicle.heading=clamp(vehicle.heading+yaw*dt,-1.34,1.34);
    vehicle.d=clamp(vehicle.d+Math.cos(vehicle.heading)*vehicle.speed*dt,0,stops.at(-1)+15);
    vehicle.x+=Math.sin(vehicle.heading)*vehicle.speed*dt*(hand?.67:1);
    const center=roadX(vehicle.d);
    if (Math.abs(vehicle.x-center)>6.15) {
      vehicle.x=clamp(vehicle.x,center-6.15,center+6.15);
      vehicle.speed*=Math.pow(.45,dt*2.1);
      vehicle.heading=damp(vehicle.heading,Math.atan(roadSlope(vehicle.d)),2.8,dt);
    }
    if (vehicle.d>=stops.at(-1)+15) vehicle.speed=0;
    return { hand, boost, slip:hand&&vehicle.speed>2?Math.max(.25,Math.abs(vehicle.steer)):0, brake };
  }

  function updateCamera(sample, speed, dt) {
    const onStage=sample.t>.97;
    const initial=(sample.leg===1||sample.leg===2&&sample.t<.31)&&!playing;
    const character=initial&&sample.leg===1&&sample.t>.016&&sample.t<.79;
    const ignitionCockpit=initial&&sample.leg===1?band(sample.t,.735,.80)*(1-band(sample.t,.86,.95)):0;
    const characterArrival=!playing&&sample.t>.91&&[workshopLeg,finishLeg].includes(sample.leg);
    const side=sample.leg%2?1:-1;
    const drift=playing?0:sample.drift;
    const vertical=portrait.matches ? 1.03 : 0;
    const entry=sample.leg===workshopLeg?(selection.tuning-2.5)*.10:0;
    const ignition=sample.ignite;
    let cameraOffsetX=0, height=2.3, length=6.9;
    if (initial) {
      const angle=.58+orbit+sample.burnout*.62;
      cameraOffsetX=Math.sin(angle)*(6.8-ignition*.9)*(portrait.matches?.85:1);
      length=Math.cos(angle)*(7.5-ignition*.65)*(portrait.matches?1.47:1);
      height=lerp(2.8,1.07,sample.burnout)+(portrait.matches?.4:0);
      if (character) {
        const closer=band(sample.t,.02,.22);
        cameraOffsetX=lerp(-5.8,-4.8,closer)-(portrait.matches?1.0:0);
        length=lerp(5.65,3.95,closer)+(portrait.matches?2.05:0);
        height=portrait.matches?2.15:1.66;
      }
      if (ignitionCockpit>.005) {
        cameraOffsetX=lerp(cameraOffsetX,-1.30,ignitionCockpit);
        length=lerp(length,1.10,ignitionCockpit);
        height=lerp(height,.97,ignitionCockpit);
      }
    } else if (distance>149 && distance<181 && !playing) {
      const tunnel=band(distance,149,155)*(1-band(distance,175,181));
      cameraOffsetX=1.4*tunnel;
      height=lerp(2.3,1.45,tunnel);
      length=lerp(7.1,5.8,tunnel);
    } else if (onStage && !playing) {
      const finale=sample.leg===finishLeg;
      const angle=finale ? .43+Math.sin(time*.24)*.17 : .66*side+entry;
      cameraOffsetX=Math.sin(angle)*6.5;
      length=Math.cos(angle)*7.2;
      height=finale?2.3:2.7;
      if(characterArrival) {
        const arrival=band(sample.t,.91,.997);
        cameraOffsetX=lerp(-5.1,-4.52+entry,arrival);
        length=lerp(5.9,portrait.matches?6.0:3.95,arrival);
        height=portrait.matches?2.3:1.85;
      }
    } else {
      cameraOffsetX=side*drift*5.3;
      length=lerp(7.5,4.5,drift);
      height=lerp(2.5,1.8,drift);
    }
    if (cameraMode===1) {cameraOffsetX=0;height=2.4;length=7.3;}
    if (cameraMode===2) {cameraOffsetX=2.05;height=.68;length=2.9;}
    if (cameraMode===3) {cameraOffsetX=6.8;height=1.62;length=1.9;}
    if (cameraMode===4) {cameraOffsetX=2.6;height=9.8;length=7;}
    const heading=playing?vehicle.heading:Math.atan(roadSlope(distance));
    const framing=characterArrival?(portrait.matches?-1.25:.22):
      character?(portrait.matches?-1.82:-1.72):onStage&&!playing&&!portrait.matches?-1.22:0;
    lane.set(Math.cos(heading)*cameraOffsetX-Math.sin(heading)*length,height+vertical,
      Math.sin(heading)*cameraOffsetX+Math.cos(heading)*length);
    view.copy(car.root.position).add(lane);
    look.copy(car.root.position).add(wheelView.set(
      ignitionCockpit>.3?.14:framing,
      ignitionCockpit>.3?.78:character||characterArrival?(portrait.matches?.52:1.02):portrait.matches&&initial?.26:.69,
      ignitionCockpit>.3?-.52:character||characterArrival?(portrait.matches?.72:.1):portrait.matches&&initial?.35:-.68));
    if (portrait.matches&&(character||characterArrival)&&ignitionCockpit<.3) {
      const actor=racer.root.position;
      look.copy(car.root.localToWorld(wheelView.set(actor.x+.24,.79,actor.z-.15)));
    }
    if (!cameraReady) {
      camera.position.copy(view); currentLook.copy(look); cameraReady=true;
    } else {
      const weight=1-Math.exp(-dt*(character||characterArrival?8.2:5.6));
      camera.position.lerp(view,weight);
      currentLook.lerp(look,weight);
    }
    camera.lookAt(currentLook);
    const targetFov=ignitionCockpit>.5?68:49+vertical*7+speed*.081;
    camera.fov=damp(camera.fov,targetFov,4.2,dt);
    camera.updateProjectionMatrix();
  }

  function frame(now) {
    if (!running) return;
    nextFrameId=requestAnimationFrame(frame);
    const raw=last?Math.min(.25,(now-last)/1000):.016;
    last=now;
    if (document.hidden || reduced.checked || paused) return;
    const dt=clamp(raw,.001,.065);
    time+=dt;
    const sample=timeline.sample(scrollY);
    const driverScene=!playing&&sample.leg===1;
    const introStep=driverScene?(sample.t<.045?0:sample.t<.16?1:sample.t<.28?2:sample.t<.42?3:sample.t<.61?4:5):5;
    document.body.toggleAttribute("data-driver-intro",driverScene&&introStep>0);
    if (!driverScene) document.body.removeAttribute("data-driver-intro");
    const profile=panels[1];
    if (profile.dataset.reveal!==String(introStep)) profile.dataset.reveal=introStep;
    if (incoming!==panels[sample.leg]) {
      incoming?.classList.remove("incoming");
      incoming=panels[sample.leg];
    }
    incoming.classList.toggle("incoming",!driverScene&&!playing&&sample.t>.4&&sample.t<.998);
    if (sample.t>.4&&sample.t<.998) incoming.style.setProperty("--reveal",band(sample.t,.856,.988).toFixed(3));
    const state=playing?physics(dt):{hand:false,boost:false,slip:0,brake:false};
    const target=playing?vehicle.d:sample.distance;
    distance=damp(distance,target,playing?16:7.4,dt);
    const delta=distance-previousDistance;
    previousDistance=distance;
    const cinematicSlip=playing?0:sample.drift;
    const slip=playing?state.slip:cinematicSlip;
    const burnout=playing?0:sample.burnout;
    const coverage=playing?0:sample.cover;
    const speed=playing?vehicle.speed*3.6:Math.min(265,Math.abs(delta/dt)*3.6);
    filteredSpeed=damp(filteredSpeed,speed,8,dt);
    const roadAngle=Math.atan(roadSlope(distance));
    const pathX=playing?vehicle.x:roadX(distance)+slip*Math.sin(sample.leg*1.8)*1.9;
    car.root.position.x=damp(car.root.position.x,pathX,11,dt);
    car.root.position.z=-distance;
    let yaw=playing?-vehicle.heading:-roadAngle+slip*.48*(sample.leg%2?1:-1);
    if (playing&&state.hand) yaw-=vehicle.steer*state.slip*.29;
    car.root.rotation.y=damp(car.root.rotation.y,yaw,8,dt);
    car.body.rotation.z=damp(car.body.rotation.z,slip*.06*(playing?vehicle.steer:1),6,dt);
    const ignition=playing?1:sample.ignite;
    const actorScene=!playing&&(sample.leg===workshopLeg||sample.leg===finishLeg)&&sample.t>.87;
    const departingWorkshop=!playing&&sample.leg===workshopLeg+1&&sample.t<.09;
    const racerMode=driverScene?"intro":actorScene?(sample.leg===finishLeg?"finish":"workshop"):
      departingWorkshop?"workshop":"seated";
    const racerTime=driverScene?sample.t:actorScene?band(sample.t,.87,1):
      departingWorkshop?1-band(sample.t,0,.085):1;
    racer.update(racerMode,racerTime,time);
    car.dash.emissiveIntensity=.06+ignition*2.0;
    car.ignitionLamp.emissiveIntensity=.2+ignition*1.2;
    car.body.position.y=(Math.sin(time*47)*.003+Math.sin(distance*2.8)*.006)*ignition;
    car.body.rotation.x=damp(car.body.rotation.x,state.brake?-.025:burnout*.018,5,dt);
    const gear=filteredSpeed<1?0:Math.min(6,Math.floor(filteredSpeed/39)+1);
    const rpm=ignition<.02?0:Math.round(ignition*(900+burnout*5600+(filteredSpeed%39)*111+(state.boost?900:0)));
    wheelTurn-=delta/.376;
    const steering=playing?vehicle.steer*.47:clamp((roadSlope(distance+2)-roadSlope(distance))*3,-.26,.26)-cinematicSlip*.28;
    car.wheels.forEach(({hub,spin,front})=>{
      hub.rotation.y=damp(hub.rotation.y,front?steering:0,9,dt);
      spin.rotation.x=wheelTurn+(front?0:-time*burnout*18);
    });
    car.rear.emissiveIntensity=.15+ignition*(state.brake||slip>.3?4.4:2.35);
    car.front.emissiveIntensity=.12+ignition*2.8;
    car.tailGlow.intensity=ignition*(10+slip*15);
    car.headGlow.intensity=quality.value==="low"?0:ignition*44;
    car.boostJets.forEach((jet,i)=>{
      jet.visible=state.boost;
      if (state.boost) jet.scale.y=.72+.35*Math.sin(time*43+i);
    });
    world.destinations.forEach(({group},i)=>{
      group.visible=Math.abs(stops[i]-distance)<(quality.value==="low"?63:96);
    });
    world.tunnel.visible=distance>85&&distance<240;
    world.destinations[0].door.position.y=band(distance,0,14)*5.7+(playing?2:0);
    world.destinations[finishLeg].door.position.y=band(distance,765,782)*5.6;
    const zone=playing?Math.min(finishLeg,stops.filter((s)=>s<distance+24).length-1):sample.leg-(sample.t<.30?1:0);
    const zoneIndex=Math.max(0,zone);
    const accent=world.destinations[zoneIndex].color;
    world.surface.uniforms.glow.value.lerp(accent,dt*3);
    world.surface.uniforms.car.value.copy(car.root.position);
    fill.color.lerp(accent,dt*2);
    if (!playing&&sample.leg===workshopLeg&&sample.t>.93) {
      const tuneColors=[0xff415d,0xb785ff,0x58b9ff,0x81f2d1,0xffbe64];
      const component=new T.Color(tuneColors[Math.floor(selection.tuning)]??0xe6243f);
      fill.color.lerp(component,.48);
      fill.intensity=damp(fill.intensity,2.35,5,dt);
    } else fill.intensity=damp(fill.intensity,1.6,5,dt);
    for (const [i,traffic] of world.traffic.entries()) {
      const trafficD=30+(i*31+time*(4+i*.35))%720;
      traffic.visible=Math.abs(trafficD-distance)<105 && stops.every((stop)=>Math.abs(trafficD-stop)>20);
      if (traffic.visible) {
        traffic.position.set(roadX(trafficD)+(i%2?3.7:-3.7),0,-trafficD);
        traffic.rotation.y=-Math.atan(roadSlope(trafficD))+(i%2?0:Math.PI);
      }
    }

    updateCamera(sample,filteredSpeed,dt);
    tireSmoke=damp(tireSmoke,Math.max(burnout,slip,state.boost?.15:0,driverScene?ignition*.12:0),9,dt);
    smoke.update({car:car.root,camera,clock:time,amount:tireSmoke,cover:coverage,
      height:innerHeight*pixelRatio,limit:pointSize,quality:quality.value});
    const indoors=(distance<23||distance>745||(distance>145&&distance<184)
      || stops.slice(2,-1).some((stop)=>Math.abs(stop-distance)<11));
    rain.update(camera,time,filteredSpeed,!indoors,quality.value);
    renderer.render(scene,camera);

    const nextPhase=playing?"PLAY MODE":sample.phase;
    if (nextPhase!==phase) {
      phase=nextPhase;
      document.body.dataset.phase=phase;
      const garage=phase==="GARAGE";
      byId("inspect-car").hidden=!garage;
      if (!garage&&inspecting) inspect(false);
    }
    if (now-lastHud>95) {
      lastHud=now;
      const index=playing?zoneIndex:sample.leg-(sample.t<.04?1:0);
      const fraction=clamp(distance/stops.at(-1),0,1);
      byId("race-phase").textContent=phase.replaceAll("_"," ");
      const ignitionProgress=byId("ignition-progress");
      ignitionProgress.hidden=!driverScene||sample.t<.012;
      ignitionProgress.value=sample.t;
      if (currentLap!==sample.leg) {currentLap=sample.leg;selection.selectLap(currentLap);}
      byId("race-destination").textContent=phase==="IGNITION"?"ENGINE ONLINE / SCROLL TO ACCELERATE"
        :phase==="BURNOUT"?"RACE MODE ACTIVATED"
        :destinationNames[Math.max(0,index)];
      byId("speed").textContent=String(Math.round(filteredSpeed)).padStart(3,"0");
      byId("gear").textContent=gear||"N";
      byId("rpm").value=clamp(rpm,0,8000);
      byId("nitro").value=playing?vehicle.nitro:1;
      progress.value=fraction;
      const point=route.getPointAtLength(fraction*routeLength);
      dot.setAttribute("cx",point.x);dot.setAttribute("cy",point.y);
      if (ignition<.05) ignitionPlayed=false;
      activeGear=gear;
    }
    frameRate=damp(frameRate,1/raw,1.4,dt);
    if (quality.value==="balanced" && now-lastAdapt>2700) {
      lastAdapt=now;
      if (frameRate<28&&adaptive>.7) {adaptive=Math.max(.7,adaptive-.1);fit();}
      else if (frameRate>52&&adaptive<1) {adaptive=Math.min(1,adaptive+.05);fit();}
    }
  }

  on(drive,"click",()=>{playMode(!playing);drive.blur();});
  on(byId("inspect-car"),"click",()=>inspect(!inspecting));
  on(pause,"click",()=>pauseRace(!paused));
  on(byId("camera-mode"),"click",changeCamera);
  on(quality,"change",()=>{adaptive=1;fit();});
  on(reduced,"change",handleReduced);
  on(window,"resize",fit,{passive:true});
  on(window,"blur",()=>keys.clear());
  on(document,"visibilitychange",()=>{
    if(document.hidden){
      keys.clear();
      soundPlaying=false;
      carAudio.pause();
      clearTimeout(audioStopTimer);
    }
  });
  on(window,"keydown",(event)=>{
    if (!playing||event.target.closest?.("dialog")||byId("preferences").open) return;
    if (event.code==="Escape") {event.preventDefault();pauseRace(!paused);return;}
    if (event.code==="KeyC") {event.preventDefault();if(!event.repeat)changeCamera();return;}
    if (!driveKeys.has(event.code) || (event.code==="Space"&&event.target.closest?.("button,a"))) return;
    event.preventDefault();
    if (!paused) keys.add(event.code);
  });
  on(window,"keyup",(event)=>keys.delete(event.code));
  document.querySelectorAll("[data-drive]").forEach((button)=>{
    on(button,"pointerdown",(event)=>{
      event.preventDefault();button.setPointerCapture(event.pointerId);
      if (!paused) keys.add(button.dataset.drive);
    });
    for (const name of ["pointerup","pointercancel","lostpointercapture"]) on(button,name,()=>keys.delete(button.dataset.drive));
  });
  on(document,"pointerdown",(event)=>{
    if (playing||!inspecting||phase!=="GARAGE"||!event.target.closest("#garage")||event.target.closest("a,button")) return;
    orbitPointer=event.pointerId;orbitStart=event.clientX;
  });
  on(document,"pointermove",(event)=>{
    if (event.pointerId!==orbitPointer) return;
    orbit=clamp(orbit+(event.clientX-orbitStart)*.008,-1.1,1.05);
    orbitStart=event.clientX;
  });
  for (const name of ["pointerup","pointercancel"]) on(document,name,()=>{orbitPointer=null;});
  function alignToScroll() {
    distance=timeline.sample(scrollY).distance;
    previousDistance=distance;
    filteredSpeed=0;
    car.root.position.set(roadX(distance),0,-distance);
    cameraReady=false;
  }
  on(window,"popstate",()=>requestAnimationFrame(alignToScroll));
  on(document,"click",(event)=>{
    const anchor=event.target.closest("a");
    const hash=anchor?.getAttribute("href");
    if (!hash?.startsWith("#") || reduced.checked || !document.body.classList.contains("world-active")
      || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (playing) playMode(false);
    if (paused) pauseRace(false);
    if (anchor.classList.contains("start")) {
      event.preventDefault();
      window.scrollTo({top:timeline.ignitionPoint(),behavior:"smooth"});
      return;
    }
    if (anchor.id==="replay") {orbit=0;cameraMode=0;cameraReady=false;byId("camera-mode").textContent="Camera";}
    {
      const target=document.getElementById(hash.slice(1));
      if (target) {
        event.preventDefault();
        history.pushState(null,"",hash);
        if (target.id==="about") scrollTo({top:timeline.driverPoint(),behavior:"instant"});
        else target.scrollIntoView({behavior:"instant"});
        alignToScroll();
      }
    }
  });
  on(renderer.domElement,"webglcontextlost",(event)=>{
    event.preventDefault();
    running=false;
    cancelAnimationFrame(nextFrameId);
    playMode(false);
    clearTimeout(audioStopTimer);
    carAudio.pause();
    document.body.classList.remove("world-active");
    hud.hidden=true;
    boot.hidden=true;
  });
  on(window,"pagehide",(event)=>{
    if (event.persisted) return;
    running=false;
    cancelAnimationFrame(nextFrameId);
    session.abort();
    const disposed=new Set();
    scene.traverse((object)=>{
      for (const resource of [object.geometry,object.material,object.material?.map,object.material?.bumpMap]) {
        if (resource&&!disposed.has(resource)) {resource.dispose();disposed.add(resource);}
      }
    });
    environment.dispose();
    observer.disconnect();
    renderer.dispose();
  });
  handleReduced();
  const observer=new ResizeObserver(()=>timeline.shape());
  observer.observe(document.querySelector(".portfolio"));
  const initial=document.getElementById(location.hash.slice(1));
  if (initial?.id==="about") scrollTo({top:timeline.driverPoint(),behavior:"instant"});
  else if (initial&&location.hash!=="#garage") initial.scrollIntoView({behavior:"instant"});
  distance=timeline.sample(scrollY).distance;
  previousDistance=distance;
  car.root.position.set(roadX(distance),0,-distance);
  setLoading(3,"ENGINE READY");
  frame(performance.now());
  if (new URLSearchParams(location.search).get("mode")==="drive") playMode(true);
  boot.hidden=true;
}

start().catch((error)=>{
  console.error("Project Redline 3D initialization failed",error);
  boot.hidden=true;
  hud.hidden=true;
  document.body.classList.remove("world-active");
});

