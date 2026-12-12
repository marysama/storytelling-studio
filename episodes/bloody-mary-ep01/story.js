// Bloody Mary Ep1 REVISI pola referensi FB — 80s, 8 shot x 10s, 2400 frame @30fps.
// Siluet gelap dalam ruang 3D (kedalaman nyata), satu cahaya lilin,
// kamera push-in/parallax LAMBAT tiap shot, close-up/POV, hook horor
// frame pertama (wajah Mary di cermin), benda jangkar cermin+lilin,
// cliffhanger benda (kabut + garukan). Satu narator orang pertama.
// Backup desain kampung lama: branch backup/desain-kampung-2026-12-13.
import { clamp, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 2400, DECK = 0;
const IDS = ['hook', 'lock', 'who', 'first', 'second', 'third', 'behind', 'scratch'];
export const SHOTS = [
  { id: 'hook', a: 0, b: 299, light: 'bath-dark' },
  { id: 'lock', a: 300, b: 599, light: 'bath-dark' },
  { id: 'who', a: 600, b: 899, light: 'bath-dark' },
  { id: 'first', a: 900, b: 1199, light: 'bath-dark' },
  { id: 'second', a: 1200, b: 1499, light: 'bath-dark' },
  { id: 'third', a: 1500, b: 1799, light: 'bath-dark' },
  { id: 'behind', a: 1800, b: 2099, light: 'bath-dark' },
  { id: 'scratch', a: 2100, b: 2399, light: 'bath-dark' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  'bath-dark': { az: 105, el: 30, sky: '#26334a', ground: '#0c1119', hemi: 0.22, sun: '#7d94b8', sunI: 0.25, fog: '#0a1019', fogNear: 5, fogFar: 55,
    skyTop: '#02050a', skyHor: '#0d1624', sat: 0.72, gain: '#aebfd8', lift: '#010205', waterDeep: '#0d1a2a', waterShal: '#1b2f47', glint: '#9db8d8', vig: 0.72, shadowExt: 12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const BX = 60;
// Kamera: push-in lambat + geser lateral kecil = parallax 3D terasa,
// bukan gambar diam. Close-up/POV: jarak pendek, fov sempit.
const CAM = (id, a, b, fov) => { const sh = SHOTS[IDS.indexOf(id)];
  return [{ f: sh.a, pos: a[0], look: a[1], fov }, { f: sh.b, pos: b[0], look: b[1], fov: fov - 3 }]; };
const CAMS = {
  // hook: wajah Mary memenuhi cermin di frame pertama
  hook: CAM('hook', [[BX + 0.15, 1.62, -0.55], [BX + 0.1, 1.55, -2.35]], [[BX - 0.05, 1.58, -0.95], [BX + 0.05, 1.52, -2.35]], 38),
  // POV masuk: pintu kanan ke cermin, parallax dinding
  lock: CAM('lock', [[BX + 2.1, 1.65, 1.9], [BX - 0.2, 1.25, -1.8]], [[BX + 1.2, 1.58, 0.9], [BX - 0.1, 1.28, -1.9]], 44),
  who: CAM('who', [[BX - 1.15, 1.6, 0.6], [BX + 0.1, 1.45, -2.2]], [[BX - 0.7, 1.56, 0.05], [BX + 0.08, 1.42, -2.25]], 40),
  first: CAM('first', [[BX - 0.95, 1.52, 0.35], [BX - 0.05, 1.35, -2.1]], [[BX - 0.72, 1.5, -0.15], [BX - 0.02, 1.33, -2.15]], 40),
  second: CAM('second', [[BX + 0.95, 1.54, 0.3], [BX + 0.05, 1.38, -2.15]], [[BX + 0.72, 1.51, -0.2], [BX + 0.02, 1.36, -2.2]], 40),
  third: CAM('third', [[BX - 1.35, 1.62, 1.15], [BX, 1.28, -1.7]], [[BX - 1.0, 1.58, 0.55], [BX, 1.3, -1.8]], 42),
  behind: CAM('behind', [[BX + 0.8, 1.56, 0.55], [BX, 1.4, -2.1]], [[BX + 0.55, 1.53, 0.0], [BX, 1.38, -2.15]], 40),
  // cliffhanger benda: cermin berkabut + garukan, push sangat lambat
  scratch: CAM('scratch', [[BX - 0.35, 1.56, 0.15], [BX + 0.05, 1.45, -2.3]], [[BX - 0.18, 1.53, -0.45], [BX + 0.03, 1.43, -2.32]], 38),
};
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, {});
  c.flash = 0; c.shadowAt = c.look; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [BX, 1.35, -1.9]), cinf: 9, near: 0.8 }; };
