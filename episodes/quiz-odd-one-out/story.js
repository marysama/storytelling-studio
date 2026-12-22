// Quiz 23 Des 2026 — Odd One Out, Nairobi wildlife rescue (BUKAN
// shuffle/spot/count-it). Janji penutup Shanay: "Tomorrow: odd one out.
// Four animals. One is lying." Mekanik BARU klaim hewan, medium-hard
// TERUKUR: total 44 dtk = hook 3 + open 2,5 + 3 ronde x (think 7 +
// reveal 3) + penutup ilmiah 5 + janji besok 3,5. Tiap ronde 4 panel
// hewan 2x2 (huruf A-D + nama + klaim 3-6 kata) muncul bertahap 0,4 dtk,
// timer 6..1 tick tiap detik, hewan bergerak, narator diam fase think
// sesudah prompt singkat. Reveal: pembohong ring merah + X, yang jujur
// centang hijau. Pembohong bergeser R1=C chameleon, R2=D koala,
// R3=B housefly. Klaim jujur terdengar mustahil, klaim bohong mitos
// familiar (illusory truth). Cast BARU Nairobi (safariLead locs+coral,
// safariVet turban teal+stetoskop), stage savana x=420.
import { idle, blinkAt, q, M } from './motion.js';
export const FPS = 30, TOTAL = 1320, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 89, light: 'dusk' },
  { id: 'open1', grp: 'open', a: 90, b: 164, light: 'dusk' },
  { id: 'r1think', grp: 'r1think', a: 165, b: 374, light: 'dusk' },
  { id: 'r1rev', grp: 'r1rev', a: 375, b: 464, light: 'dusk' },
  { id: 'r2think', grp: 'r2think', a: 465, b: 674, light: 'dusk' },
  { id: 'r2rev', grp: 'r2rev', a: 675, b: 764, light: 'dusk' },
  { id: 'r3think', grp: 'r3think', a: 765, b: 974, light: 'dusk' },
  { id: 'r3rev', grp: 'r3rev', a: 975, b: 1064, light: 'dusk' },
  { id: 'science1', grp: 'science', a: 1065, b: 1214, light: 'duskWarm' },
  { id: 'tomorrow1', grp: 'tomorrow', a: 1215, b: 1319, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  dusk: { az: 95, el: 22, sky: '#8a6a7a', ground: '#5a4030', hemi: 0.88, sun: '#ffc478', sunI: 1.6, fog: '#6a4250', fogNear: 30, fogFar: 125, skyTop: '#3a3a6e', skyHor: '#f0a05e', sunDisc: '#ffd9a8', sunSize: 0.004, sat: 1.14, gain: '#ffe8d8', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.24, shadowExt: 16 },
  duskWarm: { az: 100, el: 18, sky: '#7a5a6e', ground: '#52382c', hemi: 0.68, sun: '#ff9a4e', sunI: 1.45, fog: '#422a38', fogNear: 30, fogFar: 120, skyTop: '#241f4a', skyHor: '#d97a44', sunDisc: '#ffd9a8', sunSize: 0.005, sat: 1.16, gain: '#ffe2cc', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.25, shadowExt: 16 },
  teaser: { az: 80, el: 26, sky: '#9a7a8a', ground: '#4e3428', hemi: 0.76, sun: '#ffb45e', sunI: 1.5, fog: '#3e2a3a', fogNear: 28, fogFar: 120, skyTop: '#33254e', skyHor: '#e89a6a', sunDisc: '#ffd9a8', sunSize: 0.004, sat: 1.14, gain: '#ffe8d8', waterDeep: '#7a2a3a', waterShal: '#a83a4a', glint: '#ffd76a', vig: 0.24, shadowExt: 16 },
};
const GRADE_SEG = [[0, 'dusk'], [1065, 'duskWarm'], [1215, 'teaser']];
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
// Kamera: panel 2x2 memenuhi frame tengah-atas, cast pojok bawah.
// Think/reveal kamera STATIS (fairness membaca klaim), hook/open glide.
const CAM = { pos: [420, 2.7, 11.6], look: [420, 3.6, -8], fov: 54 };
export const camAt = (f) => {
  const S = shotAt(f);
  let pos, look, fov;
  if (S.grp === 'hook' || S.grp === 'open') {
    const t = M.smooth(Math.min(1, (f - S.a) / 80));
    pos = [420.8 - 0.8 * t, 2.3 + 0.4 * t, 10.8 + 0.8 * t];
    look = [420, 3.3 + 0.3 * t, -8]; fov = 54;
  } else if (S.grp === 'science' || S.grp === 'tomorrow') {
    const t = M.smooth(Math.min(1, (f - S.a) / 70));
    pos = [CAM.pos[0] + 0.05 * t, CAM.pos[1] - 0.25 * t, CAM.pos[2] - 0.8 * t];
    look = [420, CAM.look[1] - 0.4 * t, -8]; fov = 53;
  } else { pos = [...CAM.pos]; look = [...CAM.look]; fov = CAM.fov; }
  return { pos, look, fov, roll: 0, flash: 0, shadowAt: [420, 1.5, -3] };
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [420, 3.6, -2]), cinf: 1.1, near: 0.8 }; };

