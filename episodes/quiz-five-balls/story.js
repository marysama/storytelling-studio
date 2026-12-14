// Quiz 15 Des 2026 — Five Balls, One Is Different.
// Konsep unik rotasi kuis #1 (engagement-playbook). Stage studio x=150.
// Shuffle JUJUR: bola bertukar posisi lewat busur kontinu yang terlihat,
// tidak ada teleport/cut. Bola merah (identitas 2) mulai slot 3, berakhir
// slot 4 (reveal "number four") — diverifikasi simulasi swap di bawah.
// Pembuka waktu+tempat+tantangan, penutup ilmiah MOT (crowding/swap +
// peluang 1 dari 5), janji besok spesifik. Karakter L host, satu narator.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 1350, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 129, light: 'studio' },
  { id: 'mark1', grp: 'mark', a: 130, b: 234, light: 'studio' },
  { id: 'match1', grp: 'match', a: 235, b: 319, light: 'studio' },
  { id: 'slow1', grp: 'slow', a: 320, b: 454, light: 'studio' },
  { id: 'fast1', grp: 'fast', a: 455, b: 609, light: 'studio' },
  { id: 'guess1', grp: 'guess', a: 610, b: 714, light: 'studio' },
  { id: 'lock1', grp: 'lock', a: 715, b: 819, light: 'studio' },
  { id: 'reveal1', grp: 'reveal', a: 820, b: 924, light: 'studio' },
  { id: 'why1', grp: 'why', a: 925, b: 1034, light: 'studio' },
  { id: 'why2', grp: 'why', a: 1035, b: 1144, light: 'studio' },
  { id: 'odds1', grp: 'odds', a: 1145, b: 1254, light: 'studio' },
  { id: 'next1', grp: 'next', a: 1255, b: 1349, light: 'studio' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  studio: { az: 90, el: 55, sky: '#bfe0ea', ground: '#3a2c20', hemi: 1.05, sun: '#fff0d0', sunI: 2.2, fog: '#14424e', fogNear: 26, fogFar: 120, skyTop: '#0e2e3a', skyHor: '#1a5464', sunDisc: '#fff3d0', sunSize: 0, sat: 1.08, gain: '#ffffff', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.16, shadowExt: 14 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
// kamera terbang kontinu; sub-komposisi berubah tiap shot (<=4,5 dtk),
// sudut/jarak berganti wide -> medium -> close -> sisi, bola selalu terbaca.
const CAMS = {
  hook:   [[150, 2.6, 8.4], [150, 1.9, -0.6], 50],
  mark:   [[149.2, 2.5, 7.4], [150.1, 2.0, -0.4], 48],
  match:  [[150.8, 2.7, 7.6], [150, 1.95, -0.4], 49],
  slow:   [[148.9, 2.9, 8.2], [150.2, 1.9, -0.5], 52],
  fast:   [[151.1, 2.8, 8.0], [149.9, 1.95, -0.5], 52],
  guess:  [[150, 2.4, 7.2], [150, 1.8, -0.3], 47],
  lock:   [[149.4, 2.3, 6.8], [150.1, 1.85, -0.3], 46],
  reveal: [[150.6, 2.5, 7.0], [150.2, 1.9, -0.3], 47],
  why:    [[148.8, 2.6, 7.8], [150.1, 1.9, -0.5], 50],
  odds:   [[151.2, 2.6, 7.8], [149.9, 1.9, -0.5], 50],
  next:   [[150, 2.7, 8.6], [150, 1.9, -0.6], 51],
};
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    const drift = (ff - S.a) / Math.max(1, S.b - S.a);
    return camFromKeys([
      { f: S.a, pos, look, fov },
      { f: S.b, pos: [pos[0] + (pos[0] < 150 ? 0.55 : -0.55), pos[1] - 0.12, pos[2] - 0.7], look, fov: fov - 3 },
    ], ff, {});
  });
  c.flash = 0; c.shadowAt = [150, 1.5, 0]; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [150, 2, 0]), cinf: 1.4, near: 0.8 }; };

