// Lake Natron — FORMAT BARU user 23 Des 2026, tayang 24 Des 02:00 WIB.
// Fenomena 45 dtk (42-48), payoff di TENGAH, frame 0 = thumbnail (patung
// burung putih kaku di tepi danau merah + teks maks 3 kata), taruhan
// komentar A/B/C detik 3-8, tanpa pembuka tahun/kota (lokasi caption
// detik ~10). Janji penutup odd-one-out. Cast BARU Tanzania
// (natronLead Maasai shuka merah + manik-manik / natronGuide bucket krem
// + kemeja biru langit + rompi cokelat), stage natron x=450, 1 narator
// Model B tempo 1.15. Fakta jujur: hewan yang MATI di tepi terlapisi
// sodium carbonate, mengering, tidak membusuk, terlihat seperti patung —
// bukan hewan hidup berubah jadi batu (spesimen Brandt 2013 dipose).
// pH sampai 10,5; shallows bisa 60°C; ~75% lesser flamingo dunia lahir
// di danau ini. Caption kuning per frasa dari workflow captions.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 1350, DECK = 0;
const G = [
  ['hook','day'],['pick','day'],['lake','day'],['burn','day'],['myth','day'],
  ['coat','day'],['statues','day'],['flamingo','golden'],['loop','day'],
];
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 74, light: 'day' },
  { id: 'hook2', grp: 'hook', a: 75, b: 149, light: 'day' },
  { id: 'pick1', grp: 'pick', a: 150, b: 224, light: 'day' },
  { id: 'pick2', grp: 'pick', a: 225, b: 299, light: 'day' },
  { id: 'lake1', grp: 'lake', a: 300, b: 374, light: 'day' },
  { id: 'lake2', grp: 'lake', a: 375, b: 449, light: 'day' },
  { id: 'burn1', grp: 'burn', a: 450, b: 524, light: 'day' },
  { id: 'burn2', grp: 'burn', a: 525, b: 599, light: 'day' },
  { id: 'myth1', grp: 'myth', a: 600, b: 674, light: 'day' },
  { id: 'myth2', grp: 'myth', a: 675, b: 749, light: 'day' },
  { id: 'coat1', grp: 'coat', a: 750, b: 824, light: 'day' },
  { id: 'coat2', grp: 'coat', a: 825, b: 899, light: 'day' },
  { id: 'statues1', grp: 'statues', a: 900, b: 974, light: 'day' },
  { id: 'statues2', grp: 'statues', a: 975, b: 1049, light: 'day' },
  { id: 'flamingo1', grp: 'flamingo', a: 1050, b: 1124, light: 'golden' },
  { id: 'flamingo2', grp: 'flamingo', a: 1125, b: 1199, light: 'golden' },
  { id: 'loop1', grp: 'loop', a: 1200, b: 1274, light: 'day' },
  { id: 'loop2', grp: 'loop', a: 1275, b: 1349, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  // siang panas Rift Valley: langit biru pucat, horizon krem berdebu,
  // fog hangat tipis supaya Lengai tetap terbaca, danau merah jenuh.
  day:    { az: 95, el: 52, sky: '#e8f0e2', ground: '#a87e56', hemi: 1.14, sun: '#fff2d4', sunI: 2.25, fog: '#eed9b8', fogNear: 36, fogFar: 280, skyTop: '#3a8ac2', skyHor: '#f6e3c0', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.1, gain: '#ffffff', waterDeep: '#8e1f2a', waterShal: '#d84a2e', glint: '#ffd9a0', vig: 0.14, shadowExt: 22 },
  // twist flamingo: cahaya emas miring, pink kawanan paling menyala.
  golden: { az: 248, el: 27, sky: '#f2ddc0', ground: '#9a6e48', hemi: 0.95, sun: '#ffc478', sunI: 1.95, fog: '#f0d2a8', fogNear: 30, fogFar: 240, skyTop: '#4a7ab0', skyHor: '#f6c88e', sunDisc: '#ffd9a8', sunSize: 0.004, sat: 1.14, gain: '#fff2dd', waterDeep: '#8e1f2a', waterShal: '#e05a30', glint: '#ffd76a', vig: 0.18, shadowExt: 20 },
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
// Kamera: hook/loop PERSIS sama (loop balik ke frame 0), myth/coat close
// patung hero kiri-tengah, lake wide aerial, flamingo kawanan memenuhi
// frame tengah. Cast kecil di pojok, tidak menutupi patung/kawanan.
const CAMS = {
  hook:     [[449.3, 1.85, 12.8], [449.6, 1.15, -1.0], 52],
  pick:     [[450.0, 2.4, 13.6], [450.0, 1.2, -2.0], 54],
  lake:     [[450.0, 9.0, 16.0], [450.0, 0.2, -12.0], 58],
  burn:     [[449.4, 2.0, 12.6], [450.0, 0.9, -2.0], 52],
  myth:     [[449.8, 1.8, 10.2], [448.9, 1.3, 2.3], 50],
  coat:     [[448.0, 1.9, 10.4], [448.9, 1.3, 2.3], 51],
  statues:  [[450.4, 2.6, 13.8], [450.0, 1.0, -3.0], 55],
  flamingo: [[450.0, 3.2, 14.2], [450.0, 1.0, -6.0], 56],
  loop:     [[449.3, 1.85, 12.8], [449.6, 1.15, -1.0], 52],
};
const SUBV = [[0, 0, 0, 0], [0.5, 0.45, -0.7, -3], [-0.5, 0.35, -0.8, -4]];
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    // loop memakai varian 0 di kedua sub-shot: komposisi akhir = frame 0 persis
    const i = S.grp === 'loop' ? 0 : parseInt(S.id.slice(S.grp.length)) - 1;
    const v = SUBV[i % SUBV.length];
    const p0 = [pos[0] + v[0], pos[1] + v[1], pos[2] + v[2]];
    const lk = [look[0] + v[0] * 0.5, look[1] + v[1] * 0.4, look[2]];
    // loop statis total: frame terakhir = frame 0 persis (loop mulus)
    const drift = S.grp === 'loop' ? [0, 0, 0, 0]
      : [(p0[0] < 450 ? 0.3 : -0.3), -0.12, -0.5, -2];
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + drift[0], p0[1] + drift[1], p0[2] + drift[2]], look: lk, fov: fov + v[3] + drift[3] },
    ], ff, { creep: S.grp === 'loop' ? 0 : 0.0012 });
  }, { glide: 16, rollAmp: 0.5 });
  // roll drift di-fade ke 0 selama glide masuk loop: frame akhir = frame 0
  if (shotAt(f).grp === 'loop') c.roll = (c.roll || 0) * Math.max(0, 1 - (f - 1200) / 16);
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f);
  return { focus: dist(C.pos, [449.2, 1.2, 2.6]), cinf: 1.6, near: 0.8 }; };
