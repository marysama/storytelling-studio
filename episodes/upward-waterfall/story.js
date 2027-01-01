// Upward waterfall (Kinder Downfall) — desain L lama 2.5D, tayang target
// 31 Des 2026 02:00 WIB. Fenomena 45 dtk (42-48), frame 0 = thumbnail
// (kolom air naik melewati tepi tebing + "FALLING UP?!"), taruhan komentar
// A/B/C detik 3-8, reveal updraft di tengah (detik 20-27), kontras musim
// panas trickle, loop balik frame 0 persis. Cast BARU pendaki Peak
// District (hikerLead beanie mustard + jaket merah bata + ransel teal /
// hikerPartner flat cap + jaket teal + syal krem + ransel oranye), stage
// falls x=510: plateau peat + heather ungu + tebing gritstone berlapis.
// Fakta jujur (riset 25 Des): reverse waterfall, angin barat >75 km/jam
// menghantam muka tebing 30 m Kinder Downfall, updraft memecah aliran
// jadi tetesan dan mendorongnya balik ke atas tepi; gravitasi tidak
// rusak; semburan terlihat dari beberapa mil; musim panas cuma trickle.
// Voice dikerjakan paralel: TOTAL 1440 (48 dtk) mengikuti
// config.duration_frames voice side — bila berubah lagi, skala a/b tiap
// shot proporsional (grup & urutan beat jangan diubah), lalu sesuaikan
// angka frame loop di camAt (1280 = awal grup loop).
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 1440, DECK = 0;
const G = [
  ['hook','storm'],['pick','storm'],['wide','storm'],['wind','storm'],
  ['reveal','storm'],['spray','storm'],['summer','summer'],['loop','storm'],
];
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 47, light: 'storm' },
  { id: 'hook2', grp: 'hook', a: 48, b: 95, light: 'storm' },
  { id: 'pick1', grp: 'pick', a: 96, b: 175, light: 'storm' },
  { id: 'pick2', grp: 'pick', a: 176, b: 255, light: 'storm' },
  { id: 'wide1', grp: 'wide', a: 256, b: 351, light: 'storm' },
  { id: 'wide2', grp: 'wide', a: 352, b: 447, light: 'storm' },
  { id: 'wind1', grp: 'wind', a: 448, b: 543, light: 'storm' },
  { id: 'wind2', grp: 'wind', a: 544, b: 639, light: 'storm' },
  { id: 'reveal1', grp: 'reveal', a: 640, b: 751, light: 'storm' },
  { id: 'reveal2', grp: 'reveal', a: 752, b: 863, light: 'storm' },
  { id: 'spray1', grp: 'spray', a: 864, b: 975, light: 'storm' },
  { id: 'spray2', grp: 'spray', a: 976, b: 1087, light: 'storm' },
  { id: 'summer1', grp: 'summer', a: 1088, b: 1183, light: 'summer' },
  { id: 'summer2', grp: 'summer', a: 1184, b: 1279, light: 'summer' },
  { id: 'loop1', grp: 'loop', a: 1280, b: 1359, light: 'storm' },
  { id: 'loop2', grp: 'loop', a: 1360, b: 1439, light: 'storm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  // hari badai Peak District: langit abu-biru, heather ungu tetap jenuh,
  // kolom air putih menyala lawan tebing gritstone gelap.
  storm:  { az: 100, el: 44, sky: '#c8d4e2', ground: '#5e5648', hemi: 1.02, sun: '#e8eef4', sunI: 1.7, fog: '#b8c4d2', fogNear: 34, fogFar: 260, skyTop: '#5a7494', skyHor: '#c2cedd', sunDisc: '#eef2f6', sunSize: 0, sat: 1.12, gain: '#ffffff', waterDeep: '#2f6f8f', waterShal: '#5fa8bf', glint: '#e9f6ff', vig: 0.16, shadowExt: 22 },
  // kontras musim panas: langit biru cerah, moorland hijau-emas, trickle.
  summer: { az: 95, el: 56, sky: '#e2f0f8', ground: '#7a7a52', hemi: 1.18, sun: '#fff2d4', sunI: 2.3, fog: '#dceaf2', fogNear: 40, fogFar: 300, skyTop: '#3a8ac2', skyHor: '#e8f2e2', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.12, gain: '#ffffff', waterDeep: '#2f6f8f', waterShal: '#5fa8bf', glint: '#ffd9a0', vig: 0.12, shadowExt: 22 },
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
// Kamera: hook/loop PERSIS sama (loop balik frame 0), kolom air hero di
// tengah tidak pernah tertutup cast (cast pojok bawah lembah, kecil).
// wide = aerial plateau sungai->tepi, wind = samping panah updraft
// terbaca, reveal = close tepi, spray = zoom out skala manusia kecil.
const CAMS = {
  hook:   [[510.0, 3.3, 10.6], [510.0, 3.9, -2.0], 55],
  pick:   [[510.0, 3.5, 11.6], [510.0, 3.8, -2.0], 56],
  wide:   [[510.0, 10.5, 9.5], [510.0, 3.9, -9.0], 58],
  wind:   [[505.6, 3.1, 11.2], [510.2, 3.6, -2.0], 55],
  reveal: [[511.6, 4.7, 8.6], [510.0, 4.7, -2.0], 52],
  spray:  [[510.0, 5.6, 19.5], [510.0, 4.1, -4.0], 56],
  summer: [[507.8, 5.8, 12.5], [510.0, 3.7, -2.5], 55],
  loop:   [[510.0, 3.3, 10.6], [510.0, 3.9, -2.0], 55],
};
const SUBV = [[0, 0, 0, 0], [0.5, 0.4, -0.7, -3], [-0.5, 0.3, -0.8, -4]];
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    const i = S.grp === 'loop' ? 0 : parseInt(S.id.slice(S.grp.length)) - 1;
    const v = SUBV[i % SUBV.length];
    const p0 = [pos[0] + v[0], pos[1] + v[1], pos[2] + v[2]];
    const lk = [look[0] + v[0] * 0.5, look[1] + v[1] * 0.4, look[2]];
    const drift = S.grp === 'loop' ? [0, 0, 0, 0]
      : [(p0[0] < 510 ? 0.3 : -0.3), -0.12, -0.5, -2];
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + drift[0], p0[1] + drift[1], p0[2] + drift[2]], look: lk, fov: fov + v[3] + drift[3] },
    ], ff, { creep: S.grp === 'loop' ? 0 : 0.0012 });
  }, { glide: 16, rollAmp: 0.5 });
  if (shotAt(f).grp === 'loop') c.roll = (c.roll || 0) * Math.max(0, 1 - (f - 1280) / 16);
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f);
  return { focus: dist(C.pos, [510, 4.2, -1.5]), cinf: 1.6, near: 0.8 }; };
