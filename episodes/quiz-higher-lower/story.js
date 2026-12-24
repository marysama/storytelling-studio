// Quiz Higher-or-Lower — FORMAT BARU user 23 Des 2026, tayang 25 Des
// 02:00 WIB. Kuis SATU ronde 33 dtk (30-35), reveal ~14 dtk (<25),
// frame 0 = objek mustahil (termometer raksasa + petir + matahari
// sekaligus di padang badai) + teks maks 3 kata, taruhan komentar A/B/C
// detik 3-8, countdown 5..1, payoff ilmiah di tengah-akhir, janji
// penutup Lake Natron ("higher or lower?"). Fakta NOAA: permukaan
// Matahari ~5.500°C; kanal petir sampai 30.000°C, lima kali lebih
// panas; memanaskan udara sepersekian detik; ekspansi eksplosif =
// gelombang kejut guntur. Cast BARU storm chaser (stormLead helm putih
// + jaket navy garis reflektif / stormPartner jas hujan pink hood),
// stage storm x=480, 1 narator Model B. Caption kuning per frasa dari
// workflow captions. Janji besok: air terjun yang jatuh ke atas.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 990, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 59, light: 'day' },
  { id: 'hook2', grp: 'hook', a: 60, b: 119, light: 'day' },
  { id: 'pick1', grp: 'pick', a: 120, b: 194, light: 'day' },
  { id: 'pick2', grp: 'pick', a: 195, b: 269, light: 'day' },
  { id: 'think1', grp: 'think', a: 270, b: 344, light: 'dusk' },
  { id: 'think2', grp: 'think', a: 345, b: 419, light: 'dusk' },
  { id: 'reveal1', grp: 'reveal', a: 420, b: 494, light: 'day' },
  { id: 'reveal2', grp: 'reveal', a: 495, b: 569, light: 'day' },
  { id: 'science1', grp: 'science', a: 570, b: 644, light: 'day' },
  { id: 'science2', grp: 'science', a: 645, b: 719, light: 'day' },
  { id: 'thunder1', grp: 'thunder', a: 720, b: 787, light: 'dusk' },
  { id: 'thunder2', grp: 'thunder', a: 788, b: 854, light: 'dusk' },
  { id: 'loop1', grp: 'loop', a: 855, b: 922, light: 'day' },
  { id: 'loop2', grp: 'loop', a: 923, b: 989, light: 'day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  // siang badai padang rumput: langit biru-abu gelap, horizon pucat
  // kehijauan, matahari tetap menyala (mustahil = pertanyaan frame 0).
  day:  { az: 95, el: 48, sky: '#aebfd0', ground: '#4a5a42', hemi: 1.02, sun: '#fff0c8', sunI: 2.0, fog: '#9db2c2', fogNear: 34, fogFar: 260, skyTop: '#2e4a66', skyHor: '#d8e2cc', sunDisc: '#fff3c4', sunSize: 0.004, sat: 1.12, gain: '#ffffff', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.2, shadowExt: 22 },
  // think/thunder: awan badai menebal, cahaya turun, kilat yang jual.
  dusk: { az: 100, el: 30, sky: '#7e8ea6', ground: '#3c4a3a', hemi: 0.82, sun: '#ffd9a0', sunI: 1.55, fog: '#6e7f96', fogNear: 30, fogFar: 220, skyTop: '#1e324a', skyHor: '#c2cdb4', sunDisc: '#ffe9b0', sunSize: 0.004, sat: 1.14, gain: '#f2f4ff', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.26, shadowExt: 20 },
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
// Kamera: hook/loop PERSIS sama (loop balik ke frame 0), termometer hero
// kiri-tengah tidak pernah tertutup cast/kartu (kartu digeser kanan),
// cast kecil pojok bawah. Think lebih dekat + statis-ish (fairness
// membaca countdown), thunder wide supaya ring kejut terbaca.
// Revisi stills 24 Des: look dinaikkan +0,35 (komposisi turun, foreground
// lumpur kosong menyusut, teks hook dapat headroom), think/reveal/science
// mundur sedikit, varian sub-shot + drift dihaluskan separuh — ayunan
// kamera lama meng-crop cast di sub-shot 2 (parallax cast dekat kamera).
const CAMS = {
  hook:    [[479.3, 1.9, 12.8], [479.7, 2.45, -1.0], 52],
  pick:    [[480.0, 2.3, 13.6], [480.0, 2.35, -2.0], 54],
  think:   [[479.45, 2.0, 12.6], [479.65, 2.45, -1.0], 52],
  reveal:  [[479.35, 2.1, 13.1], [479.55, 2.55, -1.0], 52],
  science: [[479.15, 2.2, 12.9], [479.35, 2.75, -1.0], 52],
  thunder: [[480.0, 2.7, 14.4], [480.0, 1.95, -3.0], 56],
  loop:    [[479.3, 1.9, 12.8], [479.7, 2.45, -1.0], 52],
};
const SUBV = [[0, 0, 0, 0], [0.22, 0.18, -0.3, -1.2], [-0.22, 0.14, -0.35, -1.6]];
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
      : [(p0[0] < 480 ? 0.14 : -0.14), -0.06, -0.22, -0.8];
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + drift[0], p0[1] + drift[1], p0[2] + drift[2]], look: lk, fov: fov + v[3] + drift[3] },
    ], ff, { creep: S.grp === 'loop' ? 0 : 0.0012 });
  }, { glide: 16, rollAmp: 0.5 });
  // roll drift di-fade ke 0 selama glide masuk loop: frame akhir = frame 0
  if (shotAt(f).grp === 'loop') c.roll = (c.roll || 0) * Math.max(0, 1 - (f - 855) / 16);
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f);
  return { focus: dist(C.pos, [479.0, 2.4, 1.6]), cinf: 1.6, near: 0.8 }; };
