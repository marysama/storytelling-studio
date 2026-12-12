// Bloody Mary Ep1 "Say It Three Times" — 11 shots, 125s = 3750 frames @30fps.
// Format narasi storyteller; set minimal kamar mandi (stage x=60), cermin, lilin.
// Aturan setia legenda: pintu terkunci, lampu mati, satu lilin, nama 3x, berputar sekali.
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 3750, DECK = 0;
const IDS = ['hook', 'rules', 'who', 'lock', 'first', 'second', 'fog', 'third', 'behind', 'scratch', 'morning'];
export const SHOTS = [
  { id: 'hook', a: 0, b: 340, light: 'bath-dim' },
  { id: 'rules', a: 341, b: 681, light: 'bath-dim' },
  { id: 'who', a: 682, b: 1022, light: 'bath-dark' },
  { id: 'lock', a: 1023, b: 1363, light: 'bath-dark' },
  { id: 'first', a: 1364, b: 1704, light: 'bath-dark' },
  { id: 'second', a: 1705, b: 2045, light: 'bath-dark' },
  { id: 'fog', a: 2046, b: 2386, light: 'bath-dark' },
  { id: 'third', a: 2387, b: 2727, light: 'bath-dark' },
  { id: 'behind', a: 2728, b: 3068, light: 'bath-dark' },
  { id: 'scratch', a: 3069, b: 3409, light: 'bath-dark' },
  { id: 'morning', a: 3410, b: 3749, light: 'bath-day' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  'bath-dim': { az: 105, el: 38, sky: '#5a6c92', ground: '#232a38', hemi: 0.62, sun: '#c3d2ee', sunI: 0.8, fog: '#232c40', fogNear: 10, fogFar: 90,
    skyTop: '#0d1626', skyHor: '#2a3850', sat: 0.9, gain: '#dde6f4', lift: '#02040a', waterDeep: '#16283e', waterShal: '#2c4a66', glint: '#cfe2ff', vig: 0.45, shadowExt: 12 },
  'bath-dark': { az: 105, el: 34, sky: '#394a6b', ground: '#141a26', hemi: 0.30, sun: '#93aed6', sunI: 0.4, fog: '#101827', fogNear: 7, fogFar: 70,
    skyTop: '#04080f', skyHor: '#141f31', sat: 0.8, gain: '#c2d0ea', lift: '#010308', waterDeep: '#122136', waterShal: '#243e58', glint: '#bcd4f2', vig: 0.62, shadowExt: 12 },
  'bath-day': { az: 125, el: 48, sky: '#c4d6f2', ground: '#5a6a72', hemi: 1.0, sun: '#fff1dc', sunI: 2.0, fog: '#cadcf0', fogNear: 40, fogFar: 400,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.05, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.2, shadowExt: 12 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const BX = 60;
const CAM = (id, a, b, fov) => { const sh = SHOTS[IDS.indexOf(id)]; return [{ f: sh.a, pos: a[0], look: a[1], fov },
                                { f: sh.b, pos: b[0], look: b[1], fov: fov - 2 }]; };
const CAMS = {
  hook: CAM('hook', [[BX - 0.9, 1.55, 1.9], [BX, 1.35, -2.2]], [[BX - 0.6, 1.5, 1.3], [BX, 1.32, -2.2]], 42),
  rules: CAM('rules', [[BX + 1.6, 1.8, 3.4], [BX - 0.2, 1.1, -1.2]], [[BX + 1.3, 1.7, 2.9], [BX - 0.2, 1.08, -1.2]], 46),
  who: CAM('who', [[BX - 0.4, 1.6, 2.2], [BX, 1.4, -2.2]], [[BX - 0.25, 1.55, 1.5], [BX, 1.38, -2.2]], 40),
  lock: CAM('lock', [[BX + 1.9, 1.7, 3.0], [BX + 0.4, 1.15, -1.4]], [[BX + 1.6, 1.62, 2.5], [BX + 0.3, 1.12, -1.4]], 45),
  first: CAM('first', [[BX - 1.1, 1.5, 1.6], [BX - 0.1, 1.3, -2.0]], [[BX - 0.9, 1.47, 1.15], [BX - 0.05, 1.3, -2.0]], 41),
  second: CAM('second', [[BX + 1.0, 1.52, 1.7], [BX + 0.1, 1.32, -2.0]], [[BX + 0.85, 1.5, 1.25], [BX + 0.08, 1.32, -2.0]], 41),
  fog: CAM('fog', [[BX - 0.2, 1.58, 1.9], [BX, 1.42, -2.2]], [[BX - 0.1, 1.55, 1.35], [BX, 1.42, -2.2]], 39),
  third: CAM('third', [[BX - 1.5, 1.6, 2.6], [BX, 1.2, -1.6]], [[BX - 1.2, 1.55, 2.1], [BX, 1.18, -1.6]], 44),
  behind: CAM('behind', [[BX + 0.9, 1.55, 2.0], [BX, 1.35, -2.0]], [[BX + 0.7, 1.52, 1.45], [BX, 1.35, -2.0]], 42),
  scratch: CAM('scratch', [[BX - 0.5, 1.5, 1.8], [BX, 1.4, -2.2]], [[BX - 0.35, 1.48, 1.3], [BX, 1.4, -2.2]], 40),
  morning: CAM('morning', [[BX + 1.4, 1.75, 3.2], [BX - 0.1, 1.15, -1.4]], [[BX + 1.15, 1.68, 2.7], [BX - 0.1, 1.12, -1.4]], 46),
};
const KICKS = [{ f: 2567, a: 0.04 }, { f: 2908, a: 0.05 }, { f: 3249, a: 0.035 }];
export const camAt = (f) => { const S = shotAt(f); const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS });
  c.flash = (f >= 3410 && f < 3416) ? (1 - (f - 3410) / 6) * 0.7 : 0; c.shadowAt = c.look; return c; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [BX, 1.3, -1.8]), cinf: 9, near: 0.8 }; };
