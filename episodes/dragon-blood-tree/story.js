// Fenomena "a tree that bleeds" — dragon's blood tree Socotra, desain L,
// tayang 3 Jan 2027 02:00 WIB. Fenomena 45 dtk (42-48): frame 0 pohon
// payung + tetes resin merah raksasa + "IT BLEEDS?!", taruhan A/B/C
// detik 3-8, place Socotra endemik + ukuran 9 m/12 m, reveal tengah
// BUKAN darah melainkan resin merah gelap "dragon's blood", why =
// diperdagangkan 2.000 tahun (pewarna/pigmen/obat/pernis biola),
// twist = mahkota payung menangkap kabut + menaungi akar, close loop
// balik frame 0 + janji "Tomorrow: a quiz your eyes will lose."
// Cast BARU pemandu Socotra (sorban krem, kemeja rust, lilit indigo) +
// botanis lapangan (keriting hitam, bandana coral, kemeja olive,
// binokular) beda total dari labTech/hiker/storm/natron. Stage baru
// x=570 di engine/main.js: plateau kapur arid, puncak granit jauh,
// pohon naga latar, semak jarang — beda total dari lab/pantai/moorland.
// Fakta (UNESCO Socotra / Britannica): Dracaena cinnabari endemik
// Socotra, Yaman; s.d. 9 m, mahkota s.d. 12 m; resin merah dari batang
// terluka diperdagangkan sejak kuno; IUCN Vulnerable, pohon nasional
// Yaman. Tidak mengklaim khasiat obat, getah bukan darah.
import { idle, blinkAt, camFromKeys, q, flightCam } from './motion.js';
export const FPS = 30, TOTAL = 1350, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 47, light: 'plateau' },
  { id: 'hook2', grp: 'hook', a: 48, b: 95, light: 'plateau' },
  { id: 'bet1', grp: 'bet', a: 96, b: 182, light: 'plateau' },
  { id: 'bet2', grp: 'bet', a: 183, b: 269, light: 'plateau' },
  { id: 'place1', grp: 'place', a: 270, b: 396, light: 'plateau' },
  { id: 'place2', grp: 'place', a: 397, b: 524, light: 'plateau' },
  { id: 'reveal1', grp: 'reveal', a: 525, b: 629, light: 'plateau' },
  { id: 'reveal2', grp: 'reveal', a: 630, b: 734, light: 'plateau' },
  { id: 'why1', grp: 'why', a: 735, b: 839, light: 'plateau' },
  { id: 'why2', grp: 'why', a: 840, b: 944, light: 'plateau' },
  { id: 'twist1', grp: 'twist', a: 945, b: 1041, light: 'plateau' },
  { id: 'twist2', grp: 'twist', a: 1042, b: 1139, light: 'plateau' },
  { id: 'close1', grp: 'close', a: 1140, b: 1244, light: 'plateau' },
  { id: 'close2', grp: 'close', a: 1245, b: 1349, light: 'plateau' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  // plateau Socotra sore hangat: langit biru, horizon krem, tanah kapur.
  plateau: { az: 115, el: 48, sky: '#f2e2bc', ground: '#c9a86e', hemi: 1.18, sun: '#ffe8c0', sunI: 2.4, fog: '#f0dcb4', fogNear: 36, fogFar: 300, skyTop: '#2e7fc2', skyHor: '#f6e3bc', sunDisc: '#fff3d0', sunSize: 0.004, sat: 1.12, gain: '#ffffff', waterDeep: '#2f7f9f', waterShal: '#6fc4cf', glint: '#ffd9a0', vig: 0.14, shadowExt: 18 },
};
const _hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const _mixHex = (a, b, t) => '#' + _hex(a).map((v, i) =>
  Math.round(v + (_hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
// Kamera: hook/close PERSIS sama (loop balik frame 0). Hero kartu tengah
// besar, cast dua pojok bawah tidak menutup hero.
const CAMS = {
  hook:   [[570.0, 2.75, 10.1], [570.0, 2.55, -1.0], 52],
  bet:    [[570.0, 2.75, 10.4], [570.0, 2.55, -1.0], 53],
  place:  [[569.7, 2.85, 10.2], [570.0, 2.5, -1.0], 53],
  reveal: [[570.3, 2.75, 9.9], [570.0, 2.55, -1.0], 52],
  why:    [[569.7, 2.85, 10.2], [570.0, 2.5, -1.0], 53],
  twist:  [[570.3, 2.85, 10.2], [570.0, 2.5, -1.0], 53],
  close:  [[570.0, 2.75, 10.1], [570.0, 2.55, -1.0], 52],
};
const SUBV = [[0, 0, 0, 0], [0.4, 0.25, -0.6, -3], [-0.4, 0.2, -0.7, -3]];
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    const i = S.grp === 'close' ? 0 : parseInt(S.id.slice(S.grp.length)) - 1;
    const v = SUBV[i % SUBV.length];
    const p0 = [pos[0] + v[0], pos[1] + v[1], pos[2] + v[2]];
    const lk = [look[0] + v[0] * 0.5, look[1] + v[1] * 0.4, look[2]];
    const drift = S.grp === 'close' ? [0, 0, 0, 0]
      : [(p0[0] < 570 ? 0.25 : -0.25), -0.1, -0.45, -2];
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + drift[0], p0[1] + drift[1], p0[2] + drift[2]], look: lk, fov: fov + v[3] + drift[3] },
    ], ff, { creep: S.grp === 'close' ? 0 : 0.0012 });
  }, { glide: 16, rollAmp: 0.5 });
  if (shotAt(f).grp === 'close') c.roll = (c.roll || 0) * Math.max(0, 1 - (f - 1140) / 16);
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f);
  return { focus: dist(C.pos, [570, 2.5, 0.5]), cinf: 1.6, near: 0.8 }; };