export const worldAt = (f) => ({
  helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
  prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
  festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
  playa: false, museum: false, ringing: false, countit: false, shanay: false,
  oddone: true,
});

// ---------- aktor: ranger + dokter hewan Nairobi (cast BARU) ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 307), id2 = idle(f, 311);
  const think = S.grp.endsWith('think');
  const pose = {
    hook: { expr: 'shock', L: 'cheek', R: 'point', look: 0.4 },
    open: { expr: 'grin', L: 'hip', R: 'point', look: 0.35 },
    r1think: { expr: 'worried', L: 'cheek', R: 'point', look: -0.4 },
    r1rev: { expr: 'grin', L: 'up', R: 'point', look: 0.3 },
    r2think: { expr: 'worried', L: 'hip', R: 'cheek', look: 0.45 },
    r2rev: { expr: 'shock', L: 'up', R: 'up', look: 0 },
    r3think: { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.45 },
    r3rev: { expr: 'grin', L: 'up', R: 'point', look: -0.3 },
    science: { expr: 'smile', L: 'belly', R: 'point', look: 0.3 },
    tomorrow: { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 307, blink: blinkAt(f, 307), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const oo2 = { seed: 311, blink: blinkAt(f, 311), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1),
    expr: think ? 'worried' : 'smile', L: 'hip', R: think ? 'point' : 'belly', look: 0.45 };
  const sc = think || S.grp.endsWith('rev') ? 0.68 : 0.88;
  return [
    { key: 'slead' + JSON.stringify(oo), draw: (p) => T.charL(p, 'safariLead', oo),
      x: 418.35, y: 0, z: 3.4, s: sc, tint: '#ffe8d8', ground: 0 },
    { key: 'svet' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'safariVet', oo2),
      x: 421.65, y: 0, z: 3.2, s: sc * 0.96, tint: '#ffe2cc', ground: 0 },
  ];
};

// ---------- panel hewan (canvas 600x1000) ----------
const INK = '#2b201c';
const ROUNDS = {
  r1: { liar: 2, animals: [
    { kind: 'octopus', name: 'OCTOPUS', claim: ['I have', 'three hearts.'] },
    { kind: 'seahorse', name: 'SEAHORSE DAD', claim: ['Dad carries', 'the babies.'] },
    { kind: 'chameleon', name: 'CHAMELEON', claim: ['I can match', 'any color.'] },
    { kind: 'axolotl', name: 'AXOLOTL', claim: ['I can regrow', 'parts of my brain.'] },
  ] },
  r2: { liar: 3, animals: [
    { kind: 'mantis', name: 'MANTIS SHRIMP', claim: ['My punch makes', 'bubbles explode.'] },
    { kind: 'eel', name: 'ELECTRIC EEL', claim: ['I can make', '860 volts.'] },
    { kind: 'beetle', name: 'BOMBARDIER BEETLE', claim: ['I spray boiling', 'chemicals.'] },
    { kind: 'koala', name: 'KOALA', claim: ['I never', 'drink water.'] },
  ] },
  r3: { liar: 1, animals: [
    { kind: 'tardigrade', name: 'TARDIGRADE', claim: ['I survived', 'open space.'] },
    { kind: 'housefly', name: 'HOUSEFLY', claim: ['I live for', 'one day.'] },
    { kind: 'jellyfish', name: 'IMMORTAL JELLYFISH', claim: ['I can restart', 'my life.'] },
    { kind: 'shark', name: 'GREENLAND SHARK', claim: ['I may live', '400 years.'] },
  ] },
};
const ell = (g, x, y, rx, ry, fill, stroke, lw) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7);
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.stroke(); } };
const eye = (g, x, y, r, look = 0) => { ell(g, x, y, r, r * 1.15, '#ffffff', INK, 4);
  ell(g, x + look * r * 0.4, y + r * 0.1, r * 0.48, r * 0.55, '#241a16');
  ell(g, x + look * r * 0.4 - r * 0.16, y - r * 0.28, r * 0.16, r * 0.2, '#ffffff'); };
const smile = (g, x, y, r) => { g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round';
  g.beginPath(); g.ellipse(x, y - r * 0.4, r, r, 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); };

