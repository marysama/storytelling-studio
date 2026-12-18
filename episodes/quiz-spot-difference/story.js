// Quiz 19 Des 2026 — Spot the Difference, museum archive (BUKAN shuffle).
// Brief REVISI 18 Des: total 42 dtk = hook 3 + 3 ronde x 11 + penutup 6.
// Tiap ronde: A tampil 4 dtk (16 objek) -> mask 0,5 dtk -> B 5 dtk mencari
// TANPA panel A (ingatan saja) -> reveal ring emas + zoom 1,5 dtk.
// 1 perubahan halus/ronde, tanpa warna mencolok: R1 potret miring beda arah,
// R2 jarum menit jam hilang, R3 dua guci mirip bertukar posisi.
// Cast BARU museumGuard (penjaga malam), set rak arsip museum x=240.
// Framing + cahaya A/B/mask IDENTIK (fairness); narator diam fase cari.
import { idle, blinkAt, q, M } from './motion.js';
export const FPS = 30, TOTAL = 1260, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 89, light: 'museumWarm' },
  { id: 'r1a', grp: 'r1a', a: 90, b: 209, light: 'museum' },
  { id: 'r1mask', grp: 'r1mask', a: 210, b: 224, light: 'museum' },
  { id: 'r1b', grp: 'r1b', a: 225, b: 374, light: 'museum' },
  { id: 'r1rev', grp: 'r1rev', a: 375, b: 419, light: 'museum' },
  { id: 'r2a', grp: 'r2a', a: 420, b: 539, light: 'museum' },
  { id: 'r2mask', grp: 'r2mask', a: 540, b: 554, light: 'museum' },
  { id: 'r2b', grp: 'r2b', a: 555, b: 704, light: 'museum' },
  { id: 'r2rev', grp: 'r2rev', a: 705, b: 749, light: 'museum' },
  { id: 'r3a', grp: 'r3a', a: 750, b: 869, light: 'museum' },
  { id: 'r3mask', grp: 'r3mask', a: 870, b: 884, light: 'museum' },
  { id: 'r3b', grp: 'r3b', a: 885, b: 1034, light: 'museum' },
  { id: 'r3rev', grp: 'r3rev', a: 1035, b: 1079, light: 'museum' },
  { id: 'close1', grp: 'close', a: 1080, b: 1259, light: 'museumWarm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  museum: { az: 95, el: 48, sky: '#5a6a8e', ground: '#2a2430', hemi: 0.62, sun: '#c8d4f2', sunI: 1.15, fog: '#141c2c', fogNear: 26, fogFar: 110, skyTop: '#0c1424', skyHor: '#24344a', sunDisc: '#fff3d0', sunSize: 0, sat: 1.1, gain: '#ffeeda', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.26, shadowExt: 14 },
  museumWarm: { az: 78, el: 44, sky: '#8a7a8e', ground: '#33261e', hemi: 0.7, sun: '#ffb45e', sunI: 1.45, fog: '#1c1826', fogNear: 26, fogFar: 110, skyTop: '#10182c', skyHor: '#3a3040', sunDisc: '#fff3d0', sunSize: 0, sat: 1.16, gain: '#ffe8cc', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.24, shadowExt: 14 },
};
const GRADE_SEG = [[0, 'museumWarm'], [90, 'museum'], [1080, 'museumWarm']];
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
// Kamera ronde: STATIS identik A/mask/B (fairness check brief revisi).
const WIDE = { pos: [240, 3.6, 13.6], look: [240, 3.55, -1.0], fov: 52 }; // 16 objek utuh, tidak kepotong tepi
const TARGETS = { // pusat objek berubah (x, y) untuk zoom reveal
  1: [240.925, 2.87], 2: [237.225, 4.34], 3: [240, 3.3],
};
export const camAt = (f) => {
  const S = shotAt(f);
  let pos, look, fov;
  if (S.grp === 'hook') {
    const t = M.smooth(Math.min(1, f / 89));
    pos = [240.3 - 0.3 * t, 3.2 + 0.4 * t, 11.8 + 1.8 * t];
    look = [239.95 + 0.05 * t, 3.3 + 0.25 * t, -1.0]; fov = 52;
  } else if (S.grp.endsWith('rev')) {
    const round = +S.grp[1], [tx, ty] = TARGETS[round];
    const t = M.smooth(Math.min(1, (f - S.a) / 26));
    const zoomZ = round === 3 ? 8.6 : 6.4;
    pos = [WIDE.pos[0] + (tx - WIDE.pos[0]) * t * 0.72,
           WIDE.pos[1] + (ty - WIDE.pos[1]) * t * 0.72,
           WIDE.pos[2] + (zoomZ - WIDE.pos[2]) * t];
    look = [WIDE.look[0] + (tx - WIDE.look[0]) * t,
            WIDE.look[1] + (ty - WIDE.look[1]) * t, -1.0];
    fov = 52 - (round === 3 ? 2 : 5) * t;
  } else if (S.grp === 'close') {
    const t = M.smooth(Math.min(1, (f - S.a) / 60));
    pos = [WIDE.pos[0] + 0.5 * t, WIDE.pos[1] - 0.3 * t, WIDE.pos[2] - 0.9 * t];
    look = [240 + 0.1 * t, 3.55 - 0.3 * t, -1.0]; fov = 52;
  } else { pos = [...WIDE.pos]; look = [...WIDE.look]; fov = WIDE.fov; }
  return { pos, look, fov, roll: 0, flash: 0, shadowAt: [240, 3.2, -0.6] };
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [240, 3.4, -1]), cinf: 1.1, near: 0.8 }; };

