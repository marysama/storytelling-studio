// Quiz 17 Des 2026 — Seven Cups, One Coin, No Cuts (Marrakech night market).
// Medium-hard: 12 swaps / 9 events in ~7.3s, speed ramp 0.9s->0.47s,
// 3 double swaps, curved crossing paths, NO hard cut during shuffle.
// Coin cup (identity 3) starts slot 4, path 4-4-3-2-3-4-4-4-3-2, reveal cup 2.
// Cast BARU marrakechHost (fez+dellaba) + marrakechGuest, stage x=180.
// Pembuka waktu+tempat+tantangan, penutup ilmiah MOT, janji besok spesifik.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 1350, DECK = 0;
export const SHOTS = [
  { id: 'hook1', grp: 'hook', a: 0, b: 119, light: 'marketWarm' },
  { id: 'mark1', grp: 'mark', a: 120, b: 224, light: 'market' },
  { id: 'nocuts1', grp: 'nocuts', a: 225, b: 314, light: 'marketCool' },
  { id: 'shuffle1', grp: 'shuffleA', a: 315, b: 449, light: 'marketWarm' },
  { id: 'shuffle2', grp: 'shuffleB', a: 450, b: 584, light: 'marketCool' },
  { id: 'guess1', grp: 'guess', a: 585, b: 689, light: 'market' },
  { id: 'lock1', grp: 'lock', a: 690, b: 779, light: 'marketCool' },
  { id: 'reveal1', grp: 'reveal', a: 780, b: 869, light: 'marketWarm' },
  { id: 'replay1', grp: 'replay', a: 870, b: 959, light: 'market' },
  { id: 'why1', grp: 'why', a: 960, b: 1049, light: 'marketCool' },
  { id: 'why2', grp: 'why2', a: 1050, b: 1139, light: 'marketWarm' },
  { id: 'odds1', grp: 'odds', a: 1140, b: 1229, light: 'market' },
  { id: 'next1', grp: 'next', a: 1230, b: 1349, light: 'marketWarm' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  market: { az: 90, el: 52, sky: '#8a6a8e', ground: '#3a2a20', hemi: 0.72, sun: '#ffd9a0', sunI: 1.7, fog: '#2a1e2e', fogNear: 24, fogFar: 110, skyTop: '#1a1430', skyHor: '#4a2e3e', sunDisc: '#fff3d0', sunSize: 0, sat: 1.12, gain: '#fff0dd', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.2, shadowExt: 14 },
  marketWarm: { az: 70, el: 46, sky: '#c88a6a', ground: '#4a3220', hemi: 0.8, sun: '#ffb45e', sunI: 1.9, fog: '#33202a', fogNear: 24, fogFar: 110, skyTop: '#201430', skyHor: '#5e342e', sunDisc: '#fff3d0', sunSize: 0, sat: 1.2, gain: '#ffe8cc', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.22, shadowExt: 14 },
  marketCool: { az: 112, el: 58, sky: '#6a7aa8', ground: '#2c2a38', hemi: 0.66, sun: '#c8d8f2', sunI: 1.5, fog: '#1e1c33', fogNear: 24, fogFar: 110, skyTop: '#12102a', skyHor: '#33284a', sunDisc: '#fff3d0', sunSize: 0, sat: 1.06, gain: '#e8e4f2', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffffff', vig: 0.24, shadowExt: 14 },
};
const GRADE_SEG = [[0,'marketWarm'],[120,'market'],[225,'marketCool'],[315,'marketWarm'],
  [450,'marketCool'],[520,'marketWarm'],[585,'market'],[690,'marketCool'],[780,'marketWarm'],
  [870,'market'],[960,'marketCool'],[1050,'marketWarm'],[1140,'market'],[1185,'marketCool'],[1230,'marketWarm']];
const _hex = (h) => [1,3,5].map((i) => parseInt(h.slice(i, i+2), 16));
const _mixHex = (a, b, t) => '#' + _hex(a).map((v, i) =>
  Math.round(v + (_hex(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
export const lightFor = (S, f) => {
  let i = GRADE_SEG.length - 1;
  while (i > 0 && f < GRADE_SEG[i][0]) i--;
  const cur = LIGHTS[GRADE_SEG[i][1]];
  if (i === 0 || f - GRADE_SEG[i][0] >= 18) return { ...cur };
  const prev = LIGHTS[GRADE_SEG[i-1][1]], t = (f - GRADE_SEG[i][0]) / 18, out = { ...cur };
  for (const k of ['hemi','sunI','sat','vig','az','el']) out[k] = prev[k] + (cur[k] - prev[k]) * t;
  for (const k of ['sky','ground','sun','fog','skyTop','skyHor','gain']) out[k] = _mixHex(prev[k], cur[k], t);
  return out;
};
const CAMS = {
  hook:     [[180, 2.15, 11.0], [180, 1.88, -0.6], 52],
  mark:     [[178.8, 2.15, 10.2], [180.2, 1.88, -0.4], 50],
  nocuts:   [[181.2, 2.15, 10.4], [179.8, 1.88, -0.4], 51],
  shuffleA: [[178.6, 2.15, 11.2], [180.2, 1.88, -0.5], 54],
  shuffleB: [[181.4, 2.15, 11.0], [179.8, 1.88, -0.5], 54],
  guess:    [[180, 2.15, 10.0], [180, 1.88, -0.3], 50],
  lock:     [[179.1, 2.15, 9.8], [180.2, 1.88, -0.3], 49],
  reveal:   [[180.9, 2.15, 10.0], [180, 1.88, -0.3], 50],
  replay:   [[178.7, 2.15, 10.8], [180.2, 1.88, -0.5], 53],
  why:      [[181.3, 2.15, 10.6], [179.8, 1.88, -0.5], 52],
  why2:     [[178.7, 2.15, 10.6], [180.2, 1.88, -0.5], 52],
  odds:     [[181.1, 2.15, 10.4], [179.9, 1.88, -0.5], 51],
  next:     [[180, 2.15, 11.4], [180, 1.88, -0.6], 53],
};
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    return camFromKeys([
      { f: S.a, pos, look, fov },
      { f: S.b, pos: [pos[0] + (pos[0] < 180 ? 0.55 : -0.55), pos[1] - 0.12, pos[2] - 0.7], look, fov: fov - 3 },
    ], ff, {});
  }, { glide: 16, rollAmp: 0.9 });
  c.flash = 0; c.shadowAt = [180, 1.5, 0]; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [180, 2, 0]), cinf: 1.4, near: 0.8 }; };

// ---------- cangkir: identitas, slot, 12 swap jujur ----------
const SLOT_X = [177.96, 178.64, 179.32, 180, 180.68, 181.36, 182.04];
const COIN_ID = 3; // mulai slot 4 (index 3), berakhir slot 2 (index 1)
const EVENTS = [ // [pairs, start, dur] — 3 double di event 2,4,6
  [[[5,6]], 360, 27],
  [[[2,3],[4,5]], 392, 25],
  [[[1,2]], 422, 23],
  [[[1,2],[3,4]], 450, 21],
  [[[2,3]], 476, 19],
  [[[1,2],[5,6]], 500, 18],
  [[[1,2]], 523, 16],
  [[[2,3]], 544, 15],
  [[[1,2]], 564, 14],
];
const REVEAL_F = 800;   // cangkir slot 2 terangkat, koin terlihat
const REPLAY_A = 870, REPLAY_B = 959;
function cupsStateAt(f) {
  const pos = SLOT_X.map((x) => ({ x, z: 0 }));
  const atSlot = [0,1,2,3,4,5,6];
  for (const [pairs, s, d] of EVENTS) {
    if (f < s) break;
    if (f >= s + d) {
      for (const [a,b] of pairs) {
        const idA = atSlot[a], idB = atSlot[b];
        pos[idA].x = SLOT_X[b]; pos[idB].x = SLOT_X[a];
        atSlot[a] = idB; atSlot[b] = idA;
      }
    } else {
      const t = M.smooth((f - s) / d), arc = Math.sin(t * Math.PI);
      for (const [a,b] of pairs) {
        const idA = atSlot[a], idB = atSlot[b];
        pos[idA].x = SLOT_X[a] + (SLOT_X[b] - SLOT_X[a]) * t;
        pos[idB].x = SLOT_X[b] + (SLOT_X[a] - SLOT_X[b]) * t;
        pos[idA].z = arc * 0.42;   // jalur melengkung menyilang (depan)
        pos[idB].z = -arc * 0.34;  // pasangan lewat belakang: papasan terbaca
      }
      break;
    }
  }
  return { pos, atSlot };
}
function cupsAt(f) {
  // replay: putar balik shuffle 578->360 dalam 90 frame, cangkir target menyala
  let eff = f, replay = false;
  if (f >= REPLAY_A && f <= REPLAY_B) {
    replay = true;
    eff = Math.round(578 - (f - REPLAY_A) / (REPLAY_B - REPLAY_A) * (578 - 360));
  } else if (f > REPLAY_B && f < 1230) eff = 360; // sesudah replay: posisi awal
  const { pos } = cupsStateAt(eff);
  return pos.map((p, id) => {
    let lift = 0;
    if (id === COIN_ID) {
      if (f >= 140 && f < 225) lift = 0.85 * Math.min(1, (f - 140) / 18) * (f > 200 ? Math.max(0, 1 - (f - 200) / 25) : 1); // mark: angkat lalu tutup
      if (f >= REVEAL_F && f < REPLAY_A) lift = 0.9 * Math.min(1, (f - REVEAL_F) / 16);
      if (f >= 1140) lift = 0.9; // odds/next: koin tetap terlihat di posisi awal
    }
    const bob = (f < 315 || f >= 585) && !replay ? 0.012 * Math.sin(f * 0.11 + id * 1.9) : 0;
    return { x: p.x, z: p.z, lift: lift + bob };
  });
}
export const worldAt = (f) => {
  const cups = cupsAt(f);
  const target = cups[COIN_ID];
  const coinVisible = (f >= 140 && f < 225) || (f >= REVEAL_F && f < REPLAY_A) || f >= 1140;
  const glow = (f >= REPLAY_A && f <= REPLAY_B) || (f >= 960 && f < 1140);
  return {
    helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: false, marrakech: true,
    cups7: cups,
    coin: { visible: coinVisible, x: target.x, z: target.z, glow, glowX: target.x, glowZ: target.z },
  };
};

// ---------- aktor: host Marrakech + tamu (cast beda total) ----------
export const actorsAt = (f, T) => {
  const S = shotAt(f), id = idle(f, 67), id2 = idle(f, 71);
  const pose = {
    hook:     { expr: 'grin', L: 'hang', R: 'point', look: 0.4 },
    mark:     { expr: 'smile', L: 'hang', R: 'point', look: 0.5 },
    nocuts:   { expr: 'neutral', L: 'cross', R: 'cross', look: 0.2 },
    shuffleA: { expr: 'grin', L: 'point', R: 'point', look: 0.3 },
    shuffleB: { expr: 'shock', L: 'cheek', R: 'point', look: 0.15 },
    guess:    { expr: 'grin', L: 'up', R: 'up', look: 0 },
    lock:     { expr: 'neutral', L: 'cross', R: 'cross', look: 0.3 },
    reveal:   { expr: 'grin', L: 'up', R: 'up', look: 0.4 },
    replay:   { expr: 'smile', L: 'point', R: 'hang', look: 0.45 },
    why:      { expr: 'smile', L: 'belly', R: 'point', look: 0.45 },
    why2:     { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.2 },
    odds:     { expr: 'smile', L: 'point', R: 'belly', look: -0.2 },
    next:     { expr: 'grin', L: 'hang', R: 'wave', wv: f * 0.3, look: 0 },
  }[S.grp];
  const oo = { seed: 67, blink: blinkAt(f, 67), bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...pose };
  const gpose = (S.grp === 'shuffleB' || S.grp === 'reveal')
    ? { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.4 }
    : { expr: 'smile', L: 'belly', R: 'belly', look: -0.45 };
  const oo2 = { seed: 71, blink: blinkAt(f, 71), bob: q(id2.bob * 0.5, 3), tilt: q(id2.tilt * 0.5, 1), headTilt: q(id2.headTilt * 0.5, 1), ...gpose };
  return [
    { key: 'mhost' + JSON.stringify(oo), draw: (p) => T.charL(p, 'marrakechHost', oo),
      x: 177.7, y: 0.62, z: -1.5, s: 0.92, tint: '#fff0dd', ground: 0.62 },
    { key: 'mguest' + JSON.stringify(oo2), draw: (p) => T.charL(p, 'marrakechGuest', oo2),
      x: 182.35, y: 0.62, z: -1.5, s: 0.84, tint: '#ffe8d8', ground: 0.62 },
  ];
};

// ---------- fx: nomor, ring, countdown, confetti, kartu % ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const drawNumber = (n, hot) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = hot ? '#a8232e' : '#146b6e'; g.strokeStyle = '#ffd76a'; g.lineWidth = 10;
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
  const cols = ['#a8232e', '#ffd76a', '#146b6e', '#e86a1e', '#e86a92'];
  for (let i = 0; i < 42; i++) {
    const x = ((i * 149 + seed * 83) % 580) + 10;
    const y = ((i * 211 + seed * 57 + phase * 900) % 980) + 10;
    g.save(); g.translate(x, y); g.rotate(i * 1.3 + phase * 6);
    g.fillStyle = cols[i % 5]; g.fillRect(-13, -6, 26, 12); g.restore();
  }
  g.restore(); };
