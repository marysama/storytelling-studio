// Proof opsi karakter ronde 2 — fondasi benar-benar beda dari A/B/C kemarin.
// D clay plastisin, E boneka kain felt, F geometris rounded 3D,
// G ilustrasi buku anak watercolor, H siluet warna datar premium.
// Cast Honduras sama: anak kuning, ibu celemek, ayah topi lebar. Set Yoro pagi.
import { camFromKeys } from './motion.js';
export const FPS=30, TOTAL=150, DECK=0;
export const SHOTS=[
  {id:'D',a:0,b:29,light:'morning'},
  {id:'E',a:30,b:59,light:'morning'},
  {id:'F',a:60,b:89,light:'morning'},
  {id:'G',a:90,b:119,light:'morning'},
  {id:'H',a:120,b:149,light:'morning'},
];
export const shotAt=(f)=>SHOTS.find(s=>f>=s.a&&f<=s.b)||SHOTS[4];
export const LIGHTS={morning:{az:70,el:34,sky:'#cfe6f2',ground:'#7a6a4a',hemi:1.08,sun:'#ffe0b0',sunI:2.1,fog:'#d8ecf4',fogNear:30,fogFar:260,skyTop:'#6fa8d8',skyHor:'#f6e3bb',sunDisc:'#fff3d0',sunSize:0.004,sat:1.06,gain:'#fff6e8',waterDeep:'#3d7a9e',waterShal:'#a8d4e8',glint:'#fff0c8',vig:0.14,shadowExt:18}};
export const lightFor=(S)=>({...LIGHTS[S.light]});
export const camAt=(f)=>{const c=camFromKeys([{f:0,pos:[90,2.2,7.6],look:[90,1.15,-1.6],fov:52},{f:149,pos:[90,2.1,7.0],look:[90,1.1,-1.8],fov:50}],f,{});c.flash=0;c.shadowAt=c.look;return c;};
export const dofAt=()=>({focus:8,cinf:1.6,near:0.8});
export const worldAt=()=>({helmet:null,lid:0,hair:false,lamp:false,windows:false,pane:'day',prints:false,door:0,beam:null,candle:0,mirrorFog:0,bathLight:0,festival:false,yoro:true});
export const actorsAt=()=>[];
const INK='#241a12';
const CAST=[
 {x:88.9,skin:'#c98a5e',cloth:'#f2b705',dark:'#c98f04',hair:'#241610',kind:'girl',h:0.82},
 {x:90.2,skin:'#d99a6c',cloth:'#e86a92',dark:'#c9547c',hair:'#2b1a12',kind:'mother',h:1},
 {x:91.5,skin:'#b97a4e',cloth:'#3f7a4a',dark:'#2f5e38',hair:'#1d120c',kind:'father',h:1.04}];
// RNG deterministik biar tekstur stabil antar-frame
const rng=(seed)=>{let s=seed;return()=>{s=(s*16807)%2147483647;return s/2147483647;};};
function shadow(g){g.fillStyle='rgba(40,30,18,.32)';g.beginPath();g.ellipse(300,955,155,26,0,0,7);g.fill();}
function eyes(g,cx,cy,r,col=INK,big=1){for(const s of[-1,1]){
  g.fillStyle='#fff';g.beginPath();g.ellipse(cx+s*r*0.37,cy,r*0.17*big,r*0.21*big,0,0,7);g.fill();
  g.fillStyle=col;g.beginPath();g.arc(cx+s*r*0.37,cy+r*0.03,r*0.095*big,0,7);g.fill();
  g.fillStyle='#fff';g.beginPath();g.arc(cx+s*r*0.37-r*0.035,cy-r*0.04,r*0.035*big,0,7);g.fill();}}
function mouth(g,cx,cy,r,col=INK,w=0.09){g.strokeStyle=col;g.lineWidth=r*w;g.lineCap='round';
  g.beginPath();g.arc(cx,cy,r*0.3,0.35,Math.PI-0.35);g.stroke();}
function cheeks(g,cx,cy,r,a=0.5){g.fillStyle=`rgba(240,110,90,${a})`;
  for(const s of[-1,1]){g.beginPath();g.ellipse(cx+s*r*0.62,cy,r*0.2,r*0.12,0,0,7);g.fill();}}
