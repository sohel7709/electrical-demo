import {ShaderChunk,PointLight,Mesh,TorusGeometry,Group,Color,Shape,ShapeGeometry,ExtrudeGeometry,MeshBasicMaterial,CanvasTexture,PlaneGeometry,CustomBlending,SrcAlphaFactor,OneFactor,ZeroFactor} from "three";
import {stage,V,clamp} from "./core.js";
// Rooms: x0,x1,y0,y1. A lamp may only light the room it hangs in, so nothing leaks through a wall
const RM=[[-4.2,-1.72,.0,2.3],[-1.72,.8,0,2.3],[-4.2,-1.62,2.3,4.5],[-1.62,.8,2.3,4.5],[.8,4.2,0,2.55]];
ShaderChunk.lights_fragment_begin=ShaderChunk.lights_fragment_begin.replace("getPointLightInfo( pointLight, geometryPosition, directLight );","getPointLightInfo( pointLight, geometryPosition, directLight );directLight.color*=roomMask(UNROLLED_LOOP_INDEX,roomP);").replace("vec3 geometryPosition = - vViewPosition;","vec3 geometryPosition = - vViewPosition;vec3 roomP=(inverse(viewMatrix)*vec4(-vViewPosition,1.)).xyz;");
ShaderChunk.lights_pars_begin+=`\nfloat roomMask(int i,vec3 p){vec4 b;${RM.map((r,i)=>`if(i==${i})b=vec4(${r.map(v=>v.toFixed(3)).join(",")});`).join("")}return step(b.x-.09,p.x)*step(p.x,b.y+.09)*step(b.z-.02,p.y)*step(p.y,b.w+.02)*step(p.z,1.9);}\n`;
window.elecScene=(canvas,{calm,onReady})=>{
  const S=stage(canvas,{calm,pf:58,shadow:8,shift:.2,up:.15,KEY:[[0,V(6.6,4.6,24.5),V(.1,2.35,0)],[.18,V(4.5,3.2,20),V(.2,2.2,0)],[.3,V(2.2,2.0,6.2),V(1.55,1.45,-1.2)],[.44,V(-1.6,2.6,9.2),V(-.5,1.15,-.4)],[.57,V(-.1,4.4,8.4),V(-.45,3.3,-.6)],[.7,V(-5.2,2.7,9.4),V(-3,1.15,-.3)],[.84,V(5.6,2.2,10.2),V(2.6,1.05,-.1)],[1,V(-7,4.6,22.5),V(.1,2.2,0)]]});
  const {M,box,soft,cyl,ball,pipe,flow,add,sun,hemi,sc}=S,house=new Group();sc.add(house);
  // Dusk: a violet sky glow, with the lamps doing the real work
  sc.environmentIntensity=.12;sun.color.set(0xb9a6ff);sun.intensity=.95;hemi.color.set(0x9c8fd6);hemi.groundColor.set(0x5a3f5e);hemi.intensity=.62;
  const pl=M(0xe9e4e6,{roughness:.92}),cut=M(0xf0a93c,{roughness:.6,emissive:0xf0a93c,emissiveIntensity:.32}),dark=M(0x2c2338,{roughness:.7}),wood=M(0xb98556,{roughness:.7}),por=M(0xf4f1f0,{roughness:.3}),st=M(0xb9b8c4,{roughness:.3,metalness:.75}),wire=M(0x4a3f58,{roughness:.6}),brass=M(0xd9a24a,{roughness:.35,metalness:.6}),plum=M(0x7b4a6d,{roughness:.85}),sage=M(0x6f8579,{roughness:.8}),D=3,zb=-D/2,zf=D/2,L=-4.2,X=.8,G=4.2,mid=(L+X)/2,hw=(X-L)/2;
  const roof=M(0x65507c,{roughness:.85,bumpMap:S.grain});const slab=(y,a,b)=>{box(b-a,.16,D,pl,(a+b)/2,y,0,house);box(b-a,.16,.05,cut,(a+b)/2,y,zf+.02,house)},wall=(x,y0,y1,t=.16)=>{box(t,y1-y0,D,pl,x,(y0+y1)/2,0,house);box(t,y1-y0,.05,cut,x,(y0+y1)/2,zf+.021,house)};
  slab(-.08,L-.08,G+.08);slab(2.3,L,X);slab(4.5,L,X);slab(2.63,X,G+.08);
  box(X-L,4.6,.12,pl,mid,2.2,zb-.02,house);box(G-X,2.7,.12,pl,(X+G)/2,1.3,zb-.02,house);
  wall(L,-.1,4.5);wall(X,-.1,4.5);wall(G,-.1,2.6);wall(-1.72,0,2.3,.1);wall(-1.62,2.3,4.5,.1);
  {const an=.6,sh=new Shape();sh.moveTo(-hw,0);sh.lineTo(hw,0);sh.lineTo(0,hw*Math.tan(an));sh.closePath();const g=new Mesh(new ShapeGeometry(sh),pl);g.position.set(mid,4.55,zb+.04);house.add(g);soft(.7,.45,.6,.03,wood,mid-.5,4.8,-.6,house);soft(.5,.36,.5,.03,M(0x9a6d47),mid+.25,4.76,-.5,house);
  const rl=hw/Math.cos(an)+.34;for(const s of[-1,1]){const q=new Group();q.position.set(mid,4.5+Math.tan(an)*hw+.06,0);q.rotation.z=-s*an;house.add(q);box(rl,.14,D+.4,roof,s*rl/2,0,0,q);box(rl,.15,.05,cut,s*rl/2,0,zf+.22,q)}box(G-X+.2,.08,D+.3,roof,(X+G)/2+.12,2.76,0,house)}
  // Ground, path and a small tree
  const fade=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"));const t=new CanvasTexture(c);t.colorSpace="srgb";return t};
  const lawn=new Mesh(new PlaneGeometry(26,16),M(0x7d7f8c,{roughness:1,transparent:true,depthWrite:false,alphaMap:fade(256,256,x=>{const g=x.createRadialGradient(128,128,30,128,128,126);g.addColorStop(0,"#fff");g.addColorStop(.45,"#ddd");g.addColorStop(1,"#000");x.fillStyle=g;x.fillRect(0,0,256,256)})}));lawn.rotation.x=-1.5708;lawn.position.set(.2,-.17,0);lawn.receiveShadow=true;lawn.renderOrder=-1;house.add(lawn);
  // Lamplight falling out of the open front onto the grass
  const sp=fade(128,128,x=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,"#ffb765");g.addColorStop(.35,"#8a5a30");g.addColorStop(1,"#000");x.fillStyle=g;x.fillRect(0,0,128,128);const q=x.createLinearGradient(0,0,128,0);q.addColorStop(0,"#000");q.addColorStop(.25,"#0000");q.addColorStop(.75,"#0000");q.addColorStop(1,"#000");x.fillStyle=q;x.fillRect(0,0,128,128)});
  const spill=[[0,-2.95,2.9],[1,-.45,2.9],[4,2.5,3.8]].map(([i,x,w])=>{const m=new Mesh(new PlaneGeometry(w*1.25,2.6),new MeshBasicMaterial({map:sp,transparent:true,opacity:0,blending:CustomBlending,blendSrc:SrcAlphaFactor,blendDst:OneFactor,blendSrcAlpha:ZeroFactor,blendDstAlpha:OneFactor,depthWrite:false}));m.rotation.x=-1.5708;m.position.set(x,-.155,2.82);house.add(m);return[i,m.material]});
  for(const [x,z,q] of[[-6.2,-1.4,1],[6.9,-2,.8]]){cyl(.07*q,.1*q,1.6*q,M(0x5b4550),x,.6*q,z,house);ball(.85*q,M(0x5d7268),x,2*q,z,house).scale.y=1.2;ball(.55*q,M(0x667c70),x+.5*q,1.5*q,z+.2,house)}
  // Street pole and the line to the meter
  const pole=M(0x6a5260);cyl(.07,.1,5.4,pole,5.9,2.4,-1.5,house);box(1.1,.09,.09,pole,5.9,4.7,-1.5,house);for(const s of[-.45,.45])cyl(.04,.05,.14,por,5.9+s,4.82,-1.5,house);
  const LINE=[[8.6,4.95,-1.5],[5.5,4.9,-1.5],[4.36,3.05,-1.2],[4.36,1.45,-1.2]];pipe(LINE,.022,wire,house,.5);
  const meter=cyl(.17,.17,.12,st,4.36,1.45,-1.05,house);meter.rotation.x=1.571;soft(.18,.5,.42,.04,M(0x8f8a99),4.33,1.4,-1.2,house);
  // Windows hold the last of the sky
  const skyc=document.createElement("canvas");skyc.width=4;skyc.height=128;{const x=skyc.getContext("2d"),g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,"#4c3d78");g.addColorStop(.6,"#a86a94");g.addColorStop(1,"#f0a884");x.fillStyle=g;x.fillRect(0,0,4,128)}const tx=new CanvasTexture(skyc);tx.colorSpace="srgb";const glass=new MeshBasicMaterial({map:tx});
  const win=(x,y,w,h)=>{box(w+.14,h+.14,.05,por,x,y,zb+.06,house);box(w,h,.05,glass,x,y,zb+.075,house);box(.03,h,.06,por,x,y,zb+.09,house);box(w,.03,.06,por,x,y,zb+.09,house)};
  win(-3.75,1.35,.55,1.1);win(-1.2,1.5,.62,.7);win(-3.72,3.55,.6,1);
  // Lamps: one light per room, glass that glows with it
  const bulb=()=>M(0xfff0d8,{emissive:0xffc069,emissiveIntensity:0,roughness:.4}),R=[{p:[-2.75,1.62,.15],i:7},{p:[-.42,1.72,.2],i:7.5},{p:[-2.55,3.7,-.2],i:6},{p:[-.45,3.95,-.55],i:6.5,c:0xffe6c4},{p:[2.5,2.25,.35],i:8.5,c:0xffedd6}].map(r=>{const l=new PointLight(r.c||0xffb765,0,6,1.7);l.position.set(...r.p);sc.add(l);return Object.assign(r,{l,b:bulb(),v:0,on:0,t:9})});
  // Living: floor lamp, sofa, TV
  soft(1.45,.34,.78,.1,plum,-3.25,.33,.0,house);soft(1.45,.5,.22,.09,plum,-3.25,.6,-.36,house);for(const s of[-1,1])soft(.2,.46,.78,.08,plum,-3.25+s*.72,.42,0,house);soft(.4,.3,.14,.06,M(0xe0a35a),-3.55,.62,-.16,house);
  cyl(.018,.018,1.5,brass,-2.3,.78,-.75,house);cyl(.16,.18,.03,brass,-2.3,.03,-.75,house);cyl(.13,.25,.3,R[0].b,-2.3,1.62,-.75,house);box(1.7,.02,1.3,M(0xc9b7bf),-2.95,.02,.5,house);cyl(.34,.34,.04,wood,-2.85,.36,.85,house);cyl(.03,.12,.32,wood,-2.85,.18,.85,house);
  const out1=[-2.02,.42,zb+.06],plate=(x,y,z=zb+.06)=>{soft(.13,.2,.03,.02,por,x,y,z,house);for(const s of[-.045,.045])box(.05,.035,.01,dark,x,y+s,z+.02,house)};plate(-2.02,.42);
  // Kitchen: island, pendants, fridge, stove
  soft(.62,1.7,.62,.04,st,.42,.86,-1.1,house);box(.02,.5,.03,dark,.2,1.1,-.78,house);for(let i=0;i<2;i++)soft(.62,.82,.6,.02,sage,-1.34+i*.65,.42,-1.13,house);box(1.36,.06,.66,por,-1.0,.86,-1.12,house);soft(.6,.02,.44,.01,dark,-.68,.9,-1.1,house);soft(.62,.5,.32,.02,sage,-.35,1.72,-1.28,house);
  soft(1.35,.78,.5,.03,M(0x8d5f78,{roughness:.8}),-.45,.4,.45,house);box(1.5,.06,.64,por,-.45,.82,.45,house);for(const x of[-.85,-.05]){cyl(.008,.008,.55,wire,x,1.95,.4,house);cyl(.05,.17,.17,brass,x,1.62,.4,house);ball(.075,R[1].b,x,1.55,.4,house)}plate(-1.2,1.05);
  // Bedroom
  soft(1.45,.3,1.0,.08,por,-3.2,2.62,-.55,house);soft(1.47,.12,.98,.05,M(0x93759c),-2.98,2.8,-.52,house);soft(.12,.72,1.05,.04,wood,-3.98,2.75,-.55,house);soft(.36,.14,.6,.06,por,-3.68,2.84,-.55,house);soft(.4,.42,.4,.03,wood,-2.1,2.6,-.95,house);cyl(.02,.06,.2,brass,-2.1,2.91,-.95,house);cyl(.1,.17,.2,R[2].b,-2.1,3.1,-.95,house);cyl(.008,.008,.4,wire,-2.95,4.2,-.2,house);ball(.17,R[2].b,-2.95,3.9,-.2,house);
  // Bath: tub, vanity, lit mirror
  soft(.95,.5,.66,.12,por,-1.02,2.66,-.95,house);soft(.8,.03,.48,.012,M(0x8fb6c9,{roughness:.1}),-1.02,2.9,-.95,house);soft(.85,.5,.46,.03,wood,.22,2.7,-1.2,house);cyl(.2,.13,.12,por,.22,3.0,-1.18,house);soft(.62,.72,.03,.014,M(0xb9b3cf,{roughness:.12,metalness:.8}),.22,3.55,zb+.07,house);for(const s of[-1,1])cyl(.045,.045,.62,R[3].b,.22+s*.4,3.55,zb+.13,house);plate(-.32,3.2);
  // Garage: panel with its breakers, charger, car
  const PX=1.42,PY=1.55;soft(.62,.95,.12,.03,M(0x9a95a6,{roughness:.5,metalness:.3}),PX,PY,zb+.1,house);box(.5,.82,.02,M(0x55506a),PX,PY,zb+.165,house);const door=new Group();door.position.set(PX-.31,PY,zb+.16);door.rotation.y=-1.95;house.add(door);soft(.6,.93,.025,.01,M(0xa8a3b4,{roughness:.5,metalness:.3}),.3,0,0,door);
  box(.3,.07,.03,dark,PX,PY+.33,zb+.18,house);const br=[];for(let i=0;i<10;i++){const c=i%2,r=i>>1,g=new Group();g.position.set(PX+(c?.115:-.115),PY+.19-r*.115,zb+.185);house.add(g);box(.2,.085,.03,M(0x2a2434),0,0,0,g);const h=box(.07,.05,.04,M(0xf3eee9,{emissive:0xffb84d,emissiveIntensity:0}),0,0,.03,g);if(!c)br.push(h);else h.position.x=-.035}
  soft(1.2,.05,.12,.02,por,2.5,2.42,.35,house);soft(1.1,.035,.09,.015,R[4].b,2.5,2.38,.35,house);
  const chg=soft(.24,.36,.12,.05,por,3.62,1.62,zb+.1,house),led=box(.13,.018,.02,M(0x7df0c4,{emissive:0x4dffc0,emissiveIntensity:0}),3.62,1.7,zb+.17,house);
  const car=new Group();car.position.set(2.62,.02,.35);house.add(car);{const c=M(0xc9544a,{roughness:.28,metalness:.25}),w=M(0x2a2238,{roughness:.15,metalness:.3}),b=new Shape();b.moveTo(-1.32,.26);b.lineTo(-1.34,.52);b.quadraticCurveTo(-1.3,.66,-1.0,.7);b.lineTo(-.62,.76);b.quadraticCurveTo(-.3,1.12,.1,1.14);b.quadraticCurveTo(.75,1.15,1.12,.8);b.lineTo(1.3,.74);b.quadraticCurveTo(1.38,.5,1.32,.26);b.closePath();const e=(s,d,m,z)=>{const g=new ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.05,bevelThickness:.07,bevelSegments:5,curveSegments:20});return add(g,m,0,0,z,car)};e(b,1.02,c,-.51);const q=new Shape();q.moveTo(-.5,.77);q.quadraticCurveTo(-.24,1.04,.1,1.06);q.quadraticCurveTo(.62,1.07,.92,.8);q.closePath();const wg=e(q,1.05,w,-.525);box(.04,.34,1.22,c,.16,.92,0,car);
  for(const x of[-.86,.86])for(const z of[-.52,.52]){const t=cyl(.25,.25,.18,M(0x231d2c),x,.25,z,car);t.rotation.x=1.571;const h=cyl(.14,.14,.2,st,x,.25,z,car);h.rotation.x=1.571}box(.03,.07,.2,M(0xfff2d0,{emissive:0xffe2a0,emissiveIntensity:.5}),-1.38,.56,.38,car);box(.03,.06,.22,M(0xff6a5a,{emissive:0xff3a2a,emissiveIntensity:.5}),1.38,.6,.38,car)}
  // Wires: grey when dead, amber when live
  const z=zb+.07,rw=.017,W=[[[PX,PY+.45,z],[PX,2.02,z],[-2.3,2.02,z],[-2.3,.42,z]],[[PX+.05,PY+.45,z],[PX+.05,2.1,z],[-.42,2.1,z],[-.42,2.1,.4],[-.42,2.18,.4]],[[PX-.1,PY+.45,z],[PX-.1,1.94,z],[.6,1.94,z],[.6,4.28,z],[-2.95,4.28,z],[-2.95,4.28,-.2]],[[PX-.15,PY+.45,z],[PX-.15,1.88,z],[.68,1.88,z],[.68,4.2,z],[.22,4.2,z],[.22,3.95,z]],[[PX+.15,PY+.45,z],[PX+.15,2.45,z],[2.5,2.45,z],[2.5,2.45,.3]]];
  const F=W.map((w,i)=>{pipe(w,rw,wire,house,.08);return flow(w,rw*1.75,0xffb03a,house,{rate:7,rad:.08,speed:1.2,gap:.36})});
  const feed=[[4.3,1.2,z],[4.05,1.2,z],[4.05,2.3,z],[PX+.24,2.3,z],[PX+.24,PY+.45,z]];pipe(feed,.03,wire,house,.08);const fl=[flow(LINE,.034,0xffb03a,house,{rate:9,rad:.5}),flow(feed,.042,0xffb03a,house,{rate:9,delay:.4,rad:.08})];
  const ev=[[PX+.31,PY-.2,z],[2.2,PY-.2,z],[2.2,1.3,z],[3.62,1.3,z],[3.62,1.45,z]],cab=[[3.62,1.46,zb+.17],[3.62,1.1,-1.05],[3.78,.74,-.85],[3.62,.72,-.42]];pipe(ev,rw,wire,house,.08);pipe(cab,.028,dark,house,.2);const E=[flow(ev,rw*1.75,0x4dffc0,house,{rate:5,rad:.08}),flow(cab,.036,0x4dffc0,house,{rate:3,delay:.35,rad:.2})];
  S.floor(-.47);S.gm.opacity=0;const st0=[0,0,0,0,0];let act=-1,go=0;
  const SHOW=[[4],[1],[2,3],[0],[4]]; // the room being explained is always lit
  S.tick=(dt,P)=>{go+=dt;let mv=0;const tour=act>=0&&P>.2&&P<.93;fl.forEach(f=>f.on=1);
    R.forEach((r,i)=>{const on=st0[i]||(tour&&(SHOW[act]||[]).includes(i))?1:0;F[i].on=on;const lit=on&&F[i].u.h.value>=1&&!F[i].u.e.value;if(lit&&!r.was)r.t=0;r.was=lit;r.t+=dt;
      // A filament catches, dips, then holds
      const k=!lit?0:calm||r.t>.55?1:r.t<.07?.8:r.t<.16?.15:.45+.55*((r.t-.16)/.39),n=r.v+(k-r.v)*(calm?1:Math.min(1,dt*(k<r.v&&!lit?12:26)));if(Math.abs(n-r.v)>.0005||r.t<.6){r.v=n;r.l.intensity=n*r.i;r.b.emissiveIntensity=n*2.6;mv=1}
      const h=br[i],x=on?.035:-.035;if(Math.abs(h.position.x-x)>.0005){h.position.x+=(x-h.position.x)*Math.min(1,dt*22);h.material.emissiveIntensity=on?.7:0;mv=1}});
    for(const[i,m]of spill)m.opacity=R[i].v*.75;const e=st0[4]||(tour&&act===4)?1:0;E.forEach(f=>f.on=e);const g=E[1].u.h.value>=1&&e?1.6+.9*Math.sin(S.T.value*2.4):0;led.material.emissiveIntensity=g;return mv};
  onReady&&onReady();return{progress:S.progress,layer(i){act=i;S.wake()},set(i,v){st0[i]=v?1:0;S.wake()}}};
window.dispatchEvent(new Event("scene"));