// Tiap hewan digambar di kotak ~200x200 berpusat (0,0), phase = gerak.
const ANIMALS = {
  octopus(g, ph) { const bob = Math.sin(ph * 6) * 6;
    for (let i = 0; i < 6; i++) { const x = -78 + i * 31, w = Math.sin(ph * 9 + i * 1.4) * 16;
      g.strokeStyle = '#e86a92'; g.lineWidth = 26; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, 42 + bob); g.quadraticCurveTo(x + w, 86, x + w * 1.6, 104); g.stroke();
      ell(g, x + w * 1.6, 104, 10, 8, '#f6a8c0'); }
    ell(g, 0, -18 + bob, 86, 80, '#f28cae', INK, 6);
    ell(g, -34, -52 + bob, 30, 20, '#f8b8cc');
    for (const [x, y] of [[-52, -6], [54, -14], [20, -66]]) ell(g, x, y + bob, 11, 9, '#e86a92');
    eye(g, -32, -18 + bob, 17, 0.5); eye(g, 32, -18 + bob, 17, 0.5);
    smile(g, 0, 22 + bob, 22);
    g.globalAlpha = 0.5; ell(g, -58, 14 + bob, 15, 10, '#e8547a'); ell(g, 58, 14 + bob, 15, 10, '#e8547a'); g.globalAlpha = 1; },
  seahorse(g, ph) { const sway = Math.sin(ph * 5) * 8;
    g.save(); g.translate(sway, 0); g.rotate(Math.sin(ph * 5) * 0.06);
    g.strokeStyle = '#e8a02e'; g.lineWidth = 34; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-6, -78); g.quadraticCurveTo(52, -30, 30, 34);
    g.quadraticCurveTo(14, 82, -34, 88); g.quadraticCurveTo(-72, 90, -62, 52); g.stroke();
    g.strokeStyle = '#c47a1e'; g.lineWidth = 6;
    for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(6 + i * 4, -52 + i * 26); g.lineTo(38 - i * 2, -40 + i * 26); g.stroke(); }
    ell(g, 26, 30, 40, 48, '#f6c453', INK, 6); // kantong perut dad
    for (const [x, y] of [[14, 12], [36, 26], [18, 44]]) ell(g, x, y, 9, 9, '#e8a02e', INK, 3);
    ell(g, -18, -84, 42, 36, '#f2b23e', INK, 6);
    g.fillStyle = '#f2b23e'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.roundRect(-96, -96, 52, 22, 10); g.fill(); g.stroke(); // moncong tabung
    for (let i = 0; i < 4; i++) ell(g, -30 + i * 16, -118 + Math.abs(i - 1.5) * 6, 9, 14, '#e8a02e', INK, 4);
    eye(g, -26, -88, 13, -0.4);
    const fin = Math.sin(ph * 22) * 0.5;
    g.save(); g.translate(52, -34); g.rotate(-0.7 + fin);
    ell(g, 26, 0, 34, 15, '#7fd4c8', INK, 4); g.restore(); g.restore(); },
  chameleon(g, ph) { const hue = ['#5eaa4a', '#7ac74e', '#4a9a8a', '#8ac74e'][Math.floor(ph * 2) % 4];
    g.strokeStyle = hue; g.lineWidth = 24; g.lineCap = 'round';
    g.beginPath(); g.moveTo(58, 34); g.quadraticCurveTo(104, 60, 88, 96);
    g.quadraticCurveTo(74, 122, 44, 104); g.quadraticCurveTo(24, 92, 40, 76); g.stroke(); // ekor spiral
    ell(g, -6, 6, 88, 58, hue, INK, 6);
    for (let i = 0; i < 6; i++) { const x = -66 + i * 24;
      g.fillStyle = '#3e7a32'; g.beginPath();
      g.moveTo(x, -38 + Math.sin(i) * 8); g.lineTo(x + 12, -66); g.lineTo(x + 24, -38); g.closePath(); g.fill(); }
    for (const x of [-52, 30]) { g.strokeStyle = hue; g.lineWidth = 22;
      g.beginPath(); g.moveTo(x, 46); g.lineTo(x - 6, 92); g.stroke();
      ell(g, x - 6, 98, 17, 11, hue, INK, 4); }
    ell(g, -78, -22, 46, 42, hue, INK, 6);
    g.fillStyle = hue; g.beginPath(); g.moveTo(-118, -34); g.lineTo(-78, -78); g.lineTo(-44, -40); g.closePath();
    g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); // jambul casque
    const look = Math.sin(ph * 7) > 0 ? 1 : -1;
    ell(g, -92, -30, 21, 21, '#8ac74e', INK, 5); eye(g, -92, -30, 11, look);
    ell(g, -52, -44, 17, 17, '#8ac74e', INK, 5); eye(g, -52, -44, 9, -look);
    smile(g, -92, 8, 18);
    for (const [x, y] of [[-30, 0], [16, -18], [44, 16]]) ell(g, x, y, 13, 10, '#f2c230'); },
  axolotl(g, ph) { const sway = Math.sin(ph * 6) * 7;
    g.save(); g.translate(sway, 0);
    g.fillStyle = '#f6a8c0'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.moveTo(30, 10); g.quadraticCurveTo(112, -34, 118, 26);
    g.quadraticCurveTo(112, 78, 30, 52); g.closePath(); g.fill(); g.stroke(); // ekor sirip
    ell(g, -16, 14, 80, 56, '#f8c8d8', INK, 6);
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      g.strokeStyle = '#e8547a'; g.lineWidth = 13; g.lineCap = 'round';
      const w = Math.sin(ph * 10 + i * 1.6 + (sd > 0 ? 2 : 0)) * 8;
      g.beginPath(); g.moveTo(-72 + sd * 6, -34 + i * 26);
      g.quadraticCurveTo(-108 + w, -48 + i * 30, -122 + w, -30 + i * 32); g.stroke(); }
    ell(g, -52, -8, 52, 46, '#fad4e0', INK, 6);
    eye(g, -70, -16, 12, -0.3); eye(g, -34, -16, 12, 0.3);
    smile(g, -52, 16, 20);
    g.globalAlpha = 0.55; ell(g, -88, 8, 13, 9, '#f28cae'); ell(g, -16, 8, 13, 9, '#f28cae'); g.globalAlpha = 1;
    for (const x of [-44, 22]) { ell(g, x, 74, 20, 12, '#f8c8d8', INK, 4); }
    g.restore(); },
  mantis(g, ph) { const punch = Math.max(0, Math.sin(ph * 9)) ** 6;
    for (let i = 0; i < 5; i++) ell(g, -58 + i * 30, 26 - i * 6, 34, 30, i % 2 ? '#2e9a8a' : '#40b2a0', INK, 5);
    g.fillStyle = '#e8543a'; g.beginPath(); g.moveTo(66, 2); g.lineTo(116, -26); g.lineTo(112, 30); g.lineTo(72, 40);
    g.closePath(); g.fill(); g.strokeStyle = INK; g.lineWidth = 5; g.stroke(); // ekor kipas
    for (let i = 0; i < 4; i++) { g.strokeStyle = '#e8a02e'; g.lineWidth = 11; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-40 + i * 30, 48); g.lineTo(-52 + i * 30, 88); g.stroke(); }
    ell(g, -82, -16, 42, 38, '#35a892', INK, 6);
    for (const sd of [-1, 1]) { g.strokeStyle = '#2e9a8a'; g.lineWidth = 10;
      g.beginPath(); g.moveTo(-96 + sd * 18, -44); g.lineTo(-104 + sd * 26, -84); g.stroke();
      ell(g, -104 + sd * 26, -92, 17, 21, '#7a4a8e', INK, 5);
      ell(g, -104 + sd * 26, -96, 7, 9, '#241a16'); }
    // lengan pemukul + gelembung kavitasi saat punch
    g.strokeStyle = '#e8a02e'; g.lineWidth = 20; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-84, 22); g.lineTo(-116 - punch * 26, 44); g.stroke();
    ell(g, -122 - punch * 26, 46, 19, 19, '#f2c230', INK, 5);
    if (punch > 0.35) for (let i = 0; i < 5; i++)
      ell(g, -150 - punch * 26 + (i % 3) * 22, 22 + Math.floor(i / 3) * 40, 8 + punch * 7, 8 + punch * 7, 'rgba(191,224,255,0.85)', '#7fb8cc', 3);
    smile(g, -84, 8, 15); },
  eel(g, ph) { const w = Math.sin(ph * 8) * 10;
    g.strokeStyle = '#4a5a6e'; g.lineWidth = 52; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-104, -6 + w * 0.4);
    g.bezierCurveTo(-40, -58 - w, 30, 44 + w, 104, -18 - w * 0.4); g.stroke();
    g.strokeStyle = '#6e8296'; g.lineWidth = 20;
    g.beginPath(); g.moveTo(-100, -18 + w * 0.4);
    g.bezierCurveTo(-40, -68 - w, 30, 32 + w, 100, -30 - w * 0.4); g.stroke();
    ell(g, -104, -6 + w * 0.4, 34, 28, '#55687c', INK, 6);
    eye(g, -112, -14 + w * 0.4, 11, -0.5);
    smile(g, -118, 8 + w * 0.4, 13);
    // kilat listrik kuning di sepanjang badan
    g.strokeStyle = '#ffd76a'; g.lineWidth = 7; g.lineJoin = 'round';
    for (const [x, y, s] of [[-30, -34 - w * 0.6, 1], [38, 6 + w * 0.6, -1], [84, -34 - w * 0.3, 1]]) {
      g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x - 12 * s, y + 2); g.lineTo(x + 2 * s, y + 2);
      g.lineTo(x - 8 * s, y + 30); g.stroke(); } },
  beetle(g, ph) { const spray = Math.max(0, Math.sin(ph * 7 + 1)) ** 4;
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      g.strokeStyle = '#2e2118'; g.lineWidth = 12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(-36 + i * 34, 40); g.lineTo(-52 + i * 38 + sd * 8, 92); g.stroke(); }
    ell(g, 6, 0, 82, 58, '#8a4a2e', INK, 6);
    ell(g, 34, -4, 52, 50, '#a85a36', INK, 5);
    g.strokeStyle = '#5a2e1a'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(-14, -52); g.quadraticCurveTo(6, 0, -10, 52); g.stroke();
    for (const [x, y] of [[30, -26], [52, 8], [16, 28]]) ell(g, x, y, 10, 8, '#5a2e1a');
    ell(g, -76, -14, 40, 36, '#3a2a20', INK, 6);
    for (const sd of [-1, 1]) { g.strokeStyle = '#2e2118'; g.lineWidth = 8;
      g.beginPath(); g.moveTo(-96, -40); g.quadraticCurveTo(-122, -72, -104 + sd * 22, -88); g.stroke();
      ell(g, -104 + sd * 22, -90, 8, 8, '#2e2118'); }
    eye(g, -86, -20, 13, -0.4); eye(g, -58, -20, 13, 0.4);
    smile(g, -72, 8, 15);
    if (spray > 0.2) { // semburan mendidih dari abdomen
      g.globalAlpha = 0.55 + spray * 0.4;
      ell(g, 108, -16, 30 * spray + 12, 22 * spray + 9, '#f4ecd8');
      ell(g, 132, -26, 20 * spray + 8, 15 * spray + 6, '#ffffff');
      g.globalAlpha = 1;
      for (let i = 0; i < 4; i++) ell(g, 96 + i * 16, -44 - i * 8, 6, 8, '#ffd76a', INK, 2.5); } },
  koala(g, ph) { const bob = Math.sin(ph * 4) * 4;
    for (const sd of [-1, 1]) { ell(g, sd * 76, -52 + bob, 42, 42, '#9aa4ae', INK, 6);
      ell(g, sd * 76, -52 + bob, 26, 26, '#e8e2d8');
      for (let i = 0; i < 5; i++) ell(g, sd * (62 + (i % 3) * 14), -68 + Math.floor(i / 3) * 26 + bob, 9, 12, '#ffffff'); }
    ell(g, 0, 34 + bob, 72, 62, '#aab4be', INK, 6);
    ell(g, 0, 48 + bob, 42, 42, '#e8e2d8');
    ell(g, 0, -34 + bob, 74, 66, '#b4bec8', INK, 6);
    ell(g, 0, -30 + bob, 24, 32, '#3a3f46', INK, 5); // hidung besar
    ell(g, -8, -48 + bob, 8, 12, '#6e767e');
    const blink = Math.sin(ph * 3.1) > 0.92;
    if (blink) { g.strokeStyle = INK; g.lineWidth = 6;
      for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 44 - 12, -42 + bob); g.lineTo(sd * 44 + 12, -42 + bob); g.stroke(); } }
    else { eye(g, -44, -42 + bob, 13, 0.3); eye(g, 44, -42 + bob, 13, -0.3); }
    smile(g, 0, 16 + bob, 16);
    g.strokeStyle = '#5e7a3a'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(58, 78); g.quadraticCurveTo(88, 40, 82, 2); g.stroke();
    for (let i = 0; i < 4; i++) ell(g, 84 + (i % 2) * 18 - 9, 16 + i * 20, 17, 10, '#72924a', INK, 4); },
  tardigrade(g, ph) { const bob = Math.sin(ph * 5) * 5;
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
      g.strokeStyle = '#d9a86a'; g.lineWidth = 17; g.lineCap = 'round';
      const w = Math.sin(ph * 10 + i * 1.7 + (sd > 0 ? 3 : 0)) * 9;
      g.beginPath(); g.moveTo(-58 + i * 36, 38 + bob);
      g.lineTo(-66 + i * 36 + w, 84); g.stroke();
      ell(g, -66 + i * 36 + w, 88, 10, 8, '#c4924e', INK, 3.5); }
    for (let i = 0; i < 4; i++) ell(g, -62 + i * 40, -2 + bob, 44, 52 - Math.abs(i - 1.5) * 6, i % 2 ? '#e8bc82' : '#f0cc96', INK, 5);
    ell(g, -96, -6 + bob, 30, 34, '#f0cc96', INK, 6);
    ell(g, -122, 2 + bob, 15, 13, '#e8bc82', INK, 5); // mulut tabung
    eye(g, -100, -18 + bob, 10, -0.4); eye(g, -76, -18 + bob, 10, 0.4);
    smile(g, -104, 16 + bob, 12);
    for (const [x, y] of [[-30, -72], [52, -84], [96, -52]]) { // bintang luar angkasa
      g.fillStyle = '#ffd76a'; g.beginPath();
      g.moveTo(x, y - 15); g.lineTo(x + 4, y - 4); g.lineTo(x + 15, y); g.lineTo(x + 4, y + 4);
      g.lineTo(x, y + 15); g.lineTo(x - 4, y + 4); g.lineTo(x - 15, y); g.lineTo(x - 4, y - 4);
      g.closePath(); g.fill(); } },
  jellyfish(g, ph) { const pulse = Math.sin(ph * 6) * 0.08, bob = Math.sin(ph * 6) * 8;
    for (let i = 0; i < 6; i++) { const x = -70 + i * 28;
      g.strokeStyle = i % 2 ? '#e86a92' : '#f28cae'; g.lineWidth = 13; g.lineCap = 'round';
      g.beginPath(); g.moveTo(x, 6 + bob);
      g.bezierCurveTo(x + Math.sin(ph * 8 + i) * 18, 44, x - Math.sin(ph * 8 + i) * 18, 76, x + Math.sin(ph * 8 + i + 2) * 14, 108);
      g.stroke(); }
    g.save(); g.translate(0, bob); g.scale(1 + pulse, 1 - pulse);
    g.beginPath(); g.ellipse(0, 0, 88, 74, 0, Math.PI, 0); g.closePath();
    g.fillStyle = 'rgba(248,168,200,0.92)'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
    ell(g, 0, -34, 34, 24, '#e8547a');
    ell(g, -40, -52, 22, 14, '#fad4e0');
    g.restore();
    eye(g, -30, -22 + bob, 14, 0.3); eye(g, 30, -22 + bob, 14, -0.3);
    smile(g, 0, 6 + bob, 17);
    g.globalAlpha = 0.5; ell(g, -56, -2 + bob, 14, 9, '#e8547a'); ell(g, 56, -2 + bob, 14, 9, '#e8547a'); g.globalAlpha = 1; },
  shark(g, ph) { const sway = Math.sin(ph * 5) * 7;
    g.save(); g.translate(sway * 0.4, 0);
    g.fillStyle = '#7d8a96'; g.strokeStyle = INK; g.lineWidth = 6;
    g.beginPath(); g.moveTo(58, -6); g.lineTo(122, -58 + sway); g.lineTo(112, 2);
    g.lineTo(122, 54 + sway); g.lineTo(58, 22); g.closePath(); g.fill(); g.stroke(); // ekor
    ell(g, -8, 0, 104, 54, '#8a99a6', INK, 6);
    ell(g, -16, 26, 82, 32, '#d8dee2');
    g.fillStyle = '#7d8a96'; g.beginPath();
    g.moveTo(-6, -46); g.lineTo(22, -92); g.lineTo(44, -42); g.closePath(); g.fill(); g.stroke(); // sirip punggung
    g.beginPath(); g.moveTo(-34, 38); g.lineTo(-8, 88); g.lineTo(22, 42); g.closePath(); g.fill(); g.stroke();
    for (let i = 0; i < 3; i++) { g.strokeStyle = '#5e6a76'; g.lineWidth = 6;
      g.beginPath(); g.ellipse(-52 + i * 13, 0, 16, 38, 0, -0.9, 0.9); g.stroke(); }
    eye(g, -82, -14, 12, -0.4);
    g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round';
    g.beginPath(); g.ellipse(-88, 8, 30, 20, 0, Math.PI * 0.15, Math.PI * 0.75); g.stroke();
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 4; i++) { const x = -106 + i * 13;
      g.beginPath(); g.moveTo(x, 20); g.lineTo(x + 6, 33); g.lineTo(x + 12, 20); g.closePath(); g.fill(); }
    g.restore(); },
  housefly(g, ph) { const bob = Math.sin(ph * 14) * 6, flap = Math.sin(ph * 60) * 0.55;
    for (const sd of [-1, 1]) { g.save(); g.translate(sd * 18, -44 + bob); g.rotate(sd * (-0.55 + flap));
      g.globalAlpha = 0.75; ell(g, sd * 58, 0, 62, 24, '#cfe8f2', '#7fb8cc', 4); g.globalAlpha = 1; g.restore(); }
    for (const sd of [-1, 1]) for (let i = 0; i < 3; i++) {
      g.strokeStyle = '#2e2118'; g.lineWidth = 10; g.lineCap = 'round';
      g.beginPath(); g.moveTo(sd * 30, 22 + i * 14 + bob);
      g.lineTo(sd * (74 + i * 12), 66 + i * 16); g.stroke(); }
    ell(g, 18, 8 + bob, 66, 54, '#5e6a76', INK, 6);
    for (let i = 0; i < 3; i++) { g.strokeStyle = '#3e4852'; g.lineWidth = 9;
      g.beginPath(); g.ellipse(2 + i * 26, 8 + bob, 20, 48 - i * 6, 0, -1.1, 1.1); g.stroke(); }
    ell(g, -52, -12 + bob, 46, 44, '#6e7a86', INK, 6);
    ell(g, -72, -24 + bob, 24, 30, '#c23a2a', INK, 5); // mata majemuk merah
    ell(g, -34, -28 + bob, 20, 26, '#a82e22', INK, 5);
    for (const [x, y] of [[-80, -36], [-64, -18], [-40, -38]]) ell(g, x, y + bob, 5, 6, '#e88a7a');
    smile(g, -56, 16 + bob, 14); },
};