export const worldAt = (f) => ({
  helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
  prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
  festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
  shanay: false, oddone: false, natron: false, storm: false, falls: false,
  blueblood: false,
  dragontree: { mist: shotAt(f).grp === 'twist' ? Math.min(1, grpProg(f, 'twist') * 1.6) : 0 },
});
export const actorsAt = (f, T) => {
  const S = shotAt(f);
  const poses = {
    hook:   [{ expr: 'shock', L: 'cheek', R: 'point', look: 0.4 }, { expr: 'shock', L: 'point', R: 'cheek', look: -0.4 }],
    bet:    [{ expr: 'grin', L: 'up', R: 'up', look: 0 }, { expr: 'grin', L: 'up', R: 'up', look: 0 }],
    place:  [{ expr: 'smile', L: 'hip', R: 'point', look: 0.3 }, { expr: 'smile', L: 'point', R: 'hip', look: -0.3 }],
    reveal: [{ expr: 'shock', L: 'point', R: 'cheek', look: 0.4 }, { expr: 'shock', L: 'cheek', R: 'point', look: -0.4 }],
    why:    [{ expr: 'smile', L: 'point', R: 'hip', look: 0.3 }, { expr: 'grin', L: 'hip', R: 'point', look: -0.3 }],
    twist:  [{ expr: 'grin', L: 'up', R: 'cheek', look: 0.3 }, { expr: 'smile', L: 'cheek', R: 'up', look: -0.3 }],
    close:  [{ expr: 'grin', L: 'wave', R: 'hang', wv: f * 0.3, look: 0 }, { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3 + 2, look: 0 }],
  }[S.grp];
  const mk = (key, seed, pose, x) => {
    const id = idle(f, seed);
    const oo = { seed, blink: blinkAt(f, seed), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
    return { key: key + JSON.stringify(oo), draw: (p) => T.charL(p, key, oo),
      x, y: 0, z: 3.05, s: 0.7, tint: '#ffffff', ground: 0 };
  };
  return [mk('socotraGuide', 171, poses[0], 568.88), mk('botanist', 179, poses[1], 571.12)];
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// ---------- hero canvas (600x1000, pusat 300,500) ----------
const INK = '#2b1c14';
const rr = (g, x, y, w, h, rad, fill, stroke, lw) => { g.beginPath(); g.roundRect(x, y, w, h, rad);
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.stroke(); } };
const ell = (g, x, y, rx, ry, fill, stroke, lw) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7);
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.stroke(); } };
const poly = (g, pts, fill, stroke, lw) => { g.beginPath();
  pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.stroke(); } };