// worldAt natron: flamingo fraksi kawanan tampak (twist l08 penuh),
// steam uap/gelembung shallows (l04 penuh), crust lapisan sodium
// carbonate di patung hero (tumbuh l06, penuh + debu garam l07).
const NATRON = {
  hook:     { flamingo: 0.12, steam: 0.25, crust: 0.55 },
  pick:     { flamingo: 0.12, steam: 0.3, crust: 0.55 },
  lake:     { flamingo: 0.35, steam: 0.35, crust: 0.5 },
  burn:     { flamingo: 0.2, steam: 1, crust: 0.5 },
  myth:     { flamingo: 0.08, steam: 0.15, crust: 0.7 },
  statues:  { flamingo: 0.15, steam: 0.25, crust: 1 },
  loop:     { flamingo: 0.12, steam: 0.25, crust: 0.55 },
};
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = grpProg(f, g);
  const natron = g === 'coat'
    ? { flamingo: 0.08, steam: 0.2, crust: 0.25 + prog * 0.75 }
    : g === 'flamingo'
      ? { flamingo: Math.min(1, 0.25 + prog * 1.2), steam: 0.3, crust: 0.6 }
      : { ...(NATRON[g] || NATRON.hook) };
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
    shanay: false, oddone: false, natron,
  };
};
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 131), id2 = idle(f, 137);
  const pose = {
    hook: { expr: 'shock', L: 'cheek', R: 'point', look: -0.45 },
    pick: { expr: 'grin', L: 'up', R: 'up', look: 0 },
    lake: { expr: 'smile', L: 'hip', R: 'point', look: 0.3 },
    burn: { expr: 'worried', L: 'cheek', R: 'point', look: 0.4 },
    myth: { expr: 'neutral', L: 'cross', R: 'belly', look: 0.45 },
    coat: { expr: 'worried', L: 'belly', R: 'point', look: -0.45 },
    statues: { expr: 'sad', L: 'belly', R: 'belly', look: 0.3 },
    flamingo: { expr: 'grin', L: 'up', R: 'point', look: 0.35 },
    loop: { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 131, blink: blinkAt(f, 131), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const ppose = (['hook', 'burn', 'myth'].includes(S.grp))
    ? { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.4 }
    : { expr: 'smile', L: 'hip', R: 'belly', look: -0.4 };
  const oo2 = { seed: 137, blink: blinkAt(f, 137), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1), ...ppose };
  // Posisi cast per grup: patung hero kiri-tengah tidak pernah tertutup.
  // hook/loop/coat: lead kanan saja; myth: lead kiri kecil; sisanya dua
  // cast pojok bawah, flamingo/lake lebih kecil (wide/kawanan yang jual).
  const spot = {
    hook:     { lead: [452.0, 4.8, 0.8] },
    pick:     { lead: [448.1, 5.0, 0.84], guide: [451.9, 4.7, 0.8] },
    lake:     { lead: [448.2, 5.0, 0.78], guide: [451.8, 4.7, 0.74] },
    burn:     { lead: [448.1, 5.0, 0.86], guide: [451.9, 4.7, 0.82] },
    myth:     { lead: [447.2, 5.0, 0.7] },
    coat:     { lead: [452.0, 4.8, 0.76] },
    statues:  { lead: [448.1, 5.0, 0.84], guide: [451.9, 4.7, 0.8] },
    flamingo: { lead: [447.9, 5.2, 0.72], guide: [452.1, 4.9, 0.68] },
    loop:     { lead: [452.0, 4.8, 0.8] },
  }[S.grp];
  const out = [
    { key: 'nlead' + JSON.stringify(oo), draw: (p) => T.charL(p, 'natronLead', oo),
      x: spot.lead[0], y: 0, z: spot.lead[1], s: spot.lead[2], tint: '#fff4e6', ground: 0 },
  ];
  if (spot.guide)
    out.push({ key: 'nguide' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'natronGuide', oo2),
      x: spot.guide[0], y: 0, z: spot.guide[1], s: spot.guide[2], tint: '#ffeedd', ground: 0 });
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
// Kartu fakta tema danau soda: marun gelap + garis kuning (pola shanay).
const drawCard = (big, small, bigPx = 112) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(52,16,20,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-260, -140, 520, 280, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = `900 ${bigPx}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(big, 0, small ? -42 : 6);
  if (small) { g.fillStyle = '#ffffff'; g.font = '700 48px Arial'; g.fillText(small, 0, 80); }
  g.restore(); };
// FRAME 0 / thumbnail: teks maks 3 kata, sebesar mungkin, outline gelap
// supaya terbaca di atas langit/danau. Loop memakai posisi/skala sama.
const drawHookText = (line1, line2) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = '900 104px Arial';
  g.strokeStyle = '#2a0e12'; g.lineWidth = 20;
  g.strokeText(line1, 0, -72); g.fillStyle = '#ffffff'; g.fillText(line1, 0, -72);
  g.font = '900 150px Arial';
  g.strokeText(line2, 0, 68); g.fillStyle = '#ffd76a'; g.fillText(line2, 0, 68);
  g.restore(); };
// Taruhan komentar detik 3-8: A/B/C besar + PICK ONE (prompt di video).
const drawPick = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(52,16,20,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-265, -320, 530, 640, 38); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd76a'; g.font = '900 84px Arial'; g.fillText('PICK ONE', 0, -238);
  const rows = [['A', 'STONE', '#c9bda6'], ['B', 'SALT', '#f6f0e2'], ['C', 'SODA', '#e86a3a']];
  rows.forEach(([letter, word, col], i) => {
    const y = -108 + i * 148;
    g.fillStyle = col; g.beginPath(); g.roundRect(-225, y - 58, 450, 116, 26); g.fill();
    g.fillStyle = '#2a0e12'; g.font = '900 76px Arial'; g.textAlign = 'left';
    g.fillText(letter, -192, y + 4);
    g.textAlign = 'center'; g.fillText(word, 42, y + 4);
  });
  g.restore(); };
// Lokasi sebagai caption kecil (bukan narasi pembuka) + kartu pH.
const drawLake = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(42,14,18,0.85)';
  g.beginPath(); g.roundRect(-268, -268, 536, 84, 42); g.fill();
  g.fillStyle = '#ffffff'; g.font = '800 46px Arial';
  g.fillText('LAKE NATRON, TANZANIA', 0, -224);
  g.fillStyle = 'rgba(52,16,20,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-230, -130, 460, 260, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 124px Arial'; g.fillText('pH 10.5', 0, -28);
  g.fillStyle = '#ffffff'; g.font = '700 46px Arial'; g.fillText('alkaline soda water', 0, 74);
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.grp === 'hook') out.push(FX('hooktext', drawHookText('TURNED TO', 'STONE?'), [450, 2.6, 3.6], 1.7, { alpha: 0.99, order: 7 }));
  if (S.grp === 'pick') out.push(FX('pick', drawPick, [450, 2.2, 3.4], 1.7, { alpha: 0.98, order: 7 }));
  if (S.grp === 'lake') out.push(FX('lake', drawLake, [450, 2.4, 2.0], 1.35, { alpha: 0.97, order: 7 }));
  if (S.grp === 'burn') out.push(FX('card60', drawCard('60°C', 'hot shallows'), [450, 2.95, 3.4], 1.45, { alpha: 0.97, order: 7 }));
  if (S.grp === 'myth') out.push(FX('cardno', drawCard('NO.', 'NOT ALIVE → STONE', 150), [450.7, 2.9, 3.2], 1.3, { alpha: 0.97, order: 7 }));
  if (S.grp === 'coat') out.push(FX('cardsoda', drawCard('SODIUM', 'CARBONATE', 104), [450.7, 2.9, 3.2], 1.3, { alpha: 0.97, order: 7 }));
  if (S.grp === 'flamingo') out.push(FX('card75', drawCard('75%', 'OF LESSER FLAMINGOS', 150), [450, 3.0, 3.4], 1.45, { alpha: 0.97, order: 7 }));
  if (S.grp === 'loop') out.push(FX('looptext', drawHookText('HIGHER OR', 'LOWER?'), [450, 2.6, 3.6], 1.7, { alpha: 0.99, order: 7 }));
  return out;
};