const drawPanel = (g, x, y, w, h, animal, letter, ph, state, pop) => {
  g.save(); g.translate(x + w / 2, y + h / 2); g.scale(pop, pop); g.translate(-w / 2, -h / 2);
  g.fillStyle = state === 'liar' ? 'rgba(74,22,26,0.96)' : 'rgba(16,30,44,0.94)';
  g.strokeStyle = state === 'liar' ? '#ff4a3a' : state === 'true' ? '#4ac74e' : '#ffd76a';
  g.lineWidth = state ? 11 : 7;
  g.beginPath(); g.roundRect(0, 0, w, h, 30); g.fill(); g.stroke();
  // huruf A-D
  ell(g, 42, 42, 30, 30, '#ffd76a', INK, 5);
  g.fillStyle = INK; g.font = '900 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(letter, 42, 44);
  // hewan
  g.save(); g.translate(w / 2, 152); g.scale(0.82, 0.82); ANIMALS[animal.kind](g, ph); g.restore();
  // nama + klaim (font menyusut supaya tidak overflow panel)
  const fit = (text, base) => { let sz = base;
    g.font = `900 ${sz}px Arial`;
    while (g.measureText(text).width > w - 28 && sz > 16) { sz -= 2; g.font = `900 ${sz}px Arial`; } };
  g.fillStyle = '#ffffff'; fit(animal.name, 27);
  g.fillText(animal.name, w / 2, 272);
  g.fillStyle = '#ffd76a'; fit(animal.claim[0], 36);
  g.fillText(animal.claim[0], w / 2, 316);
  fit(animal.claim[1], 36);
  g.fillText(animal.claim[1], w / 2, 358);
  if (state === 'liar') { // X merah besar
    g.strokeStyle = '#ff4a3a'; g.lineWidth = 22; g.lineCap = 'round';
    g.beginPath(); g.moveTo(w - 76, 18); g.lineTo(w - 20, 74); g.moveTo(w - 20, 18); g.lineTo(w - 76, 74); g.stroke();
  } else if (state === 'true') { // centang hijau
    g.strokeStyle = '#4ac74e'; g.lineWidth = 20; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(w - 80, 48); g.lineTo(w - 56, 72); g.lineTo(w - 16, 20); g.stroke();
  }
  g.restore();
};