export const worldAt = (f) => {
  const S = shotAt(f);
  const W = { helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'night', prints: false, door: 0, beam: null,
    candle: 1, mirrorFog: 0, bathLight: 0 };
  switch (S.id) {
    case 'hook': W.candle = f > 60 ? 1 : 0; W.bathLight = f < 60 ? 1 : 0; break;
    case 'rules': W.bathLight = 1; W.candle = 0; break;
    case 'who': W.bathLight = 1; break;
    case 'lock': W.bathLight = f < S.a + 90 ? 1 : 0; break;
    case 'second': W.mirrorFog = ramp(f, S.a + 60, S.b) * 0.55; break;
    case 'fog': W.mirrorFog = 0.8; break;
    case 'third': W.mirrorFog = 0.85; W.candle = f < S.a + 180 ? 1 : 0; break;
    case 'behind': W.mirrorFog = 0.45; W.candle = 0; break;
    case 'scratch': W.mirrorFog = 0.7; W.candle = 0; break;
    case 'morning': W.candle = 0; W.bathLight = 1; W.mirrorFog = 0.5; W.pane = 'day'; break;
  }
  return W;
};
const TINT = { 'bath-dim': '#d8e2f2', 'bath-dark': '#aebedd', 'bath-day': '#ffffff' };
const SC = { lena: 1.02, june: 1.05, mary: 1.16 };
const SEED = { lena: 61, june: 67, mary: 71 };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = TINT[S.light];
  const C = (who, o, pos, extra = {}) => { const id = idle(f, SEED[who]);
    const oo = { seed: SEED[who], expr: 'neutral', blink: blinkAt(f, SEED[who]), bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), ...o };
    out.push({ key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo), x: pos[0], y: pos[1], z: pos[2], s: SC[who], tint, ground: pos[1], ...extra }); };
  const L = [BX - 0.55, 0, -0.9], J = [BX + 0.85, 0, -0.35];
  switch (S.id) {
    case 'hook': C('lena', { expr: 'nervous', L: 'belly', R: 'belly', look: 0.3, blink: 0 }, L); break;
    case 'rules': C('lena', { expr: 'grin', L: 'hang', R: 'point', look: 0.4 }, L);
      C('june', { expr: 'worried', L: 'cheek', R: 'cheek', look: -0.4 }, J); break;
    case 'who': C('lena', { expr: 'neutral', L: 'belly', R: 'belly', look: 0.35 }, L); break;
    case 'lock': C('lena', { expr: 'grin', L: 'hang', R: 'up', look: 0.4 }, [BX + 0.6, 0, -0.7]);
      C('june', { expr: 'plead', L: 'cheek', R: 'cheek' }, [BX - 0.9, 0, -0.5]); break;
    case 'first': C('lena', { expr: 'talk', L: 'belly', R: 'belly', look: 0.3, blink: 0 }, L);
      C('june', { expr: 'worried', L: 'belly', R: 'belly' }, J, { s: 0.95 }); break;
    case 'second': C('lena', { expr: f < S.a + 60 ? 'talk' : 'nervous', L: 'belly', R: 'belly', look: 0.3, blink: 0 }, L);
      C('june', { expr: 'plead', L: 'cheek', R: 'cheek', look: -0.4 }, J, { s: 0.95 }); break;
    case 'fog': C('lena', { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.3, blink: 0 }, L); break;
    case 'third': { const t = ramp(f, S.a + 80, S.a + 220);
      C('lena', { expr: f < S.a + 80 ? 'talk' : 'shock', L: 'hang', R: 'hang', yaw: 0, tilt: q(Math.sin(t * Math.PI) * 6, 1), blink: 0 }, L);
      C('june', { expr: 'shock', L: 'cheek', R: 'cheek' }, J, { s: 0.95 }); break; }
    case 'behind': C('lena', { expr: 'shock', L: 'hang', R: 'hang', blink: 0 }, [BX - 0.75, 0, -0.55]);
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 4, bob: 0 }, [BX + 0.28, 0.18, -1.95], { alpha: 0.92, blob: false, s: 0.82 });
      C('june', { expr: 'shock', L: 'cheek', R: 'cheek' }, [BX + 1.15, 0, -0.2], { s: 0.95 }); break;
    case 'scratch': C('lena', { expr: 'plead', L: 'cheek', R: 'cheek', blink: 0 }, [BX - 0.8, 0, -0.6]);
      C('mary', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 5, bob: 0 }, [BX + 0.25, 0.18, -1.95], { alpha: 0.75, blob: false, s: 0.82 }); break;
    case 'morning': C('lena', { expr: 'worried', L: 'belly', R: 'belly', look: 0.3, blink: f > S.a + 170 && f < S.a + 185 ? 1 : 0 }, L);
      C('june', { expr: 'worried', L: 'belly', R: 'belly' }, J, { s: 0.95 }); break;
  }
  return out;
};
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'fog' || S.id === 'morning') {
    out.push({ key: 'fogText' + S.id, draw: (p) => { const g = p.g; g.save(); g.textAlign = 'center';
      g.font = '900 44px Arial, sans-serif'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(20,26,36,0.85)';
      const lines = S.id === 'fog' ? ['I BELIEVE', 'IN YOU'] : ['EPISODE 2:', 'SHE STAYED'];
      lines.forEach((ln, i) => { g.strokeText(ln, 300, 660 + i * 66); g.fillStyle = '#e8f0f8'; g.fillText(ln, 300, 660 + i * 66); });
      g.restore(); }, x: BX + 0.35, y: 0.95, z: -1.55, s: 0.55, blob: false, shadow: false, order: 7 });
  }
  return out;
};
