// Quiz true-or-false "darah biru" — desain L, tayang 2 Jan 2027 02:00 WIB.
// Kuis 34 dtk (30-35) satu ronde: frame 0 forearm veins biru menyala +
// "BLUE BLOOD?", taruhan TRUE/FALSE detik 3-8, reveal tengah FALSE +
// tabung darah merah (gelap->scarlet, tidak pernah biru), why = cross-
// section kulit (biru scatter dangkal, merah dive lebih dalam), twist =
// horseshoe crab pantai (hemocyanin tembaga, darah benar-benar biru),
// close loop balik frame 0 + janji "Tomorrow: a tree that bleeds."
// Cast BARU lab technician (ponytail hitam, scrubs teal, kacamata) beda
// total dari hiker/storm/natron. Stage lab x=540 + pantai x=554 di
// engine/main.js: lab terang mint/putih, rak flask warna, bench +
// mikroskop, poster diagram vena; pantai pasir + air teal dangkal.
// Environment beda total dari 3 episode terakhir (waterfall moorland
// Peak District, Lightning prairie badai, Lake Natron danau soda).
// Fakta (prep 31 Des, NIH NIGMS + MBL): darah manusia selalu merah
// (oksigen = scarlet terang, tanpa = merah gelap, hemoglobin besi);
// vena tampak biru = optik kulit menyebar/menyaring cahaya. Horseshoe
// crab memakai hemocyanin (tembaga) -> darah biru saat teroksigenasi.
import { idle, blinkAt, camFromKeys, q, flightCam } from './motion.js';
export const FPS = 30, TOTAL = 1020, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 47, light: 'lab' },
  { id: 'hook2', grp: 'hook', a: 48, b: 95, light: 'lab' },
  { id: 'bet1', grp: 'bet', a: 96, b: 174, light: 'lab' },
  { id: 'bet2', grp: 'bet', a: 175, b: 254, light: 'lab' },
  { id: 'reveal1', grp: 'reveal', a: 255, b: 359, light: 'lab' },
  { id: 'reveal2', grp: 'reveal', a: 360, b: 464, light: 'lab' },
  { id: 'why1', grp: 'why', a: 465, b: 584, light: 'lab' },
  { id: 'why2', grp: 'why', a: 585, b: 704, light: 'lab' },
  { id: 'twist1', grp: 'twist', a: 705, b: 816, light: 'shore' },
  { id: 'twist2', grp: 'twist', a: 817, b: 929, light: 'shore' },
  { id: 'close1', grp: 'close', a: 930, b: 974, light: 'lab' },
  { id: 'close2', grp: 'close', a: 975, b: 1019, light: 'lab' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
export const LIGHTS = {
  // lab terang: dinding mint/putih, cahaya klinis sejuk, hero biru menyala.
  lab:   { az: 100, el: 52, sky: '#e8f4f2', ground: '#9ab8b2', hemi: 1.25, sun: '#ffffff', sunI: 1.9, fog: '#dcefe c'.replace(' ',''), fogNear: 30, fogFar: 220, skyTop: '#bfe0dc', skyHor: '#eef7f4', sunDisc: '#ffffff', sunSize: 0, sat: 1.1, gain: '#ffffff', waterDeep: '#2f6f8f', waterShal: '#5fa8bf', glint: '#e9f6ff', vig: 0.12, shadowExt: 18 },
  // pantai twist: langit biru cerah, pasir krem, air teal dangkal.
  shore: { az: 95, el: 58, sky: '#e2f2fa', ground: '#cbb98e', hemi: 1.2, sun: '#fff4d8', sunI: 2.3, fog: '#e2f0f4', fogNear: 34, fogFar: 280, skyTop: '#3a8ac2', skyHor: '#eaf4ec', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.12, gain: '#ffffff', waterDeep: '#2f7f9f', waterShal: '#6fc4cf', glint: '#ffd9a0', vig: 0.12, shadowExt: 18 },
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
// Kamera: hook/close PERSIS sama (loop balik frame 0). Hero kartu tengah
// besar, cast pojok bawah tidak menutup hero.
const CAMS = {
  hook:   [[540.0, 2.75, 10.1], [540.0, 2.55, -1.0], 52],
  bet:    [[540.0, 2.75, 10.4], [540.0, 2.55, -1.0], 53],
  reveal: [[540.3, 2.75, 9.9], [540.0, 2.55, -1.0], 52],
  why:    [[539.7, 2.85, 10.2], [540.0, 2.5, -1.0], 53],
  twist:  [[554.0, 2.65, 10.2], [554.0, 2.35, -1.0], 52],
  close:  [[540.0, 2.75, 10.1], [540.0, 2.55, -1.0], 52],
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
      : [(p0[0] < 540 ? 0.25 : -0.25), -0.1, -0.45, -2];
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + drift[0], p0[1] + drift[1], p0[2] + drift[2]], look: lk, fov: fov + v[3] + drift[3] },
    ], ff, { creep: S.grp === 'close' ? 0 : 0.0012 });
  }, { glide: 16, rollAmp: 0.5 });
  if (shotAt(f).grp === 'close') c.roll = (c.roll || 0) * Math.max(0, 1 - (f - 930) / 16);
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f);
  return { focus: dist(C.pos, [shotAt(f).grp === 'twist' ? 554 : 540, 2.5, 0.5]), cinf: 1.6, near: 0.8 }; };