// worldAt falls: flow volume air, wind updraft, spray awan semburan,
// arrows panah updraft, cloud awan badai. Hook/pick/loop identik (loop
// mulus), wind naik bertahap di grup wind, reveal penuh, summer trickle
// tanpa angin/awan (air jatuh normal kurus).
const FALLS = {
  hook:   { flow: 1, wind: 1, spray: 0.75, arrows: 0, cloud: 1 },
  pick:   { flow: 1, wind: 1, spray: 0.75, arrows: 0, cloud: 1 },
  wide:   { flow: 1, wind: 0.45, spray: 0.4, arrows: 0, cloud: 1 },
  spray:  { flow: 1, wind: 1, spray: 1, arrows: 0, cloud: 1 },
  summer: { flow: 0.16, wind: 0, spray: 0, arrows: 0, cloud: 0 },
  loop:   { flow: 1, wind: 1, spray: 0.75, arrows: 0, cloud: 1 },
};
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = grpProg(f, g);
  const falls = g === 'wind'
    ? { flow: 1, wind: 0.35 + prog * 0.65, spray: 0.3 + prog * 0.5, arrows: Math.min(1, prog * 1.6), cloud: 1 }
    : g === 'reveal'
      ? { flow: 1, wind: 1, spray: 0.7 + prog * 0.3, arrows: Math.max(0, 1 - prog * 1.8), cloud: 1 }
      : { ...(FALLS[g] || FALLS.hook) };
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
    shanay: false, oddone: false, natron: false, storm: false, falls,
  };
};
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 149), id2 = idle(f, 151);
  const pose = {
    hook:   { expr: 'shock', L: 'cheek', R: 'point', look: -0.4 },
    pick:   { expr: 'grin', L: 'up', R: 'up', look: 0 },
    wide:   { expr: 'smile', L: 'hip', R: 'point', look: 0.3 },
    wind:   { expr: 'worried', L: 'cheek', R: 'point', look: 0.4 },
    reveal: { expr: 'shock', L: 'up', R: 'point', look: -0.4 },
    spray:  { expr: 'grin', L: 'up', R: 'up', look: 0.2 },
    summer: { expr: 'smile', L: 'hip', R: 'belly', look: 0.3 },
    loop:   { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 149, blink: blinkAt(f, 149), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const ppose = (['hook', 'wind', 'reveal'].includes(S.grp))
    ? { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.4 }
    : { expr: 'smile', L: 'hip', R: 'belly', look: -0.4 };
  const oo2 = { seed: 151, blink: blinkAt(f, 151), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1), ...ppose };
  // Cast pojok bawah lembah, kolom air tengah tidak pernah tertutup.
  // hook/loop: lead kanan saja (komposisi frame 0 bersih); spray: dua
  // cast kecil (skala manusia vs awan semburan).
  const spot = {
    hook:   { lead: [511.2, 4.6, 0.78] },
    pick:   { lead: [508.9, 4.8, 0.8], partner: [511.1, 4.5, 0.76] },
    wide:   { lead: [508.8, 3.4, 0.72], partner: [511.2, 3.2, 0.68] },
    wind:   { lead: [508.4, 4.8, 0.8], partner: [511.2, 4.5, 0.76] },
    reveal: { lead: [508.7, 4.7, 0.74] },
    spray:  { lead: [507.7, 5.0, 0.72], partner: [512.3, 4.7, 0.68] },
    summer: { lead: [509.0, 3.7, 0.78], partner: [511.3, 3.5, 0.74] },
    loop:   { lead: [511.2, 4.6, 0.78] },
  }[S.grp];
  const out = [
    { key: 'flead' + JSON.stringify(oo), draw: (p) => T.charL(p, 'hikerLead', oo),
      x: spot.lead[0], y: 0, z: spot.lead[1], s: spot.lead[2], tint: '#fff4e6', ground: 0 },
  ];
  if (spot.partner)
    out.push({ key: 'fpartner' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'hikerPartner', oo2),
      x: spot.partner[0], y: 0, z: spot.partner[1], s: spot.partner[2], tint: '#ffeedd', ground: 0 });
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
// Kartu fakta tema moorland: slate gelap + garis kuning (pola natron).
const drawCard = (big, small, bigPx = 112) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(24,34,46,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-260, -140, 520, 280, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = `900 ${bigPx}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(big, 0, small ? -42 : 6);
  if (small) { g.fillStyle = '#ffffff'; g.font = `700 ${small.length > 18 ? 37 : 48}px Arial`; g.fillText(small, 0, 80); }
  g.restore(); };
// FRAME 0 / thumbnail: teks maks 3 kata, sebesar mungkin, outline gelap
// supaya terbaca di atas langit/tebing. Loop posisi/skala sama persis.
const drawHookText = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 128px Arial';
  g.strokeStyle = '#16222e'; g.lineWidth = 22;
  g.strokeText('FALLING', 0, -78); g.fillStyle = '#ffffff'; g.fillText('FALLING', 0, -78);
  g.font = '900 190px Arial';
  g.strokeText('UP?!', 0, 82); g.fillStyle = '#ffd76a'; g.fillText('UP?!', 0, 82);
  g.restore(); };
// Taruhan komentar detik 3-8: A/B/C besar + PICK ONE (prompt di video).
const drawPick = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(24,34,46,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-265, -320, 530, 640, 38); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd76a'; g.font = '900 84px Arial'; g.fillText('PICK ONE', 0, -238);
  const rows = [['A', 'GRAVITY GLITCH', '#b8a8d8'], ['B', 'THE WIND', '#a8d4ec'], ['C', 'CAMERA TRICK', '#f2c48a']];
  rows.forEach(([letter, word, col], i) => {
    const y = -108 + i * 148;
    g.fillStyle = col; g.beginPath(); g.roundRect(-225, y - 58, 450, 116, 26); g.fill();
    g.fillStyle = '#16222e'; g.font = '900 72px Arial'; g.textAlign = 'left';
    g.fillText(letter, -196, y + 4);
    g.textAlign = 'center'; g.font = `900 ${word.length > 10 ? 43 : 64}px Arial`;
    g.fillText(word, 58, y + 4);
  });
  g.restore(); };
// Lokasi sebagai caption kecil + kartu tinggi tebing.
const drawWide = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(22,34,46,0.85)';
  g.beginPath(); g.roundRect(-268, -268, 536, 84, 42); g.fill();
  g.fillStyle = '#ffffff'; g.font = '800 36px Arial';
  g.fillText('KINDER DOWNFALL, ENGLAND', 0, -224);
  g.fillStyle = 'rgba(24,34,46,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-230, -130, 460, 260, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 124px Arial'; g.fillText('30 m', 0, -28);
  g.fillStyle = '#ffffff'; g.font = '700 46px Arial'; g.fillText('moorland cliff', 0, 74);
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.grp === 'hook') out.push(FX('hooktext', drawHookText, [510, 5.1, 3.2], 1.7, { alpha: 0.99, order: 7 }));
  if (S.grp === 'pick') out.push(FX('pick', drawPick, [510, 2.6, 3.0], 1.45, { alpha: 0.98, order: 7 }));
  if (S.grp === 'wide') out.push(FX('wide', drawWide, [510, 3.2, 1.2], 1.2, { alpha: 0.97, order: 7 }));
  if (S.grp === 'wind') out.push(FX('cardwind', drawCard('75+ KM/H', 'west wind', 96), [510.8, 6.0, 2.2], 1.15, { alpha: 0.97, order: 7 }));
  if (S.grp === 'reveal') out.push(FX('cardup', drawCard('UPDRAFT', 'nowhere else to go', 104), [510.6, 5.9, 2.0], 1.1, { alpha: 0.97, order: 7 }));
  if (S.grp === 'spray') out.push(FX('cardmiles', drawCard('MILES', 'spray seen from miles away', 128), [510, 7.6, 3.0], 1.3, { alpha: 0.97, order: 7 }));
  if (S.grp === 'summer') out.push(FX('cardsummer', drawCard('SUMMER', 'barely a trickle', 112), [510.8, 6.1, 2.2], 1.15, { alpha: 0.97, order: 7 }));
  if (S.grp === 'loop') out.push(FX('looptext', drawHookText, [510, 5.1, 3.2], 1.7, { alpha: 0.99, order: 7 }));
  return out;
};