// Fase ronde dari frame: A 4dtk, mask 0,5, B 5, reveal 1,5 (330 frame/ronde)
export const phaseAt = (f) => {
  if (f < 90) return { round: 0, phase: 'hook' };
  if (f >= 1080) return { round: 0, phase: 'close' };
  const rel = f - 90, round = Math.floor(rel / 330) + 1, within = rel % 330;
  const phase = within < 120 ? 'A' : within < 135 ? 'mask' : within < 285 ? 'B' : 'reveal';
  return { round, phase, within };
};
export const worldAt = (f) => {
  const { round, phase } = phaseAt(f);
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: false, playa: false,
    museum: { round, changed: phase === 'B' || phase === 'reveal', mask: phase === 'mask' },
  };
};

// ---------- aktor: penjaga museum malam (cast BARU) ----------
export const actorsAt = (f, T) => {
  const { phase } = phaseAt(f), id = idle(f, 83);
  const pose = {
    hook: { expr: 'grin', L: 'hang', R: 'point', look: 0.45 },
    A: { expr: 'smile', L: 'hang', R: 'point', look: -0.5 },
    mask: { expr: 'shock', L: 'cheek', R: 'cheek', look: 0 },
    B: { expr: 'worried', L: 'cross', R: 'cross', look: -0.3 },
    reveal: { expr: 'shock', L: 'up', R: 'point', look: 0.45 },
    close: { expr: 'smile', L: 'belly', R: 'wave', wv: f * 0.3, look: 0 },
  }[phase];
  const oo = { seed: 83, blink: blinkAt(f, 83), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  if (phase === 'A' || phase === 'B' || phase === 'mask') return []; // 16 objek bersih, fairness
  return [{
    key: 'guard' + JSON.stringify(oo), draw: (p) => T.charL(p, 'museumGuard', oo),
    x: 238.15, y: 0, z: 3.1, s: 1.12, tint: '#ffeeda', ground: 0,
  }];
};

// ---------- fx: label ronde, countdown 5-1, ring emas, tanda tanya mask ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 7, ...extra });
const drawLabel = (text, hot) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = hot ? 'rgba(122,48,64,0.94)' : 'rgba(24,42,58,0.94)';
  g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-265, -82, 530, 164, 36); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 ' + (text.length > 13 ? 52 : text.length > 10 ? 62 : 74) + 'px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, 0, 6); g.restore(); };
