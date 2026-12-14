// Yoro Fish Rain v2 — storyboard disetujui user 13 Des 2026.
// Science Honduras, takjub cahaya pagi sesudah badai. BUKAN horor/sumur.
// Stage Yoro x=90 di engine/main.js. 8 shot, 80 dtk, satu narator.
import { idle, blinkAt, camFromKeys, q, flightCam } from './motion.js';
export const FPS = 30, TOTAL = 2400, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 117, light: 'morning' },
  { id: 'hook2', grp: 'hook', a: 118, b: 235, light: 'morning' },
  { id: 'hook3', grp: 'hook', a: 236, b: 354, light: 'morning' },
  { id: 'hook4', grp: 'hook', a: 355, b: 472, light: 'morning' },
  { id: 'season1', grp: 'season', a: 473, b: 569, light: 'morning' },
  { id: 'season2', grp: 'season', a: 570, b: 665, light: 'morning' },
  { id: 'collect1', grp: 'collect', a: 666, b: 779, light: 'morning' },
  { id: 'collect2', grp: 'collect', a: 780, b: 893, light: 'morning' },
  { id: 'legend1', grp: 'legend', a: 894, b: 1027, light: 'legend' },
  { id: 'legend2', grp: 'legend', a: 1028, b: 1161, light: 'legend' },
  { id: 'map1', grp: 'map', a: 1162, b: 1277, light: 'morning' },
  { id: 'map2', grp: 'map', a: 1278, b: 1394, light: 'morning' },
  { id: 'river1', grp: 'river', a: 1395, b: 1499, light: 'morning' },
  { id: 'river2', grp: 'river', a: 1500, b: 1605, light: 'morning' },
  { id: 'river3', grp: 'river', a: 1606, b: 1710, light: 'morning' },
  { id: 'festival1', grp: 'festival', a: 1711, b: 1807, light: 'festival' },
  { id: 'festival2', grp: 'festival', a: 1808, b: 1903, light: 'festival' },
  { id: 'close1', grp: 'close', a: 1904, b: 2027, light: 'morning' },
  { id: 'close2', grp: 'close', a: 2028, b: 2151, light: 'morning' },
  { id: 'close3', grp: 'close', a: 2152, b: 2275, light: 'morning' },
  { id: 'close4', grp: 'close', a: 2276, b: 2399, light: 'morning' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  morning: { az: 70, el: 34, sky: '#cfe6f2', ground: '#7a6a4a', hemi: 1.08, sun: '#ffe0b0', sunI: 2.1, fog: '#d8ecf4', fogNear: 30, fogFar: 260, skyTop: '#6fa8d8', skyHor: '#f6e3bb', sunDisc: '#fff3d0', sunSize: 0.004, sat: 1.06, gain: '#fff6e8', waterDeep: '#3d7a9e', waterShal: '#a8d4e8', glint: '#fff0c8', vig: 0.14, shadowExt: 18 },
  festival: { az: 95, el: 52, sky: '#d8f0fa', ground: '#8a7a52', hemi: 1.18, sun: '#fff0d0', sunI: 2.3, fog: '#e2f2f8', fogNear: 34, fogFar: 280, skyTop: '#4a9ed8', skyHor: '#cfeef8', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.12, gain: '#ffffff', waterDeep: '#3d7a9e', waterShal: '#a8d4e8', glint: '#ffffff', vig: 0.1, shadowExt: 18 },
  legend: { az: 250, el: 22, sky: '#5a6a7e', ground: '#4a4238', hemi: 0.72, sun: '#9ab0c8', sunI: 1.1, fog: '#5f7084', fogNear: 20, fogFar: 180, skyTop: '#33404f', skyHor: '#6d7f92', sunDisc: '#aebfd0', sunSize: 0.004, sat: 0.92, gain: '#e8eef4', waterDeep: '#2e4a66', waterShal: '#7fa4bc', glint: '#c8dcea', vig: 0.26, shadowExt: 18 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const CAM = (id, a, b, fov) => { const sh = SHOTS.find(s=>s.grp===id);
  return [{ f: sh.a, pos: a[0], look: a[1], fov }, { f: sh.b, pos: b[0], look: b[1], fov: fov - 3 }]; };
// sub-komposisi: tiap sub-shot kamera geser sudut/jarak (wide->medium->close)
// supaya komposisi berubah <=4 dtk (QA motion), tetap kamera terbang kontinu.
const SUBCAM = (S) => { const base = CAMS[S.grp], i = parseInt(S.id.slice(S.grp.length)) - 1;
  const v = [[0,0,0,0],[2.6,0.5,-1.8,-7],[-2.8,0.3,-2.2,-10],[1.2,-0.35,-3.2,-14],[-1.6,0.6,-1.2,-5]][i % 5];
  return base.map(k => ({ f: S.a + (k.f - base[0].f), pos: [k.pos[0]+v[0], k.pos[1]+v[1], k.pos[2]+v[2]],
    look: k.look, fov: k.fov + v[3] })); };
const CAMS = {
  hook: CAM('hook', [[87.6,2.3,7.8],[90.6,1.25,-2.6]], [[88.1,2.15,6.8],[90.7,1.15,-2.8]], 52),
  season: CAM('season', [[93.0,2.4,7.4],[90.0,1.3,-2.2]], [[92.5,2.3,6.4],[90.0,1.2,-2.4]], 52),
  collect: CAM('collect', [[86.2,2.5,8.2],[90.5,1.15,-2.0]], [[86.8,2.35,7.2],[90.6,1.05,-2.2]], 54),
  legend: CAM('legend', [[91.8,2.4,6.8],[87.8,1.5,-4.2]], [[91.3,2.3,5.8],[87.9,1.45,-4.4]], 52),
  map: CAM('map', [[90,2.4,7.6],[90,1.5,-2.0]], [[90,2.3,6.6],[90,1.45,-2.2]], 50),
  river: CAM('river', [[86.6,2.9,8.0],[92.4,0.8,-2.8]], [[87.2,2.6,6.9],[92.8,0.7,-3.0]], 54),
  festival: CAM('festival', [[85.4,2.9,9.2],[90.7,1.35,-2.6]], [[86.1,2.7,8.0],[90.7,1.25,-2.8]], 56),
  close: CAM('close', [[87.9,2.1,6.8],[90.6,1.15,-1.8]], [[88.3,2.0,5.9],[90.7,1.05,-2.0]], 50),
};
export const camAt = (f) => { const c = flightCam(f, SHOTS, (S, ff) => camFromKeys(SUBCAM(S), ff, {}));
  c.flash = 0; c.shadowAt = c.look; return c; };
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
export const dofAt=(f)=>{const C=camAt(f);return{focus:dist(C.pos,[90.4,1,-1]),cinf:2.0,near:0.8};};
export const worldAt=(f)=>({helmet:null,lid:0,hair:false,lamp:false,windows:false,pane:'day',prints:false,door:0,beam:null,candle:0,mirrorFog:0,bathLight:0,festival:shotAt(f).grp==='festival',yoro:true});
const SC={yoroGirl:0.82,yoroMother:1.08,yoroFather:1.12,yoroGrandma:1.02,padre:1.12,villagerA:1.08,villagerB:1.06,villagerC:1.1};
const SEED={yoroGirl:41,yoroMother:43,yoroFather:47,yoroGrandma:53,padre:59,villagerA:61,villagerB:67,villagerC:71};
export const actorsAt=(f,T)=>{
  const S=shotAt(f),out=[],tint='#fff2e0';
  const sub=parseInt(S.id.slice(S.grp.length))-1, dx=[0,0.9,-1.0,0.5,-0.6][sub%5], dz=[0,0.7,0.9,-0.5,0.4][sub%5];
  const C=(who,o,pos0,extra={})=>{const pos=[pos0[0]+dx,pos0[1],pos0[2]+dz];const id=idle(f,SEED[who]);
    const oo={seed:SEED[who],expr:'smile',blink:blinkAt(f,SEED[who]),bob:q(id.bob*0.5,3),tilt:q(id.tilt*0.5,1),headTilt:q(id.headTilt*0.5,1),...o};
    out.push({key:who+JSON.stringify(oo),draw:(p)=>T.charL(p,who,oo),x:pos[0],y:pos[1],z:pos[2],s:SC[who],tint,ground:pos[1],...extra});};
  switch(S.grp){
    case 'hook': C('yoroGirl',{expr:'shock',L:'cheek',R:'cheek',blink:0,look:0.3},[90.5,0,0.2]);
      C('yoroMother',{expr:'smile',L:'belly',R:'belly'},[88.8,0,-2.6],{s:0.95}); break;
    case 'season': C('yoroGirl',{expr:'neutral',look:0.55,blink:0},[90.3,0,0.0]);
      C('yoroMother',{expr:'grin',R:'point'},[88.9,0,-2.2]); C('yoroFather',{expr:'smile',L:'hip',R:'hip'},[92.2,0,-2.6]); break;
    case 'collect': C('yoroFather',{expr:'grin',L:'hang',R:'point'},[89.0,0,-0.6]);
      C('yoroMother',{expr:'grin',L:'belly',R:'belly'},[91.4,0,-1.2]);
      C('yoroGirl',{expr:'grin',L:'up',R:'up'},[90.4,0,0.9]);
      C('villagerA',{expr:'smile'},[87.6,0,-3.4],{s:0.92}); C('villagerB',{expr:'smile'},[93.4,0,-3.8],{s:0.92}); break;
    case 'legend': C('yoroGrandma',{expr:'talk',L:'belly',R:'point'},[88.3,0,-1.6]);
      C('yoroGirl',{expr:'neutral',L:'belly',R:'belly',look:-0.4},[89.7,0,-0.7]);
      C('padre',{expr:'neutral',L:'belly',R:'belly',look:-0.5},[86.9,0,-4.0],{s:0.9,alpha:0.92}); break;
    case 'map': C('yoroGirl',{expr:'neutral',look:0.5,blink:0},[88.6,0,0.4]);
      C('yoroFather',{expr:'neutral',L:'cross',R:'cross',look:0.4},[92.0,0,-0.4]); break;
    case 'river': C('yoroFather',{expr:'grin',L:'hang',R:'point'},[90.2,0,-0.8]);
      C('yoroGirl',{expr:'shock',L:'cheek',R:'cheek',blink:0,look:0.35},[91.6,0,0.5]);
      C('yoroMother',{expr:'smile'},[88.7,0,-2.4],{s:0.95}); break;
    case 'festival': C('yoroGirl',{expr:'grin',L:'up',R:'up'},[90.3,0,0.8]);
      C('yoroMother',{expr:'grin',L:'wave',R:'belly',wv:f*0.3},[89.0,0,-0.8]);
      C('yoroFather',{expr:'grin',L:'up',R:'point'},[92.3,0,-0.1]);
      C('yoroGrandma',{expr:'grin'},[87.9,0,-2.6],{s:0.92});
      C('villagerA',{expr:'grin',L:'up',R:'up'},[93.2,0,-2.8],{s:0.94});
      C('villagerB',{expr:'grin',L:'wave',R:'wave',wv:f*0.35},[86.9,0,-0.4],{s:0.94});
      C('villagerC',{expr:'grin',L:'up',R:'hang'},[94.2,0,-0.9],{s:0.94}); break;
    case 'close': C('yoroGirl',{expr:'smile',L:'belly',R:'belly',look:0.5,blink:0},[90.5,0,0.1]);
      C('yoroFather',{expr:'smile',L:'hang',R:'point'},[89.0,0,-1.4]);
      C('yoroMother',{expr:'smile'},[92.1,0,-1.8],{s:0.96}); break;
  }
  return out;
};
const FX=(key,draw,pos,s,extra={})=>({key,draw,x:pos[0],y:pos[1],z:pos[2],s,blob:false,shadow:false,order:5,...extra});
const drawFishBucket=(seed,flap,full,bucket=false)=>(p)=>{const g=p.g;g.save();g.translate(300,720);
  for(let i=0;i<4;i++){const x=((i*173+seed*91)%520)-260,y=((i*67+seed*31)%90)-10,a=((i*37)%50-25)*Math.PI/180+flap*(i%2?0.14:-0.14);
    g.save();g.translate(x,y);g.rotate(a);g.fillStyle=i%3?'#e8f2f8':'#b8d4e4';g.strokeStyle='#2a4a5a';g.lineWidth=4;
    g.beginPath();g.ellipse(0,0,50,16,0,0,7);g.fill();g.stroke();
    g.beginPath();g.moveTo(46,0);g.lineTo(80,-19);g.lineTo(80,19);g.closePath();g.fill();g.stroke();
    g.fillStyle='#2a4a5a';g.beginPath();g.arc(-30,-4,4,0,7);g.fill();g.restore();}
  if(!bucket){g.restore();return;}
  // ember jangkar: kosong di awal, penuh ikan di festival/penutup
  g.fillStyle='#d8402e';g.strokeStyle='#4a1a12';g.lineWidth=7;
  g.beginPath();g.moveTo(140,80);g.lineTo(262,80);g.lineTo(244,196);g.lineTo(158,196);g.closePath();g.fill();g.stroke();
  g.beginPath();g.arc(201,78,62,Math.PI,0);g.stroke();
  if(full){for(let i=0;i<5;i++){g.save();g.translate(168+i*17,66-(i%2)*12);g.rotate(-0.5+i*0.25);
    g.fillStyle='#e8f2f8';g.strokeStyle='#2a4a5a';g.lineWidth=3;
    g.beginPath();g.ellipse(0,0,34,11,0,0,7);g.fill();g.stroke();
    g.beginPath();g.moveTo(30,0);g.lineTo(52,-13);g.lineTo(52,13);g.closePath();g.fill();g.stroke();g.restore();}}
  g.restore();};
const drawMap=(phase)=>(p)=>{const g=p.g;g.save();g.translate(300,470);
  g.fillStyle='#f4e8c8';g.strokeStyle='#6a5434';g.lineWidth=8;
  g.beginPath();g.roundRect(-270,-300,540,600,26);g.fill();g.stroke();
  g.fillStyle='#7fc4e8';g.beginPath();g.roundRect(120,-300,150,600,[0,26,26,0]);g.fill();
  g.fillStyle='#2a6a9e';g.font='900 34px Arial';g.fillText('ATLANTIC',128,-240);g.fillText('OCEAN',150,-198);
  g.fillStyle='#5d9a44';
  for(const [x,y,s] of [[-180,-160,90],[-90,-60,110],[-200,60,100],[-60,170,90],[30,-190,70]]){
    g.beginPath();g.moveTo(x-s,y+s*0.7);g.lineTo(x,y-s);g.lineTo(x+s,y+s*0.7);g.closePath();g.fill();
    g.fillStyle='#3d7a34';g.beginPath();g.moveTo(x,y-s);g.lineTo(x+s*0.4,y);g.lineTo(x-s*0.4,y);g.closePath();g.fill();g.fillStyle='#5d9a44';}
  g.strokeStyle='#c23a2a';g.lineWidth=6;g.setLineDash([14,12]);
  g.beginPath();g.moveTo(-120,20);g.quadraticCurveTo(20,-40,150,10);g.stroke();g.setLineDash([]);
  g.fillStyle='#c23a2a';g.beginPath();g.arc(-120,20,15,0,7);g.fill();
  g.font='900 44px Arial';g.fillText('YORO',-185,86);
  g.fillStyle='#4a3820';g.font='900 40px Arial';g.fillText('72 km',-30,120);
  // waterspout buyar di pegunungan
  g.strokeStyle='rgba(90,140,180,'+(0.85-phase*0.5)+')';g.lineWidth=9;g.lineCap='round';
  for(let i=0;i<5;i++){g.beginPath();g.arc(96,-120+i*34,54-i*8,phase*3+i,phase*3+i+4.2);g.stroke();}
  g.restore();};
const drawLegendTag=(p)=>{const g=p.g;g.save();g.translate(300,300);
  g.fillStyle='rgba(58,42,24,0.88)';g.beginPath();g.roundRect(-170,-52,340,104,20);g.fill();
  g.fillStyle='#ffe9b8';g.font='italic 900 52px Georgia,serif';g.textAlign='center';
  g.fillText('the legend',0,18);g.restore();};
const drawRainWarm=(phase,seed)=>(p)=>{const g=p.g;g.save();g.strokeStyle='rgba(220,235,250,0.8)';g.lineWidth=3;g.lineCap='round';
  for(let i=0;i<160;i++){const x=((i*97+seed*131)%620)-10,y=((i*173+seed*57+phase*460)%1040)-20,l=36+(i%5)*9;
    g.beginPath();g.moveTo(x,y);g.lineTo(x-l*0.2,y+l);g.stroke();}
  // cipratan genangan: cincin + tetes memantul di permukaan tanah basah
  g.strokeStyle='rgba(210,232,248,0.85)';g.lineWidth=2.5;
  for(let i=0;i<46;i++){const x=((i*137+seed*89)%600),y=760+((i*61+seed*37)%220),ph=(phase+i*0.37)%1;
    g.beginPath();g.ellipse(x,y,6+ph*22,(6+ph*22)*0.32,0,0,7);g.globalAlpha=0.9-ph*0.7;g.stroke();
    g.globalAlpha=0.9;g.beginPath();g.moveTo(x,y-4-ph*16);g.lineTo(x-3,y-12-ph*22);g.moveTo(x,y-4-ph*16);g.lineTo(x+4,y-13-ph*20);g.stroke();}
  g.restore();};
export const fxAt=(f,T)=>{const S=shotAt(f),out=[],phase=q((f%16)/16,2),flap=q(Math.sin(f*0.4),2);
  // ikan tersebar merata mengikuti jalan tanah + genangan, bukan satu tumpukan;
  // ember jangkar terpisah di dekat anak
  const fishSpread=(bucketPos,full=false)=>{
    const spots=[[87.6,1.8],[88.7,0.4],[89.8,2.2],[90.9,0.2],[92.0,1.9],[93.1,0.5],
      [88.2,-1.6],[89.5,-2.8],[90.8,-1.9],[92.2,-3.1],[93.4,-1.7],[89.0,-4.4],[91.4,-4.6]];
    spots.forEach(([x,z],i)=>out.push(FX('fishS'+i+flap,drawFishBucket(i+1,flap,false),[x,0,z],0.62+(i%3)*0.1,{alpha:0.98,order:6})));
    out.push(FX('bucket'+flap+full,drawFishBucket(99,flap,full,true),bucketPos,0.95,{alpha:0.98,order:7}));
  };
  // hujan menutupi seluruh frame + environment: lapis kartu hujan selebar set
  const rainFull=()=>{ for(let i=0;i<7;i++)
    out.push(FX('rainF'+i+phase,drawRainWarm(phase,i+2),[85.5+i*1.6,0,-5.5+(i%3)*2.6],2.3,{alpha:0.5,order:6})); };
  switch(S.grp){
    case 'hook': fishSpread([91.3,0,1.0]); break;
    case 'season': fishSpread([90.9,0,0.9]); break;
    case 'collect': fishSpread([90.6,0,1.2]); break;
    case 'legend': out.push(FX('tag',drawLegendTag,[88.4,2.2,-3.4],0.85,{alpha:0.96,order:7}));
      rainFull(); break;
    case 'map': out.push(FX('map'+phase,drawMap(phase),[90.2,0.7,-1.8],1.55,{alpha:0.98,order:6})); break;
    case 'river': fishSpread([92.4,0,0.9]); break;
    case 'festival': fishSpread([90.9,0,1.3],true); break;
    case 'close': fishSpread([91.2,0,0.9],true); break;
  }
  return out;};
