// Yoro Fish Rain — 80s, 8 shot x 10s. Riset: docs/yoro-fish-rain-research.md
// Satu narator, warga Yoro, set desa malam hujan 3D, ember+ikan jangkar.
import { clamp, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 2400, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 299, light: 'rain-night' },
  { id: 'storm', a: 300, b: 599, light: 'rain-night' },
  { id: 'buckets', a: 600, b: 899, light: 'night-blue' },
  { id: 'legend', a: 900, b: 1199, light: 'golden' },
  { id: 'festival', a: 1200, b: 1499, light: 'golden' },
  { id: 'blind', a: 1500, b: 1799, light: 'night-blue' },
  { id: 'cave', a: 1800, b: 2099, light: 'rain-night' },
  { id: 'cliff', a: 2100, b: 2399, light: 'night-blue' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  golden: { az: 82, el: 26, sky: '#c8b490', ground: '#6a5a44', hemi: 0.98, sun: '#ffc890', sunI: 2.0, fog: '#dfc6a8', fogNear: 34, fogFar: 300, skyTop: '#6f6eb0', skyHor: '#f4c48c', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.0, gain: '#fdf0dd', waterDeep: '#3d5a86', waterShal: '#d99a6e', glint: '#ffe2a8', vig: 0.32, shadowExt: 16 },
  'night-blue': { az: 105, el: 38, sky: '#5a6c92', ground: '#2a3247', hemi: 0.72, sun: '#c3d2ee', sunI: 0.95, fog: '#2c3a55', fogNear: 12, fogFar: 110, skyTop: '#131f36', skyHor: '#33445f', sunDisc: '#eef2fa', sunSize: 0.0022, sat: 0.92, gain: '#dde6f4', lift: '#02040a', waterDeep: '#16283e', waterShal: '#2c4a66', glint: '#cfe2ff', vig: 0.42, shadowExt: 15 },
  'rain-night': { az: 105, el: 34, sky: '#46587e', ground: '#222b3d', hemi: 0.5, sun: '#a8c2e8', sunI: 0.7, fog: '#1b2740', fogNear: 9, fogFar: 85, skyTop: '#0a1426', skyHor: '#223350', sat: 0.85, gain: '#d3def2', lift: '#02040a', waterDeep: '#122136', waterShal: '#243e58', glint: '#bcd4f2', vig: 0.52, shadowExt: 15 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const CAM = (id, a, b, fov) => { const sh = SHOTS.find(s=>s.id===id);
  return [{ f: sh.a, pos: a[0], look: a[1], fov }, { f: sh.b, pos: b[0], look: b[1], fov: fov - 3 }]; };
const CAMS = {
  hook: CAM('hook', [[1.2,1.5,4.6],[1.4,0.8,-1.2]], [[0.9,1.4,3.8],[1.5,0.75,-1.3]], 46),
  storm: CAM('storm', [[-2.4,2.0,6.4],[0,1.1,-2]], [[-1.7,1.9,5.6],[0.1,1.05,-2]], 50),
  buckets: CAM('buckets', [[2.6,1.8,5.4],[0.6,1.0,-1]], [[2.0,1.7,4.6],[0.7,0.95,-1.1]], 48),
  legend: CAM('legend', [[-1.4,1.8,5.8],[-1.6,1.3,-3.4]], [[-1.0,1.7,5.0],[-1.7,1.25,-3.5]], 46),
  festival: CAM('festival', [[3.2,2.2,7.2],[0,1.1,-1.6]], [[2.6,2.05,6.3],[0,1.05,-1.7]], 52),
  blind: CAM('blind', [[1.5,1.25,3.4],[2.2,0.55,-1.2]], [[1.25,1.15,2.8],[2.3,0.5,-1.3]], 42),
  cave: CAM('cave', [[0.4,1.7,4.8],[2.4,0.9,-1.5]], [[0.7,1.6,4.0],[2.6,0.85,-1.6]], 46),
  cliff: CAM('cliff', [[-0.6,1.55,4.4],[1.2,0.85,-1.2]], [[-0.3,1.45,3.7],[1.4,0.8,-1.3]], 44),
};
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, {});
  c.flash = (S.id==='storm' && f%150<5) ? 0.55 : 0; c.shadowAt = c.look; return c; };
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export const dofAt=(f)=>{const C=camAt(f);return{focus:dist(C.pos,[1.2,1,-1]),cinf:7,near:0.8};};
export const worldAt=(f)=>({helmet:null,lid:0.08,hair:false,lamp:true,windows:true,pane:'night',prints:false,door:0,beam:null,candle:0,mirrorFog:0,bathLight:0});
const SC={father:1.14,mother:1.1,mia:0.86,grandma:1.04,headman:1.12};
const SEED={father:5,mother:9,mia:14,grandma:23,headman:31};
export const actorsAt=(f,T)=>{
  const S=shotAt(f),out=[],tint=S.light==='golden'?'#ffe2c8':'#c8d6ee';
  const C=(who,o,pos,extra={})=>{const id=idle(f,SEED[who]);
    const oo={seed:SEED[who],expr:'neutral',blink:blinkAt(f,SEED[who]),bob:q(id.bob*0.5,3),tilt:q(id.tilt*0.5,1),headTilt:q(id.headTilt*0.5,1),...o};
    out.push({key:who+JSON.stringify(oo),draw:(p)=>T.romanFront(p,who,oo),x:pos[0],y:pos[1],z:pos[2],s:SC[who],tint,ground:pos[1],...extra});};
  switch(S.id){
    case 'hook': C('mia',{expr:'shock',L:'cheek',R:'cheek',blink:0},[0.4,0,0.4]); C('father',{expr:'worried',L:'point',R:'hang'},[-0.8,0,-0.4]); break;
    case 'storm': C('mother',{expr:'worried',L:'belly',R:'belly'},[-3.2,0.22,-2.6],{s:0.95}); C('mia',{expr:'plead',L:'belly',R:'belly'},[-2.4,0.22,-2.5],{s:0.72}); break;
    case 'buckets': C('father',{expr:'grin',L:'hang',R:'point'},[-0.6,0,0.2]); C('mother',{expr:'smile'},[0.7,0,-0.5]); C('mia',{expr:'grin',L:'up',R:'up'},[1.7,0,0.5]); break;
    case 'legend': C('grandma',{expr:'talk',L:'belly',R:'point'},[-1.8,0,-1.2]); C('mia',{expr:'neutral',L:'belly',R:'belly',look:0.4},[-0.5,0,-0.2]); break;
    case 'festival': C('headman',{expr:'grin',L:'up',R:'point'},[0.2,0,-0.8]); C('father',{expr:'grin'},[-1.3,0,-0.2]); C('mother',{expr:'smile'},[1.5,0,-0.3]); C('mia',{expr:'grin',L:'up',R:'up'},[2.4,0,0.5]); break;
    case 'blind': C('father',{expr:'shock',L:'cheek',R:'point',blink:0},[1.0,0,-0.4]); break;
    case 'cave': C('grandma',{expr:'worried',L:'hang',R:'point'},[0.2,0,-0.6]); C('mia',{expr:'worried',L:'belly',R:'belly'},[1.3,0,0.3]); break;
    case 'cliff': C('mia',{expr:'neutral',L:'belly',R:'belly',look:0.45,blink:0},[0.5,0,0.2]); C('father',{expr:'neutral',L:'cross',R:'cross'},[-0.9,0,-0.5]); break;
  }
  return out;
};
const FX=(key,draw,pos,s,extra={})=>({key,draw,x:pos[0],y:pos[1],z:pos[2],s,blob:false,shadow:false,order:5,...extra});
const drawRain=(phase,seed)=>(p)=>{const g=p.g;g.save();g.strokeStyle='rgba(195,218,248,0.75)';g.lineWidth=2.5;g.lineCap='round';
  for(let i=0;i<80;i++){const x=((i*97+seed*131)%620)-10,y=((i*173+seed*57+phase*460)%1040)-20,l=34+(i%5)*9;
    g.beginPath();g.moveTo(x,y);g.lineTo(x-l*0.22,y+l);g.stroke();}g.restore();};