// worldAt storm: mercury 0..1 tinggi kolom merah termometer (0,35 =
// garis permukaan Matahari 5.500°C, 1,0 = 30.000°C), bolt 0..1
// intensitas kilat, rain 0..1 hujan, rings 0..1 ring gelombang kejut.
// Hook mercury 0,55 (di atas garis matahari = pertanyaan visual),
// pick turun ke garis 0,35, think bergetar naik 0,35->0,6, reveal
// melesat 0,6->1,0 cepat di awal, science/thunder penuh, loop 0,55
// persis hook. Bolt hook/reveal/thunder tinggi, think berdenyut,
// pick/science sedang, loop = pola hook.
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = grpProg(f, g);
  const mercury = {
    hook: 0.55, pick: 0.35,
    think: 0.35 + prog * 0.25 + Math.sin(f * 0.55) * 0.03,
    reveal: 0.6 + 0.4 * (1 - (1 - Math.min(1, prog * 1.6)) ** 3),
    science: 1.0, thunder: 1.0, loop: 0.55,
  }[g];
  const bolt = {
    hook: 0.9, pick: 0.45,
    think: 0.55 + Math.sin(prog * Math.PI * 5) * 0.3,
    reveal: 1.0, science: 0.5, thunder: 0.95, loop: 0.9,
  }[g];
  const rain = { hook: 0.45, pick: 0.45, think: 0.8, reveal: 0.55,
    science: 0.5, thunder: 0.9, loop: 0.45 }[g];
  const rings = g === 'thunder' ? prog : 0;
  const storm = { bolt, mercury, rain, rings };
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
    shanay: false, oddone: false, natron: false, rainGalau: false, storm,
  };
};
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 149), id2 = idle(f, 151);
  const pose = {
    hook:    { expr: 'shock', L: 'cheek', R: 'point', look: -0.45 },
    pick:    { expr: 'grin', L: 'up', R: 'up', look: 0 },
    think:   { expr: 'worried', L: 'cheek', R: 'point', look: -0.4 },
    reveal:  { expr: 'grin', L: 'up', R: 'point', look: -0.3 },
    science: { expr: 'smile', L: 'belly', R: 'point', look: -0.45 },
    thunder: { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.4 },
    loop:    { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 149, blink: blinkAt(f, 149), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const ppose = {
    hook:    { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.4 },
    pick:    { expr: 'grin', L: 'point', R: 'up', look: 0.3 },
    think:   { expr: 'worried', L: 'hip', R: 'cheek', look: 0.45 },
    reveal:  { expr: 'shock', L: 'up', R: 'up', look: 0.3 },
    science: { expr: 'smile', L: 'hip', R: 'point', look: 0.45 },
    thunder: { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.4 },
    loop:    { expr: 'smile', L: 'wave', R: 'hang', wv: f * 0.3 + 2, look: 0 },
  }[S.grp];
  const oo2 = { seed: 151, blink: blinkAt(f, 151), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1), ...ppose };
  // Cast pojok bawah kiri/kanan di semua grup: termometer kiri-tengah
  // (x=479,0) tidak pernah tertutup; hook/loop posisi persis sama.
  // Revisi stills 24 Des: lead dulu x=481,9 z=4,8 = terpotong kanan di
  // hook/think/science/loop. Sekarang lead masuk ke x=480,78 dan kedua
  // cast mundur (z 4,05/4,25, skala naik sedikit) supaya utuh di frame
  // di semua grup + varian sub-shot + glide antar-grup.
  const spot = {
    hook:    { lead: [480.78, 4.05, 0.87], partner: [478.28, 4.25, 0.83] },
    pick:    { lead: [480.78, 4.05, 0.87], partner: [478.28, 4.25, 0.83] },
    think:   { lead: [480.78, 4.05, 0.87], partner: [478.28, 4.25, 0.83] },
    reveal:  { lead: [480.78, 4.05, 0.87], partner: [478.28, 4.25, 0.83] },
    science: { lead: [480.78, 4.05, 0.87], partner: [478.28, 4.25, 0.83] },
    thunder: { lead: [481.0, 4.3, 0.8], partner: [478.05, 4.5, 0.76] },
    loop:    { lead: [480.78, 4.05, 0.87], partner: [478.28, 4.25, 0.83] },
  }[S.grp];
  return [
    { key: 'slead2' + JSON.stringify(oo), draw: (p) => T.charL(p, 'stormLead', oo),
      x: spot.lead[0], y: 0, z: spot.lead[1], s: spot.lead[2], tint: '#f2f4ff', ground: 0 },
    { key: 'spartner' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'stormPartner', oo2),
      x: spot.partner[0], y: 0, z: spot.partner[1], s: spot.partner[2], tint: '#ffe8f0', ground: 0 },
  ];
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
// Auto-fit teks ke lebar maks canvas kartu (600px): teks panjang
// (HOTTER THAN / THIN CHANNEL) dulu meluber keluar canvas/kartu dan
// terpotong. Ukuran hanya menyusut bila perlu, tidak pernah membesar.
const fitPx = (g, text, px, maxW, weight = 900) => {
  g.font = `${weight} ${px}px Arial`;
  const w = g.measureText(text).width;
  return w > maxW ? Math.floor(px * maxW / w) : px;
};
// Kartu fakta tema badai: navy gelap + garis kuning (pola natron).
const drawCard = (big, small, bigPx = 112) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(14,26,48,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-260, -140, 520, 280, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 ${fitPx(g, big, bigPx, 484)}px Arial`;
  g.fillText(big, 0, small ? -42 : 6);
  if (small) { g.fillStyle = '#ffffff';
    g.font = `700 ${fitPx(g, small, 48, 484, 700)}px Arial`; g.fillText(small, 0, 80); }
  g.restore(); };
// FRAME 0 / thumbnail: teks maks 3 kata, sebesar mungkin, outline gelap
// supaya terbaca di atas awan badai. Baris 1 auto-fit maks 536px canvas
// (HOTTER THAN di 104px = ~710px, dulu terbaca "OTTER THA"); FALLS/UP?
// loop tidak kena fit, ukuran persis seperti sebelumnya.
const drawHookText = (line1, line2) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const px1 = fitPx(g, line1, 104, 536), px2 = fitPx(g, line2, 150, 470);
  g.strokeStyle = '#0e1a30';
  g.font = `900 ${px1}px Arial`; g.lineWidth = Math.round(px1 * 0.19);
  g.strokeText(line1, 0, -72); g.fillStyle = '#ffffff'; g.fillText(line1, 0, -72);
  g.font = `900 ${px2}px Arial`; g.lineWidth = Math.round(px2 * 0.13);
  g.strokeText(line2, 0, 68); g.fillStyle = '#ffd76a'; g.fillText(line2, 0, 68);
  g.restore(); };
// Taruhan komentar detik 3-8: A/B/C besar + PICK ONE (prompt di video).
const drawPick = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(14,26,48,0.94)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-265, -320, 530, 640, 38); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = '#ffd76a'; g.font = '900 84px Arial'; g.fillText('PICK ONE', 0, -238);
  const rows = [['A', 'HIGHER', '#ff5a3a'], ['B', 'LOWER', '#7fb8d8'], ['C', 'SAME', '#f6eedd']];
  rows.forEach(([letter, word, col], i) => {
    const y = -108 + i * 148;
    g.fillStyle = col; g.beginPath(); g.roundRect(-225, y - 58, 450, 116, 26); g.fill();
    g.fillStyle = '#0e1a30'; g.font = '900 72px Arial'; g.textAlign = 'left';
    g.fillText(letter, -192, y + 4);
    g.textAlign = 'center'; g.fillText(word, 42, y + 4);
  });
  g.restore(); };
// Countdown think: angka raksasa 5..1 + pengingat taruhan A/B/C.
const drawThink = (num) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(14,26,48,0.9)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-190, -300, 380, 600, 40); g.fill(); g.stroke();
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = num <= 2 ? '#ff5a3a' : '#ffd76a'; g.font = '900 340px Arial';
  g.fillText(String(num), 0, -60);
  g.fillStyle = '#ffffff'; g.font = '900 72px Arial';
  g.fillText('A B OR C?', 0, 196);
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  // hook lebih lebar dari loop (FALLS UP? aman di posisi lama): hook
  // digeser kiri + turun + skala 1,5 supaya utuh dengan margin.
  if (S.grp === 'hook') out.push(FX('hooktext', drawHookText('HOTTER THAN', 'SUN?'), [480.05, 3.8, 3.6], 1.5, { alpha: 0.99, order: 7 }));
  if (S.grp === 'pick') out.push(FX('pick', drawPick, [481.0, 2.6, 3.4], 1.55, { alpha: 0.98, order: 7 }));
  if (S.grp === 'think') {
    const num = Math.max(1, Math.min(5, 5 - Math.floor((f - 270) / 30)));
    out.push(FX('think' + num, drawThink(num), [481.1, 2.7, 3.2], 1.4, { alpha: 0.98, order: 7 }));
  }
  if (S.grp === 'reveal') out.push(FX('card30k', drawCard('30,000°C', '5× SUN SURFACE', 104), [481.0, 3.1, 3.2], 1.35, { alpha: 0.97, order: 7 }));
  // science dulu terpotong kanan ("THIN CHANNE"): digeser kiri dari
  // posisi reveal/thunder + skala naik 1,42 (lebih terbaca, tetap utuh).
  if (S.grp === 'science') out.push(FX('cardthin', drawCard('THIN CHANNEL', 'OF AIR', 76), [480.25, 3.0, 3.2], 1.42, { alpha: 0.97, order: 7 }));
  if (S.grp === 'thunder') out.push(FX('cardthunder', drawCard('THUNDER', '= EXPLODING AIR', 104), [481.0, 3.2, 3.2], 1.35, { alpha: 0.97, order: 7 }));
  if (S.grp === 'loop') out.push(FX('looptext', drawHookText('FALLS', 'UP?'), [480.3, 4.0, 3.6], 1.6, { alpha: 0.99, order: 7 }));
  return out;
};
