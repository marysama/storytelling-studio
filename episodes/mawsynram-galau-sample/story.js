// Sampel jebakan galau Mawsynram — fakta 0-20dtk, cut kamar galau, ilmiah tutup.
import { idle, blinkAt, camFromKeys, q, flightCam } from './motion.js';
export const FPS = 30, TOTAL = 2240, DECK = 0;
const G = [
  ['hook','storm'],['metres','storm'],['dry','storm'],['lookup','storm'],
  ['justlike','galau'],['stayed','galau'],['maybe','galau'],['tomorrow','galau'],
  ['permission','galau'],['reason','storm'],['hills','storm'],['move','dusk'],
  ['heart','dusk'],['bells','teaser'],
];
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 79, light: 'storm' },
  { id: 'hook2', grp: 'hook', a: 80, b: 159, light: 'storm' },
  { id: 'metres1', grp: 'metres', a: 160, b: 239, light: 'storm' },
  { id: 'metres2', grp: 'metres', a: 240, b: 319, light: 'storm' },
  { id: 'dry1', grp: 'dry', a: 320, b: 399, light: 'storm' },
  { id: 'dry2', grp: 'dry', a: 400, b: 479, light: 'storm' },
  { id: 'lookup1', grp: 'lookup', a: 480, b: 559, light: 'storm' },
  { id: 'lookup2', grp: 'lookup', a: 560, b: 639, light: 'storm' },
  { id: 'justlike1', grp: 'justlike', a: 640, b: 719, light: 'galau' },
  { id: 'justlike2', grp: 'justlike', a: 720, b: 799, light: 'galau' },
  { id: 'stayed1', grp: 'stayed', a: 800, b: 879, light: 'galau' },
  { id: 'stayed2', grp: 'stayed', a: 880, b: 959, light: 'galau' },
  { id: 'maybe1', grp: 'maybe', a: 960, b: 1039, light: 'galau' },
  { id: 'maybe2', grp: 'maybe', a: 1040, b: 1119, light: 'galau' },
  { id: 'tomorrow1', grp: 'tomorrow', a: 1120, b: 1199, light: 'galau' },
  { id: 'tomorrow2', grp: 'tomorrow', a: 1200, b: 1279, light: 'galau' },
  { id: 'permission1', grp: 'permission', a: 1280, b: 1359, light: 'galau' },
  { id: 'permission2', grp: 'permission', a: 1360, b: 1439, light: 'galau' },
  { id: 'reason1', grp: 'reason', a: 1440, b: 1519, light: 'storm' },
  { id: 'reason2', grp: 'reason', a: 1520, b: 1599, light: 'storm' },
  { id: 'hills1', grp: 'hills', a: 1600, b: 1679, light: 'storm' },
  { id: 'hills2', grp: 'hills', a: 1680, b: 1759, light: 'storm' },
  { id: 'move1', grp: 'move', a: 1760, b: 1839, light: 'dusk' },
  { id: 'move2', grp: 'move', a: 1840, b: 1919, light: 'dusk' },
  { id: 'heart1', grp: 'heart', a: 1920, b: 1999, light: 'dusk' },
  { id: 'heart2', grp: 'heart', a: 2000, b: 2079, light: 'dusk' },
  { id: 'bells1', grp: 'bells', a: 2080, b: 2159, light: 'teaser' },
  { id: 'bells2', grp: 'bells', a: 2160, b: 2239, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
export const LIGHTS = {
  storm: { az: 80, el: 38, sky: '#8aa4b4', ground: '#3e5a44', hemi: 0.78, sun: '#c8d8e2', sunI: 1.1, fog: '#7e99a8', fogNear: 18, fogFar: 130, skyTop: '#3c5a72', skyHor: '#9ab4be', sunDisc: '#d8e6ec', sunSize: 0.002, sat: 0.96, gain: '#e6eef2', waterDeep: '#1e4256', waterShal: '#5e8aa4', glint: '#cfe2ec', vig: 0.3, shadowExt: 20 },
  galau: { az: 250, el: 30, sky: '#3a4662', ground: '#2e2a34', hemi: 0.52, sun: '#8aa4cc', sunI: 0.7, fog: '#2c364c', fogNear: 14, fogFar: 90, skyTop: '#101a30', skyHor: '#34425e', sunDisc: '#dfe8f2', sunSize: 0.002, sat: 0.9, gain: '#dfe6f2', waterDeep: '#16283e', waterShal: '#3c5a76', glint: '#bcd2e6', vig: 0.36, shadowExt: 16 },
  dusk:  { az: 262, el: 14, sky: '#8a7a8c', ground: '#4a5a44', hemi: 0.72, sun: '#ffb98a', sunI: 1.35, fog: '#9a8a96', fogNear: 22, fogFar: 160, skyTop: '#44557e', skyHor: '#f0b98e', sunDisc: '#ffd9a8', sunSize: 0.003, sat: 1.02, gain: '#ffeedd', waterDeep: '#24465e', waterShal: '#6a94ac', glint: '#ffd9a8', vig: 0.26, shadowExt: 20 },
  teaser:{ az: 90, el: 42, sky: '#ffe0b8', ground: '#5a6a4c', hemi: 1.0, sun: '#ffd9a0', sunI: 1.9, fog: '#c8bca4', fogNear: 26, fogFar: 200, skyTop: '#2a6e8e', skyHor: '#f2ddba', sunDisc: '#fff3d0', sunSize: 0.003, sat: 1.08, gain: '#fff2dd', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.18, shadowExt: 18 },
};
const _hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const _mixHex = (a, b, t) => '#' + _hex(a).map((v, i) =>
  Math.round(v + (_hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const lightFor = (S, f) => {
  const cur = LIGHTS[S.light], i = SHOTS.indexOf(S), prev = i > 0 ? SHOTS[i - 1] : null;
  if (!prev || prev.light === S.light || f - S.a >= 18) return { ...cur };
  const P = LIGHTS[prev.light], t = (f - S.a) / 18, out = { ...cur };
  for (const k of ['hemi','sunI','sat','vig','az','el']) out[k] = P[k] + (cur[k] - P[k]) * t;
  for (const k of ['sky','ground','sun','fog','skyTop','skyHor','gain']) out[k] = _mixHex(P[k], cur[k], t);
  return out;
};
// village x=270, kamar galau x=300
const CAMS = {
  hook: [[268.2,1.6,9.5],[270,1.2,-1],54], metres: [[270,7.5,15],[270,0.5,-6],57],
  dry: [[267.6,1.9,8],[270.4,1.1,0],53], lookup: [[271.8,1.4,7.2],[270,1.6,-1],52],
  justlike: [[298.4,1.7,8.2],[300,1.3,-1],53], stayed: [[301.6,1.5,7.4],[300,1.2,-1],52],
  maybe: [[298.8,1.3,6.4],[300.2,1.25,-0.5],51], tomorrow: [[300,2.6,9.5],[300,1.1,-1.5],55],
  permission: [[299.2,1.2,5.6],[300.1,1.3,-0.5],50],
  reason: [[270,9,17],[270,1,-8],58], hills: [[264,4.5,12],[271,2.5,-8],56],
  move: [[268.4,1.8,8.6],[270.2,1.2,-1],53], heart: [[271.4,1.5,7],[270,1.4,-1],52],
  bells: [[270,3.2,11],[270,1.4,-1],55],
};
const SUBV = [[0,0,0,0],[0.5,0.4,-0.7,-3],[-0.5,0.3,-0.8,-4]];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = flightCam(f, SHOTS, (SS, ff) => {
    const [pos, look, fov] = CAMS[SS.grp];
    const i = parseInt(SS.id.slice(SS.grp.length)) - 1;
    const v = SUBV[i % SUBV.length];
    const p0 = [pos[0]+v[0], pos[1]+v[1], pos[2]+v[2]];
    const lk = [look[0]+v[0]*0.5, look[1]+v[1]*0.4, look[2]];
    return camFromKeys([
      { f: SS.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: SS.b, pos: [p0[0]+(p0[0]<285?-0.25:0.25), p0[1]-0.1, p0[2]-0.5], look: lk, fov: fov+v[3]-2 },
    ], ff, {});
  }, { glide: 14, rollAmp: 0.45 });
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1], a[2]-b[2]);
export const dofAt = (f) => { const C = camAt(f);
  return { focus: dist(C.pos, [C.pos[0] < 285 ? 270 : 300, 1, 0]), cinf: 1.5, near: 0.8 }; };
export const worldAt = (f) => {
  const S = shotAt(f), galau = S.light === 'galau';
  return { helmet:null, lid:0, hair:false, lamp:false, windows:false, pane:'day',
    prints:false, door:0, beam:null, candle:0, mirrorFog:0, bathLight:0,
    festival:false, yoro:false, quiz:false, nyos:false, marrakech:false,
    playa:false, museum:false, rainGalau:{ galau, grp:S.grp } };
};
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 97), id2 = idle(f, 101);
  const pose = {
    hook:{expr:'shock',L:'cheek',R:'point',look:0.4}, metres:{expr:'neutral',L:'hip',R:'point',look:0.3},
    dry:{expr:'worried',L:'belly',R:'point',look:0.35}, lookup:{expr:'worried',L:'hang',R:'up',look:0.5},
    justlike:{expr:'sad',L:'belly',R:'belly',look:0.25}, stayed:{expr:'sad',L:'hang',R:'hang',look:0.35},
    maybe:{expr:'sad',L:'cheek',R:'belly',look:0.2}, tomorrow:{expr:'sad',L:'cross',R:'cross',look:0.4},
    permission:{expr:'sad',L:'belly',R:'hang',look:0.15},
    reason:{expr:'neutral',L:'hip',R:'point',look:0.3}, hills:{expr:'smile',L:'point',R:'up',look:0.4},
    move:{expr:'smile',L:'belly',R:'point',look:0.2}, heart:{expr:'smile',L:'belly',R:'belly',look:0.1},
    bells:{expr:'grin',L:'hang',R:'wave',wv:f*0.3,look:0},
  }[S.grp];
  const oo = { seed:97, blink:blinkAt(f,97), bob:q(id.bob*0.4,3), tilt:q(id.tilt*0.4,1),
    headTilt:q(id.headTilt*0.4,1), ...pose };
  const galau = S.light === 'galau';
  const out = [{ key:'khasi'+JSON.stringify(oo), draw:(p)=>T.charL(p,'khasiLead',oo),
    x: galau ? 300.1 : 270.6, y:0, z: galau ? 1.6 : 2.6, s:0.95,
    tint: galau ? '#dfe6f2' : '#eef4f6', ground:0 }];
  if (!galau && !['hook','lookup','heart'].includes(S.grp)) {
    const oo2 = { seed:101, blink:blinkAt(f,101), bob:q(id2.bob*0.4,3), tilt:q(id2.tilt*0.4,1),
      headTilt:q(id2.headTilt*0.4,1), expr:'neutral', L:'hip', R:'belly', look:-0.35 };
    out.push({ key:'khasie'+JSON.stringify(oo2), draw:(p)=>T.charL(p,'khasiElder',oo2),
      x:268.6, y:0, z:2.2, s:0.88, tint:'#eef4f6', ground:0 });
  }
  return out;
};
const FX = (key, draw, pos, s, extra={}) => ({ key, draw, x:pos[0], y:pos[1], z:pos[2], s, blob:false, shadow:false, order:6, ...extra });
const drawRain = (phase, alpha) => (p) => { const g = p.g; g.save();
  g.strokeStyle = `rgba(190,220,240,${alpha})`; g.lineWidth = 3; g.lineCap='round';
  for (let i=0;i<70;i++){ const x=(i*167+phase*260)%620-10, y=(i*211+phase*900)%1020-10;
    g.beginPath(); g.moveTo(x,y); g.lineTo(x-7,y+34); g.stroke(); }
  g.restore(); };