const bigText = (g, txt, x, y, px, fill) => { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.font = `900 ${px}px Arial`;
  g.strokeStyle = INK; g.lineWidth = px * 0.16; g.strokeText(txt, x, y);
  g.fillStyle = fill; g.fillText(txt, x, y); g.restore(); };
const pill = (g, txt, x, y, w, h, px, bg, fg, alpha = 1, scale = 1) => {
  g.save(); g.translate(x, y); g.scale(scale, scale); g.globalAlpha = alpha;
  rr(g, -w / 2, -h / 2, w, h, h / 2, bg, INK, 6);
  g.fillStyle = fg; g.font = `900 ${px}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(txt, 0, 2); g.restore(); };
const easeOutBack = (t) => { t = Math.min(1, Math.max(0, t)); const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const mix = (a, b, t) => _mixHex(a, b, Math.min(1, Math.max(0, t)));

// Tetes resin merah gelap mengkilap (hero): teardrop + highlight + kilau.
const drawDroplet = (g, x, y, s, stretch = 1) => {
  g.save(); g.translate(x, y); g.scale(s, s * stretch);
  g.beginPath(); g.moveTo(0, -86);
  g.quadraticCurveTo(58, 2, 52, 44); g.quadraticCurveTo(44, 96, 0, 96);
  g.quadraticCurveTo(-44, 96, -52, 44); g.quadraticCurveTo(-58, 2, 0, -86);
  g.closePath();
  g.fillStyle = '#a8121e'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.save(); g.clip();
  g.fillStyle = 'rgba(90,6,14,0.55)';
  g.beginPath(); g.ellipse(22, 58, 34, 44, 0.3, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,120,100,0.5)';
  g.beginPath(); g.ellipse(-20, 6, 13, 40, 0.32, 0, 7); g.fill();
  g.restore();
  ell(g, -19, -6, 9, 20, 'rgba(255,255,255,0.9)');
  ell(g, 16, 62, 6, 9, 'rgba(255,180,160,0.8)');
  g.restore(); };

// Pohon naga payung: batang tebal abu-cokelat, cabang dikotom menyebar,
// mahkota payung pipih rapat daun runcing di ujung cabang, takik luka di
// batang + aliran resin + tetes raksasa berdenyut/jatuh siklik.
const drawTree = (g, f, scale = 1, ox = 0, oy = 0, opts = {}) => {
  g.save(); g.translate(ox, oy); g.scale(scale, scale);
  const sway = Math.sin(f * 0.03) * 3;
  // bayangan tanah + batu kapur kaki pohon
  ell(g, 0, 438, 238, 34, 'rgba(90,64,32,0.35)');
  for (const [rx, ry, rs] of [[-196, 428, 44], [188, 434, 52], [-128, 446, 30], [122, 448, 34]])
    ell(g, rx, ry, rs, rs * 0.55, '#e8dcbc', INK, 4);
  // cabang dikotom: segmen bercabang dua dari puncak batang ke mahkota
  const branch = (x, y, ang, len, w, depth) => {
    const x2 = x + Math.sin(ang) * len, y2 = y - Math.cos(ang) * len;
    g.strokeStyle = depth > 1 ? '#7a5a3e' : '#8a6a4a'; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke();
    if (depth === 0) { // rumpun daun runcing hanya di ujung cabang termuda
      for (let i = -2; i <= 2; i++) {
        g.strokeStyle = i % 2 ? '#3e6b34' : '#54803e'; g.lineWidth = 9;
        g.beginPath(); g.moveTo(x2, y2);
        g.lineTo(x2 + i * 15 + sway, y2 - 44 + Math.abs(i) * 9); g.stroke();
      }
      return;
    }
    branch(x2, y2, ang - 0.42, len * 0.78, w * 0.68, depth - 1);
    branch(x2, y2, ang + 0.42, len * 0.78, w * 0.68, depth - 1);
  };
  branch(-16, 66, -0.34, 128, 34, 3);
  branch(16, 66, 0.34, 128, 34, 3);
  branch(0, 52, 0, 142, 38, 3);
  // batang tebal meruncing + akar melebar + tekstur kulit + bekas cabang
  poly(g, [[-86, 440], [-58, 120], [-44, 44], [44, 44], [58, 120], [86, 440],
    [40, 452], [-40, 452]], '#9a7a56', INK, 7);
  poly(g, [[18, 52], [44, 44], [58, 120], [86, 440], [40, 452], [22, 300]], 'rgba(90,64,40,0.4)');
  g.strokeStyle = 'rgba(70,48,28,0.55)'; g.lineWidth = 6; g.lineCap = 'round';
  for (const bx of [-38, -14, 34]) { g.beginPath(); g.moveTo(bx, 96);
    g.quadraticCurveTo(bx + 8, 260, bx - 4, 420); g.stroke(); }
  for (const [sx, sy] of [[-30, 168], [26, 226], [-18, 318], [34, 372]])
    ell(g, sx, sy, 13, 9, 'rgba(70,48,28,0.5)');
  // mahkota payung pipih rapat: kubah datar + daun runcing tepi atas
  g.save(); g.translate(sway, 0);
  g.beginPath();
  g.moveTo(-292, -196);
  g.quadraticCurveTo(-286, -292, -150, -322);
  g.quadraticCurveTo(0, -348, 150, -322);
  g.quadraticCurveTo(286, -292, 292, -196);
  g.quadraticCurveTo(150, -158, 0, -164);
  g.quadraticCurveTo(-150, -158, -292, -196);
  g.closePath();
  g.fillStyle = '#3e6b34'; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  g.save(); g.clip();
  g.fillStyle = 'rgba(120,170,80,0.55)';
  g.beginPath(); g.ellipse(-90, -300, 190, 52, -0.08, 0, 7); g.fill();
  g.fillStyle = 'rgba(24,52,24,0.5)';
  g.beginPath(); g.ellipse(60, -186, 240, 40, 0, 0, 7); g.fill();
  // tekstur daun: garis runcing rapat mengikuti kubah
  for (let i = 0; i < 46; i++) {
    const lx = -272 + i * 12.1, ly = -318 + Math.abs(i - 22.5) * 4.6 + (i % 3) * 16;
    g.strokeStyle = i % 2 ? '#5c9448' : '#2e5429'; g.lineWidth = 7;
    g.beginPath(); g.moveTo(lx, ly + 34); g.lineTo(lx + (i % 2 ? 7 : -7), ly - 12); g.stroke();
  }
  g.restore();
  for (let i = 0; i < 25; i++) { // daun runcing menonjol di tepi mahkota
    const lx = -288 + i * 24, ly = -196 - Math.sin(i / 24 * Math.PI) * 118;
    g.strokeStyle = i % 2 ? '#54803e' : '#3e6b34'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(lx, ly + 16); g.lineTo(lx + (i % 2 ? 9 : -9), ly - 30); g.stroke();
  }
  g.restore();
  if (!opts.noResin) {
    // takik luka di batang kanan + aliran resin merah gelap ke bawah
    poly(g, [[30, 196], [74, 214], [66, 252], [34, 240]], '#5a3a22', INK, 5);
    const flow = 0.75 + 0.25 * Math.sin(f * 0.12);
    g.strokeStyle = '#8e1420'; g.lineWidth = 17 * flow; g.lineCap = 'round';
    g.beginPath(); g.moveTo(56, 232); g.quadraticCurveTo(78, 292, 72, 338); g.stroke();
    g.strokeStyle = 'rgba(255,110,90,0.75)'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(50, 240); g.quadraticCurveTo(70, 292, 65, 330); g.stroke();
    // tetes raksasa: membengkak lalu jatuh siklik ke genangan resin
    const cyc = (f % 72) / 72;
    const dropY = cyc < 0.72 ? 352 + cyc * 26 : 371 + Math.pow((cyc - 0.72) / 0.28, 2) * 62;
    const dropS = cyc < 0.72 ? 0.62 + cyc * 0.42 : 0.92;
    ell(g, 74, 446, 56, 13, '#8e1420', INK, 4);
    ell(g, 58, 442, 20, 6, 'rgba(255,130,110,0.7)');
    drawDroplet(g, 74, dropY, dropS, cyc >= 0.72 ? 1.18 : 1);
  }
  g.restore(); };

const drawHook = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  drawTree(g, f, 0.88, 0, 92);
  bigText(g, 'IT', 0, -408, 128, '#ffffff');
  bigText(g, 'BLEEDS?!', 0, -284, 128, '#ff4a3a');
  g.restore(); };
const drawBet = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  drawTree(g, f, 0.6, 0, 216);
  const local = f - GRP.bet.a;
  const opts = [['A  REAL BLOOD', '#c21824'], ['B  RED RESIN', '#8e1420'], ['C  PAINTED TRICK', '#6e3a8e']];
  opts.forEach(([txt, col], i) => {
    const t = (local - i * 16) / 12;
    if (t > 0) pill(g, txt, 0, -416 + i * 104, 472, 86, 54, 'rgba(255,248,232,0.96)', col, 1, easeOutBack(t));
  });
  for (let i = 0; i < 5; i++) {
    const on = local > 66 + i * 24;
    ell(g, -96 + i * 48, 462, 15, 15, on ? '#ffd76a' : 'rgba(255,255,255,0.4)', INK, 4);
  }
  g.restore(); };
const drawPlace = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const prog = grpProg(f, 'place');
  drawTree(g, f, 0.7, -18, 178);
  pill(g, 'SOCOTRA, YEMEN', -52, -428, 430, 82, 56, 'rgba(23,48,62,0.94)', '#ffd76a',
    1, easeOutBack(prog / 0.08));
  // lencana peta: lingkaran laut teal + siluet pulau + pin merah
  if (prog > 0.1) {
    g.save(); g.translate(202, -318); g.scale(easeOutBack((prog - 0.1) / 0.1), easeOutBack((prog - 0.1) / 0.1));
    ell(g, 0, 0, 88, 88, '#3fa8bc', INK, 7);
    poly(g, [[-58, 12], [-34, -26], [6, -38], [44, -22], [62, 8], [34, 34], [-16, 40], [-50, 30]],
      '#e6d5ac', INK, 5);
    poly(g, [[-20, -6], [2, -30], [22, -8], [8, 12], [-12, 10]], '#9a8fa8');
    ell(g, 4, -44, 17, 17, '#d92b2b', INK, 4);
    poly(g, [[-9, -34], [17, -34], [4, -8]], '#d92b2b', INK, 4);
    ell(g, 4, -44, 6, 6, '#ffffff');
    g.restore();
  }
  if (prog > 0.38) pill(g, 'NOWHERE ELSE ON EARTH', 0, 448, 512, 74, 44,
    'rgba(23,48,62,0.94)', '#ffffff', 1, easeOutBack((prog - 0.38) / 0.08));
  if (prog > 0.62) { // panah ukur mahkota 12 m + tinggi 9 m
    const t = easeOutBack((prog - 0.62) / 0.1);
    g.save(); g.globalAlpha = Math.min(1, t);
    g.strokeStyle = '#17303e'; g.lineWidth = 8; g.lineCap = 'round';
    g.beginPath(); g.moveTo(-222, -96); g.lineTo(186, -96); g.stroke();
    for (const tx of [-222, 186]) { g.beginPath(); g.moveTo(tx, -118); g.lineTo(tx, -74); g.stroke(); }
    g.beginPath(); g.moveTo(-262, -66); g.lineTo(-262, 470); g.stroke();
    for (const ty of [-66, 470]) { g.beginPath(); g.moveTo(-284, ty); g.lineTo(-240, ty); g.stroke(); }
    g.restore();
    pill(g, '12 m CROWN', -18, -96, 252, 66, 42, '#ffd76a', INK, 1, t);
    pill(g, '9 m', -262, 196, 118, 64, 44, '#ffd76a', INK, 1, t);
  }
  g.restore(); };
const drawReveal = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const prog = grpProg(f, 'reveal');
  // batang close-up memenuhi kartu + tunggul cabang + daun di sudut atas
  poly(g, [[-196, 480], [-168, -300], [-120, -380], [120, -380], [168, -300], [196, 480]],
    '#9a7a56', INK, 8);
  poly(g, [[60, -380], [120, -380], [168, -300], [196, 480], [96, 480], [76, -60]],
    'rgba(90,64,40,0.4)');
  g.strokeStyle = 'rgba(70,48,28,0.55)'; g.lineWidth = 9; g.lineCap = 'round';
  for (const bx of [-118, -52, 118]) { g.beginPath(); g.moveTo(bx, -320);
    g.quadraticCurveTo(bx + 14, 60, bx - 8, 440); g.stroke(); }
  for (const [sx, sy] of [[-96, -140], [104, -60], [-120, 220], [122, 300]])
    ell(g, sx, sy, 20, 14, 'rgba(70,48,28,0.5)');
  for (const sgn of [-1, 1]) for (let i = 0; i < 6; i++) { // daun runcing sudut atas
    g.strokeStyle = i % 2 ? '#54803e' : '#3e6b34'; g.lineWidth = 13;
    g.beginPath(); g.moveTo(sgn * (150 + i * 22), -392);
    g.lineTo(sgn * (168 + i * 24), -472 + (i % 3) * 18); g.stroke();
  }
  // takik luka besar + aliran resin membengkak + tetes jatuh siklik
  poly(g, [[-72, -96], [58, -58], [44, 26], [-56, 8]], '#5a3a22', INK, 7);
  poly(g, [[-52, -78], [40, -50], [32, 4], [-40, -6]], '#3e2816');
  const flowW = 20 + prog * 22 + Math.sin(f * 0.12) * 4;
  g.strokeStyle = '#8e1420'; g.lineWidth = flowW; g.lineCap = 'round';
  g.beginPath(); g.moveTo(-4, -20); g.quadraticCurveTo(22, 130, 6, 268); g.stroke();
  g.strokeStyle = 'rgba(255,110,90,0.8)'; g.lineWidth = 8;
  g.beginPath(); g.moveTo(-14, -8); g.quadraticCurveTo(10, 130, -4, 252); g.stroke();
  const cyc = (f % 66) / 66;
  const dropY = cyc < 0.7 ? 292 + cyc * 34 : 316 + Math.pow((cyc - 0.7) / 0.3, 2) * 104;
  ell(g, 6, 452, 118, 24, '#8e1420', INK, 5);
  ell(g, -34, 444, 40, 10, 'rgba(255,130,110,0.7)');
  drawDroplet(g, 6, dropY, 0.98, cyc >= 0.7 ? 1.2 : 1);
  // label NOT BLOOD dicoret + pil RED RESIN
  bigText(g, 'NOT BLOOD', 0, -424, 86, '#ffffff');
  g.strokeStyle = '#d92b2b'; g.lineWidth = 17; g.lineCap = 'round';
  const slash = Math.min(1, prog / 0.16);
  g.beginPath(); g.moveTo(-238, -462); g.lineTo(-238 + 476 * slash, -386); g.stroke();
  if (prog > 0.3) {
    pill(g, "RED RESIN", -118, 356, 300, 78, 52, '#8e1420', '#ffffff', 1, easeOutBack((prog - 0.3) / 0.1));
    pill(g, "DRAGON'S BLOOD", 128, 356, 330, 78, 42, 'rgba(23,48,62,0.94)', '#ffd76a', 1, easeOutBack((prog - 0.42) / 0.1));
  }
  g.restore(); };
const drawWhy = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const prog = grpProg(f, 'why');
  bigText(g, 'TRADED FOR', 0, -424, 76, '#ffffff');
  bigText(g, '2,000 YEARS', 0, -336, 84, '#ffd76a');
  // bongkahan resin mengkilap di atas tikar anyaman tengah bawah
  ell(g, 0, 438, 252, 42, '#c8a86a', INK, 5);
  g.strokeStyle = 'rgba(90,64,32,0.6)'; g.lineWidth = 5;
  for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(i * 52, 404); g.lineTo(i * 58, 470); g.stroke(); }
  const chunks = [[-128, 392, 62], [-34, 366, 78], [72, 388, 66], [152, 408, 48], [6, 420, 54]];
  for (const [cx, cy, s] of chunks) {
    poly(g, [[cx - s, cy + s * 0.5], [cx - s * 0.55, cy - s * 0.62], [cx + s * 0.3, cy - s * 0.85],
      [cx + s, cy - s * 0.1], [cx + s * 0.6, cy + s * 0.55]], '#8e1420', INK, 6);
    poly(g, [[cx - s * 0.55, cy - s * 0.62], [cx + s * 0.3, cy - s * 0.85], [cx + s * 0.1, cy - s * 0.1],
      [cx - s * 0.4, cy]], 'rgba(255,110,90,0.55)');
    ell(g, cx - s * 0.28, cy - s * 0.42, s * 0.14, s * 0.2, 'rgba(255,255,255,0.85)');
  }
  // 4 ikon kegunaan 2x2 muncul bergantian ikut narasi
  const icons = [
    { x: -152, y: -158, label: 'DYE', draw: () => { // periuk pewarna + kain merah menetes
      poly(g, [[-56, -6], [56, -6], [42, 62], [-42, 62]], '#5a4630', INK, 6);
      ell(g, 0, -8, 56, 15, '#c21824', INK, 5);
      poly(g, [[-30, -66], [26, -66], [34, -14], [-22, -14]], '#e85a4a', INK, 5);
      drawDroplet(g, 44, 34, 0.32); } },
    { x: 152, y: -158, label: 'PIGMENT', draw: () => { // stoples bubuk merah + kuas
      rr(g, -48, -34, 96, 96, 16, 'rgba(214,238,244,0.75)', INK, 6);
      rr(g, -48, 6, 96, 56, 14, '#c21824');
      ell(g, 0, 6, 48, 13, '#e8282e');
      g.save(); g.rotate(0.6); rr(g, -9, -96, 18, 74, 8, '#c8a86a', INK, 4);
      poly(g, [[-13, -24], [13, -24], [0, 16]], '#8e1420', INK, 4); g.restore(); } },
    { x: -152, y: 128, label: 'MEDICINE', draw: () => { // lumpang + alu + daun
      poly(g, [[-62, -18], [62, -18], [40, 52], [-40, 52]], '#7a6a58', INK, 6);
      ell(g, 0, -18, 62, 16, '#a89a84', INK, 5);
      ell(g, -8, -20, 34, 10, '#8e1420');
      g.save(); g.translate(30, -52); g.rotate(0.7);
      rr(g, -13, -52, 26, 88, 13, '#5a4630', INK, 5); g.restore();
      ell(g, -52, -52, 26, 13, '#54803e', INK, 4); } },
    { x: 152, y: 128, label: 'VIOLIN VARNISH', draw: () => { // biola cokelat mengkilap
      ell(g, -16, 34, 46, 40, '#a85a28', INK, 6);
      ell(g, 8, -12, 38, 34, '#b86830', INK, 6);
      ell(g, -4, 12, 20, 26, '#c87838');
      g.save(); g.translate(38, -52); g.rotate(0.55);
      rr(g, -8, -58, 16, 66, 7, '#4a2e18', INK, 4);
      ell(g, 0, -66, 13, 13, '#4a2e18', INK, 4); g.restore();
      g.strokeStyle = '#3e2816'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(-30, 6); g.quadraticCurveTo(-18, 22, -30, 40); g.stroke();
      ell(g, -34, -2, 8, 16, 'rgba(255,220,170,0.8)'); } },
  ];
  icons.forEach((ic, i) => {
    const t = (prog - 0.14 - i * 0.17) / 0.1;
    if (t <= 0) return;
    g.save(); g.translate(ic.x, ic.y); g.scale(easeOutBack(t), easeOutBack(t));
    ell(g, 0, 0, 104, 104, 'rgba(255,248,232,0.95)', INK, 6);
    ic.draw();
    g.restore();
    pill(g, ic.label, ic.x, ic.y + 128, ic.label.length > 8 ? 272 : 168, 56, 36,
      'rgba(23,48,62,0.94)', '#ffd76a', 1, easeOutBack(t));
  });
  g.restore(); };
const drawTwist = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const prog = grpProg(f, 'twist');
  // matahari kering + kerucut bayangan mahkota ke akar
  ell(g, -218, -392, 50, 50, '#ffd76a', INK, 6);
  g.strokeStyle = '#ffd76a'; g.lineWidth = 9; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + f * 0.01;
    g.beginPath(); g.moveTo(-218 + Math.cos(a) * 62, -392 + Math.sin(a) * 62);
    g.lineTo(-218 + Math.cos(a) * 86, -392 + Math.sin(a) * 86); g.stroke(); }
  poly(g, [[-228, -96], [228, -96], [150, 452], [-150, 452]], 'rgba(46,84,41,0.20)');
  drawTree(g, f, 0.78, 0, 138, { noResin: true });
  // kabut melayang masuk mahkota + tetes embun jatuh ke akar
  for (let i = 0; i < 7; i++) {
    const cyc = ((f / 30) * 0.07 + i * 0.19) % 1;
    const mx = -330 + cyc * 660, my = -210 + (i % 3) * 46 + Math.sin(f * 0.04 + i * 2) * 10;
    g.globalAlpha = Math.sin(cyc * Math.PI) * 0.5 * Math.min(1, prog * 2);
    ell(g, mx, my, 104, 30, '#ffffff');
    ell(g, mx + 56, my - 16, 66, 24, '#ffffff');
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 9; i++) {
    const cyc = ((f / 30) * 0.3 + i * 0.23) % 1;
    const dx = -196 + i * 49, dy = -52 + cyc * 430;
    g.globalAlpha = Math.sin(cyc * Math.PI) * 0.9;
    drawDroplet(g, dx, dy, 0.17, 1.1);
  }
  g.globalAlpha = 1;
  // tetes resin kecil tetap di takik (identitas pohon)
  drawDroplet(g, 58, 330, 0.5);
  if (prog > 0.08) pill(g, 'CATCHES MIST', 96, -420, 348, 76, 50,
    'rgba(23,48,62,0.94)', '#aee6ff', 1, easeOutBack((prog - 0.08) / 0.1));
  if (prog > 0.5) pill(g, 'SHADES THE ROOTS', 0, 448, 452, 74, 46,
    'rgba(23,48,62,0.94)', '#ffd76a', 1, easeOutBack((prog - 0.5) / 0.1));
  g.restore(); };
const drawClose = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  drawTree(g, f, 0.88, 0, 92);
  bigText(g, 'IT', 0, -408, 128, '#ffffff');
  bigText(g, 'BLEEDS?!', 0, -284, 128, '#ff4a3a');
  rr(g, -252, 330, 504, 128, 36, 'rgba(23,48,62,0.94)', '#ffd76a', 6);
  g.fillStyle = '#ffd76a'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 44px Arial'; g.fillText('TOMORROW: A QUIZ', 0, 368);
  g.font = '900 40px Arial'; g.fillText('YOUR EYES WILL LOSE', 0, 420);
  g.restore(); };
export const fxAt = (f) => {
  const S = shotAt(f), bucket = Math.floor(f / 2);
  const hero = { hook: drawHook, bet: drawBet, place: drawPlace, reveal: drawReveal,
    why: drawWhy, twist: drawTwist, close: drawClose }[S.grp];
  return [FX('dthero-' + S.grp + '-' + bucket, hero(f), [570, 0.45, 0.9], 1.96, { alpha: 0.99, order: 7 })];
};
