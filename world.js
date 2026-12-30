import * as T from "./vendor/three.module.min.js";
import {destinationNames, workshopLeg, finishLeg} from "./timeline.js?v=nfp3";

const paint = (color, roughness = .42, metalness = .25) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const luminous = (color, intensity = 1) =>
  new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: .3 });
const cube = new T.BoxGeometry();
const concrete = paint(0x303848, .83, .04);
const steel = paint(0x252e3d, .48, .37);
const barrier = paint(0x596370, .8, .1);
const black = paint(0x090b10, .52, .15);

function box(parent, material, x, y, z, width, height, length) {
  const detail = new T.Mesh(cube, material);
  detail.position.set(x, y, z);
  detail.scale.set(width, height, length);
  parent.add(detail);
  return detail;
}

// Cross sections run from the nose to the tail. Each describes the lower
// sill, outer shoulder, and top surface of the original GS-01 body.
function shell(parent, rings, material, opening = []) {
  const vertices = [], indices = [];
  for (const [z, width, base, shoulder, roof, topWidth] of rings) {
    vertices.push(-width*.78,base,z, -width,shoulder,z, -topWidth,roof,z,
      topWidth,roof,z, width,shoulder,z, width*.78,base,z);
  }
  for (let r = 0; r < rings.length - 1; r++) {
    for (let s = 0; s < 6; s++) {
      if (opening.includes(r) && s < 2) continue;
      const a = r*6+s, b = r*6+(s+1)%6;
      indices.push(a,b,a+6,b,b+6,a+6);
    }
  }
  for (let i = 1; i < 5; i++) {
    const end = (rings.length - 1)*6;
    indices.push(0,i+1,i,end,end+i,end+i+1);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(vertices,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new T.Mesh(geometry, material);
  parent.add(mesh);
  return mesh;
}

export function makeCar(scene) {
  const root = new T.Group(), body = new T.Group();
  scene.add(root);
  root.add(body);
  const carbon = new T.MeshPhysicalMaterial({ color: 0x101b2b, metalness: .52, roughness: .27,
    clearcoat: 1, clearcoatRoughness: .16, side: T.DoubleSide });
  const glass = new T.MeshPhysicalMaterial({ color: 0x10243c, metalness: .6, roughness: .1,
    clearcoat: 1, side: T.DoubleSide });
  shell(body, [
    [-2.52,.74,.21,.35,.49,.6],[-2.3,1.02,.22,.52,.62,.80],[-1.64,1.12,.23,.65,.73,.85],
    [-.84,1.04,.22,.59,.72,.86],[.25,1.02,.22,.57,.69,.86],[1.16,1.14,.22,.67,.82,.94],
    [1.91,1.15,.23,.67,.83,.93],[2.32,1.05,.28,.57,.73,.90]
  ], carbon,[3]);
  shell(body, [
    [-1.22,.82,.62,.7,.76,.7],[-.57,.81,.65,1.07,1.28,.61],
    [.15,.78,.67,1.11,1.30,.60],[.72,.79,.67,.97,1.13,.60],[1.49,.80,.69,.75,.84,.71]
  ], glass,[1,2]);
  box(body, carbon, 0, 1.295, -.04, 1.15, .033, .65);
  const driverDoor=new T.Group();
  driverDoor.position.set(-1.03,.57,-.84);
  body.add(driverDoor);
  box(driverDoor,carbon,.077,-.105,.547,.19,.366,1.092);
  box(driverDoor,carbon,.09,.071,.547,.26,.068,1.085);
  box(driverDoor,steel,-.036,.035,.93,.037,.034,.19);
  box(driverDoor,carbon,.13,.27,.99,.045,.414,.042).rotation.z=-.25;
  const window=new T.MeshPhysicalMaterial({color:0x1c3655,metalness:.54,roughness:.17,transparent:true,opacity:.40});
  box(driverDoor,window,.175,.287,.59,.031,.351,.76).rotation.z=-.26;
  box(body,black,0,.29,-.10,1.75,.15,1.56);
  for(const side of [-1,1]){
    box(body,black,side*.46,.46,.19,.43,.18,.54);
    box(body,black,side*.46,.70,.43,.43,.45,.14).rotation.x=-.25;
    box(body,steel,side*.46,.74,-.75,.57,.17,.31);
  }
  const dash=luminous(0x35bfff,.05);
  box(body,dash,-.48,.833,-.708,.37,.047,.14);
  const ignitionLamp=luminous(0xe6243f,.2);
  box(body,ignitionLamp,-.33,.683,-.65,.07,.018,.07);
  const steering=new T.Mesh(new T.TorusGeometry(.121,.021,9,22),black);
  steering.position.set(-.49,.74,-.596);
  steering.rotation.x=.27;
  body.add(steering);
  box(body, black, 0, .33, 2.34, 1.8, .29, .09);
  box(body, black, 0, .23, -2.41, 1.85, .09, .27);
  box(body, carbon, 0, 1.03, 1.96, 2.32, .082, .38);
  const rear = luminous(0xff153c, .15), front = luminous(0xb8eaff, .12);
  const stripe = luminous(0xd6243f, .42);
  for (const sign of [-1,1]) {
    box(body, carbon, sign*.78, .85, 1.88, .10, .36, .15);
    box(body, rear, sign*.65, .63, 2.366, .74, .10, .032).rotation.z = sign*.07;
    box(body, rear, sign*.95, .54, 2.343, .15, .09, .035);
    box(body, front, sign*.69, .51, -2.30, .58, .085, .15).rotation.z = sign*.08;
    box(body, stripe, sign*1.002, .285, -.16, .041, .033, 1.69);
    box(body, black, sign*1.02, .46, .44, .062, .17, .7).rotation.x = -.15;
    box(body, steel, sign*.59, .33, 2.407, .26,.10,.13);
    box(body, black, sign*.59, .33, 2.476, .18,.055,.012);
    box(body, carbon, sign*.92, .89, -.46, .27,.10,.21);
  }
  for (let i = -3; i <= 3; i++) box(body, steel, i*.19,.233,2.24,.035,.105,.40);
  const wheels = [];
  const tire = paint(0x141820, .91, .04);
  const rim = paint(0x63748a, .26, .72);
  const caliper = luminous(0xcf1830,.15);
  for (const z of [-1.57, 1.49]) {
    for (const side of [-1,1]) {
      const hub = new T.Group(), spin = new T.Group();
      hub.position.set(side*1.04,.397,z);
      root.add(hub);
      hub.add(spin);
      const rubber = new T.Mesh(new T.CylinderGeometry(.376,.376,.335,32),tire);
      rubber.rotation.z = Math.PI/2;
      spin.add(rubber);
      const disc = new T.Mesh(new T.CylinderGeometry(.273,.273,.035,24),steel);
      disc.rotation.z = Math.PI/2;
      disc.position.x = side*.166;
      hub.add(disc);
      box(hub,caliper,side*.184,-.119,.17,.024,.135,.102);
      const ring = new T.Mesh(new T.TorusGeometry(.291,.023,8,28),rim);
      ring.rotation.y = Math.PI/2;
      ring.position.x = side*.183;
      spin.add(ring);
      for (let spoke = 0; spoke < 10; spoke++) {
        const angle = spoke*Math.PI/5;
        box(spin,rim,side*.185,Math.cos(angle)*.155,Math.sin(angle)*.155,.028,.251,.039).rotation.x = angle+.1;
      }
      wheels.push({ hub, spin, front: z < 0 });
    }
  }
  const shadow = new T.Mesh(new T.PlaneGeometry(4.1,6.4),new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: "varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "varying vec2 v;void main(){float f=1.-smoothstep(.15,.49,length(v-.5));gl_FragColor=vec4(.005,.008,.012,f*.78);}"
  }));
  shadow.rotation.x = -Math.PI/2;
  shadow.position.y = .025;
  root.add(shadow);
  const tailGlow = new T.PointLight(0xff153c,0,8,1.7);
  tailGlow.position.set(0,.66,2.85);
  root.add(tailGlow);
  const headGlow = new T.SpotLight(0xc0e5ff,0,25,.43,.75,1.9);
  headGlow.position.set(0,.52,-2.3);
  headGlow.target.position.set(0,.11,-15);
  root.add(headGlow,headGlow.target);
  const boostMaterial=luminous(0x42b8ff,3);
  const boostJets=[-.59,.59].map((x)=>{
    const jet=new T.Mesh(new T.ConeGeometry(.10,.69,12),boostMaterial);
    jet.rotation.x=Math.PI/2;
    jet.position.set(x,.33,2.73);
    jet.visible=false;
    root.add(jet);
    return jet;
  });
  return { root, body, front, rear, tailGlow, headGlow, boostJets, wheels, driverDoor, dash, ignitionLamp };
}