const drawRound = (round, rel, reveal) => (p) => {
  const g = p.g; g.save();
  // header: timer bar + angka / label reveal
  const thinkLen = 210;
  if (!reveal) {
    const frac = Math.max(0, 1 - rel / thinkLen);
    const remain = Math.max(1, 6 - Math.floor(rel / 35));
    g.fillStyle = 'rgba(16,30,44,0.9)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 5;
    g.beginPath(); g.roundRect(90, 8, 420, 44, 22); g.fill(); g.stroke();
    g.fillStyle = remain <= 2 ? '#ff4a3a' : '#ffd76a';
    g.beginPath(); g.roundRect(98, 16, 404 * frac, 28, 14); g.fill();
    ell(g, 300, 30, 34, 34, '#ffd76a', INK, 5);
    g.fillStyle = INK; g.font = '900 42px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(String(remain), 300, 32);
  } else {
    g.fillStyle = '#ff4a3a'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.roundRect(150, 6, 300, 52, 26); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.font = '900 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('THE LIAR!', 300, 34);
  }
  const R = ROUNDS[round];
  R.animals.forEach((animal, i) => {
    const x = 14 + (i % 2) * 292, y = 66 + Math.floor(i / 2) * 442;
    const appear = reveal ? 1 : Math.min(1, Math.max(0, (rel - i * 12) / 12));
    if (appear <= 0) return;
    const pop = 0.6 + 0.4 * (1 - (1 - appear) ** 3);
    const state = reveal ? (i === R.liar ? 'liar' : 'true') : null;
    const pulse = reveal && i === R.liar ? 1 + Math.sin(rel * 0.35) * 0.025 : 1;
    drawPanel(g, x, y, 280, 428, animal, 'ABCD'[i], rel / 30 + i * 1.7, state, pop * pulse);
  });
  g.restore();
};