// Rambut/topi generik, gaya mengikuti tiap fondasi lewat parameter tekstur
function hairHat(g,c,cx,cy,r,style){
  const fill=(col)=>{g.fillStyle=col;};
  if(c.kind==='father'){
    fill('#e3c078');g.strokeStyle=style==='H'?'transparent':INK;g.lineWidth=style==='G'?3:7;
    g.beginPath();g.ellipse(cx,cy-r*0.68,r*1.42,r*0.32,-0.04,0,7);g.fill();if(style!=='H')g.stroke();
    g.beginPath();g.arc(cx,cy-r*0.68,r*0.78,Math.PI,0);g.fill();if(style!=='H')g.stroke();
    fill('#b5533c');g.fillRect(cx-r*0.78,cy-r*0.82,r*1.56,r*0.2);
  }else{
    fill(c.hair);
    g.beginPath();g.arc(cx,cy-r*0.12,r*1.04,Math.PI*0.92,Math.PI*2.08);g.fill();
    if(c.kind==='girl'){for(const s of[-1,1]){
      g.beginPath();g.ellipse(cx+s*r*1.02,cy+r*0.42,r*0.36,r*0.78,s*0.22,0,7);g.fill();
      fill('#e84a3a');g.beginPath();g.arc(cx+s*r*0.88,cy-r*0.45,r*0.19,0,7);g.fill();fill(c.hair);}}
    else{for(const s of[-1,1]){g.beginPath();
      g.ellipse(cx+s*r*0.95,cy+r*0.75,r*0.3,r*1.05,0,0,7);g.fill();}}
  }}
// Geometri dasar bersama: kepala besar ekspresif, badan pendek
function geo(c){const s=c.h;return{cx:300,hy:1000-700*s,r:118*Math.min(s+0.12,1.05),
  shY:1000-565*s,hipY:1000-330*s,footY:945};}
function dressPath(g,c,G,flare=1){const{cx,shY,hipY}=G;g.beginPath();
  if(c.kind==='father'){g.moveTo(cx-105,shY);g.quadraticCurveTo(cx,shY-28,cx+105,shY);
    g.lineTo(cx+92,hipY+55);g.quadraticCurveTo(cx,hipY+85,cx-92,hipY+55);}
  else{g.moveTo(cx-82,shY);g.quadraticCurveTo(cx,shY-30,cx+82,shY);
    g.quadraticCurveTo(cx+150*flare,hipY+60,cx+165*flare,hipY+150);
    g.quadraticCurveTo(cx,hipY+195,cx-165*flare,hipY+150);
    g.quadraticCurveTo(cx-150*flare,hipY+60,cx-82,shY);}
  g.closePath();}
function apronPath(g,G){const{cx,shY,hipY}=G;g.beginPath();
  g.moveTo(cx-58,shY+70);g.lineTo(cx+58,shY+70);
  g.quadraticCurveTo(cx+92,hipY+90,cx+88,hipY+140);
  g.quadraticCurveTo(cx,hipY+168,cx-88,hipY+140);
  g.quadraticCurveTo(cx-92,hipY+90,cx-58,shY+70);g.closePath();}
function limbs(g,c,G,col,w,legCol){const{cx,shY,hipY,footY}=G;g.lineCap='round';
  g.strokeStyle=legCol||col;g.lineWidth=w;
  g.beginPath();g.moveTo(cx-55,hipY+40);g.lineTo(cx-72,footY-8);
  g.moveTo(cx+55,hipY+40);g.lineTo(cx+76,footY-8);g.stroke();
  g.strokeStyle=col;g.lineWidth=w*0.92;
  g.beginPath();g.moveTo(cx-78,shY+42);g.quadraticCurveTo(cx-168,shY+150,cx-178,shY+245);
  g.moveTo(cx+78,shY+42);g.quadraticCurveTo(cx+172,shY+120,cx+188,shY+205);g.stroke();
  g.fillStyle=col;for(const[x,y]of[[cx-178,shY+252],[cx+188,shY+212]]){
    g.beginPath();g.arc(x,y,w*0.52,0,7);g.fill();}}
function shoes(g,G,col='#5a3b2a'){g.fillStyle=col;
  for(const s of[-1,1]){g.beginPath();g.ellipse(G.cx+s*76,950,50,17,0,0,7);g.fill();}}