export const worldAt = (f) => ({
  helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
  prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
  festival: false, yoro: false, quiz: false, nyos: false, marrakech: false,
  shanay: false, oddone: false, natron: false, storm: false, falls: false,
  blueblood: { shore: shotAt(f).grp === 'twist' },
});
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 163);
  const pose = {
    hook:   { expr: 'shock', L: 'cheek', R: 'point', look: -0.4 },
    bet:    { expr: 'grin', L: 'up', R: 'up', look: 0 },
    reveal: { expr: 'shock', L: 'point', R: 'cheek', look: -0.4 },
    why:    { expr: 'smile', L: 'hip', R: 'point', look: -0.3 },
    twist:  { expr: 'shock', L: 'cheek', R: 'point', look: 0.4 },
    close:  { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 163, blink: blinkAt(f, 163), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const spot = {
    hook:   [541.12, 3.0, 0.72],
    bet:    [538.98, 3.1, 0.7],
    reveal: [541.18, 3.0, 0.7],
    why:    [541.22, 3.1, 0.68],
    twist:  [552.88, 3.0, 0.72],
    close:  [541.12, 3.0, 0.72],
  }[S.grp];
  return [{ key: 'bbtech' + JSON.stringify(oo), draw: (p) => T.charL(p, 'labTech', oo),
    x: spot[0], y: 0, z: spot[1], s: spot[2], tint: '#ffffff', ground: 0 }];
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });

// ---------- hero canvas (600x1000, pusat 300,500) ----------
const INK = '#17303e';
const rr = (g, x, y, w, h, rad, fill, stroke, lw) => { g.beginPath(); g.roundRect(x, y, w, h, rad);
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.stroke(); } };
const ell = (g, x, y, rx, ry, fill, stroke, lw) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7);
  if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 5; g.stroke(); } };
const bigText = (g, txt, x, y, px, fill) => { g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.font = `900 ${px}px Arial`;
  g.strokeStyle = INK; g.lineWidth = px * 0.16; g.strokeText(txt, x, y);
  g.fillStyle = fill; g.fillText(txt, x, y); g.restore(); };
const mix = (a, b, t) => _mixHex(a, b, Math.min(1, Math.max(0, t)));

