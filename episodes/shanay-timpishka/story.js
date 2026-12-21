// Shanay-Timpishka — storyboard 21 Des 2026, tayang 22 Des 02:00 WIB.
// Fenomena sungai beruap Amazon Peru (janji penutup count-it). Cast peneliti
// Peru + pemandu lokal BARU (shanayLead/shanayGuide), stage shanay x=390.
// 15 line, 80 dtk, 1 narator Model B. Fakta brief riset 21 Des: rata-rata
// ruas panas 86C, titik terpanas 99,1C di hot spring, >700 km dari vulkanik
// aktif, teori dominan fault-fed geothermal. Near boiling, bukan rolling boil.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 2400, DECK = 0;
const G = [
  ['hook','day'],['novolcano','day'],['name','day'],['guess','day'],['upstream','dawn'],
  ['springs','day'],['hottest','day'],['legend','dusk'],['real','day'],['rain','day'],
  ['deepheat','dusk'],['rise','day'],['answer','day'],['respect','dusk'],['tomorrow','teaser'],
];
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 79, light: 'day' },
  { id: 'hook2', grp: 'hook', a: 80, b: 159, light: 'day' },
  { id: 'novolcano1', grp: 'novolcano', a: 160, b: 239, light: 'day' },
  { id: 'novolcano2', grp: 'novolcano', a: 240, b: 319, light: 'day' },
  { id: 'name1', grp: 'name', a: 320, b: 399, light: 'day' },
  { id: 'name2', grp: 'name', a: 400, b: 479, light: 'day' },
  { id: 'guess1', grp: 'guess', a: 480, b: 559, light: 'day' },
  { id: 'guess2', grp: 'guess', a: 560, b: 639, light: 'day' },
  { id: 'upstream1', grp: 'upstream', a: 640, b: 719, light: 'dawn' },
  { id: 'upstream2', grp: 'upstream', a: 720, b: 799, light: 'dawn' },
  { id: 'springs1', grp: 'springs', a: 800, b: 879, light: 'day' },
  { id: 'springs2', grp: 'springs', a: 880, b: 959, light: 'day' },
  { id: 'hottest1', grp: 'hottest', a: 960, b: 1039, light: 'day' },
  { id: 'hottest2', grp: 'hottest', a: 1040, b: 1119, light: 'day' },
  { id: 'legend1', grp: 'legend', a: 1120, b: 1199, light: 'dusk' },
  { id: 'legend2', grp: 'legend', a: 1200, b: 1279, light: 'dusk' },
  { id: 'real1', grp: 'real', a: 1280, b: 1359, light: 'day' },
  { id: 'real2', grp: 'real', a: 1360, b: 1439, light: 'day' },
  { id: 'rain1', grp: 'rain', a: 1440, b: 1519, light: 'day' },
  { id: 'rain2', grp: 'rain', a: 1520, b: 1599, light: 'day' },
  { id: 'deepheat1', grp: 'deepheat', a: 1600, b: 1679, light: 'dusk' },
  { id: 'deepheat2', grp: 'deepheat', a: 1680, b: 1759, light: 'dusk' },
  { id: 'rise1', grp: 'rise', a: 1760, b: 1839, light: 'day' },
  { id: 'rise2', grp: 'rise', a: 1840, b: 1919, light: 'day' },
  { id: 'answer1', grp: 'answer', a: 1920, b: 1999, light: 'day' },
  { id: 'answer2', grp: 'answer', a: 2000, b: 2079, light: 'day' },
  { id: 'respect1', grp: 'respect', a: 2080, b: 2159, light: 'dusk' },
  { id: 'respect2', grp: 'respect', a: 2160, b: 2239, light: 'dusk' },
  { id: 'tomorrow1', grp: 'tomorrow', a: 2240, b: 2319, light: 'teaser' },
  { id: 'tomorrow2', grp: 'tomorrow', a: 2320, b: 2399, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  dawn:   { az: 75, el: 16, sky: '#c8dcc8', ground: '#3d5a34', hemi: 0.9, sun: '#ffd9a8', sunI: 1.7, fog: '#cfe0c0', fogNear: 26, fogFar: 210, skyTop: '#5a94b8', skyHor: '#f2dcb4', sunDisc: '#ffd9a8', sunSize: 0.004, sat: 1.04, gain: '#f8f0dc', waterDeep: '#2e6b62', waterShal: '#7fd4c8', glint: '#ffd9a8', vig: 0.18, shadowExt: 20 },
  day:    { az: 95, el: 50, sky: '#dcf0e2', ground: '#3d5a34', hemi: 1.12, sun: '#fff2d4', sunI: 2.15, fog: '#cfe4c4', fogNear: 34, fogFar: 270, skyTop: '#3f9ed8', skyHor: '#e4f2e2', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.08, gain: '#ffffff', waterDeep: '#1a6b62', waterShal: '#5fc4b8', glint: '#ffffff', vig: 0.12, shadowExt: 22 },
  dusk:   { az: 262, el: 13, sky: '#9a8a8e', ground: '#3a4a30', hemi: 0.7, sun: '#ffa068', sunI: 1.35, fog: '#c0aa8e', fogNear: 24, fogFar: 200, skyTop: '#3a4a72', skyHor: '#f2a068', sunDisc: '#ffb98a', sunSize: 0.0018, sat: 1.04, gain: '#ffe6cc', waterDeep: '#1a4a52', waterShal: '#4a9a94', glint: '#ffb98a', vig: 0.24, shadowExt: 20 },
  teaser: { az: 90, el: 44, sky: '#ffe0b8', ground: '#3d5a34', hemi: 1.02, sun: '#ffd9a0', sunI: 2.0, fog: '#cfe4c4', fogNear: 26, fogFar: 200, skyTop: '#2a6e8e', skyHor: '#f2ddba', sunDisc: '#fff3d0', sunSize: 0.003, sat: 1.1, gain: '#fff2dd', waterDeep: '#1a5a52', waterShal: '#2a8a80', glint: '#ffd76a', vig: 0.18, shadowExt: 18 },
};
const _hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const _mixHex = (a, b, t) => '#' + _hex(a).map((v, i) =>
  Math.round(v + (_hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const lightFor = (S, f) => {
  const cur = LIGHTS[S.light], i = SHOTS.indexOf(S), prev = i > 0 ? SHOTS[i - 1] : null;
  if (!prev || prev.light === S.light || f - S.a >= 18) return { ...cur };
  const P = LIGHTS[prev.light], t = (f - S.a) / 18, out = { ...cur };
  for (const k of ['hemi', 'sunI', 'sat', 'vig', 'az', 'el']) out[k] = P[k] + (cur[k] - P[k]) * t;
  for (const k of ['sky', 'ground', 'sun', 'fog', 'skyTop', 'skyHor', 'gain']) out[k] = _mixHex(P[k], cur[k], t);
  return out;
};
const CAMS = {
  hook:     [[388.4, 1.7, 10.6], [390.0, 1.0, -1.0], 53],
  novolcano:[[391.8, 2.4, 10.8], [390.0, 1.0, -2.0], 54],
  name:     [[390.0, 9.5, 16.0], [390.0, 0.2, -10.0], 58],
  guess:    [[388.2, 2.0, 10.4], [390.0, 1.1, -0.5], 52],
  upstream: [[392.0, 3.0, 11.5], [390.0, 0.7, -4.0], 55],
  springs:  [[387.6, 2.2, 10.2], [390.2, 0.7, -2.0], 53],
  hottest:  [[388.6, 1.6, 9.6], [389.6, 1.0, 0.5], 52],
  legend:   [[392.2, 2.6, 11.0], [390.0, 1.0, -2.0], 54],
  real:     [[390.0, 7.5, 15.0], [390.0, 0.3, -8.0], 57],
  rain:     [[390.0, 11.0, 16.5], [390.0, 0.2, -9.0], 58],
  deepheat: [[387.8, 2.4, 10.8], [390.0, 0.7, -3.0], 54],
  rise:     [[392.0, 3.4, 11.8], [390.0, 0.8, -4.0], 55],
  answer:   [[390.0, 6.0, 14.0], [390.0, 0.4, -6.0], 56],
  respect:  [[388.4, 2.0, 10.6], [390.0, 1.0, -1.0], 53],
  tomorrow: [[390.0, 3.4, 11.8], [390.0, 1.4, -1.0], 55],
};
const SUBV = [[0, 0, 0, 0], [0.5, 0.45, -0.7, -3], [-0.5, 0.35, -0.8, -4]];
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    const i = parseInt(S.id.slice(S.grp.length)) - 1;
    const v = SUBV[i % SUBV.length];
    const p0 = [pos[0] + v[0], pos[1] + v[1], pos[2] + v[2]];
    const lk = [look[0] + v[0] * 0.5, look[1] + v[1] * 0.4, look[2]];
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + (p0[0] < 390 ? 0.3 : -0.3), p0[1] - 0.12, p0[2] - 0.5], look: lk, fov: fov + v[3] - 2 },
    ], ff, {});
  }, { glide: 16, rollAmp: 0.5 });
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [390, 0.9, 1]), cinf: 1.6, near: 0.8 }; };
const TEMP = { hook: 0.86, novolcano: 0.86, name: 0.8, guess: 0.8, upstream: 0.27,
  springs: 0.7, hottest: 0.99, legend: 0.6, real: 0.86, rain: 0.5,
  deepheat: 0.9, rise: 0.86, answer: 0.86, respect: 0.86, tomorrow: 0.6 };
