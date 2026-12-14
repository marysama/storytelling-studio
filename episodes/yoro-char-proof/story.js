// Proof 3 opsi desain karakter menyatu set 3D inked Yoro. BUKAN bean-head.
// A stickman proporsional, B kertas lipat origami, C kayu ukir.
// Cast Honduras sama: anak kuning, ibu celemek, ayah topi lebar.
import { camFromKeys } from './motion.js';
export const FPS=30, TOTAL=90, DECK=0;
export const SHOTS=[
  {id:'A',a:0,b:29,light:'morning'},
  {id:'B',a:30,b:59,light:'morning'},
  {id:'C',a:60,b:89,light:'morning'},
];
export const shotAt=(f)=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[2];
export const LIGHTS={morning:{az:70,el:34,sky:'#cfe6f2',ground:'#7a6a4a',hemi:1.08,sun:'#ffe0b0',sunI:2.1,fog:'#d8ecf4',fogNear:30,fogFar:260,skyTop:'#6fa8d8',skyHor:'#f6e3bb',sunDisc:'#fff3d0',sunSize:0.004,sat:1.06,gain:'#fff6e8',waterDeep:'#3d7a9e',waterShal:'#a8d4e8',glint:'#fff0c8',vig:0.14,shadowExt:18}};
export const lightFor=(S)=>({...LIGHTS[S.light]});
export const camAt=(f)=>{const c=camFromKeys([{f:0,pos:[90,2.2,7.6],look:[90,1.15,-1.6],fov:52},{f:89,pos:[90,2.1,7.0],look:[90,1.1,-1.8],fov:50}],f,{});c.flash=0;c.shadowAt=c.look;return c;};
export const dofAt=()=>({focus:8,cinf:1.6,near:0.8});
export const worldAt=()=>({helmet:null,lid:0,hair:false,lamp:false,windows:false,pane:'day',prints:false,door:0,beam:null,candle:0,mirrorFog:0,bathLight:0,festival:false,yoro:true});
export const actorsAt=()=>[];
const INK='#241a12';
const CAST=[
 {x:88.7,skin:'#c98a5e',cloth:'#f2b705',hair:'#241610',kind:'girl'},
 {x:90.2,skin:'#c98a5e',cloth:'#e86a92',hair:'#2b1a12',kind:'mother'},
 {x:91.7,skin:'#b97a4e',cloth:'#3f7a4a',hair:'#1d120c',kind:'father'}];
function face(g,cx,cy,r,smile=true){g.fillStyle=INK;
 for(const s of[-1,1]){g.beginPath();g.arc(cx+s*r*0.36,cy-r*0.08,r*0.09,0,7);g.fill();}
 g.strokeStyle=INK;g.lineWidth=r*0.09;g.lineCap='round';g.beginPath();
 g.arc(cx,cy+r*0.18,r*0.34,smile?0.25:3.4,smile?Math.PI-0.25:5.9);g.stroke();
 g.fillStyle='rgba(232,106,146,.55)';
 for(const s of[-1,1]){g.beginPath();g.ellipse(cx+s*r*0.58,cy+r*0.28,r*0.2,r*0.12,0,0,7);g.fill();}}
function shadow(g){g.fillStyle='rgba(40,30,18,.35)';g.beginPath();g.ellipse(300,952,150,26,0,0,7);g.fill();}
function hairHat(g,c,cx,cy,r){
 if(c.kind==='father'){g.fillStyle='#d9b96a';g.strokeStyle=INK;g.lineWidth=7;
  g.beginPath();g.ellipse(cx,cy-r*0.72,r*1.35,r*0.3,0,0,7);g.fill();g.stroke();
  g.beginPath();g.arc(cx,cy-r*0.72,r*0.72,Math.PI,0);g.fill();g.stroke();}
 else{g.fillStyle=c.hair;g.beginPath();g.arc(cx,cy-r*0.18,r*1.02,Math.PI*0.95,Math.PI*2.05);g.fill();
  if(c.kind==='girl')for(const s of[-1,1]){g.beginPath();g.ellipse(cx+s*r*1.05,cy+r*0.35,r*0.34,r*0.72,s*0.25,0,7);g.fill();
   g.fillStyle='#e84a3a';g.beginPath();g.arc(cx+s*r*0.92,cy-r*0.42,r*0.18,0,7);g.fill();g.fillStyle=c.hair;}
  else{g.fillRect(cx-r*1.02,cy-r*0.3,r*0.34,r*1.7);g.fillRect(cx+r*0.68,cy-r*0.3,r*0.34,r*1.7);}}}
