// Lake Nyos — storyboard 15 Des 2026, tayang 16 Des 02:00 WIB.
// Fenomena: lampu minyak padam padahal minyak masih ada (jangkar objek).
// Tone hormat, sedih tertahan: TANPA jenazah, TANPA horor, pemicu tidak
// pernah dinyatakan fakta. Cast Kamerun BARU (nyosLead/Elder/Herder +
// 2 warga), stage Nyos x=120 di engine/main.js. 18 line, 80 dtk, 1 narator.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 2400, DECK = 0;
export const SHOTS = [
  { id: 'lamp1', grp: 'lamp', a: 0, b: 59, light: 'night' },
  { id: 'lamp2', grp: 'lamp', a: 60, b: 119, light: 'night' },
  { id: 'oil1', grp: 'oil', a: 120, b: 209, light: 'night' },
  { id: 'nothing1', grp: 'nothing', a: 210, b: 239, light: 'night' },
  { id: 'nothing2', grp: 'nothing', a: 240, b: 269, light: 'night' },
  { id: 'nothing3', grp: 'nothing', a: 270, b: 299, light: 'night' },
  { id: 'dawn1', grp: 'dawn', a: 300, b: 374, light: 'dawn' },
  { id: 'dawn2', grp: 'dawn', a: 375, b: 449, light: 'dawn' },
  { id: 'names1', grp: 'names', a: 450, b: 509, light: 'night' },
  { id: 'names2', grp: 'names', a: 510, b: 569, light: 'night' },
  { id: 'guess1', grp: 'guess', a: 570, b: 629, light: 'night' },
  { id: 'guess2', grp: 'guess', a: 630, b: 689, light: 'night' },
  { id: 'deep1', grp: 'deep', a: 690, b: 779, light: 'deep' },
  { id: 'magma1', grp: 'magma', a: 780, b: 854, light: 'deep' },
  { id: 'magma2', grp: 'magma', a: 855, b: 929, light: 'deep' },
  { id: 'soda1', grp: 'soda', a: 930, b: 1004, light: 'deep' },
  { id: 'soda2', grp: 'soda', a: 1005, b: 1079, light: 'deep' },
  { id: 'rise1', grp: 'rise', a: 1080, b: 1154, light: 'deep' },
  { id: 'rise2', grp: 'rise', a: 1155, b: 1229, light: 'deep' },
  { id: 'burst1', grp: 'burst', a: 1230, b: 1304, light: 'deep' },
  { id: 'burst2', grp: 'burst', a: 1305, b: 1379, light: 'deep' },
  { id: 'flow1', grp: 'flow', a: 1380, b: 1454, light: 'night' },
  { id: 'flow2', grp: 'flow', a: 1455, b: 1529, light: 'night' },
  { id: 'km1', grp: 'km', a: 1530, b: 1604, light: 'night' },
  { id: 'km2', grp: 'km', a: 1605, b: 1679, light: 'night' },
  { id: 'monoun1', grp: 'monoun', a: 1680, b: 1754, light: 'night' },
  { id: 'monoun2', grp: 'monoun', a: 1755, b: 1829, light: 'night' },
  { id: 'pipes1', grp: 'pipes', a: 1830, b: 1919, light: 'day' },
  { id: 'pipes2', grp: 'pipes', a: 1920, b: 2009, light: 'day' },
  { id: 'relight1', grp: 'relight', a: 2010, b: 2069, light: 'dusk' },
  { id: 'relight2', grp: 'relight', a: 2070, b: 2129, light: 'dusk' },
  { id: 'lakes1', grp: 'lakes', a: 2130, b: 2189, light: 'dusk' },
  { id: 'lakes2', grp: 'lakes', a: 2190, b: 2249, light: 'dusk' },
  { id: 'cups1', grp: 'cups', a: 2250, b: 2324, light: 'teaser' },
  { id: 'cups2', grp: 'cups', a: 2325, b: 2399, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
export const LIGHTS = {
  night:  { az: 250, el: 38, sky: '#33465e', ground: '#1c2a22', hemi: 0.42, sun: '#9ab8d8', sunI: 0.75, fog: '#14202e', fogNear: 16, fogFar: 130, skyTop: '#0a1424', skyHor: '#24344a', sunDisc: '#e8eef4', sunSize: 0.003, sat: 0.92, gain: '#dfe8f2', waterDeep: '#0e2c4e', waterShal: '#2a5a84', glint: '#cfe2f2', vig: 0.3, shadowExt: 18 },
  dawn:   { az: 80, el: 14, sky: '#8a9ab0', ground: '#4a4238', hemi: 0.78, sun: '#ffb98a', sunI: 1.4, fog: '#9a8a7c', fogNear: 20, fogFar: 160, skyTop: '#3a5a7e', skyHor: '#e8b98a', sunDisc: '#ffd9a8', sunSize: 0.004, sat: 0.9, gain: '#f2e2d2', waterDeep: '#2e4a66', waterShal: '#7fa4bc', glint: '#ffd9a8', vig: 0.26, shadowExt: 18 },
  deep:   { az: 250, el: 30, sky: '#2a4a66', ground: '#12222e', hemi: 0.5, sun: '#7fc4e8', sunI: 0.8, fog: '#0a324e', fogNear: 8, fogFar: 80, skyTop: '#06263e', skyHor: '#0e4462', sunDisc: '#b8dcea', sunSize: 0, sat: 0.95, gain: '#d2e6f2', waterDeep: '#06263e', waterShal: '#1a5a84', glint: '#b8dcea', vig: 0.34, shadowExt: 18 },
  day:    { az: 95, el: 52, sky: '#cfe6f2', ground: '#5a6a4a', hemi: 1.1, sun: '#fff0d0', sunI: 2.2, fog: '#cfe4ee', fogNear: 30, fogFar: 240, skyTop: '#4a9ed8', skyHor: '#cfeef8', sunDisc: '#fff8e0', sunSize: 0.004, sat: 1.08, gain: '#ffffff', waterDeep: '#14406e', waterShal: '#4a9ec4', glint: '#ffffff', vig: 0.12, shadowExt: 18 },
  dusk:   { az: 265, el: 12, sky: '#6a5a6e', ground: '#3a3230', hemi: 0.62, sun: '#ff9a5e', sunI: 1.2, fog: '#5a4a52', fogNear: 18, fogFar: 150, skyTop: '#2a3a5e', skyHor: '#e88a5e', sunDisc: '#ffb98a', sunSize: 0.004, sat: 1.0, gain: '#ffe2cc', waterDeep: '#1a3a5e', waterShal: '#5a7a9e', glint: '#ffb98a', vig: 0.28, shadowExt: 18 },
  teaser: { az: 90, el: 48, sky: '#ffe0b8', ground: '#3a3226', hemi: 1.02, sun: '#ffd9a0', sunI: 2.0, fog: '#1a3a42', fogNear: 22, fogFar: 110, skyTop: '#14303a', skyHor: '#2a5a5e', sunDisc: '#fff3d0', sunSize: 0, sat: 1.14, gain: '#fff2dd', waterDeep: '#14424e', waterShal: '#1a5464', glint: '#ffd76a', vig: 0.2, shadowExt: 14 },
};
// grade blend 18 frame di batas grp (pola quiz), bukan hard cut cahaya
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
// kamera per grp di sekitar x=120; sub-shot geser sudut/jarak (komposisi
// berubah <=4 dtk) tapi tetap flightCam kontinu. Hook frame 0: close lead
// + lampu minyak foreground yang apinya goyah lalu padam.
const CAMS = {
  lamp:    [[117.0, 1.9, 6.6], [118.9, 1.3, 1.4], 50],
  oil:     [[117.8, 1.8, 5.8], [118.8, 1.25, 1.8], 48],
  nothing: [[120.0, 4.8, 13.5], [120.0, 1.5, -6.0], 56],
  dawn:    [[116.2, 3.9, 12.5], [120.4, 1.1, -4.0], 55],
  names:   [[120.0, 7.2, 14.5], [120.0, 0.7, -5.0], 57],
  guess:   [[120.0, 2.1, 7.4], [120.0, 1.35, 1.6], 50],
  deep:    [[120.0, 2.4, 6.5], [120.0, 0.7, -8.0], 52],
  magma:   [[120.0, 2.6, 8.2], [120.0, 1.5, -2.0], 52],
  soda:    [[118.6, 2.4, 8.0], [120.2, 1.5, -2.0], 52],
  rise:    [[121.4, 2.6, 8.2], [120.0, 1.5, -2.0], 52],
  burst:   [[120.0, 3.2, 9.5], [120.0, 1.6, -6.0], 54],
  flow:    [[120.0, 6.8, 14.5], [120.0, 0.7, -4.5], 57],
  km:      [[116.8, 6.2, 13.5], [120.6, 0.7, -4.0], 56],
  monoun:  [[120.0, 5.4, 13.0], [120.0, 1.0, -6.0], 55],
  pipes:   [[116.6, 3.1, 9.5], [120.2, 1.7, -8.0], 54],
  relight: [[117.4, 1.9, 6.6], [118.9, 1.3, 1.5], 50],
  lakes:   [[120.0, 8.2, 15.5], [120.0, 0.9, -11.0], 57],
  cups:    [[120.0, 2.5, 8.6], [120.0, 1.05, 2.2], 52],
};
const SUBV = [[0, 0, 0, 0], [2.0, 0.45, -1.4, -5], [-2.1, 0.35, -1.6, -6], [1.0, -0.25, -2.2, -8], [-1.2, 0.6, -0.8, -4]];
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAMS[S.grp];
    const i = parseInt(S.id.slice(S.grp.length)) - 1, v = SUBV[i % SUBV.length];
    const p0 = [pos[0] + v[0], pos[1] + v[1], pos[2] + v[2]];
    return camFromKeys([
      { f: S.a, pos: p0, look, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + (p0[0] < 120 ? 0.5 : -0.5), p0[1] - 0.14, p0[2] - 0.75], look, fov: fov + v[3] - 3 },
    ], ff, {});
  }, { glide: 16, rollAmp: 0.5 });
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [120, 1.2, 0]), cinf: 1.8, near: 0.8 }; };
// kontrak worldState main.js: semua flag lama + nyos/nyosLamps/nyosRidge/
// pipe/cups/cattle. Lampu lembah padam bertahap; punggungan bertahan.
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = (f - S.a) / Math.max(1, S.b - S.a);
  const base = { helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: true,
    pipe: false, cups: false, cattle: false, nyosLamps: 0, nyosRidge: 0 };
  switch (g) {
    case 'lamp': return { ...base, cattle: true, nyosLamps: 1 - prog * 0.25, nyosRidge: 1 };
    case 'oil': return { ...base, cattle: true, nyosLamps: 0.55, nyosRidge: 1 };
    case 'nothing': return { ...base, nyosLamps: 0.12, nyosRidge: 1 };
    case 'dawn': return { ...base };
    case 'names': { const p = (f - 450) / 120; return { ...base, nyosLamps: Math.max(0, 1 - p), nyosRidge: 1 }; }
    case 'guess': return { ...base, nyosRidge: 1 };
    case 'deep': case 'magma': case 'soda': case 'rise': case 'burst': return { ...base };
    case 'flow': { const p = (f - 1380) / 150; return { ...base, nyosLamps: Math.max(0, 0.75 - p * 0.75), nyosRidge: 1 }; }
    case 'km': { const p = (f - 1530) / 150; return { ...base, nyosLamps: Math.max(0, 0.5 - p * 0.5), nyosRidge: 1 }; }
    case 'monoun': return { ...base, nyosLamps: 0.15, nyosRidge: 1 };
    case 'pipes': return { ...base, pipe: true, cattle: true };
    case 'relight': case 'lakes': return { ...base, pipe: true, cattle: true };
    case 'cups': return { ...base, cups: true };
    default: return base;
  }
};
// cast Nyos saja. Tint manual: kartu tidak kena lampu dunia.
// malam bulan #c8d2e4, dekat lampu #ffe0b8, fajar/senja hangat, siang terang.
const SC = { nyosLead: 1.1, nyosElder: 1.14, nyosHerder: 0.96, nyosVillagerA: 1.05, nyosVillagerB: 1.08 };
const SEED = { nyosLead: 101, nyosElder: 103, nyosHerder: 107, nyosVillagerA: 109, nyosVillagerB: 113 };
export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const C = (who, o, pos, tint, extra = {}) => { const id = idle(f, SEED[who]);
    const oo = { seed: SEED[who], expr: 'neutral', blink: blinkAt(f, SEED[who]),
      bob: q(id.bob * 0.5, 3), tilt: q(id.tilt * 0.5, 1), headTilt: q(id.headTilt * 0.5, 1), ...o };
    out.push({ key: who + JSON.stringify(oo), draw: (p) => T.charL(p, who, oo),
      x: pos[0], y: pos[1], z: pos[2], s: SC[who], tint, ground: pos[1], ...extra }); };
  const MOON = '#c8d2e4', LAMP = '#ffe0b8', DAWN = '#f2d8c0', DAY = '#fff2e0', DUSK = '#ffd9b8', DEEP = '#b8cfe0';
  switch (S.grp) {
    case 'lamp': // lead menaruh lampu, api padam; warga + penggembala sore jauh
      C('nyosLead', { expr: 'worried', L: 'belly', R: 'belly', look: 0.35, blink: 0 }, [118.5, 0, 1.9], LAMP);
      C('nyosVillagerA', { expr: 'neutral', L: 'belly', R: 'hang' }, [115.2, 0, -1.6], MOON, { s: 0.95 });
      C('nyosHerder', { expr: 'neutral', L: 'hang', R: 'point', look: -0.4 }, [125.4, 1.05, 0.6], MOON, { s: 0.9 });
      break;
    case 'oil': C('nyosLead', { expr: 'worried', L: 'cheek', R: 'belly', look: 0.4, blink: 0 }, [118.4, 0, 1.8], LAMP); break;
    case 'nothing': // tiga beat: rim gelap, danau tenang, lembah kosong
      C('nyosElder', { expr: 'sad', L: 'belly', R: 'belly', look: -0.3 }, [122.6, 0, -0.6], MOON, { s: 0.98 });
      C('nyosVillagerB', { expr: 'worried', L: 'hang', R: 'hang' }, [116.4, 0, -2.2], MOON, { s: 0.92 });
      break;
    case 'dawn': break; // halaman kosong: kehilangan lewat tempat kosong
    case 'names': // warga kecil jauh di kedua cabang, lampu padam berurutan
      C('nyosVillagerA', { expr: 'sad', L: 'belly', R: 'belly' }, [114.6, 0, -2.4], MOON, { s: 0.85 });
      C('nyosVillagerB', { expr: 'sad', L: 'hang', R: 'hang' }, [125.6, 0, -2.6], MOON, { s: 0.85 });
      break;
    case 'guess': C('nyosLead', { expr: 'worried', L: 'belly', R: 'point', look: 0, blink: 0 }, [120.0, 0, 1.7], LAMP); break;
    case 'deep': break;
    case 'magma': C('nyosElder', { expr: 'neutral', L: 'belly', R: 'point', look: 0.45 }, [116.9, 0, 1.6], DEEP, { s: 1.0 }); break;
    case 'soda': C('nyosLead', { expr: 'neutral', L: 'belly', R: 'point', look: 0.45 }, [123.1, 0, 1.6], DEEP, { s: 1.0 }); break;
    case 'rise': C('nyosElder', { expr: 'worried', L: 'cheek', R: 'belly', look: 0.4 }, [116.9, 0, 1.6], DEEP, { s: 1.0 }); break;
    case 'burst': C('nyosLead', { expr: 'shock', L: 'cheek', R: 'cheek', look: -0.3, blink: 0 }, [117.2, 0, 2.2], DEEP, { s: 1.02 }); break;
    case 'flow': case 'km': case 'monoun': break; // aerial: gas + lampu yang bicara
    case 'pipes': // masa kini: elder + lead di viewpoint rim
      C('nyosElder', { expr: 'neutral', L: 'belly', R: 'point', look: -0.35 }, [121.7, 0, 2.3], DAY);
      C('nyosLead', { expr: 'smile', L: 'belly', R: 'belly', look: -0.3 }, [118.6, 0, 2.5], DAY);
      break;
    case 'relight': // lead menyalakan lagi lampu jangkar, api stabil
      C('nyosLead', { expr: 'smile', L: 'belly', R: 'belly', look: 0.35, blink: 0 }, [118.5, 0, 1.9], LAMP);
      C('nyosElder', { expr: 'smile', L: 'belly', R: 'belly', look: -0.35 }, [121.9, 0, 1.4], DUSK, { s: 1.02 });
      break;
    case 'lakes':
      C('nyosLead', { expr: 'neutral', L: 'belly', R: 'belly', look: -0.3 }, [118.2, 0, 3.2], DUSK, { s: 0.95 });
      C('nyosElder', { expr: 'neutral', L: 'belly', R: 'hang', look: -0.3 }, [121.8, 0, 3.0], DUSK, { s: 0.98 });
      break;
    case 'cups': // teaser besok: lead menunjuk cangkir, elder menonton
      C('nyosLead', { expr: 'smile', L: 'hang', R: 'point', look: 0.3 }, [117.3, 0, 2.6], DAY, { s: 1.02 });
      C('nyosElder', { expr: 'neutral', L: 'cross', R: 'cross', look: -0.3 }, [122.7, 0, 2.6], DAY, { s: 1.04 });
      break;
  }
  return out;
};