// Forearm diagonal + tangan, vena biru menyala bercabang (hero frame 0).
const drawForearm = (g, pulse, scale = 1, ox = 0, oy = 0) => {
  g.save(); g.translate(ox, oy); g.scale(scale, scale);
  // lengan: kapsul kulit tebal dari kiri-bawah ke pergelangan kanan-atas
  g.lineCap = 'round';
  g.strokeStyle = '#c98a5a'; g.lineWidth = 252;
  g.beginPath(); g.moveTo(-300, 470); g.quadraticCurveTo(-120, 210, 55, -40); g.stroke();
  g.strokeStyle = '#e8b088'; g.lineWidth = 228;
  g.beginPath(); g.moveTo(-300, 462); g.quadraticCurveTo(-122, 202, 52, -48); g.stroke();
  g.strokeStyle = 'rgba(255,225,195,0.75)'; g.lineWidth = 74;
  g.beginPath(); g.moveTo(-282, 400); g.quadraticCurveTo(-140, 170, 8, -52); g.stroke();
  // telapak + jari di ujung pergelangan
  ell(g, 118, -104, 84, 92, '#e8b088', '#c98a5a', 6);
  const fingers = [[58, -268, 25, 96], [112, -296, 27, 112], [168, -284, 26, 102], [220, -244, 23, 80]];
  for (const [fx, fy, frx, fry] of fingers) ell(g, fx, fy, frx, fry, '#eeb98f', '#c98a5a', 6);
  ell(g, 196, -96, 30, 62, '#eeb98f', '#c98a5a', 6); // ibu jari
  // vena bercabang menyala: glow biru + inti terang, denyut ikut pulse
  const veins = [
    [[-268, 428], [-150, 218], [-38, 44], [44, -66]],
    [[-196, 316], [-96, 262], [-6, 196]],
    [[-118, 168], [-14, 138], [66, 84]],
    [[-150, 218], [-212, 128], [-196, 26]],
    [[-38, 44], [30, 8], [96, -22]],
    [[-228, 372], [-132, 352], [-52, 300]],
  ];
  g.save(); g.shadowColor = '#38b6ff'; g.shadowBlur = 30;
  g.globalAlpha = 0.72 + 0.28 * pulse;
  for (const v of veins) { g.strokeStyle = '#1e6fe8'; g.lineWidth = 17;
    g.beginPath(); v.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  g.restore();
  g.globalAlpha = 0.85 + 0.15 * pulse;
  for (const v of veins) { g.strokeStyle = '#aee6ff'; g.lineWidth = 6;
    g.beginPath(); v.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); }
  g.globalAlpha = 1;
  g.restore();
};
const drawHook = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.16);
  drawForearm(g, pulse, 0.98, -28, 96);
  bigText(g, 'BLUE', 0, -356, 148, '#ffffff');
  bigText(g, 'BLOOD?', 0, -218, 148, '#54c8ff');
  g.restore(); };
const stamp = (g, word, x, y, col, rot, scale, alpha, crack) => {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(scale, scale); g.globalAlpha = alpha;
  rr(g, -138, -62, 276, 124, 22, 'rgba(255,255,255,0.92)', col, 13);
  g.fillStyle = col; g.font = '900 76px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(word, 0, 4);
  if (crack) { g.strokeStyle = '#5a6a72'; g.lineWidth = 7; g.beginPath();
    g.moveTo(-90, -58); g.lineTo(-30, -6); g.lineTo(-58, 34); g.lineTo(6, 60);
    g.moveTo(-30, -6); g.lineTo(52, -30); g.lineTo(96, 18); g.stroke(); }
  g.restore(); };
const easeOutBack = (t) => { t = Math.min(1, Math.max(0, t)); const c = 1.9;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const drawBet = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.16);
  drawForearm(g, pulse, 0.62, 0, 168);
  bigText(g, 'TRUE OR', 0, -392, 104, '#ffffff');
  bigText(g, 'FALSE?', 0, -292, 118, '#ffd76a');
  const local = f - GRP.bet.a;
  stamp(g, 'TRUE', -148, -96, '#1e9e4a', -0.16, easeOutBack(local / 11), 1, false);
  stamp(g, 'FALSE', 150, -82, '#d92b2b', 0.14, easeOutBack((local - 14) / 11), local > 12 ? 1 : 0, false);
  // countdown dots taruhan (detik 3-8)
  for (let i = 0; i < 5; i++) {
    const on = local > 30 + i * 24;
    ell(g, -96 + i * 48, 428, 15, 15, on ? '#ffd76a' : 'rgba(255,255,255,0.35)', INK, 4);
  }
  g.restore(); };