export const stops = [0, 0, 90, 152, 214, 276, 338, 400, 480, 570, 620, 680, 765];
export const roadX = (distance) => Math.sin(distance*.027)*8 + Math.sin(distance*.009)*12;
export const roadSlope = (distance) => Math.cos(distance*.027)*.216 + Math.cos(distance*.009)*.108;

const hash = (i) => { const n = Math.sin(i*127.1+311.7)*43758.5453; return n-Math.floor(n); };

function makeRoad(scene) {
  const positions = [], indices = [];
  for (let i = 0; i <= 284; i++) {
    const d = i*3-36, center = roadX(d);
    positions.push(center-12,0,-d, center+12,0,-d);
    if (i) { const j = 2*i; indices.push(j-2,j-1,j,j,j-1,j+1); }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  const material = new T.ShaderMaterial({
    fog: true, side: T.DoubleSide,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), glow: {value: new T.Color(0xe6243f)}, car: {value:new T.Vector3()} },
    vertexShader: `
      varying vec3 wp;
      #include <fog_pars_vertex>
      void main(){vec4 mvPosition=modelViewMatrix*vec4(position,1.);wp=position;gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
    fragmentShader: `
      uniform vec3 glow;uniform vec3 car;varying vec3 wp;
      #include <fog_pars_fragment>
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      void main(){
        float d=-wp.z;float x=wp.x-sin(d*.027)*8.-sin(d*.009)*12.;
        float noise=hash(floor(wp.xz*55.));
        float ripple=hash(floor(wp.xz*vec2(12.,1.8)));
        float lane=(1.-smoothstep(.035,.09,min(abs(x-2.3),abs(x+2.3))))*step(.62,fract(d*.14));
        float edges=1.-smoothstep(.045,.105,abs(abs(x)-6.1));
        float side=exp(-pow(abs(abs(x)-5.5)*1.3,2.))*(.25+.75*pow(.5+.5*cos(d*.45),4.));
        float warm=exp(-pow((wp.x-car.x)*.63,2.)-pow((wp.z-car.z-3.)*.23,2.));
        vec3 col=vec3(.042,.060,.085)+noise*.035+side*(.3+.7*ripple)*glow*.32;
        col+=warm*vec3(.44,.015,.047)*(.28+.7*ripple);
        col+=(lane*.35+edges*.24)*vec3(.78,.83,.89);
        gl_FragColor=vec4(col,1.);
        #include <fog_fragment>
      }`
  });
  scene.add(new T.Mesh(geometry,material));
  return material;
}

function garage(parent, accent, finale = false) {
  box(parent,concrete,0,5.55,-3,22,.3,41);
  for (const side of [-1,1]) {
    box(parent,concrete,side*10.2,2.8,-3,.55,5.6,41);
    box(parent,accent,side*9.89,1.45,-3,.06,.11,40);
    for (let z = -21; z <= 16; z += 5) {
      box(parent,steel,side*8.7,2.8,z,.65,5.6,.75);
      box(parent,accent,side*8.32,2.8,z,.05,1.8,.09);
    }
  }
  const led = luminous(finale ? 0xfff3e4 : 0xaedcff,2.2);
  for (let z = -20; z <= 15; z += 5) {
    box(parent,steel,0,5.3,z,19,.24,.5);
    for (const side of [-1,1]) box(parent,led,side*4.13,5.15,z,5.85,.075,.16);
  }
  const door = new T.Group();
  door.position.set(0,0,-22.15);
  parent.add(door);
  box(door,steel,0,2.65,0,12,5.3,.24);
  for (let i = 0; i < 12; i++) box(door,black,0,.21+i*.445,.16,12,.048,.08);
  box(parent,accent,0,5.35,-21.95,12,.15,.23);
  const light = new T.PointLight(finale ? 0xf4e1ff : 0x7cbeff,finale ? 48 : 34,24,1.5);
  light.position.set(0,4.65,1.5);
  parent.add(light);
  return door;
}

function destination(parent, index, accent) {
  const white = luminous(0xb8dcff,1.1);
  const kind=index===workshopLeg?3:index===workshopLeg+1?4:index===workshopLeg+3?5:2;
  const canvas = document.createElement("canvas");
  canvas.width = 512; canvas.height = 64;
  const context = canvas.getContext("2d");
  if (context) {
    context.fillStyle = "#111722"; context.fillRect(0,0,512,64);
    context.fillStyle = "#eef4ff"; context.font = "bold 37px sans-serif";
    context.textAlign = "center"; context.textBaseline = "middle";
    context.fillText(destinationNames[index].toUpperCase(),256,34,487);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const sign = new T.Mesh(new T.PlaneGeometry(7.3,.91),new T.MeshBasicMaterial({map:texture}));
    sign.position.set(0,4.95,-8.38);
    parent.add(sign);
  }
  for (const side of [-1,1]) {
    const x = side*8;
    if (kind === 4) {
      for (let i = 0; i < 10; i++) {
        const peak = new T.Mesh(new T.ConeGeometry(4+hash(i)*5,5+hash(i+14)*12,5),concrete);
        peak.position.set(side*(14+hash(i)*11),2.1,i*3-16);
        parent.add(peak);
      }
      box(parent,barrier,x,.53,0,.62,1.1,32);
    } else {
      const height = kind === 1 ? 8 : kind === 5 ? 6.7 : 5.6;
      box(parent,concrete,x,height/2,-3,.62,height,27);
      for (let z = -16; z <= 10; z += kind === 2 ? 3 : 5) {
        box(parent,steel,x-side*.65,height/2,z,.53,height,.55);
        box(parent,accent,x-side*.95,height/2,z,.07,height*.77,.12);
        if (kind === 3) {
          const rail = box(parent,accent,x-side*2.2,3.9,z,2.8,.08,.14);
          rail.rotation.z = side*.35;
        }
        if (kind === 1 || kind === 5) box(parent,white,x-side*.66,height-.52,z,.12,.19,2.4);
      }
    }
    box(parent,steel,side*5.6,2.8,-8.7,.8,5.6,.64);
    box(parent,accent,side*5.08,2.8,-8.33,.18,4.9,.15);
  }
  box(parent,steel,0,5.23,-8.7,12,.76,.57);
  box(parent,accent,0,4.39,-8.32,9,.095,.15);
  if (kind===2) {
    for (let bay=0;bay<index-1;bay++) {
      const side=bay%2?1:-1;
      const space=bay*3.8-12;
      box(parent,steel,side*6.8,2.4,space,.68,4.8,.78);
      box(parent,accent,side*6.41,2.8,space,.054,2.8,.35);
    }
  }
  if (index===2) {
    for(let i=0;i<4;i++) {
      const x=-5.8+i*3.9;
      box(parent,steel,x,6.65,-14,2.35,3.0,1.5);
      for(let j=0;j<3;j++) box(parent,accent,x,6.1+j*.59,-13.22,1.44,.045,.075);
    }
  } else if(index===3) {
    for(const side of [-1,1]) {
      for(let j=0;j<4;j++) {
        const height=7.6+j*.52;
        box(parent,steel,side*(10.3+j*1.55),height/2,-12-j*2.6,1.45,height,2.4);
        box(parent,accent,side*(10.3+j*1.55),height-.33,-10.78-j*2.6,1.02,.065,.045);
      }
    }
  } else if(index===4) {
    for(let j=0;j<5;j++) {
      const beam=box(parent,accent,0,5.19,j*3-13,11,.075,.13);
      beam.rotation.y=j*.10;
    }
  } else if(index===5) {
    const gate=new T.Mesh(new T.TorusGeometry(4.4,.065,8,30,Math.PI),accent);
    gate.position.set(0,2.2,-7.6);
    parent.add(gate);
    for(const side of [-1,1]) box(parent,concrete,side*5.6,1.2,2.5,2.1,2.4,1.38);
  } else if(index===6) {
    for(let i=0;i<5;i++){
      const h=6.5+i*1.35;
      box(parent,steel,-10.8-i*1.9,h/2,-15-i*1.7,1.45,h,3.2);
      for(let y=2;y<h;y+=.72) box(parent,accent,-10.8-i*1.9,y,-13.37-i*1.7,1.13,.05,.03);
    }
  } else if(index===7) {
    box(parent,concrete,0,5.66,-2.7,16,.24,6.3);
    for(const side of [-1,1]) {
      box(parent,accent,side*7.96,5.48,-2.7,.075,.095,6.3);
      box(parent,steel,side*6.14,2.64,-.53,.77,5.26,.68);
      box(parent,white,side*5.74,3.03,-.53,.04,.61,.21);
    }
  }
  if (kind===3) {
    for (const side of [-1,1]) {
      box(parent,steel,side*1.65,.105,0,.33,.26,7);
      box(parent,accent,side*1.65,.245,0,.15,.041,6.6);
      box(parent,accent,side*4.5,2.2,-2,.09,.82,1.58).rotation.y=-side*.27;
    }
  }
  if ([2,3,5].includes(kind)) {
    for (let z = -14; z <= 8; z += 4.5) {
      box(parent,steel,0,5.6,z,16,.24,.30);
      box(parent,white,0,5.43,z,7,.08,.12);
    }
  }
}

export function makeTrack(scene) {
  const surface = makeRoad(scene);
  const ground = box(scene, paint(0x141c2a,.92,.04),0,-.16,-386,350,.28,900);
  ground.receiveShadow = true;
  const buildings = new T.InstancedMesh(cube,paint(0x202a3e,.7,.07),240);
  const windows = new T.InstancedMesh(cube,luminous(0x427eab,.9),1000);
  const poles = new T.InstancedMesh(cube,steel,180);
  const lamps = new T.InstancedMesh(cube,luminous(0xafdcff,1.3),180);
  const dummy = new T.Object3D();
  function instance(mesh,i,x,y,z,w,h,l) {
    dummy.position.set(x,y,z); dummy.scale.set(w,h,l); dummy.updateMatrix();
    mesh.setMatrixAt(i,dummy.matrix);
  }
  let windowCount = 0;
  for (let i = 0; i < 240; i++) {
    const d = 29+(i%120)*6.0, side = i < 120 ? -1 : 1;
    const h = 3+hash(i)*26, w=3+hash(i+5)*7, x=roadX(d)+side*(17+hash(i+62)*34);
    instance(buildings,i,x,h/2,-d,w,h,4+hash(i+2)*6);
    for (let j = 1; j < 5; j++) {
      instance(windows,windowCount++,x-side*(w*.5+.017),h*j/5,-d,.045,.29,1.35+hash(i*j)*2);
    }
  }
  windows.count = windowCount;
  for (let i = 0; i < 180; i++) {
    const d = 25+Math.floor(i/2)*8.1, side = i%2 ? -1 : 1, x = roadX(d)+side*7;
    instance(poles,i,x,2.35,-d,.12,4.7,.12);
    instance(lamps,i,x-side*.47,4.73,-d,1.06,.12,.22);
  }
  scene.add(buildings,windows,poles,lamps);
  const destinations = stops.map((d,i) => {
    const group = new T.Group();
    group.position.set(roadX(d),0,-d);
    group.rotation.y = -Math.atan(roadSlope(d));
    scene.add(group);
    const palette=[0xe6243f,0xe6243f,0x35bfff,0x4adbba,0xff315b,0x9c85ff,0xffac5e,0xc6aeea,0x35bfff,0xffa753,0x5bcbbb,0x818dff,0xe6243f];
    const accent=luminous(palette[i],1.7);
    const door=i===0||i===finishLeg?garage(group,accent,i===finishLeg):null;
    if (!door&&i!==1) destination(group,i,accent);
    return {group,door,color:new T.Color(palette[i])};
  });
  const tunnel=new T.Group();
  scene.add(tunnel);
  const tunnelLight=luminous(0x8bc7ff,1.64);
  for (let d=147;d<183;d+=3) {
    const x=roadX(d);
    box(tunnel,concrete,x,4.75,-d,16,.46,3.15);
    for (const side of [-1,1]) {
      box(tunnel,concrete,x+side*7.7,2.4,-d,.55,4.8,3.15);
      box(tunnel,tunnelLight,x+side*4.2,4.46,-d,.14,.055,1.82);
    }
  }
  const traffic = Array.from({length:8},(_,i)=>{
    const group = new T.Group();
    scene.add(group);
    box(group,paint(i%2?0x27344d:0x4c2227),0,.47,0,1.6,.55,3.15);
    box(group,steel,0,.87,-.14,1.34,.43,1.5);
    for (const side of [-1,1]) box(group,luminous(0xff2743,1.2),side*.57,.52,1.61,.39,.1,.05);
    return group;
  });
  return { surface, destinations, traffic, tunnel };
}