const STEAM = { hook: 1, novolcano: 0.95, name: 0.9, guess: 0.85, upstream: 0.25,
  springs: 1, hottest: 1, legend: 0.55, real: 0.95, rain: 0.45,
  deepheat: 0.8, rise: 1, answer: 0.9, respect: 0.85, tomorrow: 0.6 };
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = grpProg(f, g);
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
    shanay: {
      steam: STEAM[g] ?? 0.8,
      temp: TEMP[g] ?? 0.8,
      fault: ['rain', 'deepheat', 'rise', 'answer'].includes(g) ? Math.min(1, prog * 1.6) : 0,
      rain: g === 'rain' ? Math.min(1, prog * 2) : 0,
    },
  };
};
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 111), id2 = idle(f, 113);
  const pose = {
    hook: { expr: 'shock', L: 'cheek', R: 'point', look: 0.45 },
    novolcano: { expr: 'shock', L: 'up', R: 'point', look: 0.4 },
    name: { expr: 'smile', L: 'hip', R: 'point', look: 0.3 },
    guess: { expr: 'grin', L: 'up', R: 'up', look: 0 },
    upstream: { expr: 'smile', L: 'belly', R: 'point', look: 0.4 },
    springs: { expr: 'worried', L: 'cheek', R: 'point', look: 0.45 },
    hottest: { expr: 'shock', L: 'cheek', R: 'point', look: 0.4 },
    legend: { expr: 'neutral', L: 'cross', R: 'belly', look: 0.3 },
    real: { expr: 'grin', L: 'up', R: 'point', look: 0.35 },
    rain: { expr: 'neutral', L: 'up', R: 'point', look: 0.3 },
    deepheat: { expr: 'worried', L: 'belly', R: 'point', look: 0.4 },
    rise: { expr: 'smile', L: 'up', R: 'point', look: 0.4 },
    answer: { expr: 'grin', L: 'hip', R: 'point', look: 0.35 },
    respect: { expr: 'smile', L: 'belly', R: 'belly', look: 0.3 },
    tomorrow: { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 111, blink: blinkAt(f, 111), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const ppose = (['hook', 'hottest', 'springs'].includes(S.grp))
    ? { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.4 }
    : { expr: 'smile', L: 'hip', R: 'belly', look: -0.4 };
  const oo2 = { seed: 113, blink: blinkAt(f, 113), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1), ...ppose };
  const wide = ['name', 'real', 'rain', 'answer', 'upstream', 'rise'].includes(S.grp);
  const out = [
    { key: 'slead' + JSON.stringify(oo), draw: (p) => T.charL(p, 'shanayLead', oo),
      x: wide ? 385.2 : 385.6, y: 0, z: wide ? 3.8 : 3.4, s: wide ? 0.82 : 0.92, tint: '#fff4e6', ground: 0 },
  ];
  if (!['hook', 'hottest'].includes(S.grp))
    out.push({ key: 'sguide' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'shanayGuide', oo2),
      x: wide ? 394.9 : 394.6, y: 0, z: wide ? 3.6 : 3.1, s: wide ? 0.8 : 0.88, tint: '#ffeedd', ground: 0 });
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const drawCard = (big, small) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(18,44,40,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-250, -140, 500, 280, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 112px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(big, 0, small ? -42 : 6);
  if (small) { g.fillStyle = '#ffffff'; g.font = '700 50px Arial'; g.fillText(small, 0, 78); }
  g.restore(); };
