import * as T from "./vendor/three.module.min.js";

const max = 430;
function seed(i) { const value=Math.sin(i*79.71+4.2)*43758.5453; return value-Math.floor(value); }

export function makeSmoke(scene) {
  const positions = new Float32Array(max*3), sizes = new Float32Array(max), fades = new Float32Array(max), seeds = new Float32Array(max);
  for (let i=0;i<max;i++) seeds[i]=seed(i);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position",new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("size",new T.BufferAttribute(sizes,1).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("fade",new T.BufferAttribute(fades,1).setUsage(T.DynamicDrawUsage));
  geometry.setAttribute("seed",new T.BufferAttribute(seeds,1));
  const material = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{ clock:{value:0}, height:{value:850}, limit:{value:500} },
    vertexShader:`
      attribute float size;attribute float fade;attribute float seed;
      uniform float height;uniform float limit;
      varying float opacity;varying float variation;
      void main(){vec4 mv=modelViewMatrix*vec4(position,1.);opacity=fade;variation=seed;
        gl_PointSize=clamp(size*height/max(.4,-mv.z),1.,limit);gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`
      uniform float clock;varying float opacity;varying float variation;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
      float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;
        vec2 q=p*4.+vec2(variation*37.,clock*.17);
        float n=noise(q)*.61+noise(q*2.8)*.27+noise(q*5.5)*.12;
        float mask=(1.-smoothstep(.22,.99,r+n*.29))*smoothstep(.17,.72,n);
        vec3 tint=mix(vec3(.70,.40,.48),vec3(.60,.76,.92),smoothstep(-.35,.34,p.x+variation*.22));
        gl_FragColor=vec4(tint*(.65+n*.43),mask*opacity);}
    `
  });
  const cloud = new T.Points(geometry,material);
  cloud.frustumCulled=false;
  cloud.renderOrder=3;
  scene.add(cloud);
  const cameraPoint=new T.Vector3(), point=new T.Vector3();
  function update({car,camera,clock,amount,cover,height,limit,quality}) {
    const count=quality==="low"?105:quality==="high"?390:245;
    const plume=Math.floor(count*.74);
    geometry.setDrawRange(0,count);
    cloud.visible=amount>.005 || cover>.003;
    if (!cloud.visible) return;
    material.uniforms.clock.value=clock;
    material.uniforms.height.value=height;
    material.uniforms.limit.value=limit;
    camera.updateMatrixWorld();
    for (let i=0;i<count;i++) {
      const a=(seed(i+9)+clock*(.28+seed(i+4)*.16))%1;
      if (i<plume) {
        const sign=i%2?1:-1;
        point.set(sign*(1.01+a*(.58+seed(i+33)*1.3))+Math.sin(clock+i)*a*.32,
          .16+a*a*(.49+seed(i+14)*1.72),1.52+a*(2.1+seed(i+8)*5.3));
        car.localToWorld(point);
        fades[i]=amount*Math.sin(Math.PI*a)*(.28+seed(i+29)*.33);
        sizes[i]=.25+a*2.65;
      } else {
        const span=1.7+camera.aspect;
        cameraPoint.set((seed(i+17)-.5)*span+(a-.5)*.55,(seed(i+20)-.5)*2.1,
          -1.75-seed(i+12)*.9);
        point.copy(cameraPoint).applyMatrix4(camera.matrixWorld);
        fades[i]=cover*(.35+seed(i+5)*.42);
        sizes[i]=2+seed(i+4)*1.5;
      }
      point.toArray(positions,i*3);
    }
    for (const key of ["position","size","fade"]) geometry.attributes[key].needsUpdate=true;
  }
  return { update };
}

export function makeRain(scene) {
  const count=580, positions=new Float32Array(count*6), ends=new Float32Array(count*2);
  for (let i=0;i<count;i++) {
    for (let end=0;end<2;end++) {
      const offset=i*6+end*3;
      positions[offset]=seed(i+702)*32-16;
      positions[offset+1]=seed(i+1340)*10;
      positions[offset+2]=seed(i+2010)*39-30;
      ends[i*2+end]=end;
    }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute("position",new T.BufferAttribute(positions,3));
  geometry.setAttribute("tip",new T.BufferAttribute(ends,1));
  const material=new T.ShaderMaterial({
    uniforms:{clock:{value:0},speed:{value:0}},
    transparent:true,depthWrite:false,
    vertexShader:`
      attribute float tip;uniform float clock;uniform float speed;varying float alpha;
      void main(){
        vec3 p=position;p.y=mod(p.y-clock*6.2,10.)-2.7;
        p.x+=p.y*.14;p.y+=tip*(.15+speed*.002);
        p.z+=tip*(.037+speed*.0014);
        alpha=sin(tip*1.4+.1)*.24;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:"varying float alpha;void main(){gl_FragColor=vec4(.67,.79,1.,alpha);}"
  });
  const rain=new T.LineSegments(geometry,material);
  rain.frustumCulled=false;
  scene.add(rain);
  return { update(camera,clock,speed,visible,quality) {
    rain.visible=visible;
    if (!visible) return;
    rain.position.copy(camera.position);
    geometry.setDrawRange(0,(quality==="low"?160:quality==="high"?count:350)*2);
    material.uniforms.clock.value=clock;
    material.uniforms.speed.value=speed;
  }};
}