const drawReveal = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const prog = grpProg(f, 'reveal');
  const oxy = Math.min(1, Math.max(0, (prog - 0.18) / 0.55));
  stamp(g, 'TRUE', -158, -392, '#8a9aa2', -0.16, 0.82, 0.4, true);
  stamp(g, 'FALSE', 128, -386, '#d92b2b', 0.1, 1.06, 1, false);
  // tabung darah raksasa: cairan merah gelap -> scarlet terang, tak pernah biru
  const tx = -104, ty = -268, tw = 208, th = 620;
  g.save();
  g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + tw, ty); g.lineTo(tx + tw, ty + th - 96);
  g.quadraticCurveTo(tx + tw, ty + th, tx + tw / 2, ty + th);
  g.quadraticCurveTo(tx, ty + th, tx, ty + th - 96); g.closePath(); g.clip();
  g.fillStyle = 'rgba(214,238,244,0.55)'; g.fillRect(tx, ty, tw, th);
  const liqY = ty + 128;
  g.fillStyle = mix('#5e101c', '#e8282e', oxy);
  g.fillRect(tx, liqY, tw, th);
  g.fillStyle = mix('#7e1a28', '#ff5a4e', oxy);
  g.beginPath(); g.ellipse(0, liqY, tw / 2, 26, 0, 0, 7); g.fill();
  // gelembung O2 naik di cairan
  for (let i = 0; i < 26; i++) {
    const cyc = ((f / 30) * (0.24 + (i % 5) * 0.045) + i * 0.37) % 1;
    const bx = -78 + ((i * 53) % 156), by = ty + th - 30 - cyc * (th - 190);
    ell(g, bx, by, 7 + (i % 4) * 3.4, 7 + (i % 4) * 3.4, 'rgba(255,255,255,0.5)', 'rgba(255,255,255,0.85)', 2.5);
  }
  g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(tx + 22, ty + 18, 30, th - 90);
  g.restore();
  g.strokeStyle = '#7fa8b8'; g.lineWidth = 11; g.beginPath();
  g.moveTo(tx, ty); g.lineTo(tx + tw, ty); g.lineTo(tx + tw, ty + th - 96);
  g.quadraticCurveTo(tx + tw, ty + th, tx + tw / 2, ty + th);
  g.quadraticCurveTo(tx, ty + th, tx, ty + th - 96); g.closePath(); g.stroke();
  rr(g, tx - 16, ty - 34, tw + 32, 40, 14, '#d92b2b', INK, 5); // tutup tabung merah
  // label oksigen + panah
  ell(g, 196, -96, 62, 62, '#54c8ff', INK, 6);
  g.fillStyle = '#ffffff'; g.font = '900 52px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('O₂', 196, -92);
  g.strokeStyle = '#54c8ff'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath();
  g.moveTo(150, -58); g.quadraticCurveTo(96, 6, 108, 66); g.stroke();
  bigText(g, oxy < 0.5 ? 'DARK RED' : 'BRIGHT RED', -6, 438, 74, oxy < 0.5 ? '#ff8a7a' : '#ff4a3a');
  g.restore(); };
