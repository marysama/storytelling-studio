// Quiz 21 Des 2026 — Count It, observatorium Atacama (BUKAN shuffle/spot).
// Janji penutup ringing rocks: "Tomorrow: count what flashes past. Blink,
// and you lose." Mekanik BARU count-it, medium-hard TERUKUR:
// total 45 dtk = hook 3 + open 2,5 + R1 flash 6 + reveal 2 + R2 intro 2
// + R2 flash 6,5 + reveal 2 + R3 intro 2 + R3 flash 7,5 + reveal akumulasi 4
// + penutup ilmiah 4,5 + janji besok 3.
// R1: 11 flash/6 dtk = 8 meteor (5 putih+3 emas) + 3 lampu merah pesawat,
//     jawaban 8. R2: 16 flash/6,5 dtk, hitung EMAS saja = 6 (7 putih +
//     3 merah pengecoh). R3: 21 flash/7,5 dtk = 17 meteor + 4 merah,
//     2 pasang meteor jatuh BERSAMAAN (attentional blink), jawaban 17.
// Narator DIAM selama flash (whoosh SFX tiap meteor), reveal = replay
// pelan target saja + counter angka naik. Cast BARU astronom Chili
// (astroLead beanie teal+parka mustard, astroPartner topi oranye),
// set observatorium Atacama x=360. Penutup subitizing (~4 sekilas).
import { idle, blinkAt, q, M } from './motion.js';
export const FPS = 30, TOTAL = 1350, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 89, light: 'night' },
  { id: 'open1', grp: 'open', a: 90, b: 164, light: 'night' },
  { id: 'r1flash', grp: 'r1flash', a: 165, b: 344, light: 'night' },
  { id: 'r1rev', grp: 'r1rev', a: 345, b: 404, light: 'night' },
  { id: 'r2intro', grp: 'r2intro', a: 405, b: 464, light: 'night' },
  { id: 'r2flash', grp: 'r2flash', a: 465, b: 659, light: 'night' },
  { id: 'r2rev', grp: 'r2rev', a: 660, b: 719, light: 'night' },
  { id: 'r3intro', grp: 'r3intro', a: 720, b: 779, light: 'night' },
  { id: 'r3flash', grp: 'r3flash', a: 780, b: 1004, light: 'night' },
  { id: 'r3rev', grp: 'r3rev', a: 1005, b: 1124, light: 'night' },
  { id: 'science1', grp: 'science', a: 1125, b: 1259, light: 'nightWarm' },
  { id: 'tomorrow1', grp: 'tomorrow', a: 1260, b: 1349, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  night: { az: 300, el: 38, sky: '#33456e', ground: '#241c20', hemi: 0.62, sun: '#bcd2ff', sunI: 1.05, fog: '#101a30', fogNear: 30, fogFar: 130, skyTop: '#060d24', skyHor: '#1c2c4e', sunDisc: '#fff3d0', sunSize: 0, sat: 1.08, gain: '#e8ecff', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.26, shadowExt: 16 },
  nightWarm: { az: 285, el: 34, sky: '#4a4468', ground: '#2a201e', hemi: 0.68, sun: '#ffd0a0', sunI: 1.2, fog: '#181426', fogNear: 30, fogFar: 130, skyTop: '#0a122c', skyHor: '#33284a', sunDisc: '#fff3d0', sunSize: 0, sat: 1.12, gain: '#ffeeda', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.24, shadowExt: 16 },
  teaser: { az: 90, el: 30, sky: '#7a5a4e', ground: '#2e2420', hemi: 0.78, sun: '#ffb45e', sunI: 1.5, fog: '#2a1e22', fogNear: 28, fogFar: 120, skyTop: '#14203e', skyHor: '#8a5a3a', sunDisc: '#ffd9a8', sunSize: 0.002, sat: 1.12, gain: '#fff0dd', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.22, shadowExt: 16 },
};
const GRADE_SEG = [[0, 'night'], [1125, 'nightWarm'], [1260, 'teaser']];
const _hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const _mixHex = (a, b, t) => '#' + _hex(a).map((v, i) =>
  Math.round(v + (_hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const lightFor = (S, f) => {
  let i = GRADE_SEG.length - 1;
  while (i > 0 && f < GRADE_SEG[i][0]) i--;
  const cur = LIGHTS[GRADE_SEG[i][1]];
  if (i === 0 || f - GRADE_SEG[i][0] >= 18) return { ...cur };
  const prev = LIGHTS[GRADE_SEG[i - 1][1]], t = (f - GRADE_SEG[i][0]) / 18, out = { ...cur };
  for (const k of ['hemi', 'sunI', 'sat', 'vig', 'az', 'el']) out[k] = prev[k] + (cur[k] - prev[k]) * t;
  for (const k of ['sky', 'ground', 'sun', 'fog', 'skyTop', 'skyHor', 'gain']) out[k] = _mixHex(prev[k], cur[k], t);
  return out;
};
// Kamera: langit 2/3 atas frame (meteor z=-12), cast pojok bawah.
// Flash = kamera STATIS (fairness hitung), hook/science glide pelan.
const SKY = { pos: [360, 3.1, 12.6], look: [360, 5.1, -8], fov: 54 };
export const camAt = (f) => {
  const S = shotAt(f);
  let pos, look, fov;
  if (S.grp === 'hook') {
    const t = M.smooth(Math.min(1, f / 89));
    pos = [360.7 - 0.7 * t, 2.5 + 0.6 * t, 11.4 + 1.2 * t];
    look = [360, 4.7 + 0.4 * t, -8]; fov = 54;
  } else if (S.grp === 'science' || S.grp === 'tomorrow') {
    const t = M.smooth(Math.min(1, (f - S.a) / 70));
    pos = [SKY.pos[0] + 0.6 * t, SKY.pos[1] - 0.35 * t, SKY.pos[2] - 1.1 * t];
    look = [360, SKY.look[1] - 0.5 * t, -8]; fov = 53;
  } else { pos = [...SKY.pos]; look = [...SKY.look]; fov = SKY.fov; }
  return { pos, look, fov, roll: 0, flash: 0, shadowAt: [360, 1.5, -3] };
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [360, 4.5, -8]), cinf: 1.15, near: 0.8 }; };

// Event flash: [startOffsetFrame, type, x, y, dir] relatif awal fase flash.
// Meteor hidup 16 frame (0,53 dtk) meluncur diagonal turun; pesawat merah
// hidup 52 frame melayang horizontal berkedip (pengecoh, jangan dihitung).
const R1 = [[6,"white",-5.07,7.11,1],[21,"gold",0.68,7.83,-1],[36,"white",-4.13,7.04,-1],[51,"red",-2.63,9.69,-1],[66,"gold",1.3,7.46,1],[81,"white",-5.39,9.55,1],[96,"red",0.11,7.62,-1],[111,"white",-3.61,7.62,1],[126,"gold",5.13,9.75,-1],[141,"white",0.85,10.02,-1],[156,"red",0.76,6.96,-1]];
const R2 = [[5,"gold",-4.81,7.78,1],[17,"white",3.34,9.57,1],[29,"white",-3.98,7.16,1],[38,"red",4.42,10.5,1],[50,"gold",3.46,8.02,1],[62,"white",-3.61,10.39,1],[71,"gold",4.13,8.5,1],[83,"white",0.48,8.92,-1],[95,"red",2.03,7.56,1],[104,"white",0.6,9.26,-1],[116,"gold",-4.75,9.68,1],[128,"white",-4.89,9.42,-1],[137,"gold",0.6,8.77,-1],[149,"red",2.45,7.41,-1],[161,"white",-2.72,9.84,-1],[170,"gold",3.95,10.03,-1]];
const R3 = [[5,"white",-2.12,8.42,-1],[16,"gold",0.06,10.27,-1],[27,"red",3.94,11.13,-1],[38,"white",-4.23,11.09,-1],[49,"gold",2.8,7.5,-1],[49,"white",-4.96,8.66,-1],[60,"gold",-4.88,7.08,-1],[71,"red",-4.97,9.31,-1],[82,"white",1.9,7.72,-1],[93,"gold",-1.39,9.66,1],[104,"white",2.51,7.86,-1],[115,"red",-1.28,9.07,1],[126,"gold",3.52,10.3,1],[137,"white",4.31,6.99,-1],[137,"gold",-4.1,10.47,-1],[148,"white",-4.21,7.08,-1],[159,"red",2.51,8.5,1],[170,"gold",2.52,10.64,1],[181,"white",4.09,9.79,-1],[192,"gold",5.38,9.21,-1],[203,"white",1.1,9.9,-1]];
const ROUNDS = {
  r1flash: { ev: R1, target: (t) => t !== 'red' },
  r2flash: { ev: R2, target: (t) => t === 'gold' },
  r3flash: { ev: R3, target: (t) => t !== 'red' },
};
const REVEAL_OF = { r1rev: 'r1flash', r2rev: 'r2flash', r3rev: 'r3flash' };
const meteorAt = (e, p) => {
  const [_, type, x, y, dir] = e;
  const dx = dir * 3.4, dy = -2.1;
  return {
    x: x + dx * p, y: y + dy * p,
    ang: Math.atan2(dy, dx), len: 1.5 + p * 1.6,
    col: type, plane: false,
    alpha: Math.sin(Math.PI * Math.min(1, p)) ** 0.7,
  };
};
const planeAt = (e, p, f) => {
  const [_, type, x, y, dir] = e;
  return {
    x: x + dir * 2.6 * p, y: y + Math.sin(p * 6) * 0.08,
    ang: dir > 0 ? 0 : Math.PI, len: 0.1, col: 'red', plane: true,
    alpha: (f % 18) < 9 ? 0.95 : 0.12, // kedip lampu pesawat
  };
};
export const eventsAt = (f) => {
  const S = shotAt(f), out = [];
  if (S.grp === 'hook') {
    // frame 0 tengah aksi: 3 meteor sudah meluncur
    const demo = [[0, 'gold', -4.5, 9.8, 1], [22, 'white', 3.8, 10.4, -1], [48, 'white', -2.5, 8.6, 1]];
    for (const e of demo) {
      const p = (f - e[0] + 9) / 26;
      if (p >= 0 && p <= 1) out.push(meteorAt(e, p));
    }
    return out;
  }
  if (ROUNDS[S.grp]) {
    const rel = f - S.a;
    for (const e of ROUNDS[S.grp].ev) {
      const life = e[1] === 'red' ? 52 : 16;
      const p = (rel - e[0]) / life;
      if (p >= 0 && p <= 1) out.push(e[1] === 'red' ? planeAt(e, p, f) : meteorAt(e, p));
    }
    return out;
  }
  if (REVEAL_OF[S.grp]) {
    // replay pelan: target saja, satu per slot, counter di fxAt
    const R = ROUNDS[REVEAL_OF[S.grp]];
    const targets = R.ev.filter((e) => R.target(e[1]));
    const slot = (S.b - S.a + 1) / targets.length;
    const rel = f - S.a, idx = Math.floor(rel / slot);
    // akumulasi: target yang sudah dihitung tetap menyala (bisa dicek ulang
    // di akhir reveal), yang sedang dihitung meluncur sekarang
    for (let i = 0; i < Math.min(idx, targets.length); i++) {
      const m = meteorAt(targets[i], 0.85); m.alpha = 0.75; out.push(m);
    }
    if (idx < targets.length) {
      const p = (rel - idx * slot) / slot;
      out.push(meteorAt(targets[idx], p));
    }
    return out;
  }
  if (S.grp === 'tomorrow') {
    const demo = [[0, 'gold', -4.8, 10.2, 1], [38, 'white', 4.2, 9.4, -1]];
    for (const e of demo) {
      const p = (f - S.a - e[0]) / 30;
      if (p >= 0 && p <= 1) out.push(meteorAt(e, p));
    }
  }
  return out;
};
export const revealCountAt = (f) => {
  const S = shotAt(f);
  if (!REVEAL_OF[S.grp]) return null;
  const R = ROUNDS[REVEAL_OF[S.grp]];
  const targets = R.ev.filter((e) => R.target(e[1]));
  const slot = (S.b - S.a + 1) / targets.length;
  const idx = Math.floor((f - S.a) / slot);
  return { n: Math.min(targets.length, idx + 1), total: targets.length };
};
export const worldAt = (f) => ({
  helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
  prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
  festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
  playa: false, museum: false, ringing: false,
  countit: { events: eventsAt(f) },
});

// ---------- aktor: astronom Chili (cast BARU) ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 211), id2 = idle(f, 213);
  const flash = S.grp.endsWith('flash');
  const pose = {
    hook: { expr: 'shock', L: 'cheek', R: 'point', look: 0.45 },
    open: { expr: 'grin', L: 'hip', R: 'point', look: 0.4 },
    r1flash: { expr: 'shock', L: 'cheek', R: 'point', look: 0.5 },
    r1rev: { expr: 'grin', L: 'up', R: 'point', look: 0.3 },
    r2intro: { expr: 'grin', L: 'hip', R: 'point', look: 0.4 },
    r2flash: { expr: 'worried', L: 'cheek', R: 'point', look: -0.5 },
    r2rev: { expr: 'grin', L: 'up', R: 'up', look: 0 },
    r3intro: { expr: 'shock', L: 'hip', R: 'point', look: 0.4 },
    r3flash: { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.5 },
    r3rev: { expr: 'grin', L: 'up', R: 'point', look: 0.3 },
    science: { expr: 'smile', L: 'belly', R: 'point', look: 0.3 },
    tomorrow: { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 211, blink: blinkAt(f, 211), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const oo2 = { seed: 213, blink: blinkAt(f, 213), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1),
    expr: flash ? 'shock' : 'smile', L: 'hip', R: flash ? 'point' : 'belly', look: -0.45 };
  // flash: cast kecil pojok bawah, langit bersih untuk menghitung
  const sc = flash ? 0.62 : 0.88;
  return [
    { key: 'alead' + JSON.stringify(oo), draw: (p) => T.charL(p, 'astroLead', oo),
      x: flash ? 356.9 : 357.6, y: 0, z: 3.4, s: sc, tint: '#e8ecff', ground: 0 },
    { key: 'apart' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'astroPartner', oo2),
      x: flash ? 363.1 : 362.5, y: 0, z: 3.2, s: sc * 0.94, tint: '#dde4ff', ground: 0 },
  ];
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const drawCard = (big, small) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(10,18,40,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-250, -140, 500, 280, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 104px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(big, 0, small ? -44 : 6);
  if (small) { g.fillStyle = '#ffffff'; g.font = '700 50px Arial'; g.fillText(small, 0, 80); }
  g.restore(); };
const drawCounter = (n) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(10,18,40,0.9)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 8;
  g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 170px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 0, 8); g.restore(); };
