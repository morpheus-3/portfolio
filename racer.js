import * as T from "./vendor/three.module.min.js";
import {band} from "./timeline.js";

const up=new T.Vector3(0,1,0);
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const mix=T.MathUtils.lerp;

export function makeRacer(car) {
  const root=new T.Group();
  root.name="GS driver";
  car.root.add(root);
  const textile=document.createElement("canvas");
  textile.width=textile.height=32;
  const weave=textile.getContext("2d");
  weave.fillStyle="#818181";weave.fillRect(0,0,32,32);
  for(let y=0;y<32;y+=2) for(let x=0;x<32;x+=2) {
    weave.fillStyle=(x+y)%4?"#777777":"#a4a4a4";
    weave.fillRect(x,y,1,2);
  }
  const bump=new T.CanvasTexture(textile);
  bump.wrapS=bump.wrapT=T.RepeatWrapping;
  bump.repeat.set(3,2);
  const suit=new T.MeshStandardMaterial({color:0x202835,roughness:.82,bumpMap:bump,bumpScale:.013});
  const armor=new T.MeshStandardMaterial({color:0x10141c,metalness:.25,roughness:.53});
  const leather=new T.MeshStandardMaterial({color:0x0c1017,roughness:.50,metalness:.12,bumpMap:bump,bumpScale:.018});
  const red=new T.MeshStandardMaterial({color:0xcc2544,emissive:0x61142c,emissiveIntensity:.32,roughness:.47});
  const visor=new T.MeshPhysicalMaterial({color:0x263d5b,metalness:.86,roughness:.17,clearcoat:1});
  const sphere=new T.SphereGeometry(1,14,9);
  const segment=new T.CylinderGeometry(.82,1,1,10);
  const cube=new T.BoxGeometry();
  function mesh(parent,geo,mat,x,y,z,sx,sy,sz) {
    const part=new T.Mesh(geo,mat);
    part.position.set(x,y,z);part.scale.set(sx,sy,sz);parent.add(part);
    return part;
  }
  const oval=(parent,mat,x,y,z,a,b,c)=>mesh(parent,sphere,mat,x,y,z,a,b,c);
  const box=(parent,mat,x,y,z,a,b,c)=>mesh(parent,cube,mat,x,y,z,a,b,c);
  const torso=new T.Group();
  root.add(torso);
  oval(torso,suit,0,.23,0,.247,.32,.143);
  oval(torso,armor,0,.018,0,.184,.129,.123);
  oval(torso,armor,0,.409,0,.256,.135,.144);
  box(torso,red,0,.084,0,.34,.032,.215);
  box(torso,armor,0,.451,0,.151,.061,.151);
  for(const side of [-1,1]) {
    box(torso,red,side*.17,.299,.122,.021,.26,.021).rotation.z=side*.21;
    box(torso,armor,side*.19,.232,.075,.065,.165,.055).rotation.z=side*.17;
  }
  const logo=document.createElement("canvas");
  logo.width=128;logo.height=80;
  const ctx=logo.getContext("2d");
  ctx.fillStyle="#f4f5f7";ctx.font="italic 900 61px Arial";ctx.textAlign="center";ctx.fillText("GS",63,64);
  const decal=new T.CanvasTexture(logo);
  decal.colorSpace=T.SRGBColorSpace;
  const mark=new T.Mesh(new T.PlaneGeometry(.18,.106),new T.MeshBasicMaterial({map:decal,transparent:true,depthWrite:false}));
  mark.position.set(0,.335,.146);
  torso.add(mark);
  const head=oval(root,leather,0,1.62,0,.101,.128,.104);
  const face=oval(head,armor,0,.01,.71,.64,.41,.31);
  face.material=new T.MeshStandardMaterial({color:0x414c60,roughness:.83});
  const helmet=new T.Group();
  root.add(helmet);
  oval(helmet,armor,0,.02,-.015,.136,.148,.131);
  oval(helmet,visor,0,.018,.083,.124,.071,.063);
  oval(helmet,leather,0,-.081,.064,.108,.058,.083);
  for(const side of [-1,1]) {
    box(helmet,red,side*.096,-.03,.085,.047,.017,.094).rotation.y=side*.32;
    oval(helmet,red,side*.128,-.019,.01,.012,.023,.026);
  }
  const limb=(radius,mat)=>{
    const upper=mesh(root,segment,mat,0,0,0,radius,1,radius);
    const lower=mesh(root,segment,mat,0,0,0,radius*.8,1,radius*.8);
    const joint=oval(root,armor,0,0,0,radius*.99,radius*.89,radius*.92);
    return {upper,lower,joint};
  };
  const arms=[limb(.072,suit),limb(.072,suit)];
  const legs=[limb(.101,suit),limb(.101,suit)];
  const hands=[-1,1].map(()=>oval(root,leather,0,0,0,.044,.075,.048));
  const boots=[-1,1].map(()=>oval(root,leather,0,0,0,.078,.065,.142));
  const a=v(), b=v(), direction=v(), perpendicular=v(), elbow=v(), relative=v();
  function connect(part,start,end) {
    direction.copy(end).sub(start);
    part.scale.y=direction.length()+.035;
    part.position.copy(start).lerp(end,.5);
    part.quaternion.setFromUnitVectors(up,direction.normalize());
  }
  function solve(parts,start,target,pole,upper,lower) {
    const chord=relative.copy(target).sub(start);
    const length=T.MathUtils.clamp(chord.length(),Math.abs(upper-lower)+.005,upper+lower-.004);
    chord.normalize();
    const along=(upper*upper-lower*lower+length*length)/(2*length);
    perpendicular.copy(pole).addScaledVector(chord,-pole.dot(chord)).normalize();
    elbow.copy(start).addScaledVector(chord,along).addScaledVector(perpendicular,Math.sqrt(Math.max(0,upper*upper-along*along)));
    b.copy(start).addScaledVector(chord,length);
    parts.joint.position.copy(elbow);
    connect(parts.upper,start,elbow);
    connect(parts.lower,elbow,b);
    return b;
  }
  const forward=v(0,0,1), inverseY=v(0,1,0);
  const helmetGrip=v(), handle=v(), button=v();
  let seated=false;

  function update(mode,t,clock) {
    root.visible=!!mode;
    car.driverDoor.rotation.y=0;
    if(mode==="seated"&&seated) return;
    seated=mode==="seated";
    if (!mode) return;
    const ending=mode==="finish";
    const leaving=mode!=="intro"&&mode!=="seated";
    const workshop=mode==="workshop";
    const journey=leaving?1-band(t,0,.72):band(t,.35,.55);
    const boarding=leaving?1-band(t,.07,.68):band(t,.57,.74);
    const swing=leaving?band(t,.0,.2)*(1-band(t,.61,.88)):band(t,.545,.615)*(1-band(t,.69,.755));
    const helmetLift=ending?1-band(t,.73,.98):leaving?1:band(t,.15,.34);
    const move=leaving ? band(t,.38,.83) : journey;
    const stair=boarding<.01 ? Math.sin(move*Math.PI*5)*Math.sin(Math.PI*move) : 0;
    const standingX=workshop?-2.65:-2.75;
    const standingZ=workshop?.38:1.14;
    const x=mix(mix(standingX,-1.42,journey),-.48,boarding);
    const z=mix(mix(standingZ,-.12,journey),.14,boarding);
    const turn=leaving?1-band(t,.41,.84):band(t,.33,.46);
    const heading=mix(-.48,2.25,turn);
    root.position.set(x,0,z);
    root.rotation.y=mix(heading,Math.PI,boarding);
    car.driverDoor.rotation.y=-swing*1.20;

    const hip=.88-boarding*.475+Math.abs(stair)*.042+Math.sin(clock*1.9)*.008*(1-boarding);
    const lean=(leaving?band(t,.10,.31)*(1-band(t,.42,.69)):band(t,.55,.64)*(1-band(t,.69,.75)))*.51;
    torso.position.set(0,hip,0);
    torso.rotation.x=lean;
    const duck=Math.sin(boarding*Math.PI)*.17;
    head.position.set(0,hip+.68-lean*.28-duck,.015+lean*.35);
    head.rotation.x=lean*.4;
    const carried=leaving&&!ending?1:helmetLift;
    helmet.position.set(mix(.25,head.position.x,carried),mix(hip+.08,head.position.y,carried)+Math.sin(carried*Math.PI)*.24,
      mix(.24,head.position.z,carried)+Math.sin(carried*Math.PI)*.17);
    const fittingMotion=mode==="intro"?band(t,.24,.29)*(1-band(t,.30,.35)):0;
    helmet.rotation.set(mix(.55,.02,carried)+fittingMotion*.12,mix(-.25,0,carried)+fittingMotion*.07,mix(.22,0,carried));
    head.visible=carried<.92;

    for (const [i,side] of [-1,1].entries()) {
      const step=stair*side;
      const lift=band(boarding,i===0?.12:.47,i===0?.64:.87);
      const foot=v(side*.127,.075+Math.max(0,step)*.13+lift*.235,step*.30+lift*.41);
      a.set(side*.112,hip,0);
      boots[i].position.copy(solve(legs[i],a,foot,forward,.445,.426));
      boots[i].position.z+=.045;
      let armTarget=v(side*.252,hip-.055,step*-.18+.027);
      const fitting=ending ? band(t,.70,.80)*(1-band(t,.90,1)) :
        leaving ? 0 : band(t,.12,.21)*(1-band(t,.32,.388));
      const holding=ending?1-carried:1-band(t,.31,.39);
      if ((i===1&&holding>.001&&!workshop)||fitting>.001) {
        helmetGrip.set(side*.127,-.04,.028).applyEuler(helmet.rotation).add(helmet.position);
        armTarget.lerp(helmetGrip,Math.max(fitting,i===1?holding:0));
      }
      if (i===0) {
        const reach=leaving?band(t,.13,.27)*(1-band(t,.57,.78)):band(t,.49,.56)*(1-band(t,.60,.69));
        handle.set(-.05,0,.94).applyAxisAngle(inverseY,car.driverDoor.rotation.y).add(car.driverDoor.position);
        handle.sub(root.position).applyAxisAngle(inverseY,-root.rotation.y);
        armTarget.lerp(handle,reach);
      }
      if (boarding>.7) {
        button.set(i===0?-.55:-.34,.66,i===0?-.55:-.65).sub(root.position).applyAxisAngle(inverseY,-root.rotation.y);
        const press=mode==="intro"&&i===1?band(t,.77,.83)*(1-band(t,.88,.97)):0;
        button.y-=press*.065;button.z-=press*.12;
        armTarget.lerp(button,band(boarding,.72,.99));
      }
      a.set(side*.226,hip+.39,lean*.18);
      hands[i].position.copy(solve(arms[i],a,armTarget,v(side*.91,-.46,.36),.268,.253));
      hands[i].rotation.x=-.20-lean*.5;
    }
  }
  return {root,update};
}
