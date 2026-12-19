// Ringing Rocks — storyboard 19 Des 2026, tayang 20 Des 02:00 WIB.
// Format SOUND MYSTERY: dengar dering dulu, tebak, baru penjelasan.
// Cast ranger Pennsylvania BARU (rangerLead/visitorTeen), stage ringing x=330.
// 15 line, 80 dtk, 1 narator Model B. Fakta PA Geological Survey/Acentech.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 2400, DECK = 0;
const G = [
  ['hook','day'],['tap','day'],['why','day'],['guess','day'],['park','day'],
  ['survey','day'],['third','day'],['magma','dusk'],['tear','dusk'],['frost','dawn'],
  ['weather','day'],['tension','day'],['perched','day'],['stress','dusk'],['tomorrow','teaser'],
];
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 79, light: 'day' },
  { id: 'hook2', grp: 'hook', a: 80, b: 159, light: 'day' },
  { id: 'tap1', grp: 'tap', a: 160, b: 239, light: 'day' },
  { id: 'tap2', grp: 'tap', a: 240, b: 319, light: 'day' },
  { id: 'why1', grp: 'why', a: 320, b: 399, light: 'day' },
  { id: 'why2', grp: 'why', a: 400, b: 479, light: 'day' },
  { id: 'guess1', grp: 'guess', a: 480, b: 559, light: 'day' },
  { id: 'guess2', grp: 'guess', a: 560, b: 639, light: 'day' },
  { id: 'park1', grp: 'park', a: 640, b: 719, light: 'day' },
  { id: 'park2', grp: 'park', a: 720, b: 799, light: 'day' },
  { id: 'survey1', grp: 'survey', a: 800, b: 879, light: 'day' },
  { id: 'survey2', grp: 'survey', a: 880, b: 959, light: 'day' },
  { id: 'third1', grp: 'third', a: 960, b: 1039, light: 'day' },
  { id: 'third2', grp: 'third', a: 1040, b: 1119, light: 'day' },
  { id: 'magma1', grp: 'magma', a: 1120, b: 1199, light: 'dusk' },
  { id: 'magma2', grp: 'magma', a: 1200, b: 1279, light: 'dusk' },
  { id: 'tear1', grp: 'tear', a: 1280, b: 1359, light: 'dusk' },
  { id: 'tear2', grp: 'tear', a: 1360, b: 1439, light: 'dusk' },
  { id: 'frost1', grp: 'frost', a: 1440, b: 1519, light: 'dawn' },
  { id: 'frost2', grp: 'frost', a: 1520, b: 1599, light: 'dawn' },
  { id: 'weather1', grp: 'weather', a: 1600, b: 1679, light: 'day' },
  { id: 'weather2', grp: 'weather', a: 1680, b: 1759, light: 'day' },
  { id: 'tension1', grp: 'tension', a: 1760, b: 1839, light: 'day' },
  { id: 'tension2', grp: 'tension', a: 1840, b: 1919, light: 'day' },
  { id: 'perched1', grp: 'perched', a: 1920, b: 1999, light: 'day' },
  { id: 'perched2', grp: 'perched', a: 2000, b: 2079, light: 'day' },
  { id: 'stress1', grp: 'stress', a: 2080, b: 2159, light: 'dusk' },
  { id: 'stress2', grp: 'stress', a: 2160, b: 2239, light: 'dusk' },
  { id: 'tomorrow1', grp: 'tomorrow', a: 2240, b: 2319, light: 'teaser' },
  { id: 'tomorrow2', grp: 'tomorrow', a: 2320, b: 2399, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  dawn:   { az: 75, el: 14, sky: '#b8c8d4', ground: '#4e5a42', hemi: 0.85, sun: '#ffd0a0', sunI: 1.6, fog: '#c4cdb4', fogNear: 26, fogFar: 220, skyTop: '#5a84a8', skyHor: '#f0d4ac', sunDisc: '#ffd9a8', sunSize: 0.004, sat: 1.0, gain: '#f6ecd8', waterDeep: '#2e4a66', waterShal: '#7fa4bc', glint: '#ffd9a8', vig: 0.2, shadowExt: 20 },
  day:    { az: 95, el: 48, sky: '#d8ecf4', ground: '#55663f', hemi: 1.1, sun: '#fff2d4', sunI: 2.15, fog: '#cfdcbc', fogNear: 34, fogFar: 280, skyTop: '#4a9ed8', skyHor: '#e2f0e8', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.06, gain: '#ffffff', waterDeep: '#14406e', waterShal: '#4a9ec4', glint: '#ffffff', vig: 0.12, shadowExt: 22 },
  dusk:   { az: 262, el: 12, sky: '#8a7a8e', ground: '#4a4a36', hemi: 0.68, sun: '#ffa068', sunI: 1.3, fog: '#b49a84', fogNear: 24, fogFar: 200, skyTop: '#3a4a72', skyHor: '#f2a068', sunDisc: '#ffb98a', sunSize: 0.0018, sat: 1.02, gain: '#ffe6cc', waterDeep: '#1a3a5e', waterShal: '#5a7a9e', glint: '#ffb98a', vig: 0.25, shadowExt: 20 },
  teaser: { az: 90, el: 44, sky: '#ffe0b8', ground: '#55663f', hemi: 1.02, sun: '#ffd9a0', sunI: 2.0, fog: '#cfdcbc', fogNear: 26, fogFar: 200, skyTop: '#2a6e8e', skyHor: '#f2ddba', sunDisc: '#fff3d0', sunSize: 0.003, sat: 1.1, gain: '#fff2dd', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.18, shadowExt: 18 },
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
  hook:     [[328.4, 1.5, 8.2], [330.1, 0.9, 0.2], 53],
  tap:      [[327.6, 1.9, 7.6], [330.0, 0.9, 0.0], 52],
  why:      [[332.4, 2.2, 7.8], [330.0, 0.9, -0.4], 52],
  guess:    [[327.8, 2.0, 7.8], [329.9, 1.1, 0.4], 52],
  park:     [[330.0, 11.5, 16.5], [330.0, 0.2, -8.0], 58],
  survey:   [[325.8, 4.2, 10.5], [330.5, 0.5, -4.0], 56],
  third:    [[330.0, 8.5, 14.5], [330.0, 0.3, -7.0], 57],
  magma:    [[327.8, 2.4, 8.6], [330.2, 0.6, -1.0], 54],
  tear:     [[324.8, 6.5, 13.5], [330.5, 0.4, -6.0], 57],
  frost:    [[332.2, 2.6, 8.8], [329.8, 0.7, -0.6], 54],
  weather:  [[328.2, 1.8, 7.4], [330.1, 0.9, 0.0], 52],
  tension:  [[331.6, 1.7, 7.2], [330.0, 0.9, 0.0], 52],
  perched:  [[326.6, 3.6, 10.0], [330.4, 0.6, -3.0], 55],
  stress:   [[328.0, 2.0, 8.4], [330.0, 1.0, 0.2], 53],
  tomorrow: [[330.0, 3.2, 11.5], [330.0, 1.4, -1.0], 55],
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
      { f: S.b, pos: [p0[0] + (p0[0] < 330 ? 0.3 : -0.3), p0[1] - 0.12, p0[2] - 0.5], look: lk, fov: fov + v[3] - 2 },
    ], ff, {});
  }, { glide: 16, rollAmp: 0.5 });
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [330, 0.9, 0]), cinf: 1.6, near: 0.8 }; };
// ring pulse: dering visual di hook/tap/tension/stress (gelombang mengembang)
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = grpProg(f, g);
  const order = G.map(([x]) => x), gi = order.indexOf(g);
  const pulse = (['hook','tap','why','tension','perched','stress'].includes(g))
    ? (prog * 2) % 1 : 0;
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
    ringing: {
      ring: pulse,
      survey: gi >= 5 && gi <= 6,
      magma: (g === 'magma' || g === 'tear') ? prog : 0,
      frost: g === 'frost' ? prog : 0,
      tension: gi >= 10 ? 1 : 0,
    },
  };
};
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 101), id2 = idle(f, 103);
  const pose = {
    hook: { expr: 'shock', L: 'cheek', R: 'point', look: 0.45 },
    tap: { expr: 'grin', L: 'hip', R: 'point', look: 0.4 },
    why: { expr: 'worried', L: 'belly', R: 'point', look: 0.4 },
    guess: { expr: 'grin', L: 'up', R: 'up', look: 0 },
    park: { expr: 'smile', L: 'hip', R: 'point', look: 0.3 },
    survey: { expr: 'smile', L: 'belly', R: 'point', look: 0.4 },
    third: { expr: 'shock', L: 'cheek', R: 'point', look: 0.35 },
    magma: { expr: 'neutral', L: 'cross', R: 'point', look: 0.4 },
    tear: { expr: 'shock', L: 'up', R: 'point', look: 0.3 },
    frost: { expr: 'neutral', L: 'cross', R: 'cross', look: 0.35 },
    weather: { expr: 'smile', L: 'hip', R: 'point', look: 0.4 },
    tension: { expr: 'grin', L: 'cheek', R: 'point', look: 0.4 },
    perched: { expr: 'smile', L: 'up', R: 'point', look: 0.3 },
    stress: { expr: 'smile', L: 'belly', R: 'point', look: 0.35 },
    tomorrow: { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 101, blink: blinkAt(f, 101), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const ppose = (['hook','third','tear'].includes(S.grp))
    ? { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.4 }
    : { expr: 'smile', L: 'hip', R: 'belly', look: -0.4 };
  const oo2 = { seed: 103, blink: blinkAt(f, 103), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1), ...ppose };
  const wide = ['park','third','tear','survey','perched'].includes(S.grp);
  const out = [
    { key: 'rlead' + JSON.stringify(oo), draw: (p) => T.charL(p, 'rangerLead', oo),
      x: wide ? 326.6 : 328.6, y: 0, z: wide ? 3.4 : 2.7, s: wide ? 0.85 : 0.95, tint: '#fff2e2', ground: 0 },
  ];
  if (!['hook','tension'].includes(S.grp))
    out.push({ key: 'vteen' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'visitorTeen', oo2),
      x: wide ? 333.6 : 331.6, y: 0, z: wide ? 3.2 : 2.4, s: wide ? 0.82 : 0.9, tint: '#ffeedd', ground: 0 });
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const drawCard = (big, small) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(24,38,28,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-240, -140, 480, 280, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 118px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(big, 0, small ? -42 : 6);
  if (small) { g.fillStyle = '#ffffff'; g.font = '700 52px Arial'; g.fillText(small, 0, 78); }
  g.restore(); };
