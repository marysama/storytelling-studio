// Bloody Mary Ep2 "She Stayed" — 80s, 8 shot x 10s, 2400 frame @30fps.
// PERUBAHAN dari Ep1: close-up ekspresif bergantian shot lebar tiap shot,
// POV lebih dekat, Mary makin jelas di cermin, June ikut tampil.
// Siluet gelap 3D, satu lilin, benda jangkar cermin+lilin, hook frame
// pertama wajah Lena close-up + Mary di belakang bayangan, cliffhanger
// uap cermin "ONE MORE" (benda). Caption kuning per frasa di finish.
import { clamp, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 2400, DECK = 0;
const IDS = ['hook', 'wide1', 'close1', 'wide2', 'close2', 'wide3', 'close3', 'cliff'];
export const SHOTS = [
  { id: 'hook', a: 0, b: 299, light: 'bath-dark' },
  { id: 'wide1', a: 300, b: 599, light: 'bath-dark' },
  { id: 'close1', a: 600, b: 899, light: 'bath-dark' },
  { id: 'wide2', a: 900, b: 1199, light: 'bath-dark' },
  { id: 'close2', a: 1200, b: 1499, light: 'bath-dark' },
  { id: 'wide3', a: 1500, b: 1799, light: 'bath-dark' },
  { id: 'close3', a: 1800, b: 2099, light: 'bath-dark' },
  { id: 'cliff', a: 2100, b: 2399, light: 'bath-dark' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  'bath-dark': { az: 105, el: 30, sky: '#26334a', ground: '#0c1119', hemi: 0.22, sun: '#7d94b8', sunI: 0.25, fog: '#0a1019', fogNear: 5, fogFar: 55,
    skyTop: '#02050a', skyHor: '#0d1624', sat: 0.72, gain: '#aebfd8', lift: '#010205', waterDeep: '#0d1a2a', waterShal: '#1b2f47', glint: '#9db8d8', vig: 0.72, shadowExt: 12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const BX = 60;
const CAM = (id, a, b, fov) => { const sh = SHOTS[IDS.indexOf(id)];
  return [{ f: sh.a, pos: a[0], look: a[1], fov }, { f: sh.b, pos: b[0], look: b[1], fov: fov - 3 }]; };
const CAMS = {
  // CLOSE-UP hook: wajah Lena besar, Mary di cermin belakangnya
  hook: CAM('hook', [[BX - 0.55, 1.58, -0.25], [BX + 0.02, 1.45, -2.2]], [[BX - 0.42, 1.55, -0.6], [BX + 0.03, 1.44, -2.25]], 34),
  // LEBAR: dua sahabat + kamar mandi utuh, parallax pintu
  wide1: CAM('wide1', [[BX + 2.3, 1.7, 2.2], [BX - 0.2, 1.2, -1.8]], [[BX + 1.7, 1.64, 1.4], [BX - 0.1, 1.24, -1.9]], 50),
  // CLOSE-UP June mengaku, wajah memenuhi frame
  close1: CAM('close1', [[BX + 1.15, 1.56, 0.45], [BX + 1.5, 1.42, -0.6]], [[BX + 1.28, 1.54, 0.1], [BX + 1.5, 1.41, -0.62]], 34),
  wide2: CAM('wide2', [[BX - 2.2, 1.68, 2.0], [BX + 0.2, 1.22, -1.8]], [[BX - 1.6, 1.62, 1.3], [BX + 0.1, 1.26, -1.9]], 50),
  // CLOSE-UP Lena shock, lilin mati
  close2: CAM('close2', [[BX - 0.6, 1.58, -0.2], [BX - 0.45, 1.45, -1.6]], [[BX - 0.52, 1.56, -0.55], [BX - 0.45, 1.44, -1.65]], 34),
  wide3: CAM('wide3', [[BX + 2.0, 1.66, 1.9], [BX - 0.1, 1.24, -1.85]], [[BX + 1.45, 1.6, 1.15], [BX - 0.05, 1.27, -1.9]], 48),
  // CLOSE-UP cermin tertutup handuk + Mary samar di baliknya
  close3: CAM('close3', [[BX + 0.3, 1.58, -0.5], [BX + 0.05, 1.45, -2.3]], [[BX + 0.18, 1.55, -0.85], [BX + 0.04, 1.44, -2.32]], 34),
  cliff: CAM('cliff', [[BX - 0.25, 1.56, -0.35], [BX + 0.05, 1.45, -2.3]], [[BX - 0.12, 1.54, -0.7], [BX + 0.04, 1.44, -2.32]], 36),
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
    case 'hook': W.mirrorFog = 0.3; break;
    case 'close1': W.mirrorFog = 0.45; break;
    case 'wide2': W.mirrorFog = ramp(f, S.a + 100, S.b) * 0.65; break;
    case 'close2': W.mirrorFog = 0.7; W.candle = (f % 100) < 55 ? 1 : 0; break;
    case 'wide3': W.mirrorFog = 0.55; break;
    case 'close3': W.mirrorFog = 0.8; W.candle = f < S.a + 200 ? 1 : 0; break;
    case 'cliff': W.mirrorFog = 0.9; W.candle = 1; break;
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
    case 'hook':
      C('lena', { expr: 'nervous', L: 'belly', R: 'belly', look: 0.3, blink: 0 }, L);
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 5, bob: 0 }, MIRROR, { alpha: 0.85, blob: false, s: 0.85 });
      break;
    case 'wide1':
      C('lena', { expr: 'worried', L: 'belly', R: 'belly', look: 0.3 }, L);
      C('june', { expr: 'talk', L: 'hang', R: 'point' }, J, { s: 0.95 });
      break;
    case 'close1':
      C('june', { expr: f < S.a + 150 ? 'talk' : 'worried', L: 'cheek', R: 'cheek', blink: 0 }, J);
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 6, bob: 0 }, MIRROR, { alpha: 0.6, blob: false, s: 0.8 });
      break;
    case 'wide2':
      C('lena', { expr: 'nervous', L: 'belly', R: 'belly', look: 0.3 }, L);
      C('june', { expr: 'worried', L: 'hang', R: 'hang' }, J, { s: 0.95 });
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 5, bob: 0 }, MIRROR, { alpha: 0.75, blob: false, s: 0.88 });
      break;
    case 'close2':
      C('lena', { expr: 'shock', L: 'cheek', R: 'cheek', blink: 0 }, L);
      break;
    case 'wide3':
      C('lena', { expr: 'worried', L: 'hang', R: 'point', look: 0.3 }, L);
      C('june', { expr: 'nervous', L: 'belly', R: 'belly' }, J, { s: 0.95 });
      break;
    case 'close3':
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 6, bob: 0 }, MIRROR, { alpha: 0.95, blob: false, s: 0.92 });
      C('lena', { expr: 'shock', L: 'hang', R: 'hang', blink: 0 }, [BX - 0.85, 0, -0.7]);
      break;
    case 'cliff':
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 7, bob: 0 }, MIRROR, { alpha: 0.65, blob: false, s: 0.9 });
      break;
  }
  return out;
};
export const fxAt = (f, T) => [];
