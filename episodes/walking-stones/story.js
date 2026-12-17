// Walking Stones — storyboard 17 Des 2026, tayang 18 Des 02:00 WIB.
// Format MAP JOURNEY + POV WITNESS: kamera menyusuri jejak, tarik mundur ke
// puluhan jejak sejajar, turun ke POV peneliti dengar es retak. Cast peneliti
// lapangan BARU (desertLead/desertPartner), stage playa x=210 di engine/main.js.
// 16 line, 78 dtk, 1 narator Model B. Fakta Norris/PLOS ONE 2014.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 2340, DECK = 0;
const G = [
  ['hook', 'dawn'], ['years', 'day'], ['trails', 'day'], ['guess', 'day'],
  ['gps', 'day'], ['pond', 'dusk'], ['freeze', 'night'], ['crack', 'dawn'],
  ['panels', 'day'], ['wind', 'day'], ['nudge', 'day'], ['slow', 'day'],
  ['sixty', 'day'], ['apart', 'day'], ['window', 'dusk'], ['tomorrow', 'teaser'],
];
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 74, light: 'dawn' },
  { id: 'hook2', grp: 'hook', a: 75, b: 149, light: 'dawn' },
  { id: 'years1', grp: 'years', a: 150, b: 224, light: 'day' },
  { id: 'years2', grp: 'years', a: 225, b: 299, light: 'day' },
  { id: 'trails1', grp: 'trails', a: 300, b: 374, light: 'day' },
  { id: 'trails2', grp: 'trails', a: 375, b: 449, light: 'day' },
  { id: 'guess1', grp: 'guess', a: 450, b: 524, light: 'day' },
  { id: 'guess2', grp: 'guess', a: 525, b: 599, light: 'day' },
  { id: 'gps1', grp: 'gps', a: 600, b: 674, light: 'day' },
  { id: 'gps2', grp: 'gps', a: 675, b: 749, light: 'day' },
  { id: 'pond1', grp: 'pond', a: 750, b: 824, light: 'dusk' },
  { id: 'pond2', grp: 'pond', a: 825, b: 899, light: 'dusk' },
  { id: 'freeze1', grp: 'freeze', a: 900, b: 974, light: 'night' },
  { id: 'freeze2', grp: 'freeze', a: 975, b: 1049, light: 'night' },
  { id: 'crack1', grp: 'crack', a: 1050, b: 1124, light: 'dawn' },
  { id: 'crack2', grp: 'crack', a: 1125, b: 1199, light: 'dawn' },
  { id: 'panels1', grp: 'panels', a: 1200, b: 1274, light: 'day' },
  { id: 'panels2', grp: 'panels', a: 1275, b: 1349, light: 'day' },
  { id: 'wind1', grp: 'wind', a: 1350, b: 1424, light: 'day' },
  { id: 'wind2', grp: 'wind', a: 1425, b: 1499, light: 'day' },
  { id: 'nudge1', grp: 'nudge', a: 1500, b: 1574, light: 'day' },
  { id: 'nudge2', grp: 'nudge', a: 1575, b: 1649, light: 'day' },
  { id: 'slow1', grp: 'slow', a: 1650, b: 1724, light: 'day' },
  { id: 'slow2', grp: 'slow', a: 1725, b: 1799, light: 'day' },
  { id: 'sixty1', grp: 'sixty', a: 1800, b: 1874, light: 'day' },
  { id: 'sixty2', grp: 'sixty', a: 1875, b: 1949, light: 'day' },
  { id: 'apart1', grp: 'apart', a: 1950, b: 2024, light: 'day' },
  { id: 'apart2', grp: 'apart', a: 2025, b: 2099, light: 'day' },
  { id: 'window1', grp: 'window', a: 2100, b: 2174, light: 'dusk' },
  { id: 'window2', grp: 'window', a: 2175, b: 2249, light: 'dusk' },
  { id: 'tomorrow1', grp: 'tomorrow', a: 2250, b: 2324, light: 'teaser' },
  { id: 'tomorrow2', grp: 'tomorrow', a: 2325, b: 2339, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  dawn:   { az: 75, el: 13, sky: '#a8b4c4', ground: '#8a6c4c', hemi: 0.82, sun: '#ffc490', sunI: 1.5, fog: '#c9b498', fogNear: 26, fogFar: 220, skyTop: '#4a6e96', skyHor: '#f0c9a0', sunDisc: '#ffd9a8', sunSize: 0.004, sat: 0.98, gain: '#f6e8d8', waterDeep: '#2e4a66', waterShal: '#7fa4bc', glint: '#ffd9a8', vig: 0.22, shadowExt: 20 },
  day:    { az: 95, el: 46, sky: '#d4e6f0', ground: '#a8845c', hemi: 1.08, sun: '#fff0d0', sunI: 2.1, fog: '#d8c8ac', fogNear: 34, fogFar: 280, skyTop: '#4a9ed8', skyHor: '#dcecf2', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.05, gain: '#ffffff', waterDeep: '#14406e', waterShal: '#4a9ec4', glint: '#ffffff', vig: 0.12, shadowExt: 22 },
  dusk:   { az: 262, el: 11, sky: '#7a6a7e', ground: '#6e563e', hemi: 0.66, sun: '#ff9a5e', sunI: 1.25, fog: '#a88a76', fogNear: 24, fogFar: 200, skyTop: '#33456e', skyHor: '#f09a68', sunDisc: '#ffb98a', sunSize: 0.0018, sat: 1.0, gain: '#ffe2cc', waterDeep: '#1a3a5e', waterShal: '#5a7a9e', glint: '#ffb98a', vig: 0.26, shadowExt: 20 },
  night:  { az: 250, el: 34, sky: '#3a4c66', ground: '#4c3e30', hemi: 0.5, sun: '#a8c4e4', sunI: 0.8, fog: '#2a3648', fogNear: 20, fogFar: 170, skyTop: '#0e1c34', skyHor: '#36486a', sunDisc: '#e8eef4', sunSize: 0.003, sat: 0.92, gain: '#dfe8f2', waterDeep: '#0e2c4e', waterShal: '#2a5a84', glint: '#cfe2f2', vig: 0.3, shadowExt: 20 },
  teaser: { az: 90, el: 44, sky: '#ffe0b8', ground: '#8a6c4c', hemi: 1.02, sun: '#ffd9a0', sunI: 2.0, fog: '#d8c8ac', fogNear: 26, fogFar: 200, skyTop: '#2a6e8e', skyHor: '#f2ddba', sunDisc: '#fff3d0', sunSize: 0.003, sat: 1.1, gain: '#fff2dd', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.18, shadowExt: 18 },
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
// kamera per grp di sekitar x=210; map journey: hook rendah menyusuri jejak,
// years/sixty/apart tinggi lebar (puluhan jejak), crack/panels POV rendah.
const CAMS = {
  hook:     [[208.6, 1.1, 8.6], [210.1, 0.45, 0.5], 54],
  years:    [[210.0, 13.5, 17.5], [210.0, 0.2, -9.0], 58],
  trails:   [[206.2, 3.4, 9.5], [211.5, 0.4, -6.0], 56],
  guess:    [[207.6, 1.9, 7.8], [209.8, 1.1, 0.8], 52],
  gps:      [[207.4, 2.2, 7.2], [209.6, 0.9, -0.5], 52],
  pond:     [[210.0, 6.5, 14.5], [210.0, 0.3, -7.0], 57],
  freeze:   [[208.2, 2.6, 9.0], [210.4, 0.6, -3.0], 54],
  crack:    [[208.4, 1.35, 6.4], [210.2, 0.5, 0.8], 52],
  panels:   [[206.8, 3.8, 10.5], [211.0, 0.4, -4.0], 56],
  wind:     [[213.4, 2.6, 9.0], [209.6, 0.8, -1.0], 54],
  nudge:    [[208.0, 1.5, 6.8], [210.1, 0.5, 0.2], 52],
  slow:     [[211.8, 1.7, 7.4], [209.9, 0.5, -0.6], 52],
  sixty:    [[210.0, 11.0, 16.0], [210.0, 0.2, -8.0], 58],
  apart:    [[204.5, 8.0, 15.5], [211.5, 0.2, -8.5], 58],
  window:   [[207.8, 2.1, 8.4], [210.0, 0.9, -0.5], 53],
  tomorrow: [[210.0, 3.2, 11.5], [210.0, 1.4, -1.0], 55],
};
const SUBV = [[0, 0, 0, 0], [0.5, 0.45, -0.7, -3], [-0.5, 0.35, -0.8, -4]];
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    const i = parseInt(S.id.slice(S.grp.length)) - 1;
    const v = SUBV[i % SUBV.length];
    const p0 = [pos[0] + v[0], pos[1] + v[1], pos[2] + v[2]];
    const lk = [look[0] + v[0] * 0.5, look[1] + v[1] * 0.4, look[2]];
    // hook: kamera meluncur maju menyusuri jejak hero (map journey pembuka)
    const dz = S.grp === 'hook' ? -2.6 : -0.4;
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + (p0[0] < 210 ? 0.3 : -0.3), p0[1] - 0.12, p0[2] + dz], look: lk, fov: fov + v[3] - 2 },
    ], ff, {});
  }, { glide: 16, rollAmp: 0.5 });
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [210, 0.8, 0]), cinf: 1.6, near: 0.8 }; };
// progres dunia: pond muncul l06, es l07, retak l08, panel+push l09-l14
// (push 0 di l09 -> 1 di akhir l14, batu hero jalan 4,5 m di layar).
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = grpProg(f, g);
  const order = G.map(([x]) => x), gi = order.indexOf(g);
  const ramp = (from, to) => {
    if (gi < from) return 0; if (gi > to) return 1;
    if (from === to) return prog;
    return Math.min(1, Math.max(0, (gi - from + prog) / (to - from + 1)));
  };
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
    playa: {
      pond: ramp(5, 5) * (gi >= 8 ? Math.max(0.25, 1 - ramp(8, 10) * 0.75) : 1),
      ice: gi < 6 ? 0 : gi === 6 ? prog : gi <= 8 ? 1 : Math.max(0, 1 - ramp(9, 12)),
      push: ramp(8, 13),
      gps: gi >= 4,
    },
  };
};
// ---------- aktor: peneliti lapangan (cast beda total) ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 83), id2 = idle(f, 89);
  const pose = {
    hook:     { expr: 'shock', L: 'cheek', R: 'point', look: 0.45 },
    years:    { expr: 'neutral', L: 'hip', R: 'point', look: 0.3 },
    trails:   { expr: 'worried', L: 'belly', R: 'point', look: 0.4 },
    guess:    { expr: 'grin', L: 'up', R: 'up', look: 0 },
    gps:      { expr: 'smile', L: 'belly', R: 'point', look: 0.45 },
    pond:     { expr: 'smile', L: 'hip', R: 'point', look: 0.35 },
    freeze:   { expr: 'neutral', L: 'cross', R: 'cross', look: 0.3 },
    crack:    { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.4 },
    panels:   { expr: 'shock', L: 'point', R: 'point', look: 0.4 },
    wind:     { expr: 'smile', L: 'up', R: 'point', look: 0.3 },
    nudge:    { expr: 'shock', L: 'cheek', R: 'point', look: 0.45 },
    slow:     { expr: 'smile', L: 'belly', R: 'belly', look: 0.3 },
    sixty:    { expr: 'grin', L: 'up', R: 'up', look: 0.2 },
    apart:    { expr: 'shock', L: 'point', R: 'up', look: 0.3 },
    window:   { expr: 'smile', L: 'belly', R: 'point', look: 0.35 },
    tomorrow: { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 83, blink: blinkAt(f, 83), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const ppose = (S.grp === 'crack' || S.grp === 'panels' || S.grp === 'sixty')
    ? { expr: 'shock', L: 'cheek', R: 'point', look: -0.4 }
    : { expr: 'smile', L: 'hip', R: 'belly', look: -0.4 };
  const oo2 = { seed: 89, blink: blinkAt(f, 89), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1), ...ppose };
  const wide = ['years', 'sixty', 'apart', 'pond'].includes(S.grp);
  const leadX = S.grp === 'hook' ? 211.9 : wide ? 206.4 : 208.7;
  const out = [
    { key: 'dlead' + JSON.stringify(oo), draw: (p) => T.charL(p, 'desertLead', oo),
      x: leadX, y: 0, z: wide ? 3.4 : 2.7, s: wide ? 0.85 : 0.95, tint: '#fff2e2', ground: 0 },
  ];
  if (!['hook', 'crack', 'nudge'].includes(S.grp))
    out.push({ key: 'dpart' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'desertPartner', oo2),
      x: wide ? 213.8 : 211.5, y: 0, z: wide ? 3.2 : 2.4, s: wide ? 0.82 : 0.9, tint: '#ffeedd', ground: 0 });
  return out;
};
// ---------- fx: kartu angka anchor, ?, debu angin, teaser spot-the-difference ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const drawCard = (big, small) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(46,32,20,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-240, -140, 480, 280, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 118px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(big, 0, small ? -42 : 6);
  if (small) { g.fillStyle = '#ffffff'; g.font = '700 52px Arial'; g.fillText(small, 0, 78); }
  g.restore(); };