// ---------- bola: identitas, slot, swap jujur ----------
const SLOT_X = [148.3, 149.15, 150, 150.85, 151.7];
const BALL_Y = 2.02, RED = 2; // identitas bola berbeda
// swap slot [a,b] mulai frame s, durasi d. 3 lambat lalu 5 cepat.
// Semua swap adjacent (papasan dekat terbaca, tidak menembus bola diam).
// Jalur bola merah: slot 3 ->3 ->2 ->1 ->1 ->1 ->2 ->3 ->4 (reveal nomor 4).
const SWAPS = [
  { a: 3, b: 4, s: 330, d: 42 }, { a: 1, b: 2, s: 378, d: 42 }, { a: 0, b: 1, s: 424, d: 34 },
  { a: 3, b: 4, s: 462, d: 26 }, { a: 1, b: 2, s: 492, d: 26 }, { a: 0, b: 1, s: 522, d: 26 },
  { a: 1, b: 2, s: 552, d: 26 }, { a: 2, b: 3, s: 582, d: 26 },
];
const MATCH_F = 268;   // semua bola jadi biru
const REVEAL_F = 852;  // bola berbeda merah lagi
function ballsAt(f) {
  // posisi tiap identitas dihitung dari riwayat swap (kontinu, tanpa teleport)
  const pos = SLOT_X.map((x) => ({ x, y: BALL_Y, z: 0 }));
  const slotOf = [0, 1, 2, 3, 4]; // slotOf[identitas]
  const atSlot = [0, 1, 2, 3, 4]; // atSlot[slot] = identitas
  for (const sw of SWAPS) {
    if (f < sw.s) break;
    const idA = atSlot[sw.a], idB = atSlot[sw.b];
    if (f >= sw.s + sw.d) {
      pos[idA].x = SLOT_X[sw.b]; pos[idB].x = SLOT_X[sw.a];
      atSlot[sw.a] = idB; atSlot[sw.b] = idA; slotOf[idA] = sw.b; slotOf[idB] = sw.a;
    } else {
      const t = M.smooth((f - sw.s) / sw.d);
      const arc = Math.sin(t * Math.PI);
      pos[idA].x = SLOT_X[sw.a] + (SLOT_X[sw.b] - SLOT_X[sw.a]) * t;
      pos[idB].x = SLOT_X[sw.b] + (SLOT_X[sw.a] - SLOT_X[sw.b]) * t;
      pos[idA].y = BALL_Y + arc * 0.55;          // satu lewat atas
      pos[idB].y = BALL_Y + arc * 0.12;          // satu lewat bawah: papasan dekat terbaca
      pos[idA].z = arc * 0.35; pos[idB].z = -arc * 0.25;
      break; // swap berikutnya belum mulai (jadwal tidak tumpang tindih)
    }
  }
  return pos.map((p, id) => {
    const isRed = id === RED && (f < MATCH_F || f >= REVEAL_F);
    let s = 1;
    if (id === RED && f >= 130 && f < MATCH_F) s = 1 + 0.10 * Math.sin((f - 130) * 0.22); // pulse penanda
    if (id === RED && f >= REVEAL_F && f < REVEAL_F + 40) s = 1 + 0.22 * Math.sin(Math.min(1, (f - REVEAL_F) / 40) * Math.PI);
    const bob = (f < 320 || f >= 610) ? 0.03 * Math.sin(f * 0.09 + id * 1.7) : 0;
    return { x: p.x, y: p.y + bob, z: p.z, s, color: isRed ? '#e0342e' : '#2a7fd4' };
  });
}
export const worldAt = (f) => ({
  helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
  prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
  festival: false, yoro: false, quiz: true, balls: ballsAt(f),
});