const drawPercent = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(20,60,66,0.92)'; g.strokeStyle = '#ffd76a'; g.lineWidth = 9;
  g.beginPath(); g.roundRect(-235, -125, 470, 250, 34); g.fill(); g.stroke();
  g.fillStyle = '#ffd76a'; g.font = '900 140px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('14%', 0, 6); g.restore(); };
const drawQuestion = (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#7a5410'; g.lineWidth = 8;
  g.font = '900 340px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeText('?', 0, 0); g.fillText('?', 0, 0); g.restore(); };
const drawDust = (phase) => (p) => { const g = p.g; g.save();
  for (let i = 0; i < 36; i++) {
    const x = ((i * 173 + phase * 260) % 600);
    const y = 120 + ((i * 211 + Math.sin(phase * 6 + i) * 40) % 720);
    const r = 4 + (i % 4) * 3;
    g.fillStyle = i % 3 ? 'rgba(255,217,160,0.85)' : 'rgba(255,233,168,0.7)';
    g.beginPath(); g.moveTo(x, y - r * 2); g.lineTo(x + r * 0.5, y - r * 0.5);
    g.lineTo(x + r * 2, y); g.lineTo(x + r * 0.5, y + r * 0.5); g.lineTo(x, y + r * 2);
    g.lineTo(x - r * 0.5, y + r * 0.5); g.lineTo(x - r * 2, y); g.lineTo(x - r * 0.5, y - r * 0.5);
    g.closePath(); g.fill();
  }
  g.restore(); };
export const fxAt = (f, T) => {
  const out = [], cups = cupsAt(f);
  out.push(FX('dust' + q((f % 90) / 90, 2), drawDust((f % 90) / 90), [180, 1.4, 2.0], 1.6, { alpha: 0.32, order: 5 }));
  // nomor 1-7: awal (posisi tebak) lalu HILANG sebelum shuffle; muncul lagi saat tebak
  const showNums = f < 300 || f >= 585;
  if (showNums) for (let i = 0; i < 7; i++)
    out.push(FX('num' + i + (f >= REVEAL_F && i === 1 ? 'hot' : ''), drawNumber(i + 1, f >= REVEAL_F && i === 1),
      [SLOT_X[i], 0.88, 1.2], 0.56, { alpha: 0.98, order: 7 }));
  // ring emas di cangkir koin saat mark + reveal + replay
  if ((f >= 140 && f < 225) || (f >= REVEAL_F && f <= REPLAY_B)) {
    const c = cups[COIN_ID];
    out.push(FX('ring' + q((f % 20) / 20, 2), drawRing((f % 20) / 20), [c.x, 1.95 + (c.lift || 0), c.z + 0.25], 0.6, { alpha: 0.95, order: 7 }));
  }
  if (f >= 585 && f < 690) out.push(FX('qmark', drawQuestion, [180, 3.55, -0.8], 0.95, { alpha: 0.95 }));
  if (f >= 690 && f < REVEAL_F) {
    const frac = Math.max(0, 1 - (f - 690) / (REVEAL_F - 690));
    out.push(FX('cd' + q(frac, 2), drawCountdown(frac), [180, 3.6, -0.8], 0.85, { alpha: 0.98, order: 7 }));
  }
  if (f >= 1185 && f < 1230) out.push(FX('pct', drawPercent, [181.2, 3.55, -0.8], 0.95, { alpha: 0.98, order: 7 }));
  if (f >= REVEAL_F && f < REVEAL_F + 110) {
    const phase = (f - REVEAL_F) / 110;
    for (let i = 0; i < 4; i++)
      out.push(FX('conf' + i + q(phase, 2), drawConfetti(phase, i + 5), [178.2 + i * 1.2, 0.8, 1.8], 1.5, { alpha: 0.95, order: 8 }));
  }
  return out;
};