export const worldAt = (f) => {
  const S = shotAt(f);
  const W = { helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'night', prints: false, door: 0, beam: null,
    candle: 1, mirrorFog: 0, bathLight: 0 };
  switch (S.id) {
    case 'hook': W.mirrorFog = 0.35; break;
    case 'second': W.mirrorFog = ramp(f, S.a + 120, S.b) * 0.6; break;
    case 'third': W.mirrorFog = 0.75; W.candle = f < S.a + 240 ? 1 : 0; break;
    case 'behind': W.mirrorFog = 0.4; W.candle = 0; break;
    case 'scratch': W.mirrorFog = 0.65; W.candle = f < S.a + 60 ? 0 : 1; break;
  }
  return W;
};
const SC = { lena: 1.02, june: 1.0, mary: 1.12 };
const SEED = { lena: 61, june: 67, mary: 71 };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = '#8fa3bd';
  const C = (who, o, pos, extra = {}) => { const id = idle(f, SEED[who]);
    const oo = { seed: SEED[who], expr: 'neutral', blink: blinkAt(f, SEED[who]), bob: q(id.bob * 0.4, 3), tilt: q(id.tilt * 0.4, 1), headTilt: q(id.headTilt * 0.5, 1), ...o };
    out.push({ key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo), x: pos[0], y: pos[1], z: pos[2], s: SC[who], tint, ground: pos[1], ...extra }); };
  const L = [BX - 0.5, 0, -1.05], J = [BX + 1.55, 0, -0.15];
  const MIRROR = [BX + 0.08, 0.32, -2.18];
  switch (S.id) {
    case 'hook': // wajah Mary di cermin, frame pertama langsung horor
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 5, bob: 0 }, MIRROR, { alpha: 0.95, blob: false, s: 0.95 });
      break;
    case 'lock': C('lena', { expr: 'nervous', L: 'belly', R: 'belly', look: 0.3 }, L); break;
    case 'who': C('lena', { expr: 'neutral', L: 'belly', R: 'belly', look: 0.3, blink: 0 }, L); break;
    case 'first': C('lena', { expr: 'talk', L: 'belly', R: 'belly', look: 0.3, blink: 0 }, L); break;
    case 'second': C('lena', { expr: f < S.a + 90 ? 'talk' : 'nervous', L: 'belly', R: 'belly', look: 0.3, blink: 0 }, L); break;
    case 'third': { const t = ramp(f, S.a + 150, S.a + 270);
      C('lena', { expr: f < S.a + 150 ? 'talk' : 'shock', L: 'hang', R: 'hang', tilt: q(Math.sin(t * Math.PI) * 5, 1), blink: 0 }, L);
      C('june', { expr: 'worried', L: 'cheek', R: 'cheek' }, J, { s: 0.92 }); break; }
    case 'behind':
      C('lena', { expr: 'shock', L: 'hang', R: 'hang', blink: 0 }, [BX - 0.72, 0, -0.7]);
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 5, bob: 0 }, MIRROR, { alpha: 0.92, blob: false, s: 0.88 });
      break;
    case 'scratch':
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 6, bob: 0 }, MIRROR, { alpha: 0.55, blob: false, s: 0.9 });
      break;
  }
  return out;
};
export const fxAt = (f, T) => [];