// ---------- aktor: karakter L host studio ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 41);
  const pose = {
    hook:   { expr: 'grin', L: 'hang', R: 'point', look: 0.4 },
    mark:   { expr: 'smile', L: 'hang', R: 'point', look: 0.5 },
    match:  { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.3 },
    slow:   { expr: 'neutral', L: 'hip', R: 'point', look: 0.45 },
    fast:   { expr: 'shock', L: 'cheek', R: 'point', look: 0.2 },
    guess:  { expr: 'grin', L: 'up', R: 'up', look: 0 },
    lock:   { expr: 'neutral', L: 'cross', R: 'cross', look: 0.3 },
    reveal: { expr: 'grin', L: 'up', R: 'up', look: 0.4 },
    why:    { expr: 'smile', L: 'belly', R: 'point', look: 0.45 },
    odds:   { expr: 'smile', L: 'point', R: 'belly', look: -0.2 },
    next:   { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 41, blink: blinkAt(f, 41), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  return [{ key: 'host' + JSON.stringify(oo), draw: (p) => T.charL(p, 'yoroGirl', oo),
    x: 148.55, y: 0, z: 2.9, s: 0.78, tint: '#fff2e0', ground: 0 }];
};

// ---------- fx: nomor, ring penanda, countdown, confetti ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const drawNumber = (n, hot) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = hot ? '#e0342e' : '#14424e'; g.strokeStyle = '#ffd76a'; g.lineWidth = 10;
  g.beginPath(); g.arc(0, 0, 120, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 150px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 0, 8); g.restore(); };
const drawRing = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.strokeStyle = '#ffd76a'; g.lineWidth = 16; g.setLineDash([46, 30]); g.lineDashOffset = -phase * 76;
  g.beginPath(); g.arc(0, 0, 215, 0, 7); g.stroke(); g.restore(); };
const drawCountdown = (frac) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 26;
  g.beginPath(); g.arc(0, 0, 170, 0, 7); g.stroke();
  g.strokeStyle = '#ffd76a'; g.lineCap = 'round';
  g.beginPath(); g.arc(0, 0, 170, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 120px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('?', 0, 6); g.restore(); };
const drawConfetti = (phase, seed) => (p) => { const g = p.g; g.save();
  const cols = ['#e0342e', '#ffd76a', '#2a7fd4', '#3dba6b', '#e86a92'];
  for (let i = 0; i < 42; i++) {
    const x = ((i * 149 + seed * 83) % 580) + 10;
    const y = ((i * 211 + seed * 57 + phase * 900) % 980) + 10;
    g.save(); g.translate(x, y); g.rotate(i * 1.3 + phase * 6);
    g.fillStyle = cols[i % 5]; g.fillRect(-13, -6, 26, 12); g.restore();
  }
  g.restore(); };
const drawQuestion = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#7a5410'; g.lineWidth = 8;
  g.font = '900 340px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); };
export const fxAt = (f, T) => {
  const out = [], balls = ballsAt(f);
  // ring emas mengelilingi bola merah saat penanda + reveal
  if ((f >= 130 && f < MATCH_F) || f >= REVEAL_F) {
    const b = balls[RED];
    out.push(FX('ring' + q((f % 20) / 20, 2), drawRing((f % 20) / 20), [b.x, b.y - 0.85, b.z + 0.2], 0.62, { alpha: 0.95, order: 7 }));
  }
  // nomor 1-5 di depan pedestal mulai fase tebak; nomor 4 menyala saat reveal
  if (f >= 610) for (let i = 0; i < 5; i++)
    out.push(FX('num' + i + (f >= REVEAL_F && i === 3 ? 'hot' : ''), drawNumber(i + 1, f >= REVEAL_F && i === 3),
      [SLOT_X[i], 0.42, 0.75], 0.42, { alpha: 0.98, order: 7 }));
  // tanda tanya besar di atas tengah saat tebak, countdown ring saat lock-in
  if (f >= 610 && f < 715) out.push(FX('qmark', drawQuestion, [150, 3.35, -0.6], 0.8, { alpha: 0.95 }));
  if (f >= 715 && f < REVEAL_F) {
    const frac = Math.max(0, 1 - (f - 715) / (REVEAL_F - 715));
    out.push(FX('cd' + q(frac, 2), drawCountdown(frac), [150, 3.5, -0.6], 0.72, { alpha: 0.98, order: 7 }));
  }
  // confetti tersebar selebar panggung saat reveal
  if (f >= REVEAL_F && f < REVEAL_F + 110) {
    const phase = (f - REVEAL_F) / 110;
    for (let i = 0; i < 4; i++)
      out.push(FX('conf' + i + q(phase, 2), drawConfetti(phase, i + 3), [148.2 + i * 1.2, 0.6, 1.6], 1.5, { alpha: 0.95, order: 8 }));
  }
  return out;
};