const drawHook = (rel) => (p) => {
  const g = p.g; g.save();
  g.fillStyle = 'rgba(16,30,44,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 8;
  g.beginPath(); g.roundRect(24, 90, 552, 700, 40); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffffff'; g.font = '900 56px Arial';
  g.fillText('FOUR ANIMALS.', 300, 178);
  g.fillStyle = '#ff4a3a'; g.font = '900 68px Arial';
  g.fillText('ONE IS LYING.', 300, 262);
  const kinds = ['octopus', 'koala', 'jellyfish', 'chameleon'];
  kinds.forEach((kind, i) => {
    const x = 138 + (i % 2) * 324, y = 430 + Math.floor(i / 2) * 250;
    const pop = Math.min(1, Math.max(0, (rel - i * 8) / 10));
    if (pop <= 0) return;
    g.save(); g.translate(x, y); g.scale(0.72 * pop, 0.72 * pop);
    ANIMALS[kind](g, rel / 30 + i * 2.1); g.restore();
    ell(g, x + 84, y - 88, 30, 30, '#ffd76a', INK, 5);
    g.fillStyle = INK; g.font = '900 42px Arial'; g.fillText('?', x + 84, y - 86);
  });
  g.restore();
};

const drawCard = (big, small, bg = 'rgba(16,30,44,0.94)') => (p) => {
  const g = p.g; g.save(); g.translate(300, 430);
  g.fillStyle = bg; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-262, -150, 524, 300, 36); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd76a'; g.font = '900 76px Arial';
  g.fillText(big, 0, small ? -48 : 4);
  if (small) { g.fillStyle = '#ffffff'; g.font = '700 46px Arial'; g.fillText(small, 0, 72); }
  g.restore();
};