// D: CLAY plastisin — bentuk gumpal tidak rata, sidik jari, highlight lembut, tanpa garis ink keras
const drawD=(c)=>(p)=>{const g=p.g,R=rng(c.kind.length*977+13);g.save();shadow(g);
  const G=geo(c),{cx,hy,r}=G;
  const blob=(x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();
    for(let i=0;i<=14;i++){const a=i/14*Math.PI*2,w=1+Math.sin(a*3+x)*0.035+Math.cos(a*5+y)*0.025;
      const px=x+Math.cos(a)*rx*w,py=y+Math.sin(a)*ry*w;i?g.lineTo(px,py):g.moveTo(px,py);}
    g.closePath();g.fill();
    g.fillStyle='rgba(255,255,255,.20)';g.beginPath();
    g.ellipse(x-rx*0.38,y-ry*0.42,rx*0.34,ry*0.2,-0.6,0,7);g.fill();};
  const prints=(x,y,rx,ry)=>{g.strokeStyle='rgba(0,0,0,.10)';g.lineWidth=3;
    for(let i=0;i<7;i++){g.beginPath();
      g.arc(x+(R()-0.5)*rx*1.2,y+(R()-0.5)*ry*1.2,9+R()*15,R()*3,R()*3+2.2);g.stroke();}};
  limbs(g,c,G,c.skin,52,c.kind==='father'?'#44566b':c.skin);
  dressPath(g,c,G,1.02);g.fillStyle=c.cloth;g.fill();
  g.fillStyle='rgba(255,255,255,.16)';g.beginPath();
  g.ellipse(cx-52,G.shY+130,42,105,0.25,0,7);g.fill();
  prints(cx,G.shY+170,130,190);
  if(c.kind==='mother'){apronPath(g,G);g.fillStyle='#fff2dc';g.fill();prints(cx,G.hipY+40,80,110);}
  if(c.kind==='girl'){g.fillStyle='#fff2dc';g.beginPath();g.arc(cx,G.shY+150,30,0,7);g.fill();
    g.fillStyle=c.dark;g.beginPath();g.arc(cx,G.shY+150,17,0,7);g.fill();}
  blob(cx,hy,r,r*0.96,c.skin);prints(cx,hy,r,r);
  hairHat(g,c,cx,hy,r,'D');prints(cx,hy-r*0.55,r*0.8,r*0.4);
  eyes(g,cx,hy+r*0.02,r,INK,1.05);mouth(g,cx,hy+r*0.34,r);cheeks(g,cx,hy+r*0.34,r,0.45);
  shoes(g,G);g.restore();};

// E: BONEKA KAIN FELT — potongan kain datar, jahitan putus-putus, mata kancing, serat kain
const drawE=(c)=>(p)=>{const g=p.g,R=rng(c.kind.length*613+7);g.save();shadow(g);
  const G=geo(c),{cx,hy,r}=G;
  const fibre=(x,y,rx,ry)=>{g.strokeStyle='rgba(255,255,255,.16)';g.lineWidth=2;
    for(let i=0;i<60;i++){const px=x+(R()-0.5)*rx*2,py=y+(R()-0.5)*ry*2;
      g.beginPath();g.moveTo(px,py);g.lineTo(px+6-R()*12,py+3-R()*6);g.stroke();}};
  const stitch=(pathFn,col='#fff6e6')=>{pathFn();g.strokeStyle=col;g.lineWidth=5;
    g.setLineDash([13,10]);g.stroke();g.setLineDash([]);};
  limbs(g,c,G,c.skin,46,c.kind==='father'?'#44566b':c.skin);fibre(cx,G.hipY+120,110,150);
  dressPath(g,c,G,1);g.fillStyle=c.cloth;g.fill();fibre(cx,G.shY+170,135,200);
  g.save();dressPath(g,c,G,0.9);g.clip();stitch(()=>dressPath(g,c,G,0.9));g.restore();
  if(c.kind==='mother'){apronPath(g,G);g.fillStyle='#fff2dc';g.fill();
    g.save();apronPath(g,G);g.clip();stitch(()=>apronPath(g,G),'#c9547c');g.restore();}
  g.fillStyle=c.skin;g.beginPath();g.arc(cx,hy,r,0,7);g.fill();fibre(cx,hy,r,r);
  hairHat(g,c,cx,hy,r,'E');fibre(cx,hy-r*0.5,r*0.85,r*0.42);
  // mata kancing
  for(const s of[-1,1]){g.fillStyle='#2b1c12';g.beginPath();
    g.arc(cx+s*r*0.37,hy+r*0.02,r*0.14,0,7);g.fill();
    g.strokeStyle='#f2e2c4';g.lineWidth=3.4;
    g.beginPath();g.moveTo(cx+s*r*0.37-r*0.07,hy-r*0.05);g.lineTo(cx+s*r*0.37+r*0.07,hy+r*0.09);
    g.moveTo(cx+s*r*0.37+r*0.07,hy-r*0.05);g.lineTo(cx+s*r*0.37-r*0.07,hy+r*0.09);g.stroke();}
  g.strokeStyle='#8a4a3a';g.lineWidth=5;g.setLineDash([10,8]);g.lineCap='round';
  g.beginPath();g.arc(cx,hy+r*0.3,r*0.3,0.4,Math.PI-0.4);g.stroke();g.setLineDash([]);
  cheeks(g,cx,hy+r*0.36,r,0.5);shoes(g,G,'#7a4a30');g.restore();};