const drawQuestion = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#7a5410'; g.lineWidth = 8;
  g.font = '900 340px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); };
// teaser kuis odd-one-out besok: 3 ikan sama + 1 kepiting beda, tanpa jawaban
const drawOdd = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(16,42,52,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-250, -300, 500, 600, 36); g.fill(); g.stroke();
  const fish = (x, y, col) => { g.save(); g.translate(x, y);
    g.fillStyle = col; g.beginPath(); g.ellipse(0, 0, 78, 42, 0, 0, 7); g.fill();
    g.beginPath(); g.moveTo(-70, 0); g.lineTo(-122, -44); g.lineTo(-122, 44); g.closePath(); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(38, -10, 13, 0, 7); g.fill();
    g.fillStyle = '#1c2a30'; g.beginPath(); g.arc(40, -10, 6, 0, 7); g.fill(); g.restore(); };
  const crab = (x, y) => { g.save(); g.translate(x, y); g.fillStyle = '#e86a1e';
    g.beginPath(); g.ellipse(0, 8, 72, 44, 0, 0, 7); g.fill();
    for (const sd of [-1, 1]) { g.beginPath(); g.arc(sd * 86, -38, 30, 0, 7); g.fill();
      g.strokeStyle = '#e86a1e'; g.lineWidth = 13;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(sd * 58, 26 + i * 8);
        g.lineTo(sd * (104 + i * 10), 58 + i * 14); g.stroke(); } }
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(-22, -26, 12, 0, 7); g.arc(22, -26, 12, 0, 7); g.fill();
    g.fillStyle = '#1c2a30'; g.beginPath(); g.arc(-22, -26, 5, 0, 7); g.arc(22, -26, 5, 0, 7); g.fill(); g.restore(); };
  const bob = Math.sin(phase * 6.28) * 10;
  fish(-118, -150 + bob, '#3ec4b8'); fish(118, -150 - bob, '#3ec4b8');
  fish(-118, 60 - bob, '#3ec4b8'); crab(118, 66 + bob);
  g.fillStyle = '#ffd76a'; g.font = '900 74px Arial'; g.textAlign = 'center';
  g.fillText('ONE IS LYING', 0, 238);
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.grp === 'hook') out.push(FX('card86', drawCard('86°C', 'near boiling'), [390, 3.15, 2.2], 1.05, { alpha: 0.97, order: 7 }));
  if (S.grp === 'novolcano') out.push(FX('card700', drawCard('700 km', 'no volcano'), [390, 3.15, 2.2], 1.05, { alpha: 0.97, order: 7 }));
  if (S.grp === 'guess') out.push(FX('qmark', drawQuestion, [389.4, 3.0, 2.9], 0.8, { alpha: 0.95 }));
  if (S.grp === 'upstream') out.push(FX('card27', drawCard('27°C', 'upstream'), [390, 3.15, 2.2], 1.05, { alpha: 0.97, order: 7 }));
  if (S.grp === 'hottest') out.push(FX('card99', drawCard('99.1°C', 'hottest spring'), [390, 3.15, 2.2], 1.05, { alpha: 0.97, order: 7 }));
  if (S.grp === 'tomorrow') out.push(FX('odd', drawOdd((f % 60) / 60), [390, 2.75, 2.7], 1.2, { alpha: 0.98, order: 7 }));
  return out;
};