const drawQuestion = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#7a5410'; g.lineWidth = 8;
  g.font = '900 340px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); };
// teaser kuis count-it besok: titik-titik melintas cepat
const drawCount = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(20,40,66,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-250, -300, 500, 600, 36); g.fill(); g.stroke();
  const cols = ['#e86a1e', '#146b6e', '#f2c230', '#e86a92', '#3dba6b', '#c23a2a'];
  for (let i = 0; i < 18; i++) {
    const x = -200 + ((i * 137 + phase * 900) % 400);
    const y = -240 + (i % 6) * 95 + Math.sin(phase * 9 + i) * 18;
    g.fillStyle = cols[i % 6]; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.stroke();
  }
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.grp === 'guess') out.push(FX('qmark', drawQuestion, [329.2, 2.95, 2.9], 0.8, { alpha: 0.95 }));
  if (S.grp === 'third') out.push(FX('card13', drawCard('1 in 3', '167 of 534 rang'), [330, 3.1, 2.2], 1.05, { alpha: 0.97, order: 7 }));
  if (S.grp === 'magma') out.push(FX('card200', drawCard('200M', 'years ago'), [330, 3.1, 2.2], 1.05, { alpha: 0.97, order: 7 }));
  if (S.grp === 'tomorrow') out.push(FX('count', drawCount((f % 60) / 60), [330, 2.75, 2.7], 1.2, { alpha: 0.98, order: 7 }));
  return out;
};