const drawScience = (rel) => (p) => {
  const g = p.g; g.save();
  g.fillStyle = 'rgba(16,30,44,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 8;
  g.beginPath(); g.roundRect(24, 120, 552, 560, 40); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffffff'; g.font = '900 62px Arial';
  g.fillText('FAMILIAR', 300, 212);
  g.fillStyle = '#ff4a3a'; g.font = '900 84px Arial';
  g.fillText('≠ TRUE', 300, 304);
  // gelembung mitos yang familiar
  const myths = ['any color?', 'never drinks?', 'one day?'];
  myths.forEach((m, i) => {
    const y = 420 + i * 82, pop = Math.min(1, Math.max(0, (rel - 18 - i * 22) / 12));
    if (pop <= 0) return;
    g.save(); g.translate(300, y); g.scale(pop, pop);
    g.fillStyle = '#f4ecd8'; g.strokeStyle = INK; g.lineWidth = 5;
    g.beginPath(); g.roundRect(-190, -34, 380, 68, 34); g.fill(); g.stroke();
    g.fillStyle = INK; g.font = '900 40px Arial'; g.fillText(m, 0, 2);
    g.strokeStyle = '#ff4a3a'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-172, 20); g.lineTo(172, -20); g.stroke();
    g.restore();
  });
  g.restore();
};