// A: stickman proporsional, anggota tebal berink, baju blok warna toon
const drawA=(c)=>(p)=>{const g=p.g;g.save();shadow(g);g.lineCap='round';
 const cx=300,hy=300,r=92,shY=430,hipY=660;
 g.strokeStyle=INK;g.lineWidth=34;
 g.beginPath();g.moveTo(cx-58,hipY);g.lineTo(cx-78,930);g.moveTo(cx+58,hipY);g.lineTo(cx+82,930);g.stroke();
 g.strokeStyle=c.kind==='father'?'#3a4a5a':c.skin;g.lineWidth=24;
 g.beginPath();g.moveTo(cx-58,hipY);g.lineTo(cx-78,930);g.moveTo(cx+58,hipY);g.lineTo(cx+82,930);g.stroke();
 g.strokeStyle=INK;g.lineWidth=32;
 g.beginPath();g.moveTo(cx-70,shY+30);g.lineTo(cx-168,600);g.moveTo(cx+70,shY+30);g.lineTo(cx+172,560);g.stroke();
 g.strokeStyle=c.skin;g.lineWidth=22;
 g.beginPath();g.moveTo(cx-70,shY+30);g.lineTo(cx-168,600);g.moveTo(cx+70,shY+30);g.lineTo(cx+172,560);g.stroke();
 g.fillStyle=c.cloth;g.strokeStyle=INK;g.lineWidth=8;g.beginPath();
 if(c.kind==='father'){g.moveTo(cx-92,shY);g.lineTo(cx+92,shY);g.lineTo(cx+80,hipY+40);g.lineTo(cx-80,hipY+40);}
 else{g.moveTo(cx-78,shY);g.lineTo(cx+78,shY);g.lineTo(cx+150,hipY+130);g.lineTo(cx-150,hipY+130);}
 g.closePath();g.fill();g.stroke();
 if(c.kind==='mother'){g.fillStyle='#fff4e0';g.beginPath();g.moveTo(cx-62,shY+90);g.lineTo(cx+62,shY+90);g.lineTo(cx+86,hipY+110);g.lineTo(cx-86,hipY+110);g.closePath();g.fill();g.stroke();}
 g.fillStyle=c.skin;g.strokeStyle=INK;g.lineWidth=8;
 g.beginPath();g.arc(cx,hy,r,0,7);g.fill();g.stroke();
 hairHat(g,c,cx,hy,r);face(g,cx,hy+8,r);
 g.fillStyle='#5a3b2a';for(const s of[-1,1]){g.beginPath();g.ellipse(cx+s*82,942,44,15,0,0,7);g.fill();}
 g.restore();};
// B: kertas lipat origami, faset segitiga dua nada
const drawB=(c)=>(p)=>{const g=p.g;g.save();shadow(g);
 const cx=300,hy=310,r=96,shY=445,hipY=680;
 const poly=(pts,col)=>{g.fillStyle=col;g.strokeStyle=INK;g.lineWidth=6;g.beginPath();
  pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fill();g.stroke();};
 const dk=(hex)=>hex; // nada gelap manual per faset di bawah
 poly([[cx-60,hipY],[cx-10,hipY],[cx-70,935],[cx-120,935]],c.kind==='father'?'#2e3a4a':c.skin);
 poly([[cx+10,hipY],[cx+60,hipY],[cx+125,935],[cx+72,935]],c.kind==='father'?'#46586e':c.skin);
 poly([[cx-80,shY],[cx-30,shY+40],[cx-185,615],[cx-225,575]],c.skin);
 poly([[cx+80,shY],[cx+30,shY+40],[cx+195,565],[cx+230,520]],c.skin);
 if(c.kind==='father'){poly([[cx-95,shY],[cx,shY+55],[cx-70,hipY+50],[cx-95,hipY]],c.cloth);
  poly([[cx+95,shY],[cx,shY+55],[cx+95,hipY],[cx+70,hipY+50]],'#35663e');}
 else{poly([[cx-80,shY],[cx,shY+60],[cx-165,hipY+140]],c.cloth);
  poly([[cx+80,shY],[cx,shY+60],[cx+165,hipY+140]],c.kind==='girl'?'#d99e06':'#c9547c');
  if(c.kind==='mother')poly([[cx-55,shY+110],[cx+55,shY+110],[cx,hipY+120]],'#fff4e0');}
 // kepala faset
 poly([[cx-r,hy-20],[cx,hy-r-25],[cx,hy+r]],c.skin);
 poly([[cx+r,hy-20],[cx,hy-r-25],[cx,hy+r]],'#b97a4e');
 hairHat(g,c,cx,hy,r);face(g,cx,hy+10,r*0.92);
 g.restore();};
