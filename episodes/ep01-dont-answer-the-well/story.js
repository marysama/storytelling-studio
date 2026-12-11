// Shot plan for Episode 1 "Don't Answer the Well" — 14 shots, 2:50 = 5100 frames @30fps (timeline only).
// Storyboard: storytelling-stack/storyboard/STORYBOARD.md. Fixed cast/set; film-like, no narrator.
import { M, clamp, lerp, ramp, camFromKeys, idle, blinkAt, q } from './motion.js';
export const FPS = 30, TOTAL = 5100, DECK = 0;
export const SHOTS = [
  { id: 'hook', a: 0, b: 179, light: 'rain-night' },
  { id: 'arrival', a: 180, b: 599, light: 'day' },
  { id: 'warning', a: 600, b: 1019, light: 'golden' },
  { id: 'rule', a: 1020, b: 1559, light: 'golden' },
  { id: 'headman', a: 1560, b: 1919, light: 'night-blue' },
  { id: 'skeptic', a: 1920, b: 2279, light: 'golden' },
  { id: 'corridor', a: 2280, b: 2699, light: 'corridor' },
  { id: 'flashlight', a: 2700, b: 3179, light: 'rain-night' },
  { id: 'well', a: 3180, b: 3539, light: 'rain-night' },
  { id: 'calm', a: 3540, b: 3839, light: 'golden' },
  { id: 'knock3', a: 3840, b: 4199, light: 'night-blue' },
  { id: 'answer', a: 4200, b: 4499, light: 'night-blue' },
  { id: 'morning', a: 4500, b: 4919, light: 'day' },
  { id: 'cliff', a: 4920, b: 5099, light: 'rain-night' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
const smooth = M.smooth;
export const LIGHTS = {
  day: { az: 125, el: 48, sky: '#c4d6f2', ground: '#7a8a5a', hemi: 1.15, sun: '#fff1dc', sunI: 2.5, fog: '#cadcf0', fogNear: 55, fogFar: 700,
    skyTop: '#3f80d4', skyHor: '#c3daf2', sat: 1.1, waterDeep: '#2c6c8c', waterShal: '#5aaec4', glint: '#effaff', vig: 0.18, shadowExt: 16 },
  // Pencahayaan mencekam (10 Des, permintaan user): malam/hujan gelap, fog rapat, kontras+vignette
  // kuat, satu-satunya sumber hangat = lentera teras / lampu gantung (PointLight di engine/main.js).
  // Desain karakter TIDAK diubah — ini murni lighting/grade.
  golden: { az: 82, el: 26, sky: '#c8b490', ground: '#6a5a44', hemi: 0.98, sun: '#ffc890', sunI: 2.0, fog: '#dfc6a8', fogNear: 34, fogFar: 300,
    skyTop: '#6f6eb0', skyHor: '#f4c48c', sunDisc: '#fff0c8', sunSize: 0.0035, sat: 1.0, gain: '#fdf0dd', waterDeep: '#3d5a86', waterShal: '#d99a6e',
    glint: '#ffe2a8', vig: 0.32, shadowExt: 16 },
  'night-blue': { az: 105, el: 38, sky: '#46587e', ground: '#1e2635', hemi: 0.42, sun: '#a8c2e8', sunI: 0.62, fog: '#1b2740', fogNear: 9, fogFar: 72,
    skyTop: '#0a1426', skyHor: '#223350', sunDisc: '#e8eef8', sunSize: 0.0022, sat: 0.86, gain: '#d3def2', lift: '#03060c', waterDeep: '#16283e', waterShal: '#2c4a66',
    glint: '#cfe2ff', vig: 0.52, shadowExt: 15 },
  'rain-night': { az: 105, el: 34, sky: '#394a6b', ground: '#181f2c', hemi: 0.34, sun: '#93aed6', sunI: 0.48, fog: '#141f31', fogNear: 8, fogFar: 85,
    skyTop: '#060d1a', skyHor: '#1a2942', sat: 0.8, gain: '#c2d0ea', lift: '#02040a', waterDeep: '#122136', waterShal: '#243e58',
    glint: '#bcd4f2', vig: 0.6, shadowExt: 15 },
  // Koridor (11 Des): night-blue terlalu gelap, Mia tenggelam. Varian khusus: ambient naik,
  // fog lebih jauh, vignette lebih ringan — tetap malam, tapi karakter terbaca.
  corridor: { az: 105, el: 38, sky: '#5a6c92', ground: '#2a3247', hemi: 0.75, sun: '#c3d2ee', sunI: 0.95, fog: '#2c3a55', fogNear: 12, fogFar: 110,
    skyTop: '#131f36', skyHor: '#33445f', sunDisc: '#eef2fa', sunSize: 0.0022, sat: 0.92, gain: '#dde6f4', lift: '#02040a', waterDeep: '#16283e', waterShal: '#2c4a66',
    glint: '#cfe2ff', vig: 0.42, shadowExt: 15 },
};
export const lightFor = (S, f) => ({ ...LIGHTS[S.light] });
const IX = 30;
const CAMS = {
  hook: [{ f: 0, pos: [IX - 1.35, 1.18, 1.55], look: [IX - 1.9, 0.92, -1.5], fov: 40 },
         { f: 179, pos: [IX - 1.55, 1.12, 0.9], look: [IX - 1.95, 0.9, -1.5], fov: 38 }],
  arrival: [{ f: 180, pos: [1.6, 2.45, 9.4], look: [0.0, 1.12, -1.7], fov: 48 },
            { f: 599, pos: [0.9, 2.2, 8.4], look: [-0.1, 1.08, -1.8], fov: 46 }],
  warning: [{ f: 600, pos: [0.7, 1.85, 8.0], look: [0.35, 1.15, -0.7], fov: 47 },
            { f: 1019, pos: [0.55, 1.75, 7.3], look: [0.4, 1.12, -0.7], fov: 45 }],
  rule: [{ f: 1020, pos: [0.2, 1.7, 5.6], look: [1.15, 1.2, -0.9], fov: 45 },
         { f: 1559, pos: [0.35, 1.62, 5.0], look: [1.25, 1.18, -0.9], fov: 43 }],
  headman: [{ f: 1560, pos: [-0.1, 0.7, 5.6], look: [0.0, 1.42, -0.8], fov: 48 },
            { f: 1919, pos: [0.05, 0.75, 5.1], look: [0.0, 1.4, -0.8], fov: 46 }],
  skeptic: [{ f: 1920, pos: [IX - 0.15, 1.58, 3.55], look: [IX - 0.15, 1.22, -0.6], fov: 42 },
            { f: 2279, pos: [IX - 0.1, 1.52, 3.15], look: [IX - 0.15, 1.2, -0.6], fov: 40 }],
  corridor: [{ f: 2280, pos: [IX + 1.45, 1.3, 2.6], look: [IX + 2.3, 0.92, -2.1], fov: 43 },
             { f: 2699, pos: [IX + 1.7, 1.26, 1.9], look: [IX + 2.35, 0.9, -2.1], fov: 41 }],
  flashlight: [{ f: 2700, pos: [-2.1, 1.85, 5.2], look: [1.35, 1.0, -0.9], fov: 46 },
               { f: 3179, pos: [-1.3, 1.7, 4.4], look: [2.0, 1.0, -1.2], fov: 44 }],
  well: [{ f: 3180, pos: [0.75, 1.95, 2.2], look: [2.35, 1.02, -1.45], fov: 46 },
         { f: 3539, pos: [0.95, 1.82, 1.75], look: [2.45, 1.0, -1.45], fov: 44 }],
  calm: [{ f: 3540, pos: [IX - 0.3, 1.85, 4.6], look: [IX - 0.35, 1.02, -1.0], fov: 46 },
         { f: 3839, pos: [IX - 0.25, 1.78, 4.15], look: [IX - 0.3, 1.0, -1.0], fov: 44 }],
  knock3: [{ f: 3840, pos: [IX + 0.15, 1.28, 3.6], look: [IX + 0.45, 0.95, -0.7], fov: 43 },
           { f: 4199, pos: [IX + 0.25, 1.22, 3.15], look: [IX + 0.5, 0.93, -0.7], fov: 41 }],
  answer: [{ f: 4200, pos: [IX - 0.2, 1.52, 4.25], look: [IX - 0.2, 1.02, -0.35], fov: 48 },
           { f: 4499, pos: [IX - 0.18, 1.48, 4.0], look: [IX - 0.2, 1.0, -0.35], fov: 46 }],
  morning: [{ f: 4500, pos: [IX - 0.2, 2.05, 6.3], look: [IX - 0.2, 0.85, -0.95], fov: 50 },
            { f: 4919, pos: [IX - 0.2, 1.95, 5.9], look: [IX - 0.2, 0.83, -0.95], fov: 48 }],
  cliff: [{ f: 4920, pos: [2.8, 1.62, 3.15], look: [3.08, 1.42, -1.6], fov: 45 },
          { f: 5099, pos: [2.9, 1.55, 2.65], look: [3.1, 1.4, -1.6], fov: 43 }],
};
const KICKS = [{ f: 70, a: 0.035 }, { f: 105, a: 0.035 }, { f: 2380, a: 0.04 }, { f: 2470, a: 0.04 }, { f: 4020, a: 0.05 }, { f: 5010, a: 0.03 }];
export const camAt = (f) => {
  const S = shotAt(f);
  const c = camFromKeys(CAMS[S.id], f, { kicks: KICKS });
  c.flash = (f >= 180 && f < 186) ? (1 - (f - 180) / 6) * 0.8 : (f >= 4500 && f < 4506) ? (1 - (f - 4500) / 6) * 0.7 : 0;
  c.shadowAt = c.look;
  return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const FOCUS = { hook: [IX - 2.1, 0.95, -1.5], arrival: [-0.4, 1.1, 0.4], warning: [0.6, 1.15, -0.5], rule: [1.35, 1.2, -0.8],
  headman: [0.2, 1.3, -0.7], skeptic: [IX - 0.3, 1.3, -1.15], corridor: [IX, 0.95, -1.9], flashlight: [1.4, 1.05, -0.8],
  well: [3.0, 1.05, -1.55], calm: [IX - 0.3, 1.1, -1.1], knock3: [IX - 0.75, 0.95, -1.0], answer: [IX - 0.35, 1.05, -1.1],
  morning: [IX + 0.2, 0.85, -0.8], cliff: [3.1, 1.45, -1.6] };
const CINF = { hook: 11, arrival: 3, warning: 5, rule: 8, headman: 8, skeptic: 11, corridor: 9, flashlight: 6, well: 10, calm: 6, knock3: 11, answer: 9, morning: 4, cliff: 7 };
export const dofAt = (f) => { const S = shotAt(f), C = camAt(f); return { focus: dist(C.pos, FOCUS[S.id]), cinf: CINF[S.id], near: 0.8 }; };
const fatherWalk = (f) => { const t = smooth(ramp(f, 2700, 3179)); return [lerp(-0.2, 1.55, t), 0, lerp(1.25, -0.72, t)]; };
export const worldAt = (f) => {
  const S = shotAt(f), W = { helmet: null, lid: 0, hair: false, lamp: true, windows: true, pane: 'night', prints: false, door: 0, beam: null };
  switch (S.id) {
    case 'arrival': W.windows = false; W.pane = 'day'; break;
    case 'warning': case 'rule': W.windows = f > 1250; break;
    case 'corridor': W.lamp = false; break;
    case 'flashlight': { const p = fatherWalk(f);
      W.beam = { from: [p[0] + 0.52, 1.02, p[2]], to: [3.05, 1.12, -1.6 + Math.sin(f * 0.03) * 0.35] }; W.lid = 0.03; break; }
    case 'well': W.lid = 0.10 + Math.sin(f * 0.05) * 0.012; W.hair = true;
      W.beam = { from: [2.02, 1.04, -1.18], to: [3.02, 1.14, -1.5] }; break;
    case 'answer': W.lamp = !(f > 4280 && f < 4360) && !(f > 4410 && f < 4440); break;
    case 'morning': W.pane = 'day'; W.windows = false; W.prints = true; W.lamp = false; break;
    case 'cliff': W.lid = 0.16; W.hair = true; break;
  }
  return W;
};
const TINT = { day: '#ffffff', golden: '#ffe2c8', 'night-blue': '#bccbe8', 'rain-night': '#aebedd' };
const SC = { father: 1.14, mother: 1.1, mia: 0.86, grandma: 1.04, headman: 1.12, wellgirl: 1.18 };
const SEED = { father: 5, mother: 9, mia: 14, grandma: 23, headman: 31, wellgirl: 47 };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [], tint = TINT[S.light];
  const C = (who, o, pos, extra = {}) => {
    const id = idle(f, SEED[who]);
    const oo = { seed: SEED[who], expr: 'neutral', blink: blinkAt(f, SEED[who]),
      bob: q(id.bob, 3), tilt: q(id.tilt, 1), headTilt: q(id.headTilt, 1), ...o };
    out.push({ key: who + JSON.stringify(oo), draw: (p) => T.romanFront(p, who, oo),
      x: pos[0], y: pos[1], z: pos[2], s: SC[who], tint, ground: pos[1], ...extra });
  };
  switch (S.id) {
    case 'hook':
      C('mia', { expr: 'plead', L: 'belly', R: 'belly', look: 0.35, blink: 0 }, [IX - 1.8, 0, -1.55]); break;
    case 'arrival': { const t = smooth(ramp(f, 180, 599)), z = lerp(2.6, 0.5, t), st = q(((f - 180) / 26) % 1, 2);
      C('father', { expr: 'grin', L: 'hang', R: 'up', step: st, look: 0.2 }, [-1.05, 0, z]);
      C('mother', { expr: 'smile', step: q((st + 0.5) % 1, 2) }, [-0.05, 0, z - 0.55]);
      C('mia', { expr: 'grin', L: 'belly', R: 'belly', step: q((st + 0.25) % 1, 2) }, [0.85, 0, z + 0.25]); break; }
    case 'warning':
      C('grandma', { expr: f > 820 ? 'worried' : 'smile', L: 'hang', R: 'point', look: 0.55, blink: f > 820 ? 0 : blinkAt(f, 23) }, [1.85, 0, -0.35]);
      C('father', { expr: 'neutral', look: 0.4 }, [-0.35, 0, 0.35]);
      C('mother', { expr: 'worried', L: 'belly', R: 'belly' }, [-0.98, 0, -0.85]);
      C('mia', { expr: 'neutral', L: 'belly', R: 'belly', look: 0.4 }, [0.35, 0, 0.95]); break;
    case 'rule':
      C('grandma', { expr: 'talk', L: 'hang', R: 'point', look: 0.5, headTilt: -1 }, [1.3, 0, -0.75]);
      C('mia', { expr: 'worried', L: 'belly', R: 'belly', look: 0.45 }, [0.4, 0, 0.55]);
      C('father', { expr: 'neutral', L: 'cross', R: 'cross' }, [-0.55, 0, -0.6]); break;
    case 'headman':
      C('headman', { expr: 'stern', L: 'hang', R: 'hang', look: -0.3 }, [0.65, 0, -0.85]);
      C('father', { expr: 'squint', L: 'cross', R: 'cross', look: 0.45 }, [-0.55, 0, -0.25]);
      C('mother', { expr: 'worried', L: 'belly', R: 'belly' }, [-1.35, 0, -1.6]); break;
    case 'skeptic':
      C('father', { expr: 'laugh', L: 'belly', R: 'point', tilt: q(1.2 * Math.sin(f * 0.12), 1), bob: q(Math.abs(Math.sin(f * 0.12)) * 0.008, 3) }, [IX - 0.52, 0, -0.35]);
      C('mother', { expr: 'worried', L: 'cross', R: 'cross', look: -0.4 }, [IX + 0.5, 0, -0.8]); break;
    case 'corridor':
      C('mia', { expr: f < 2340 ? 'shock' : 'worried', L: 'belly', R: 'belly', tilt: 0, headTilt: 0, bob: 0 }, [IX + 2.42, 0, -2.15]); break;
    case 'flashlight': { const p = fatherWalk(f), st = q(((f - 2700) / 24) % 1, 2);
      C('father', { expr: 'nervous', L: 'hang', R: 'point', flash: true, step: st, look: 0.5, facing: 1 }, p);
      C('mother', { expr: 'worried', L: 'belly', R: 'belly' }, [-3.95, 0.22, -2.95], { s: 0.9 });
      C('mia', { expr: 'plead', L: 'belly', R: 'belly' }, [-3.15, 0.22, -2.9], { s: 0.68 }); break; }
    case 'well':
      C('father', { expr: f < 3240 ? 'shock' : 'nervous', L: 'cheek', R: 'point', flash: true, tilt: -2, look: 0.55 }, [1.78, 0, -1.05]); break;
    case 'calm':
      C('father', { expr: 'relief', L: 'hip', R: 'hang' }, [IX - 0.95, 0, -0.25]);
      C('mother', { expr: 'smile', L: 'belly', R: 'belly' }, [IX + 0.8, 0, -1.35]);
      C('mia', { expr: 'worried', L: 'belly', R: 'belly', look: -0.65, blink: 0 }, [IX - 1.42, 0, -1.55]); break;
    case 'knock3':
      C('mia', { expr: f < 3900 ? 'shock' : 'worried', L: 'cheek', R: 'cheek', look: 0.6 }, [IX + 0.32, 0, 0.8]); break;
    case 'answer':
      C('mia', { expr: 'talk', L: 'belly', R: 'belly', look: 0.6 }, [IX - 0.25, 0, 0.3]);
      C('father', { expr: f < 4245 ? 'shock' : 'worried', L: 'hang', R: 'hang' }, [IX - 0.95, 0, -0.55]);
      C('mother', { expr: f < 4245 ? 'shock' : 'worried', L: 'cheek', R: 'cheek' }, [IX + 0.58, 0, -0.55]); break;
    case 'morning':
      C('mother', { expr: f < 4560 ? 'shock' : 'worried', L: 'cheek', R: 'cheek', look: 0.45 }, [IX - 1.05, 0, -1.7]);
      C('mia', { expr: 'worried', L: 'hang', R: 'hang', bunny: false, look: 0.45 }, [IX - 1.58, 0, -0.75]);
      C('father', { expr: 'nervous', L: 'hang', R: 'hang', look: -0.45 }, [IX + 1.18, 0, -1.7]);
      out.push({ key: 'bunnyChair', draw: (p) => T.bunnyCard(p), x: IX + 1.1, y: 0.44, z: -1.58, s: 0.58, tint, blob: false, shadow: false, order: 3 }); break;
    case 'cliff':
      C('wellgirl', { expr: 'neutral', L: 'hang', R: 'hang', blink: 0, tilt: 0, headTilt: 4, bob: 0 }, [3.1, 1.02, -1.24], { alpha: 0.96, blob: false }); break;
  }
  return out;
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
const drawRain = (phase, seed) => (p) => {
  const g = p.g; g.save(); g.strokeStyle = 'rgba(195,218,248,0.8)'; g.lineWidth = 2.5; g.lineCap = 'round';
  for (let i = 0; i < 80; i++) {
    const x = ((i * 97 + seed * 131) % 620) - 10, y = ((i * 173 + seed * 57 + phase * 460) % 1040) - 20, l = 34 + (i % 5) * 9;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x - l * 0.22, y + l); g.stroke();
  }
  g.restore();
};
const drawFog = (seed) => (p) => {
  const g = p.g; g.save();
  for (let i = 0; i < 7; i++) {
    const x = 90 + ((i * 83 + seed * 47) % 430), y = 640 + ((i * 61 + seed * 29) % 260), r = 150 + (i % 3) * 70;
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(205,220,242,0.55)'); gr.addColorStop(1, 'rgba(205,220,242,0)');
    g.fillStyle = gr; g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, 7); g.fill();
  }
  g.restore();
};
const RAIN_EXT = [[-2.2, 0, 1.6], [1.6, 0, 0.6], [3.8, 0, -2.6], [-4.2, 0, -2.2], [0.2, 0, -4.2]];
const FOG_EXT = [[0, 0, -4.8], [4.2, 0, -5.4], [-5, 0, -4.6]];
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], phase = q((f % 14) / 14, 2);
  const rain = (anchors, s, alpha) => anchors.forEach((pos, i) =>
    out.push(FX(`rain${i}-${phase}`, drawRain(phase, i + 1), pos, s, { alpha, order: 6 })));
  const fog = (anchors, s, alpha) => anchors.forEach((pos, i) =>
    out.push(FX(`fog${i}`, drawFog(i + 1), pos, s, { alpha, order: 4 })));
  switch (S.id) {
    case 'hook': break; // TANPA rain FX: interior. Hujan hanya terdengar (audio), bukan terlihat di dalam rumah.
    case 'headman': rain(RAIN_EXT.slice(0, 3), 2.3, 0.3); fog(FOG_EXT, 3.0, 0.15); break;
    case 'corridor': fog([[IX, 0, -2.6]], 2.6, 0.22); break;
    case 'flashlight': case 'well':
      rain(RAIN_EXT, 2.4, 0.4); fog(FOG_EXT, 3.0, 0.10); break; // fog 0.16 -> 0.10, hujan 0.5 -> 0.4: sumur washed-out di stills
    case 'knock3': { const t = q(((f - 3840) % 120) / 120, 2);
      out.push(FX('ring' + t, (p) => T.fxRing(p, t), [IX + 2.3, 0.75, -2.9], 0.85, { alpha: 0.9 })); break; }
    case 'cliff': { rain(RAIN_EXT, 2.4, 0.5); fog(FOG_EXT, 3.0, 0.16);
      const t = q(((f - 4920) % 90) / 90, 2);
      out.push(FX('ringC' + t, (p) => T.fxRing(p, t), [3.1, 0.55, -0.75], 0.7, { alpha: 0.85 }));
      out.push(FX('cliffText', (p) => { const g = p.g; g.save(); g.textAlign = 'center';
        g.font = '900 42px Arial, sans-serif'; g.lineJoin = 'round'; g.lineWidth = 13; g.strokeStyle = '#14100e';
        const lines = ['She only knocks', 'three times.', 'What happens', 'on night two?'];
        lines.forEach((ln, i) => { g.strokeText(ln, 300, 700 + i * 62); g.fillStyle = '#f4eee0'; g.fillText(ln, 300, 700 + i * 62); });
        g.restore(); }, [3.02, 0.82, 1.05], 0.7, { order: 7 })); break; }
  }
  return out;
};