const drawTomorrow = (rel) => (p) => {
  const g = p.g; g.save();
  g.fillStyle = 'rgba(42,20,34,0.96)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 8;
  g.beginPath(); g.roundRect(24, 110, 552, 640, 40); g.fill(); g.stroke();
  // danau merah muda Lake Natron + burung mengapur jadi "batu"
  g.save(); g.beginPath(); g.roundRect(44, 130, 512, 500, 30); g.clip();
  g.fillStyle = '#e88a6a'; g.fillRect(44, 130, 512, 240);
  g.fillStyle = '#c23a4a'; g.fillRect(44, 370, 512, 260);
  g.strokeStyle = 'rgba(255,217,168,0.8)'; g.lineWidth = 6;
  for (let i = 0; i < 5; i++) { g.beginPath();
    for (let x = 44; x <= 556; x += 18)
      g.lineTo(x, 420 + i * 44 + Math.sin(x / 46 + rel * 0.12 + i * 1.8) * 9);
    g.stroke(); }
  ell(g, 452, 240, 52, 52, '#ffd9a8');
  g.restore();
  // burung batu di tepi danau
  g.save(); g.translate(250, 500);
  ell(g, 0, 0, 92, 62, '#e8e2d8', INK, 6);
  g.strokeStyle = '#e8e2d8'; g.lineWidth = 30; g.lineCap = 'round';
  g.beginPath(); g.moveTo(64, -28); g.quadraticCurveTo(118, -92, 92, -138); g.stroke();
  ell(g, 92, -146, 30, 26, '#e8e2d8', INK, 6);
  g.fillStyle = '#c9c2b4'; g.beginPath();
  g.moveTo(116, -152); g.lineTo(172, -138); g.lineTo(116, -128); g.closePath(); g.fill();
  g.strokeStyle = INK; g.lineWidth = 5; g.stroke();
  ell(g, 98, -152, 7, 7, INK);
  g.strokeStyle = '#c9c2b4'; g.lineWidth = 13;
  g.beginPath(); g.moveTo(-14, 52); g.lineTo(-18, 112); g.moveTo(28, 52); g.lineTo(36, 112); g.stroke();
  for (const [x, y] of [[-40, -18], [18, 14], [52, -34]]) ell(g, x, y, 13, 9, '#c9c2b4');
  g.restore();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd76a'; g.font = '900 58px Arial';
  g.fillText('TOMORROW', 300, 692);
  g.restore();
};

const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], rel = f - S.a;
  const qrel = Math.floor(rel / 3) * 3; // kuantisasi redraw kartu tiap 3 frame
  if (S.grp === 'hook') out.push(FX('hook' + qrel, drawHook(qrel), [420, 1.8, 1.2], 3.1, { alpha: 0.98, order: 7 }));
  if (S.grp === 'open') out.push(FX('cardopen', drawCard('SPOT THE LIAR', 'three rounds'), [420, 4.6, 1.6], 1.7, { alpha: 0.97, order: 7 }));
  for (const r of ['r1', 'r2', 'r3']) {
    if (S.grp === r + 'think') out.push(FX(r + 'think' + qrel, drawRound(r, qrel, false), [420, 1.8, 1.2], 3.1, { alpha: 0.98, order: 7 }));
    if (S.grp === r + 'rev') out.push(FX(r + 'rev' + qrel, drawRound(r, qrel, true), [420, 1.8, 1.2], 3.1, { alpha: 0.98, order: 7 }));
  }
  if (S.grp === 'science') out.push(FX('science' + qrel, drawScience(qrel), [420, 2.0, 1.2], 3.05, { alpha: 0.98, order: 7 }));
  if (S.grp === 'tomorrow') out.push(FX('tomorrow' + qrel, drawTomorrow(qrel), [420, 1.9, 1.2], 3.1, { alpha: 0.98, order: 7 }));
  return out;
};