// ---------- fx cards (phase terkuantisasi supaya cache kartu bekerja) ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const pill = (g, text, x, y, font, fg = '#ffffff', bg = 'rgba(16,24,36,0.88)') => {
  g.font = font;
  const tw = g.measureText(text).width; // kecilkan font bila label kepanjangan kartu
  if (tw > 500) g.font = font.replace(/(\d+)px/, (m, n) => Math.floor(n * 500 / tw) + 'px');
  const w = g.measureText(text).width + 56;
  g.fillStyle = bg; g.beginPath(); g.roundRect(x - w / 2, y - 44, w, 88, 24); g.fill();
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, x, y + 4);
};
// lampu minyak jangkar: reservoir kaca (minyak amber terlihat), sumbu, cerobong.
// flame 0..1 (goyah/padam/stabil), oil 0..1 level minyak tetap ada.
const drawLamp = (flame, oil = 0.75, match = 0) => (p) => { const g = p.g; g.save(); g.translate(300, 560);
  if (flame > 0.03) { const gr = g.createRadialGradient(0, -190, 10, 0, -190, 330);
    gr.addColorStop(0, 'rgba(255,196,110,' + (0.55 * flame) + ')'); gr.addColorStop(1, 'rgba(255,196,110,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, -190, 330, 0, 7); g.fill(); }
  g.fillStyle = '#8a6a34'; g.strokeStyle = '#3a2a14'; g.lineWidth = 7; // kaki kuningan
  g.beginPath(); g.moveTo(-120, 250); g.lineTo(120, 250); g.lineTo(78, 196); g.lineTo(-78, 196); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(0, 110, 138, 105, 0, 0, 7); // reservoir kaca
  g.fillStyle = 'rgba(190,220,235,0.4)'; g.fill(); g.strokeStyle = '#5a6a72'; g.stroke();
  g.save(); g.beginPath(); g.ellipse(0, 110, 130, 97, 0, 0, 7); g.clip(); // minyak di dalam
  g.fillStyle = '#d88a26'; g.fillRect(-140, 110 + 90 - oil * 150, 280, 170);
  g.fillStyle = 'rgba(255,220,150,0.8)'; g.fillRect(-140, 110 + 90 - oil * 150, 280, 10); g.restore();
  g.fillStyle = '#8a6a34'; g.strokeStyle = '#3a2a14'; // leher + burner
  g.beginPath(); g.roundRect(-52, -42, 104, 66, 14); g.fill(); g.stroke();
  g.fillStyle = '#2a2018'; g.fillRect(-13, -78, 26, 40); // sumbu
  g.beginPath(); g.moveTo(-58, -30); g.quadraticCurveTo(-40, -250, -30, -330);
  g.lineTo(30, -330); g.quadraticCurveTo(40, -250, 58, -30); g.closePath(); // cerobong kaca
  g.fillStyle = 'rgba(200,228,240,0.22)'; g.fill(); g.strokeStyle = 'rgba(150,180,195,0.85)'; g.lineWidth = 5; g.stroke();
  if (flame > 0.03) { const h = 150 * flame, lean = (1 - flame) * 46; // api: goyah miring saat padam
    g.beginPath(); g.moveTo(lean * 0.4, -78 - h);
    g.quadraticCurveTo(38 + lean, -78 - h * 0.45, 20, -72);
    g.quadraticCurveTo(0, -58, -20, -72);
    g.quadraticCurveTo(-38 + lean * 0.6, -78 - h * 0.45, lean * 0.4, -78 - h);
    g.fillStyle = '#ff9a2e'; g.fill();
    g.beginPath(); g.ellipse(lean * 0.25, -96, 15, 34 * flame + 6, lean * 0.004, 0, 7);
    g.fillStyle = '#ffe9a8'; g.fill(); }
  else { g.strokeStyle = 'rgba(200,210,220,0.55)'; g.lineWidth = 6; g.lineCap = 'round'; // asap tipis sesudah padam
    g.beginPath(); g.moveTo(0, -84); g.quadraticCurveTo(26, -150, -8, -216); g.stroke(); }
  if (match > 0) { g.save(); g.translate(150, -120); g.rotate(-0.7); // korek menyalakan lagi
    g.fillStyle = '#d8b078'; g.fillRect(-9, 0, 18, 190);
    g.beginPath(); g.ellipse(0, -26, 17, 40, 0, 0, 7); g.fillStyle = '#ff9a2e'; g.fill();
    g.beginPath(); g.ellipse(0, -16, 8, 20, 0, 0, 7); g.fillStyle = '#ffe9a8'; g.fill(); g.restore(); }
  g.restore(); };
// bintang + kunang tersebar selebar kartu (ambience, bukan satu gumpalan)
const drawStars = (phase, seed) => (p) => { const g = p.g; g.save();
  for (let i = 0; i < 90; i++) { const x = ((i * 173 + seed * 211) % 590) + 5, y = ((i * 131 + seed * 97) % 560) + 10;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(phase * 6.28 + i * 1.7));
    g.globalAlpha = tw; g.fillStyle = i % 4 ? '#e8eef8' : '#ffe9b8';
    g.beginPath(); g.arc(x, y, 2 + (i % 3), 0, 7); g.fill(); }
  for (let i = 0; i < 26; i++) { const x = ((i * 197 + seed * 149 + phase * 120) % 590) + 5;
    const y = 780 + ((i * 83 + seed * 61) % 190) + Math.sin(phase * 6.28 + i * 2.3) * 14;
    g.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(phase * 6.28 + i));
    g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  g.restore(); };
const drawLabel = (text) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  pill(g, text, 0, 0, '900 62px Arial'); g.restore(); };
const drawChips = (hot) => (p) => { const g = p.g; g.save(); g.translate(300, 430);
  ['FIRE', 'POISON', 'GAS'].forEach((t, i) => { const x = (i - 1) * 196;
    g.fillStyle = i === hot ? '#f2c230' : 'rgba(16,24,36,0.9)';
    g.strokeStyle = '#f2c230'; g.lineWidth = 6;
    g.beginPath(); g.roundRect(x - 88, -52, 176, 104, 26); g.fill(); g.stroke();
    g.fillStyle = i === hot ? '#2a2014' : '#ffffff'; g.font = '900 46px Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, 4); });
  pill(g, 'Guess one word', 0, 130, '900 48px Arial', '#ffe9b8');
  g.restore(); };
// gelembung bawah air naik tersebar
const drawBubbles = (phase, seed, dense = 1) => (p) => { const g = p.g; g.save();
  const gr = g.createLinearGradient(0, 60, 0, 980);
  gr.addColorStop(0, 'rgba(26,90,132,0.55)'); gr.addColorStop(1, 'rgba(6,32,56,0.78)');
  g.fillStyle = gr; g.fillRect(0, 40, 600, 940);
  for (let i = 0; i < 70 * dense; i++) { const x = ((i * 167 + seed * 131) % 570) + 15;
    const y = 960 - (((i * 211 + seed * 71) % 900) + phase * 420) % 900;
    const r = 4 + (i % 5) * 3.4;
    g.strokeStyle = 'rgba(200,232,248,0.85)'; g.lineWidth = 3;
    g.beginPath(); g.arc(x + Math.sin(phase * 6.28 + i) * 8, y, r, 0, 7); g.stroke();
    g.fillStyle = 'rgba(220,242,252,0.35)'; g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.32, 0, 7); g.fill(); }
  g.restore(); };
// panel penampang danau: mode magma (CO2 merembes, penghitung tahun),
// rise (lapisan dalam naik + ikon hipotesis memudar), burst (kolom busa)
const drawSection = (mode, phase, prog) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(10,26,42,0.94)'; g.strokeStyle = '#7fc4e8'; g.lineWidth = 7;
  g.beginPath(); g.roundRect(-272, -400, 544, 800, 30); g.fill(); g.stroke();
  g.save(); g.beginPath(); g.roundRect(-272, -400, 544, 800, 30); g.clip();
  // dinding kawah + air berlapis
  g.fillStyle = '#2a5234'; g.beginPath(); g.moveTo(-272, -400); g.lineTo(-150, -400); g.lineTo(-196, 240); g.lineTo(-272, 400); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(272, -400); g.lineTo(150, -400); g.lineTo(196, 240); g.lineTo(272, 400); g.closePath(); g.fill();
  g.fillStyle = '#1a5a84'; g.fillRect(-272, -330, 544, 330); // air atas
  const bulge = mode === 'rise' ? prog * 130 : mode === 'burst' ? 150 : 0;
  g.fillStyle = '#0a2c4e'; g.beginPath(); // lapisan dalam dingin kaya CO2
  g.moveTo(-210, 240); g.lineTo(-210, -60);
  g.quadraticCurveTo(0, -60 - bulge * 1.7, 210, -60); g.lineTo(210, 240); g.closePath(); g.fill();
  g.fillStyle = '#3a3230'; g.fillRect(-272, 240, 544, 160); // batuan
  const mg = g.createRadialGradient(0, 430, 8, 0, 430, 240); // magma jauh di bawah, kecil
  mg.addColorStop(0, 'rgba(255,140,50,0.95)'); mg.addColorStop(0.4, 'rgba(200,70,30,0.55)'); mg.addColorStop(1, 'rgba(200,70,30,0)');
  g.fillStyle = mg; g.beginPath(); g.ellipse(0, 400, 230, 90, 0, 0, 7); g.fill();
  // titik CO2: merembes naik dari batuan, terkumpul di lapisan dalam
  for (let i = 0; i < 64; i++) { const x = ((i * 149) % 380) - 190;
    const rise = mode === 'burst' ? ((i * 97 + phase * 700) % 560) : ((i * 97 + phase * 130) % 300);
    const y = 250 - rise - (mode === 'burst' ? 0 : 0);
    if (y < -330) continue;
    g.fillStyle = y > 0 ? 'rgba(255,220,160,0.9)' : 'rgba(200,232,248,0.85)';
    g.beginPath(); g.arc(x + Math.sin(phase * 6.28 + i * 2.1) * 6, y, 3.5 + (i % 4) * 1.8, 0, 7); g.fill(); }
  if (mode === 'burst') { // kolom busa putih di permukaan, TANPA api/ledakan
    for (let i = 0; i < 34; i++) { const x = ((i * 173) % 300) - 150 + Math.sin(phase * 6.28 + i) * 12;
      const y = -330 - ((i * 89 + phase * 260) % 150);
      g.fillStyle = 'rgba(244,250,252,0.92)'; g.beginPath();
      g.arc(x, y, 15 + (i % 5) * 7, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(160,90,60,0.4)'; g.fillRect(-210, -330, 420, 44); } // tint kemerahan besi
  g.restore();
  g.strokeStyle = 'rgba(200,232,248,0.9)'; g.lineWidth = 5; // garis permukaan
  g.beginPath(); g.moveTo(-212, -330); g.lineTo(212, -330); g.stroke();
  if (mode === 'magma') { pill(g, 'CO2 from magma', 0, 318, '900 50px Arial', '#ffd9a8');
    pill(g, String(1900 + Math.floor(prog * 86)), 0, -452, '900 64px Arial', '#ffe9b8'); }
  if (mode === 'rise') { // tiga hipotesis memudar, tidak ada yang dinyatakan sebab
    const a = Math.max(0.12, 1 - prog * 0.85); g.globalAlpha = a;
    const icons = [['ROCK', -170], ['RAIN', 0], ['TREMOR', 170]];
    for (const [t, x] of icons) { g.fillStyle = 'rgba(16,24,36,0.9)'; g.strokeStyle = '#b8cfe0'; g.lineWidth = 5;
      g.beginPath(); g.roundRect(x - 78, -486, 156, 84, 20); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '900 38px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(t, x, -442); }
    g.globalAlpha = 1; pill(g, 'Why? No one knows for sure', 0, 452, '900 46px Arial', '#ffe9b8'); }
  if (mode === 'burst') pill(g, 'LIMNIC ERUPTION', 0, 452, '900 58px Arial', '#ffe9b8');
  g.restore(); };
// botol soda tersegel + panah tekanan 200 m air
const drawSoda = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(10,26,42,0.94)'; g.strokeStyle = '#7fc4e8'; g.lineWidth = 7;
  g.beginPath(); g.roundRect(-272, -400, 544, 800, 30); g.fill(); g.stroke();
  // botol kiri, tutup masih tersegel
  g.save(); g.translate(-128, 30);
  g.beginPath(); g.moveTo(-34, -300); g.lineTo(34, -300); g.quadraticCurveTo(96, -210, 96, -90);
  g.lineTo(96, 290); g.quadraticCurveTo(96, 330, 56, 330); g.lineTo(-56, 330);
  g.quadraticCurveTo(-96, 330, -96, 290); g.lineTo(-96, -90); g.quadraticCurveTo(-96, -210, -34, -300); g.closePath();
  g.fillStyle = 'rgba(120,200,160,0.5)'; g.fill(); g.strokeStyle = '#b8e6cc'; g.lineWidth = 6; g.stroke();
  g.save(); g.clip(); g.fillStyle = 'rgba(60,150,110,0.55)'; g.fillRect(-96, -160, 192, 500);
  for (let i = 0; i < 30; i++) { const x = ((i * 83) % 160) - 80;
    const y = 320 - (((i * 127) % 440) + phase * 90) % 440;
    g.strokeStyle = 'rgba(240,255,248,0.9)'; g.lineWidth = 3;
    g.beginPath(); g.arc(x, y, 4 + (i % 4) * 2.5, 0, 7); g.stroke(); }
  g.restore();
  g.fillStyle = '#c23a2a'; g.strokeStyle = '#5e1a12'; g.lineWidth = 5;
  g.beginPath(); g.roundRect(-46, -352, 92, 56, 10); g.fill(); g.stroke(); g.restore();
  // panah tekanan dari kolom air kanan + label 200 m
  g.fillStyle = 'rgba(26,90,132,0.75)'; g.fillRect(96, -330, 150, 660);
  g.strokeStyle = '#ffe9b8'; g.lineWidth = 11; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const y = -240 + i * 160;
    g.beginPath(); g.moveTo(226, y); g.lineTo(128, y); g.stroke();
    g.beginPath(); g.moveTo(128, y); g.lineTo(158, y - 24); g.moveTo(128, y); g.lineTo(158, y + 24); g.stroke(); }
  pill(g, '200 m of water', 0, 452, '900 56px Arial', '#ffe9b8');
  pill(g, 'sealed', -128, -452, '900 50px Arial');
  g.restore(); };
// lapisan gas pucat tembus pandang: elips rendah menyebar selebar kartu
const drawGas = (phase, seed) => (p) => { const g = p.g; g.save();
  for (let i = 0; i < 22; i++) { const x = ((i * 149 + seed * 211 + phase * 90) % 640) - 20;
    const y = 700 + ((i * 97 + seed * 67) % 230);
    const rx = 95 + (i % 4) * 42, ry = 26 + (i % 3) * 11;
    const gr = g.createRadialGradient(x, y, 4, x, y, rx);
    gr.addColorStop(0, 'rgba(226,236,244,0.34)'); gr.addColorStop(1, 'rgba(226,236,244,0)');
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore(); }
  g.restore(); };
const drawCounter = (text) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  pill(g, text, 0, 0, '900 84px Arial', '#ffe9b8'); g.restore(); };
// inset Monoun: danau kawah kedua + satu lampu padam
const drawMonoun = (prog) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  g.fillStyle = 'rgba(10,26,42,0.94)'; g.strokeStyle = '#7fc4e8'; g.lineWidth = 7;
  g.beginPath(); g.roundRect(-262, -330, 524, 660, 30); g.fill(); g.stroke();
  g.fillStyle = '#2a5234'; g.beginPath(); g.ellipse(0, 30, 228, 150, 0, 0, 7); g.fill();
  g.fillStyle = '#14406e'; g.beginPath(); g.ellipse(0, 22, 176, 108, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(216,232,242,0.7)'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(0, 22, 182, 113, 0, 0, 7); g.stroke();
  const flame = Math.max(0, 1 - prog * 1.6); // satu lampu kecil di tepi, padam
  if (flame > 0.03) { const gr = g.createRadialGradient(150, 150, 4, 150, 150, 90);
    gr.addColorStop(0, 'rgba(255,196,110,' + 0.8 * flame + ')'); gr.addColorStop(1, 'rgba(255,196,110,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(150, 150, 90, 0, 7); g.fill();
    g.fillStyle = '#ffcf87'; g.beginPath(); g.arc(150, 150, 13 * flame + 4, 0, 7); g.fill(); }
  pill(g, 'Lake Monoun', 0, -238, '900 62px Arial');
  pill(g, '1984 · 37 people', 0, 262, '900 54px Arial', '#ffe9b8');
  g.restore(); };
const drawGlint = (phase) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  const r = 60 + Math.sin(phase * 6.28) * 22;
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#8a6410'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(0, 60, 62, 20, 0, 0, 7); g.fill(); g.stroke(); // koin emas
  g.strokeStyle = '#fff3c8'; g.lineWidth = 10; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + phase * 1.6;
    g.beginPath(); g.moveTo(Math.cos(a) * r * 0.35, 40 + Math.sin(a) * r * 0.35);
    g.lineTo(Math.cos(a) * r, 40 + Math.sin(a) * r); g.stroke(); }
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], g = S.grp;
  const phase = q((f % 24) / 24, 2), slow = q((f % 72) / 72, 2);
  const prog = (f - S.a) / Math.max(1, S.b - S.a);
  const stars = (alpha = 0.85) => { for (let i = 0; i < 3; i++)
    out.push(FX('stars' + i + slow, drawStars(slow, i + 2), [113.5 + i * 6.5, 3.4, -15], 2.7, { alpha, order: 4 })); };
  const gasSpread = (zBase = -3.5) => { for (let i = 0; i < 5; i++)
    out.push(FX('gas' + i + phase, drawGas(phase, i + 3), [113.8 + i * 3.1, 0, zBase + (i % 2) * 2.4 - (i === 2 ? 1.6 : 0)], 1.7, { alpha: 0.95, order: 7 })); };
  switch (g) {
    case 'lamp': { // frame 0 tengah aksi: api goyah, padam di akhir grp
      const p = (f - 0) / 120, flame = q(Math.max(0, 1 - p * 1.15) * (0.72 + 0.28 * Math.sin(f * 0.9)), 2);
      out.push(FX('lampA' + flame, drawLamp(flame, 0.75), [119.9, 0.15, 3.3], 1.05, { alpha: 0.99, order: 8 }));
      out.push(FX('staff', (p) => { const g = p.g; g.save(); g.strokeStyle = '#6a4a2c'; g.lineWidth = 17; g.lineCap = 'round';
        g.beginPath(); g.moveTo(330, 180); g.lineTo(268, 950); g.stroke();
        g.strokeStyle = '#8a6238'; g.lineWidth = 7;
        g.beginPath(); g.moveTo(324, 200); g.lineTo(272, 920); g.stroke(); g.restore(); },
        [125.9, 1.0, 0.7], 0.92, { alpha: 0.98, order: 7 })); // tongkat penggembala
      stars(0.7); break; }
    case 'oil': // makro reservoir: minyak jelas masih ada
      out.push(FX('lampOil' + slow, drawLamp(0, 0.78), [120.1, 0.1, 3.2], 1.25, { alpha: 0.99, order: 8 }));
      stars(0.6); break;
    case 'nothing': stars(0.9); break;
    case 'dawn': // lampu-lampu padam berderet di halaman kosong
      for (let i = 0; i < 4; i++)
        out.push(FX('dawnLamp' + i, drawLamp(0, 0.75), [115.6 + i * 2.9, 0, 0.6 - (i % 2) * 1.8], 0.62, { alpha: 0.96, order: 7 }));
      break;
    case 'names': { stars(0.8);
      const names = [['Nyos', 114.8, -3.4], ['Kam', 117.2, -6.6], ['Cha', 122.8, -6.6], ['Subum', 125.4, -3.4]];
      const p = (f - 450) / 120;
      names.forEach(([t, x, z], i) => { if (p * 4.4 > i)
        out.push(FX('name' + t, drawLabel(t), [x, 2.9, z], 0.95, { alpha: 0.98, order: 8 })); });
      break; }
    case 'guess': { stars(0.7);
      const hot = Math.floor((f - 570) / 40) % 3;
      out.push(FX('chips' + hot, drawChips(hot), [120, 2.55, -0.6], 1.5, { alpha: 0.99, order: 8 }));
      out.push(FX('lampGuess', drawLamp(0, 0.75), [118.9, 0.1, 2.9], 0.8, { alpha: 0.99, order: 8 }));
      break; }
    case 'deep': // menyelam: kartu biru dalam + gelembung menutupi danau
      out.push(FX('bub' + phase, drawBubbles(phase, 5, 1), [120, 0.4, -4.5], 2.5, { alpha: 0.92, order: 7 }));
      break;
    case 'magma': { const p = (f - 780) / 150;
      out.push(FX('secMagma' + phase + Math.floor(p * 20), drawSection('magma', phase, q(p, 2)), [120.4, 0.55, -2.2], 1.95, { alpha: 0.99, order: 7 }));
      break; }
    case 'soda':
      out.push(FX('soda' + phase, drawSoda(phase), [119.8, 0.55, -2.2], 1.95, { alpha: 0.99, order: 7 }));
      break;
    case 'rise': { const p = (f - 1080) / 150;
      out.push(FX('secRise' + phase + Math.floor(p * 12), drawSection('rise', phase, q(p, 2)), [120.4, 0.55, -2.2], 1.95, { alpha: 0.99, order: 7 }));
      break; }
    case 'burst':
      out.push(FX('secBurst' + phase, drawSection('burst', phase, 1), [120, 0.55, -3.2], 2.05, { alpha: 0.99, order: 7 }));
      out.push(FX('bubB' + phase, drawBubbles(phase, 9, 1.4), [120, 0.4, -6.5], 2.3, { alpha: 0.55, order: 6 }));
      break;
    case 'flow': stars(0.75); gasSpread(-4.2);
      out.push(FX('gasLabel', drawLabel('invisible gas, shown here'), [120, 3.6, -5.5], 1.35, { alpha: 0.97, order: 8 }));
      break;
    case 'km': { stars(0.75); gasSpread(-3.2);
      const km = Math.min(23, Math.floor(((f - 1530) / 150) * 24));
      out.push(FX('km' + km, drawCounter(km + ' km'), [120, 4.1, -6], 1.25, { alpha: 0.98, order: 8 }));
      break; }
    case 'monoun': { stars(0.7);
      const p = (f - 1680) / 150;
      out.push(FX('monoun' + Math.floor(p * 10), drawMonoun(q(p, 2)), [120, 1.1, -3.4], 1.9, { alpha: 0.99, order: 7 }));
      break; }
    case 'pipes': { const yr = f < 1890 ? 2001 : f < 1950 ? 2011 : 2019;
      out.push(FX('yr' + yr, drawCounter(String(yr)), [120, 4.6, -9], 1.15, { alpha: 0.98, order: 8 }));
      break; }
    case 'relight': { const p = (f - 2010) / 120;
      const flame = q(Math.min(1, 0.25 + p * 1.1) * (0.94 + 0.06 * Math.sin(f * 0.5)), 2);
      out.push(FX('lampRelight' + flame, drawLamp(flame, 0.75, p < 0.45 ? 1 : 0), [119.9, 0.15, 3.3], 1.05, { alpha: 0.99, order: 8 }));
      break; }
    case 'lakes': // lampu kecil foreground, danau tenang + danau tetangga di dunia
      out.push(FX('lampLake' + slow, drawLamp(q(0.92 + 0.08 * Math.sin(f * 0.4), 2), 0.75), [116.9, 0.1, 4.6], 0.72, { alpha: 0.99, order: 8 }));
      break;
    case 'cups': // 7 cangkir dunia meluncur + kilau koin + label janji besok
      out.push(FX('glint' + phase, drawGlint(phase), [120.6, 0.75, 3.9], 0.62, { alpha: 0.99, order: 8 }));
      out.push(FX('cupsLabel', drawLabel('7 cups · 1 coin'), [120, 3.15, 0.8], 1.2, { alpha: 0.98, order: 8 }));
      break;
  }
  return out;
};