// teaser sungai mendidih besok: gelombang uap di kartu
const drawSteam = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(16,44,40,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-250, -300, 500, 600, 36); g.fill(); g.stroke();
  g.fillStyle = '#146b6e'; g.beginPath(); g.roundRect(-250, 90, 500, 210, 30); g.fill();
  g.strokeStyle = '#7fd4c8'; g.lineWidth = 7;
  for (let i = 0; i < 4; i++) { g.beginPath();
    for (let x = -240; x <= 240; x += 16)
      g.lineTo(x, 130 + i * 42 + Math.sin(x / 42 + phase * 9 + i * 1.7) * 11);
    g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 13; g.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const x0 = -170 + i * 85; g.beginPath();
    for (let y = 0; y <= 230; y += 14)
      g.lineTo(x0 + Math.sin(y / 46 + phase * 11 + i * 2.2) * 30, 70 - y);
    g.stroke(); }
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.grp === 'open') out.push(FX('cardopen', drawCard('COUNT', 'falling stars only'), [360, 8.9, 2.5], 0.95, { alpha: 0.97, order: 7 }));
  if (S.grp === 'r2intro') out.push(FX('cardr2', drawCard('ROUND 2', 'gold stars only'), [360, 8.9, 2.5], 0.95, { alpha: 0.97, order: 7 }));
  if (S.grp === 'r3intro') out.push(FX('cardr3', drawCard('FINAL', 'count every star'), [360, 8.9, 2.5], 0.95, { alpha: 0.97, order: 7 }));
  const rc = revealCountAt(f);
  if (rc) out.push(FX('count' + rc.n, drawCounter(rc.n), [360, 9.3, 2.5], 0.72, { alpha: 0.97, order: 7 }));
  if (S.grp === 'science') out.push(FX('cardsub', drawCard('4 AT A GLANCE', 'then one by one'), [360, 8.9, 2.5], 0.95, { alpha: 0.97, order: 7 }));
  if (S.grp === 'tomorrow') out.push(FX('steam', drawSteam((f % 60) / 60), [360, 6.4, 2.7], 1.05, { alpha: 0.98, order: 7 }));
  return out;
};