const drawQuestion = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#7a5410'; g.lineWidth = 8;
  g.font = '900 340px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); };
const drawDust = (phase) => (p) => { const g = p.g; g.save();
  for (let i = 0; i < 34; i++) {
    const x = ((i * 173 + phase * 420) % 600);
    const y = 100 + ((i * 211 + Math.sin(phase * 6 + i) * 36) % 760);
    const r = 3 + (i % 4) * 3;
    g.fillStyle = i % 3 ? 'rgba(240,220,180,0.8)' : 'rgba(255,240,210,0.65)';
    g.beginPath(); g.ellipse(x, y, r * 2.6, r * 0.7, 0, 0, 7); g.fill();
  }
  g.restore(); };
// teaser kuis besok: dua panel titik, satu titik beda warna (spot the difference)
const drawSpot = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(20,60,66,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-250, -300, 500, 600, 36); g.fill(); g.stroke();
  const cols = ['#e86a1e', '#146b6e', '#f2c230', '#e86a92', '#3dba6b', '#c23a2a'];
  for (let panel = 0; panel < 2; panel++) {
    const y0 = panel ? 40 : -260;
    for (let i = 0; i < 12; i++) {
      const x = -165 + (i % 4) * 110, y = y0 + Math.floor(i / 4) * 95;
      let col = cols[i % 6];
      if (panel === 1 && i === 6) col = '#7a3a8e'; // satu yang berubah
      g.fillStyle = col; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke();
    }
    if (panel === 0) { g.strokeStyle = '#ffd76a'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(-210, 0); g.lineTo(210, 0); g.stroke(); }
  }
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  out.push(FX('dust' + q((f % 90) / 90, 2), drawDust((f % 90) / 90), [210, 0.9, 2.6], 1.5, { alpha: 0.16, order: 5 }));
  const cards = {
    years: ['70', 'YEARS OF TRACKS'], gps: ['15', 'GPS STONES'],
    pond: ['7 cm', 'OF WATER'], freeze: ['3–6 mm', 'WINDOWPANE ICE'],
    wind: ['10 mph', 'BARELY A BREEZE'], nudge: ['2–5', 'METRES / MINUTE'],
    sixty: ['60+', 'STONES MOVED'],
  };
  if (cards[S.grp]) out.push(FX('card' + S.grp, drawCard(...cards[S.grp]), [210, 3.35, 2.9], 1.0, { alpha: 0.97, order: 7 }));
  if (S.grp === 'guess') out.push(FX('qmark', drawQuestion, [210, 3.4, 2.9], 0.95, { alpha: 0.95 }));
  if (S.grp === 'tomorrow') out.push(FX('spot', drawSpot(0), [210, 2.75, 2.7], 1.2, { alpha: 0.98, order: 7 }));
  return out;
};