const drawCount = (n) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = n === 1 ? '#a8232e' : '#182a3a'; g.strokeStyle = '#ffd76a'; g.lineWidth = 12;
  g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.font = '900 190px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(String(n), 0, 10); g.restore(); };
const drawRing = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.strokeStyle = '#ffd76a'; g.lineWidth = 20; g.setLineDash([52, 34]); g.lineDashOffset = -phase * 86;
  g.beginPath(); g.arc(0, 0, 225, 0, 7); g.stroke(); g.restore(); };
const drawQuestion = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#7a5410'; g.lineWidth = 9;
  g.font = '900 380px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); };
const drawDust = (phase) => (p) => { const g = p.g; g.save();
  for (let i = 0; i < 30; i++) {
    const x = ((i * 173 + phase * 200) % 600);
    const y = 120 + ((i * 211 + Math.sin(phase * 6 + i) * 36) % 720);
    const r = 3 + (i % 4) * 3;
    g.fillStyle = 'rgba(255,233,168,0.75)';
    g.beginPath(); g.moveTo(x, y - r * 2); g.lineTo(x + r * 0.5, y - r * 0.5);
    g.lineTo(x + r * 2, y); g.lineTo(x + r * 0.5, y + r * 0.5); g.lineTo(x, y + r * 2);
    g.lineTo(x - r * 0.5, y + r * 0.5); g.lineTo(x - r * 2, y); g.lineTo(x - r * 0.5, y - r * 0.5);
    g.closePath(); g.fill();
  }
  g.restore(); };
export const fxAt = (f, T) => {
  const out = [], { round, phase, within } = phaseAt(f);
  if (phase !== 'mask') out.push(FX('dust' + q((f % 120) / 120, 2), drawDust((f % 120) / 120), [240, 3.6, 1.8], 1.7, { alpha: 0.14, order: 5 }));
  if (phase === 'hook') out.push(FX('lbl16', drawLabel('16 OBJECTS', true), [240, 6.3, 1.2], 1.3, { alpha: 0.98 }));
  if (phase === 'A' && within < 75)
    out.push(FX('lblR' + round, drawLabel('ROUND ' + round + ' · MEMORIZE', false), [240, 6.3, 1.2], 1.3, { alpha: 0.98 }));
  if (phase === 'mask') out.push(FX('qmark', drawQuestion, [240, 2.85, 5.2], 1.05, { alpha: 0.98, order: 10 }));
  if (phase === 'B') {
    const n = 5 - Math.floor((within - 135) / 30);
    out.push(FX('cnt' + n, drawCount(n), [242.95, 6.15, 1.2], 0.92, { alpha: 0.98 }));
    out.push(FX('lblFind', drawLabel('FIND THE CHANGE', true), [239.0, 6.3, 1.2], 1.18, { alpha: 0.95 }));
  }
  if (phase === 'reveal') {
    const ph = (f % 20) / 20;
    if (round === 1) out.push(FX('ring' + q(ph, 2), drawRing(ph), [240.925, 2.17, -0.35], 0.62, { alpha: 0.98 }));
    if (round === 2) out.push(FX('ring' + q(ph, 2), drawRing(ph), [237.225, 3.64, -0.35], 0.62, { alpha: 0.98 }));
    if (round === 3) { // dua ring: posisi baru kedua guci sesudah bertukar
      out.push(FX('ringA' + q(ph, 2), drawRing(ph), [240.925, 0.7, -0.35], 0.55, { alpha: 0.98 }));
      out.push(FX('ringB' + q(ph, 2), drawRing(ph), [239.075, 3.6, -0.35], 0.55, { alpha: 0.98 }));
    }
  }
  if (phase === 'close' && f < 1170)
    out.push(FX('lblBrain', drawLabel('CHANGE BLINDNESS', true), [239.2, 6.3, 1.2], 1.3, { alpha: 0.98 }));
  return out;
};