// F: GEOMETRIS ROUNDED 3D — kapsul mulus, gradien volume, highlight glossy, mata besar
const drawF=(c)=>(p)=>{const g=p.g;g.save();shadow(g);
  const G=geo(c),{cx,hy,r}=G;
  const grad=(x,y,rx,col,dark)=>{const gr=g.createRadialGradient(x-rx*0.45,y-rx*0.5,rx*0.15,x,y,rx*1.25);
    gr.addColorStop(0,'#ffffff');gr.addColorStop(0.28,col);gr.addColorStop(1,dark);return gr;};
  const capsule=(x1,y1,x2,y2,w,col,dark)=>{g.strokeStyle=dark;g.lineWidth=w+7;g.lineCap='round';
    g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
    g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke();
    g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=w*0.3;
    g.beginPath();g.moveTo(x1-w*0.18,y1-4);g.lineTo(x2-w*0.18,y2-4);g.stroke();};
  capsule(cx-55,G.hipY+40,cx-72,935,54,c.kind==='father'?'#546a84':c.skin,'#8a5a3a');
  capsule(cx+55,G.hipY+40,cx+76,935,54,c.kind==='father'?'#546a84':c.skin,'#8a5a3a');
  capsule(cx-78,G.shY+42,cx-180,G.shY+250,50,c.skin,'#8a5a3a');
  capsule(cx+78,G.shY+42,cx+190,G.shY+210,50,c.skin,'#8a5a3a');
  dressPath(g,c,G,1.03);g.fillStyle=grad(cx,G.shY+170,190,c.cloth,c.dark);g.fill();
  g.strokeStyle='rgba(36,26,18,.55)';g.lineWidth=5;g.stroke();
  if(c.kind==='mother'){apronPath(g,G);g.fillStyle=grad(cx,G.hipY,120,'#fff6e6','#d9c4a4');g.fill();}
  g.fillStyle=grad(cx,hy,r,c.skin,'#9c6438');g.beginPath();g.arc(cx,hy,r,0,7);g.fill();
  hairHat(g,c,cx,hy,r,'F');
  g.fillStyle='rgba(255,255,255,.5)';g.beginPath();
  g.ellipse(cx-r*0.42,hy-r*0.42,r*0.3,r*0.16,-0.6,0,7);g.fill();
  eyes(g,cx,hy+r*0.04,r,INK,1.3);mouth(g,cx,hy+r*0.36,r,INK,0.1);cheeks(g,cx,hy+r*0.36,r,0.55);
  shoes(g,G,'#3a2c22');g.restore();};