// C: kayu ukir, segmen membulat + serat kayu + sendi bulat
const drawC=(c)=>(p)=>{const g=p.g;g.save();shadow(g);
 const cx=300,hy=305,r=94,shY=440,hipY=670;
 const grain=(x,y,w,h)=>{g.strokeStyle='rgba(90,58,32,.5)';g.lineWidth=3;
  for(let i=1;i<4;i++){g.beginPath();g.moveTo(x-w/2+8,y-h/2+i*h/4);
   g.quadraticCurveTo(x,y-h/2+i*h/4+7,x+w/2-8,y-h/2+i*h/4);g.stroke();}};
 const seg=(x,y,w,h,col,rot=0)=>{g.save();g.translate(x,y);g.rotate(rot);
  g.fillStyle=col;g.strokeStyle=INK;g.lineWidth=7;g.beginPath();g.roundRect(-w/2,-h/2,w,h,26);g.fill();g.stroke();
  grain(0,0,w,h);g.restore();};
 seg(cx-62,800,58,270,c.kind==='father'?'#3a4a5a':c.skin,0.06);
 seg(cx+62,800,58,270,c.kind==='father'?'#3a4a5a':c.skin,-0.06);
 seg(cx-145,545,52,230,c.skin,0.5); seg(cx+150,525,52,230,c.skin,-0.65);
 if(c.kind==='father')seg(cx,565,190,270,c.cloth);
 else{seg(cx,580,215,300,c.cloth); if(c.kind==='mother')seg(cx,610,130,220,'#fff4e0');}
 for(const [x,y] of [[cx-92,shY+25],[cx+92,shY+25],[cx-60,hipY],[cx+60,hipY]]){
  g.fillStyle='#8a5a34';g.strokeStyle=INK;g.lineWidth=6;g.beginPath();g.arc(x,y,24,0,7);g.fill();g.stroke();}
 g.fillStyle=c.skin;g.strokeStyle=INK;g.lineWidth=8;
 g.beginPath();g.arc(cx,hy,r,0,7);g.fill();g.stroke();grain(cx,hy+40,r*1.5,60);
 hairHat(g,c,cx,hy,r);face(g,cx,hy+8,r);
 g.restore();};
const DRAW={A:drawA,B:drawB,C:drawC};
const label=(t)=>(p)=>{const g=p.g;g.save();g.fillStyle='rgba(36,26,18,.88)';
 g.beginPath();g.roundRect(90,60,420,110,24);g.fill();g.fillStyle='#ffe9b8';
 g.font='900 58px Arial';g.textAlign='center';g.fillText(t,300,135);g.restore();};
export const fxAt=(f)=>{const S=shotAt(f),out=[];
 CAST.forEach((c,i)=>out.push({key:S.id+i,draw:DRAW[S.id](c),x:c.x,y:0,z:-0.6,s:0.98,blob:false,shadow:false,order:6,alpha:1}));
 out.push({key:'lab'+S.id,draw:label({A:'A STICKMAN',B:'B ORIGAMI',C:'C KAYU UKIR'}[S.id]),x:90,y:2.55,z:-1.2,s:0.9,blob:false,shadow:false,order:7,alpha:1});
 return out;};