const drawCard = (big, small) => (p) => { const g=p.g; g.save(); g.translate(300,500);
  g.fillStyle='rgba(18,38,52,0.92)'; g.strokeStyle='#ffd76a'; g.lineWidth=9;
  g.beginPath(); g.roundRect(-250,-140,500,280,34); g.fill(); g.stroke();
  g.fillStyle='#ffd76a'; g.font='900 104px Arial'; g.textAlign='center'; g.textBaseline='middle';
  g.fillText(big,0,small?-42:6);
  if (small){ g.fillStyle='#fff'; g.font='700 50px Arial'; g.fillText(small,0,80); }
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], galau = S.light === 'galau';
  out.push(FX('rain'+q((f%45)/45,2)+(galau?'g':''), drawRain((f%45)/45, galau?0.35:0.75),
    [galau?300:270, 1.6, 2.2], 1.6, { alpha: galau?0.5:0.85, order:5 }));
  if (S.grp==='metres') out.push(FX('card12', drawCard('12 m','of rain a year'), [270,3.1,2.4], 1.05, {alpha:0.97, order:7}));
  if (S.grp==='bells') out.push(FX('cardbell', drawCard('🔔','tomorrow'), [270,3.0,2.4], 1.0, {alpha:0.97, order:7}));
  return out;
};