const drawWhy = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const prog = grpProg(f, 'why');
  bigText(g, 'ONLY LOOKS BLUE', 0, -404, 54, '#ffffff');
  // matahari + sinar putih masuk
  ell(g, -196, -262, 52, 52, '#ffd76a', INK, 6);
  g.strokeStyle = '#ffd76a'; g.lineWidth = 9; g.lineCap = 'round';
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + f * 0.01;
    g.beginPath(); g.moveTo(-196 + Math.cos(a) * 64, -262 + Math.sin(a) * 64);
    g.lineTo(-196 + Math.cos(a) * 88, -262 + Math.sin(a) * 88); g.stroke(); }
  // blok cross-section kulit berlapis
  const bx = -252, by = -96, bw = 504, bh = 470;
  rr(g, bx, by, bw, bh, 30, '#e8a878', INK, 7);
  g.save(); g.beginPath(); g.roundRect(bx, by, bw, bh, 30); g.clip();
  g.fillStyle = '#f4cf9f'; g.fillRect(bx, by, bw, 64);            // epidermis
  g.fillStyle = '#e8a878'; g.fillRect(bx, by + 64, bw, 250);      // dermis
  g.fillStyle = '#f6e3b8'; g.fillRect(bx, by + 314, bw, bh - 314); // lemak
  for (let i = 0; i < 18; i++) ell(g, bx + 36 + (i * 97) % 440, by + 348 + (i % 3) * 38, 26, 19, 'rgba(232,190,110,0.8)');
  // vena horizontal merah gelap di dalam, permukaan tampak biru di atasnya
  rr(g, bx + 26, by + 226, bw - 52, 84, 42, '#6e1420', '#4a0c16', 6);
  rr(g, bx + 26, by + 226, bw - 52, 30, 15, 'rgba(84,160,255,0.55)');
  g.fillStyle = 'rgba(120,190,255,0.35)';
  g.beginPath(); g.ellipse(0, by + 30, 210, 34, 0, 0, 7); g.fill(); // kilau biru permukaan
  g.restore();
  // sinar: biru scatter dangkal (zigzag keluar), merah dive ke vena terserap
  const rayP = Math.min(1, prog * 1.6);
  g.lineCap = 'round';
  g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.beginPath();
  g.moveTo(-168, -214); g.lineTo(-96, by + 6); g.stroke();
  g.strokeStyle = '#38a8ff'; g.lineWidth = 11; g.shadowColor = '#38b6ff'; g.shadowBlur = 16;
  g.beginPath(); g.moveTo(-96, by + 6);
  const zig = [[-40, by + 58], [22, by + 18], [84, by + 66], [150, by + 10], [206, -168]];
  zig.slice(0, Math.max(1, Math.round(zig.length * rayP))).forEach((q) => g.lineTo(q[0], q[1]));
  g.stroke(); g.shadowBlur = 0;
  g.strokeStyle = '#ff3a2e'; g.lineWidth = 13; g.beginPath();
  g.moveTo(-128, -198); g.lineTo(-30, by + 12);
  g.lineTo(-30 + 96 * rayP, by + 12 + 214 * rayP); g.stroke();
  if (rayP > 0.85) { ell(g, 66, by + 238, 34, 24, 'rgba(255,90,60,0.75)'); } // merah terserap vena
  // label dua sinar
  rr(g, 42, -286, 252, 66, 30, 'rgba(23,48,62,0.92)', '#38a8ff', 5);
  g.fillStyle = '#aee6ff'; g.font = '900 30px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('BLUE SCATTERS', 168, -251);
  rr(g, -266, 396, 330, 66, 30, 'rgba(23,48,62,0.92)', '#ff5a4e', 5);
  g.fillStyle = '#ffb0a0'; g.font = '900 30px Arial';
  g.fillText('RED DIVES DEEPER', -101, 431);
  g.restore(); };