// G: BUKU ANAK WATERCOLOR — sapuan transparan tumpang tindih, tepi lembut, grain kertas, garis pensil tipis
const drawG=(c)=>(p)=>{const g=p.g,R=rng(c.kind.length*389+3);g.save();shadow(g);
  const G=geo(c),{cx,hy,r}=G;
  const wash=(pathFn,col,a=0.55)=>{for(let i=0;i<4;i++){g.save();
      g.translate((R()-0.5)*13,(R()-0.5)*13);g.globalAlpha=a;
      pathFn();g.fillStyle=col;g.fill();g.restore();}g.globalAlpha=1;};
  const grain=(x,y,rx,ry)=>{g.fillStyle='rgba(255,252,244,.35)';
    for(let i=0;i<130;i++){g.beginPath();
      g.arc(x+(R()-0.5)*rx*2,y+(R()-0.5)*ry*2,1.6+R()*2.6,0,7);g.fill();}};
  g.globalAlpha=0.85;limbs(g,c,G,c.skin,44,c.kind==='father'?'#5a6d84':c.skin);g.globalAlpha=1;
  wash(()=>dressPath(g,c,G,1.05),c.cloth,0.5);
  wash(()=>dressPath(g,c,G,0.94),c.dark,0.32);
  if(c.kind==='mother')wash(()=>apronPath(g,G),'#fff6e6',0.6);
  grain(cx,G.shY+180,150,210);
  dressPath(g,c,G,1.02);g.strokeStyle='rgba(90,64,44,.65)';g.lineWidth=3.4;g.stroke();
  wash(()=>{g.beginPath();g.arc(cx,hy,r,0,7);},c.skin,0.52);
  wash(()=>{g.beginPath();g.arc(cx-r*0.25,hy+r*0.2,r*0.72,0,7);},'#e8a878',0.35);
  g.beginPath();g.arc(cx,hy,r,0,7);g.strokeStyle='rgba(90,64,44,.6)';g.lineWidth=3.4;g.stroke();
  g.globalAlpha=0.88;hairHat(g,c,cx,hy,r,'G');g.globalAlpha=1;grain(cx,hy,r,r);
  eyes(g,cx,hy+r*0.03,r,'#4a3220',0.95);mouth(g,cx,hy+r*0.35,r,'#8a4a3a',0.07);
  cheeks(g,cx,hy+r*0.36,r,0.6);shoes(g,G,'#8a6248');g.restore();};

// H: SILUET WARNA DATAR PREMIUM — bentuk solid 2-3 warna, tanpa outline, wajah minimal, proporsi elegan
const drawH=(c)=>(p)=>{const g=p.g;g.save();
  g.fillStyle='rgba(40,30,18,.28)';g.beginPath();g.ellipse(300,955,150,24,0,0,7);g.fill();
  const G=geo(c),{cx,hy,r}=G;
  const pal={girl:['#f5b921','#d98e04'],mother:['#e86a92','#c23e6e'],father:['#2e7d6b','#1f5c4e']}[c.kind];
  limbs(g,c,G,c.skin,42,c.kind==='father'?'#2c3e50':c.skin);
  dressPath(g,c,G,1.06);g.fillStyle=pal[0];g.fill();
  g.save();dressPath(g,c,G,1.06);g.clip();g.fillStyle=pal[1];
  g.beginPath();g.ellipse(cx+120,G.shY+240,120,230,0.2,0,7);g.fill();g.restore();
  if(c.kind==='mother'){apronPath(g,G);g.fillStyle='#fdf3e3';g.fill();}
  if(c.kind==='girl'){g.fillStyle='#fdf3e3';g.beginPath();g.arc(cx,G.shY+155,26,0,7);g.fill();}
  g.fillStyle=c.skin;g.beginPath();g.arc(cx,hy,r,0,7);g.fill();
  hairHat(g,c,cx,hy,r,'H');
  for(const s of[-1,1]){g.fillStyle=INK;g.beginPath();
    g.ellipse(cx+s*r*0.36,hy+r*0.03,r*0.075,r*0.13,0,0,7);g.fill();}
  mouth(g,cx,hy+r*0.34,r,INK,0.08);cheeks(g,cx,hy+r*0.34,r,0.4);
  shoes(g,G,'#2c2118');g.restore();};

const DRAW={D:drawD,E:drawE,F:drawF,G:drawG,H:drawH};
const LABEL={D:'D CLAY',E:'E FELT',F:'F ROUNDED 3D',G:'G WATERCOLOR',H:'H SILUET DATAR'};
const label=(t)=>(p)=>{const g=p.g;g.save();g.fillStyle='rgba(36,26,18,.88)';
  g.beginPath();g.roundRect(60,60,480,110,24);g.fill();g.fillStyle='#ffe9b8';
  g.font='900 54px Arial';g.textAlign='center';g.fillText(t,300,135);g.restore();};
export const fxAt=(f)=>{const S=shotAt(f),out=[];
  CAST.forEach((c,i)=>out.push({key:S.id+i,draw:DRAW[S.id](c),x:c.x,y:0,z:0.9,s:1.15,blob:false,shadow:false,order:6,alpha:1}));
  out.push({key:'lab'+S.id,draw:label(LABEL[S.id]),x:90,y:2.55,z:-1.2,s:0.9,blob:false,shadow:false,order:7,alpha:1});
  return out;};