const drawFish=(seed,flap)=>(p)=>{const g=p.g;g.save();g.translate(300,820);
  for(let i=0;i<14;i++){const x=((i*173+seed*91)%520)-260,y=((i*67)%150)-40,a=((i*37)%60-30)*Math.PI/180+flap*(i%2?0.12:-0.12);
    g.save();g.translate(x,y);g.rotate(a);g.fillStyle=i%3?'#cfe0ea':'#9fc0d4';g.strokeStyle='#22303e';g.lineWidth=4;
    g.beginPath();g.ellipse(0,0,52,17,0,0,7);g.fill();g.stroke();
    g.beginPath();g.moveTo(48,0);g.lineTo(82,-20);g.lineTo(82,20);g.closePath();g.fill();g.stroke();
    g.fillStyle='#22303e';g.beginPath();g.arc(-32,-4,4,0,7);g.fill();g.restore();}
  // ember jangkar
  g.fillStyle='#b8433a';g.strokeStyle='#2a1410';g.lineWidth=6;
  g.beginPath();g.moveTo(150,90);g.lineTo(250,90);g.lineTo(235,190);g.lineTo(165,190);g.closePath();g.fill();g.stroke();
  g.beginPath();g.arc(200,88,52,Math.PI,0);g.stroke();g.restore();};
export const fxAt=(f,T)=>{const S=shotAt(f),out=[],phase=q((f%14)/14,2),flap=q(Math.sin(f*0.35),2);
  const rain=(n,a)=>[[-2.2,0,1.6],[1.6,0,0.6],[3.8,0,-2.6],[-4.2,0,-2.2]].slice(0,n).forEach((pos,i)=>out.push(FX(`rain${i}-${phase}`,drawRain(phase,i+1),pos,2.4,{alpha:a,order:6})));
  const fish=(pos,s)=>out.push(FX('fish'+flap,drawFish(3,flap),pos,s,{alpha:0.98,order:6}));
  switch(S.id){
    case 'hook': rain(3,0.35); fish([1.6,0,0.9],1.15); break;
    case 'storm': rain(4,0.55); break;
    case 'buckets': rain(2,0.22); fish([1.2,0,0.9],1.2); break;
    case 'festival': fish([0.4,0,1.1],1.0); break;
    case 'blind': fish([2.3,0,0.2],1.35); break;
    case 'cave': rain(3,0.4); fish([2.6,0,0.4],1.1); break;
    case 'cliff': rain(2,0.25); fish([1.5,0,0.9],1.2); break;
  }
  return out;};