const drawTwist = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const prog = grpProg(f, 'twist');
  const blue = Math.min(1, Math.max(0, (prog - 0.3) / 0.45));
  bigText(g, 'REAL BLUE BLOOD', 0, -404, 56, '#54c8ff');
  // horseshoe crab: kubah cangkang bersegmen + duri samping + ekor panjang
  const bob = Math.sin(f * 0.09) * 7;
  g.save(); g.translate(-52, 30 + bob);
  g.strokeStyle = '#5a4a34'; g.lineWidth = 17; g.lineCap = 'round'; g.beginPath();
  g.moveTo(0, 196); g.quadraticCurveTo(14, 330, 30, 452); g.stroke(); // ekor telson
  for (const sgn of [-1, 1]) for (let i = 0; i < 4; i++) { // kaki kecil
    g.strokeStyle = '#6e5a40'; g.lineWidth = 13; g.beginPath();
    g.moveTo(sgn * (96 + i * 26), 168 + i * 8);
    g.lineTo(sgn * (150 + i * 30), 222 + i * 10); g.stroke(); }
  g.beginPath(); g.ellipse(0, 60, 248, 152, 0, Math.PI, 0);
  g.quadraticCurveTo(228, 196, 120, 210); g.lineTo(-120, 210);
  g.quadraticCurveTo(-228, 196, -228, 60); g.closePath();
  g.fillStyle = '#8a7350'; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
  g.save(); g.clip();
  g.fillStyle = 'rgba(255,240,210,0.35)';
  g.beginPath(); g.ellipse(-70, -30, 130, 76, -0.4, 0, 7); g.fill();
  g.strokeStyle = 'rgba(60,44,26,0.55)'; g.lineWidth = 8;
  for (const yy of [26, 92, 152]) { g.beginPath(); g.ellipse(0, yy - 96, 232, 150, 0, 0.25, Math.PI - 0.25); g.stroke(); }
  g.beginPath(); g.moveTo(0, -108); g.lineTo(0, 208); g.stroke();
  g.restore();
  for (const sgn of [-1, 1]) for (let i = 0; i < 5; i++) { // duri tepi cangkang
    const a = 0.35 + i * 0.32;
    g.fillStyle = '#6e5a40'; g.beginPath();
    g.moveTo(sgn * Math.cos(a) * 216, 60 + Math.sin(a) * 142);
    g.lineTo(sgn * (Math.cos(a) * 216 + 42), 60 + Math.sin(a) * 142 + 20);
    g.lineTo(sgn * Math.cos(a) * 200, 60 + Math.sin(a) * 142 + 34);
    g.closePath(); g.fill(); }
  ell(g, -58, -34, 15, 19, '#2b201c'); ell(g, 58, -34, 15, 19, '#2b201c'); // mata
  ell(g, -63, -42, 5, 6, '#ffffff'); ell(g, 53, -42, 5, 6, '#ffffff');
  g.restore();
  // tetes darah: bening -> biru saat O2 mengikat tembaga
  g.save(); g.translate(196, -128);
  g.beginPath(); g.moveTo(0, -108);
  g.quadraticCurveTo(74, 6, 66, 58); g.quadraticCurveTo(56, 122, 0, 122);
  g.quadraticCurveTo(-56, 122, -66, 58); g.quadraticCurveTo(-74, 6, 0, -108);
  g.closePath();
  g.fillStyle = mix('#d8eef4', '#1e6fe8', blue); g.fill();
  g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  g.save(); g.clip();
  for (const [dx, dy] of [[-30,6],[8,-16],[36,22],[-12,44],[26,72],[-38,66],[2,92],[44,58],[-24,102]]) ell(g, dx, dy, 10, 10, '#e8842e', '#9a5214', 3); // titik tembaga
  g.fillStyle = 'rgba(255,255,255,0.5)';
  g.beginPath(); g.ellipse(-26, 8, 15, 44, 0.35, 0, 7); g.fill();
  g.restore(); g.restore();
  ell(g, 196, 92, 38, 38, '#54c8ff', INK, 6);
  g.fillStyle = '#ffffff'; g.font = '900 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('O₂', 196, 96);
  rr(g, -216, 396, 432, 72, 34, 'rgba(23,48,62,0.94)', '#e8842e', 6);
  g.fillStyle = '#ffc890'; g.font = '900 46px Arial';
  g.fillText('COPPER, NOT IRON', 0, 434);
  g.restore(); };
const drawClose = (f) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const pulse = 0.5 + 0.5 * Math.sin(f * 0.16);
  drawForearm(g, pulse, 0.98, -28, 96);
  bigText(g, 'BLUE', 0, -356, 148, '#ffffff');
  bigText(g, 'BLOOD?', 0, -218, 148, '#54c8ff');
  rr(g, -262, 372, 524, 78, 36, 'rgba(23,48,62,0.94)', '#ffd76a', 6);
  g.fillStyle = '#ffd76a'; g.font = '900 28px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('TOMORROW: A TREE THAT BLEEDS', 0, 413);
  g.restore(); };
export const fxAt = (f) => {
  const S = shotAt(f), bucket = Math.floor(f / 2);
  const hero = { hook: drawHook, bet: drawBet, reveal: drawReveal, why: drawWhy, twist: drawTwist, close: drawClose }[S.grp];
  const x = S.grp === 'twist' ? 554 : 540;
  return [FX('bbhero-' + S.grp + '-' + bucket, hero(f), [x, 0.45, 0.9], 1.96, { alpha: 0.99, order: 7 })];
};
