// Lake Nyos — storyboard 15 Des 2026, tayang 16 Des 02:00 WIB.
// Fenomena: lampu minyak padam padahal minyak masih ada (jangkar objek).
// Tone hormat, sedih tertahan: TANPA jenazah, TANPA horor, pemicu tidak
// pernah dinyatakan fakta. Cast Kamerun BARU (nyosLead/Elder/Herder +
// 2 warga), stage Nyos x=120 di engine/main.js. 18 line, 86 dtk (retime CosyVoice x1.15), 1 narator.
import { idle, blinkAt, camFromKeys, q, flightCam, M } from './motion.js';
export const FPS = 30, TOTAL = 2580, DECK = 0;
export const SHOTS = [
  { id: 'lamp1', grp: 'lamp', a: 0, b: 95, light: 'night' },
  { id: 'lamp2', grp: 'lamp', a: 96, b: 192, light: 'night' },
  { id: 'lamp3', grp: 'lamp', a: 193, b: 288, light: 'night' },
  { id: 'oil1', grp: 'oil', a: 289, b: 353, light: 'night' },
  { id: 'nothing1', grp: 'nothing', a: 354, b: 397, light: 'night' },
  { id: 'nothing2', grp: 'nothing', a: 398, b: 441, light: 'night' },
  { id: 'dawn1', grp: 'dawn', a: 442, b: 529, light: 'dawn' },
  { id: 'dawn2', grp: 'dawn', a: 530, b: 618, light: 'dawn' },
  { id: 'names1', grp: 'names', a: 619, b: 691, light: 'night' },
  { id: 'names2', grp: 'names', a: 692, b: 764, light: 'night' },
  { id: 'guess1', grp: 'guess', a: 765, b: 878, light: 'night' },
  { id: 'guess2', grp: 'guess', a: 879, b: 992, light: 'night' },
  { id: 'deep1', grp: 'deep', a: 993, b: 1058, light: 'deep' },
  { id: 'magma1', grp: 'magma', a: 1059, b: 1134, light: 'deep' },
  { id: 'magma2', grp: 'magma', a: 1135, b: 1209, light: 'deep' },
  { id: 'soda1', grp: 'soda', a: 1210, b: 1307, light: 'deep' },
  { id: 'rise1', grp: 'rise', a: 1308, b: 1367, light: 'deep' },
  { id: 'rise2', grp: 'rise', a: 1368, b: 1428, light: 'deep' },
  { id: 'burst1', grp: 'burst', a: 1429, b: 1502, light: 'deep' },
  { id: 'burst2', grp: 'burst', a: 1503, b: 1577, light: 'deep' },
  { id: 'flow1', grp: 'flow', a: 1578, b: 1645, light: 'night' },
  { id: 'flow2', grp: 'flow', a: 1646, b: 1713, light: 'night' },
  { id: 'km1', grp: 'km', a: 1714, b: 1779, light: 'night' },
  { id: 'km2', grp: 'km', a: 1780, b: 1845, light: 'night' },
  { id: 'monoun1', grp: 'monoun', a: 1846, b: 1926, light: 'night' },
  { id: 'monoun2', grp: 'monoun', a: 1927, b: 2007, light: 'night' },
  { id: 'pipes1', grp: 'pipes', a: 2008, b: 2107, light: 'day' },
  { id: 'pipes2', grp: 'pipes', a: 2108, b: 2208, light: 'day' },
  { id: 'relight1', grp: 'relight', a: 2209, b: 2308, light: 'dusk' },
  { id: 'lakes1', grp: 'lakes', a: 2309, b: 2410, light: 'dusk' },
  { id: 'cups1', grp: 'cups', a: 2411, b: 2494, light: 'teaser' },
  { id: 'cups2', grp: 'cups', a: 2495, b: 2579, light: 'teaser' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];
// progres 0..1 per GRP (bukan sub-shot): semua timing fx/world relatif grp,
// jadi retime cukup ubah SHOTS, tidak ada konstanta frame tersembunyi.
const GRP = {}; for (const s of SHOTS) { const g = GRP[s.grp] || (GRP[s.grp] = { a: s.a, b: s.b });
  g.a = Math.min(g.a, s.a); g.b = Math.max(g.b, s.b); }
const grpProg = (f, g) => { const r = GRP[g];
  return Math.min(1, Math.max(0, (f - r.a) / Math.max(1, r.b - r.a))); };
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
  lamp:    [[118.7, 1.75, 7.6], [118.95, 1.25, 1.7], 52],
  oil:     [[118.9, 1.75, 7.1], [119.05, 1.3, 2.2], 50],
  nothing: [[120.0, 4.8, 14.0], [120.0, 1.3, -5.0], 57],
  dawn:    [[117.4, 3.9, 13.0], [120.2, 1.1, -4.0], 55],
  names:   [[120.0, 7.0, 14.8], [120.0, 0.9, -5.0], 57],
  guess:   [[119.6, 1.9, 8.2], [119.9, 1.5, 1.2], 52],
  deep:    [[120.0, 2.4, 6.8], [120.0, 0.9, -8.0], 52],
  magma:   [[119.6, 2.6, 9.4], [120.2, 1.7, -2.0], 53],
  soda:    [[120.4, 2.6, 9.4], [119.8, 1.7, -2.0], 53],
  rise:    [[119.6, 2.6, 9.4], [120.2, 1.7, -2.0], 53],
  burst:   [[119.5, 2.9, 9.9], [120.1, 1.7, -3.0], 54],
  flow:    [[120.0, 6.4, 14.8], [120.0, 0.9, -4.5], 57],
  km:      [[117.6, 5.6, 13.8], [120.2, 0.8, -4.0], 56],
  monoun:  [[120.0, 5.2, 13.2], [120.0, 1.1, -6.0], 55],
  pipes:   [[119.2, 3.4, 8.6], [120.2, 1.8, -12.0], 58],
  relight: [[118.6, 1.85, 8.4], [119.2, 1.25, 1.6], 54],
  lakes:   [[120.0, 7.6, 15.2], [120.0, 0.9, -11.0], 57],
  cups:    [[120.0, 3.4, 12.7], [120.0, 0.85, 2.6], 56],
};
// nothing2: pan ke lereng ternak kanan (sapi x~127-130, di luar frame wide lembah)
const CAM_ID = { nothing2: [[124.5, 3.2, 10.5], [128.4, 1.3, 1.4], 52] };
const SUBV = [[0, 0, 0, 0], [0.18, 0.28, -0.35, -3], [-0.18, 0.2, -0.4, -4]];
export const camAt = (f) => {
  const c = flightCam(f, SHOTS, (S, ff) => {
    const [pos, look, fov] = CAM_ID[S.id] || CAMS[S.grp];
    const i = parseInt(S.id.slice(S.grp.length)) - 1;
    // cups/nothing2 komposisi pas-pasan: variasi sub-shot diperkecil
    const vs = (S.grp === 'cups' || S.id === 'nothing2') ? 0.35
      : ['magma', 'soda', 'rise', 'burst'].includes(S.grp) ? 0.5 : 1;
    const v = SUBV[i % SUBV.length].map((x) => x * vs);
    const p0 = [pos[0] + v[0], pos[1] + v[1], pos[2] + v[2]];
    const lk = [look[0] + v[0], look[1] + v[1] * 0.5, look[2]]; // look ikut: azimut stabil
    return camFromKeys([
      { f: S.a, pos: p0, look: lk, fov: fov + v[3] },
      { f: S.b, pos: [p0[0] + (p0[0] < 120 ? 0.25 : -0.25), p0[1] - 0.1, p0[2] - 0.35], look: lk, fov: fov + v[3] - 2 },
    ], ff, {});
  }, { glide: 16, rollAmp: 0.5 });
  c.flash = 0; c.shadowAt = c.look; return c;
};
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => { const C = camAt(f); return { focus: dist(C.pos, [120, 1.2, 0]), cinf: 1.8, near: 0.8 }; };
// kontrak worldState main.js: semua flag lama + nyos/nyosLamps/nyosRidge/
// pipe/cups/cattle. Lampu lembah padam bertahap; punggungan bertahan.
export const worldAt = (f) => {
  const S = shotAt(f), g = S.grp, prog = grpProg(f, g);
  const base = { helmet: null, lid: 0, hair: false, lamp: false, windows: false, pane: 'day',
    prints: false, door: 0, beam: null, candle: 0, mirrorFog: 0, bathLight: 0,
    festival: false, yoro: false, quiz: false, nyos: true,
    pipe: false, cups: false, cattle: false, nyosLamps: 0, nyosRidge: 0 };
  switch (g) {
    case 'lamp': return { ...base, cattle: true, nyosLamps: 1 - prog * 0.25, nyosRidge: 1 };
    case 'oil': return { ...base, cattle: true, nyosLamps: 0.55, nyosRidge: 1 };
    case 'nothing': return { ...base, cattle: true, nyosLamps: 0.12, nyosRidge: 1 };
    case 'dawn': return { ...base };
    case 'names': return { ...base, nyosLamps: Math.max(0, 1 - prog), nyosRidge: 1 };
    case 'guess': return { ...base, nyosRidge: 1 };
    case 'deep': case 'magma': case 'soda': case 'rise': case 'burst': return { ...base };
    case 'flow': return { ...base, nyosLamps: Math.max(0, 0.75 - prog * 0.75), nyosRidge: 1 };
    case 'km': return { ...base, nyosLamps: Math.max(0, 0.5 - prog * 0.5), nyosRidge: 1 };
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
    case 'lamp': // close lead + lampu foreground; warga/penggembala di nothing
      C('nyosLead', { expr: 'worried', L: 'belly', R: 'belly', look: 0.35, blink: 0 }, [118.4, 0, 1.9], LAMP);
      break;
    case 'oil': C('nyosLead', { expr: 'worried', L: 'cheek', R: 'belly', look: 0.4, blink: 0 }, [118.4, 0, 1.8], LAMP); break;
    case 'nothing': // nothing1 lembah kosong, nothing2 penggembala + ternak di lereng
      if (S.id === 'nothing2')
        C('nyosHerder', { expr: 'neutral', L: 'hang', R: 'point', look: -0.4 }, [127.6, 1.22, 1.9], MOON, { s: 1.15 });
      else {
        C('nyosElder', { expr: 'sad', L: 'belly', R: 'belly', look: -0.3 }, [122.4, 0, -0.4], MOON, { s: 1.0 });
        C('nyosVillagerB', { expr: 'worried', L: 'hang', R: 'hang' }, [116.6, 0, -2.0], MOON, { s: 0.95 });
      }
      break;
    case 'dawn': break; // halaman kosong: kehilangan lewat tempat kosong
    case 'names': // warga kecil jauh di kedua cabang, lampu padam berurutan
      C('nyosVillagerA', { expr: 'sad', L: 'belly', R: 'belly' }, [115.4, 0, -2.2], MOON, { s: 0.9 });
      C('nyosVillagerB', { expr: 'sad', L: 'hang', R: 'hang' }, [124.8, 0, -2.4], MOON, { s: 0.9 });
      break;
    case 'guess': C('nyosLead', { expr: 'worried', L: 'belly', R: 'point', look: 0.3, blink: 0 }, [119.15, 0, 1.9], LAMP, { s: 1.0 }); break;
    case 'deep': break;
    case 'magma': C('nyosElder', { expr: 'neutral', L: 'belly', R: 'point', look: 0.45 }, [118.75, 0, 2.3], DEEP, { s: 0.98 }); break;
    case 'soda': C('nyosLead', { expr: 'neutral', L: 'belly', R: 'point', look: -0.45 }, [121.25, 0, 2.3], DEEP, { s: 0.98 }); break;
    case 'rise': C('nyosElder', { expr: 'worried', L: 'cheek', R: 'belly', look: 0.4 }, [118.75, 0, 2.3], DEEP, { s: 0.98 }); break;
    case 'burst': C('nyosLead', { expr: 'shock', L: 'cheek', R: 'cheek', look: 0.3, blink: 0 }, [118.55, 0, 2.4], DEEP, { s: 1.0 }); break;
    case 'flow': case 'km': case 'monoun': break; // aerial: gas + lampu yang bicara
    case 'pipes': // masa kini: elder + lead di viewpoint rim
      C('nyosElder', { expr: 'neutral', L: 'belly', R: 'point', look: -0.35 }, [120.4, 0, 2.6], DAY, { s: 1.0 });
      C('nyosLead', { expr: 'smile', L: 'belly', R: 'belly', look: 0.3 }, [118.7, 0, 3.0], DAY, { s: 1.05 });
      break;
    case 'relight': // lead menyalakan lagi lampu jangkar, api stabil
      C('nyosLead', { expr: 'smile', L: 'belly', R: 'belly', look: 0.35, blink: 0 }, [118.5, 0, 1.9], LAMP);
      C('nyosElder', { expr: 'smile', L: 'belly', R: 'belly', look: -0.35 }, [120.35, 0, 1.2], DUSK, { s: 1.02 });
      break;
    case 'lakes':
      C('nyosLead', { expr: 'neutral', L: 'belly', R: 'belly', look: -0.3 }, [118.2, 0, 3.2], DUSK, { s: 0.95 });
      C('nyosElder', { expr: 'neutral', L: 'belly', R: 'hang', look: -0.3 }, [121.8, 0, 3.0], DUSK, { s: 0.98 });
      break;
    case 'cups': // teaser besok: lead menunjuk cangkir, elder menonton
      C('nyosLead', { expr: 'smile', L: 'hang', R: 'point', look: 0.3 }, [117.9, 0, 2.2], DAY, { s: 0.98 });
      C('nyosElder', { expr: 'neutral', L: 'cross', R: 'cross', look: -0.3 }, [122.1, 0, 2.2], DAY, { s: 1.0 });
      break;
  }
  return out;
};

// ---------- fx cards (phase terkuantisasi supaya cache kartu bekerja) ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 6, ...extra });
const pill = (g, text, x, y, font, fg = '#ffffff', bg = 'rgba(16,24,36,0.88)') => {
  g.font = font;
  const tw = g.measureText(text).width; // kecilkan font bila label kepanjangan kartu
  if (tw > 540) g.font = font.replace(/(\d+)px/, (m, n) => Math.floor(n * 540 / tw) + 'px');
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
const drawLabel = (text, font = '900 72px Arial') => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  pill(g, text, 0, 0, font); g.restore(); };
// label dua baris: teks panjang tidak menyusut jadi tak terbaca (pill 1 baris)
const drawLabel2 = (a, b) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  pill(g, a, 0, -54, '900 66px Arial', '#ffe9b8'); pill(g, b, 0, 54, '900 66px Arial');
  g.restore(); };
const drawChips = (hot) => (p) => { const g = p.g; g.save(); g.translate(300, 430);
  ['FIRE', 'POISON', 'GAS'].forEach((t, i) => { const x = (i - 1) * 200;
    g.fillStyle = i === hot ? '#f2c230' : 'rgba(16,24,36,0.9)';
    g.strokeStyle = '#f2c230'; g.lineWidth = 6;
    g.beginPath(); g.roundRect(x - 95, -54, 190, 108, 26); g.fill(); g.stroke();
    g.fillStyle = i === hot ? '#2a2014' : '#ffffff'; g.font = '900 44px Arial';
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, 4); });
  pill(g, 'Guess one word', 0, 140, '900 50px Arial', '#ffe9b8');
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
    pill(g, String(1900 + Math.floor(prog * 86)), 0, -322, '900 64px Arial', '#ffe9b8'); }
  if (mode === 'rise') { // tiga hipotesis memudar, tidak ada yang dinyatakan sebab
    const a = Math.max(0.12, 1 - prog * 0.85); g.globalAlpha = a;
    const icons = [['ROCK', -170], ['RAIN', 0], ['TREMOR', 170]];
    for (const [t, x] of icons) { g.fillStyle = 'rgba(16,24,36,0.9)'; g.strokeStyle = '#b8cfe0'; g.lineWidth = 5;
      g.beginPath(); g.roundRect(x - 75, -356, 150, 74, 20); g.fill(); g.stroke();
      g.fillStyle = '#ffffff'; g.font = '900 36px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillText(t, x, -317); }
    g.globalAlpha = 1; pill(g, 'Why? No one knows for sure', 0, 430, '900 46px Arial', '#ffe9b8'); }
  if (mode === 'burst') pill(g, 'LIMNIC ERUPTION', 0, 430, '900 58px Arial', '#ffe9b8');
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
  pill(g, '200 m of water', 0, 430, '900 56px Arial', '#ffe9b8');
  pill(g, 'sealed', -128, -430, '900 50px Arial');
  g.restore(); };
// lapisan gas pucat: pita rendah kontinu di dasar kartu + elips pekat,
// supaya terbaca lapisan mengalir di lantai lembah, bukan salju di atap.
const drawGas = (phase, seed) => (p) => { const g = p.g; g.save();
  const band = g.createLinearGradient(0, 780, 0, 990);
  band.addColorStop(0, 'rgba(223,234,242,0)');
  band.addColorStop(0.45, 'rgba(223,234,242,0.34)');
  band.addColorStop(1, 'rgba(223,234,242,0.16)');
  g.fillStyle = band; g.fillRect(0, 780, 600, 210);
  for (let i = 0; i < 26; i++) { const x = ((i * 149 + seed * 211 + phase * 140) % 680) - 40;
    const y = 745 + ((i * 97 + seed * 67) % 205);
    const rx = 130 + (i % 4) * 45, ry = 30 + (i % 3) * 12;
    const gr = g.createRadialGradient(x, y, 4, x, y, rx);
    gr.addColorStop(0, 'rgba(230,240,248,0.52)'); gr.addColorStop(1, 'rgba(230,240,248,0)');
    g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y);
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, rx, 0, 7); g.fill(); g.restore(); }
  g.restore(); };
const drawCounter = (text) => (p) => { const g = p.g; g.save(); g.translate(300, 500);
  pill(g, text, 0, 0, '900 96px Arial', '#ffe9b8'); g.restore(); };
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
  const r = 86 + Math.sin(phase * 6.28) * 26;
  g.fillStyle = '#ffd76a'; g.strokeStyle = '#8a6410'; g.lineWidth = 6;
  g.beginPath(); g.ellipse(0, 60, 80, 27, 0, 0, 7); g.fill(); g.stroke(); // koin emas
  g.strokeStyle = '#fff3c8'; g.lineWidth = 10; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + phase * 1.6;
    g.beginPath(); g.moveTo(Math.cos(a) * r * 0.35, 40 + Math.sin(a) * r * 0.35);
    g.lineTo(Math.cos(a) * r, 40 + Math.sin(a) * r); g.stroke(); }
  g.restore(); };
// semburan fountain pipa: tetesan parabola dua sisi + kolom jet + kabut dasar.
// Dasar semburan di kanvas y=660, puncak y=180, jatuh x=300+-235.
const drawSpray = (phase, seed) => (p) => { const g = p.g; g.save();
  const jet = g.createLinearGradient(0, 220, 0, 660);
  jet.addColorStop(0, 'rgba(232,244,250,0.12)'); jet.addColorStop(1, 'rgba(232,244,250,0.55)');
  g.fillStyle = jet; g.fillRect(281, 220, 38, 440);
  g.fillStyle = 'rgba(232,244,250,0.32)';
  g.beginPath(); g.ellipse(300, 668, 165, 36, 0, 0, 7); g.fill();
  for (let i = 0; i < 90; i++) { const side = i % 2 ? 1 : -1;
    const t = (i * 0.371 + phase * 1.35 + seed * 0.23) % 1;
    const x = 300 + side * 235 * t + Math.sin(i * 7.3) * 13;
    const y = 660 - 1920 * t + 1920 * t * t + Math.cos(i * 5.1) * 11;
    g.globalAlpha = 0.45 + 0.5 * (1 - t);
    g.fillStyle = '#eef7fc'; g.beginPath();
    g.arc(x, y, 4.5 + (i % 4) * 2.2, 0, 7); g.fill(); }
  g.restore(); };
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [], g = S.grp;
  const phase = q((f % 24) / 24, 2), slow = q((f % 72) / 72, 2);
  const stars = (alpha = 0.85) => { for (let i = 0; i < 3; i++)
    out.push(FX('stars' + i + slow, drawStars(slow, i + 2), [113.5 + i * 6.5, 3.4, -15], 2.7, { alpha, order: 4 })); };
  // gas mengalir dari danau menuruni DUA cabang lembah (kiri Nyos/Kam,
  // kanan Cha/Subum): kartu rendah di lantai, maju ke kamera + muncul
  // berurutan mengikuti progres grp.
  const gasSpread = (prog) => {
    const pts = [[120, -9.5], [120, -6.5], [116.8, -6], [123.2, -6],
      [115, -3.8], [125, -3.8], [113.8, -1.2], [126.2, -1.2]];
    pts.forEach(([x, z], i) => {
      const a = Math.min(1, Math.max(0, prog * 1.3 - i * 0.07));
      if (a <= 0.02) return;
      out.push(FX('gas' + i + phase, drawGas(phase, i + 3),
        [x, -0.1, z + prog * 1.6], 2.3, { alpha: 0.35 + 0.62 * a, order: 7 })); }); };
  switch (g) {
    case 'lamp': { // frame 0 tengah aksi: lampu BESAR foreground kanan-bawah,
      // api goyah lalu padam menjelang akhir grp; lead di sebelahnya
      const p = grpProg(f, g);
      const flame = q(Math.max(0, 1 - p * 1.12) * (0.7 + 0.3 * Math.sin(f * 0.9)), 2);
      out.push(FX('lampA' + flame, drawLamp(flame, 0.75), [119.15, 0.05, 3.15], 1.5, { alpha: 0.99, order: 8 }));
      stars(0.6); break; }
    case 'oil': // makro reservoir: minyak jelas masih ada
      out.push(FX('lampOil', drawLamp(0, 0.78), [119.15, 0.05, 3.15], 1.5, { alpha: 0.99, order: 8 }));
      stars(0.6); break;
    case 'nothing': stars(0.9);
      if (S.id === 'nothing2') // tongkat penggembala di lereng ternak
        out.push(FX('staff', (p) => { const g = p.g; g.save(); g.strokeStyle = '#6a4a2c'; g.lineWidth = 17; g.lineCap = 'round';
          g.beginPath(); g.moveTo(330, 180); g.lineTo(268, 950); g.stroke();
          g.strokeStyle = '#8a6238'; g.lineWidth = 7;
          g.beginPath(); g.moveTo(324, 200); g.lineTo(272, 920); g.stroke(); g.restore(); },
          [128.15, 1.15, 2.05], 1.05, { alpha: 0.98, order: 7 }));
      break;
    case 'dawn': // lampu-lampu padam berderet di halaman kosong
      for (let i = 0; i < 4; i++)
        out.push(FX('dawnLamp' + i, drawLamp(0, 0.75), [116.8 + i * 2.0, 0, 0.4 - (i % 2) * 1.6], 0.82, { alpha: 0.96, order: 7 }));
      break;
    case 'names': { stars(0.8);
      const names = [['Nyos', 116.5, -2.6], ['Kam', 118.3, -5.6], ['Cha', 121.7, -5.6], ['Subum', 123.5, -2.6]];
      const p = grpProg(f, g);
      names.forEach(([t, x, z], i) => { if (p * 4.6 > i)
        out.push(FX('name' + t, drawLabel(t), [x, 3.3, z], 1.6, { alpha: 0.98, order: 8 })); });
      break; }
    case 'guess': { stars(0.7); // chips di dalam frame atas-tengah, lead kiri, lampu padam kanan
      const hot = Math.floor(grpProg(f, g) * 3) % 3;
      out.push(FX('chips' + hot, drawChips(hot), [120, 1.55, 0.4], 1.35, { alpha: 0.99, order: 8 }));
      out.push(FX('lampGuess', drawLamp(0, 0.75), [120.6, 0.05, 2.6], 0.85, { alpha: 0.99, order: 8 }));
      break; }
    case 'deep': // menyelam: kartu biru dalam + gelembung menutupi danau
      out.push(FX('bub' + phase, drawBubbles(phase, 5, 1), [120, 0.3, -4.5], 2.6, { alpha: 0.92, order: 7 }));
      break;
    case 'magma': { const p = grpProg(f, g);
      out.push(FX('secMagma' + phase + Math.floor(p * 20), drawSection('magma', phase, q(p, 2)), [120.7, 0.5, -2.2], 1.95, { alpha: 0.99, order: 7 }));
      break; }
    case 'soda':
      out.push(FX('soda' + phase, drawSoda(phase), [119.3, 0.5, -2.2], 1.95, { alpha: 0.99, order: 7 }));
      break;
    case 'rise': { const p = grpProg(f, g);
      out.push(FX('secRise' + phase + Math.floor(p * 12), drawSection('rise', phase, q(p, 2)), [120.7, 0.5, -2.2], 1.95, { alpha: 0.99, order: 7 }));
      break; }
    case 'burst':
      out.push(FX('secBurst' + phase, drawSection('burst', phase, 1), [120.6, 0.5, -2.6], 2.0, { alpha: 0.99, order: 7 }));
      out.push(FX('bubB' + phase, drawBubbles(phase, 9, 1.4), [120, 0.4, -6.5], 2.3, { alpha: 0.55, order: 6 }));
      break;
    case 'flow': { stars(0.75); const p = grpProg(f, g); gasSpread(p);
      if (p > 0.04 && p < 0.62) // label besar sekali di awal aliran
        out.push(FX('gasLabel', drawLabel2('invisible gas', 'shown here'), [120, 2.4, 2.2], 1.55, { alpha: 0.98, order: 8 }));
      break; }
    case 'km': { stars(0.75); const p = grpProg(f, g); gasSpread(p);
      const km = Math.min(23, Math.floor(p * 24));
      out.push(FX('km' + km, drawCounter(km + ' km'), [119.2, 1.2, 1.5], 1.9, { alpha: 0.98, order: 8 }));
      break; }
    case 'monoun': { stars(0.7);
      const p = grpProg(f, g);
      out.push(FX('monoun' + Math.floor(p * 10), drawMonoun(q(p, 2)), [120, 0.9, -3.4], 2.0, { alpha: 0.99, order: 7 }));
      break; }
    case 'pipes': { const p = grpProg(f, g);
      // semburan fountain di ketiga ujung pipa dunia (116.8/120.4/123.8)
      [[116.8, 1.8, -15.2], [120.4, 2.4, -16.4], [123.8, 2.0, -15.0]].forEach((pos, i) =>
        out.push(FX('spray' + i + phase, drawSpray(phase, i + 1), pos, 1.7, { alpha: 0.96, order: 7 })));
      const yr = p < 1 / 3 ? 2001 : p < 2 / 3 ? 2011 : 2019;
      out.push(FX('yr' + yr, drawCounter(String(yr)), [118.8, 1.6, 0.2], 1.7, { alpha: 0.98, order: 8 }));
      break; }
    case 'relight': { const p = grpProg(f, g);
      const flame = q(Math.min(1, 0.25 + p * 1.1) * (0.94 + 0.06 * Math.sin(f * 0.5)), 2);
      out.push(FX('lampRelight' + flame, drawLamp(flame, 0.75, p < 0.4 ? 1 : 0), [119.15, 0.05, 3.15], 1.5, { alpha: 0.99, order: 8 }));
      break; }
    case 'lakes': // lampu kecil foreground, danau tenang + danau tetangga di dunia
      out.push(FX('lampLake' + slow, drawLamp(q(0.92 + 0.08 * Math.sin(f * 0.4), 2), 0.75), [117.6, 0.05, 4.4], 0.85, { alpha: 0.99, order: 8 }));
      break;
    case 'cups': // 7 cangkir dunia meluncur + kilau koin + label janji besok
      out.push(FX('glint' + phase, drawGlint(phase), [120.6, -0.04, 4.3], 1.0, { alpha: 0.99, order: 8 }));
      out.push(FX('cupsLabel', drawLabel2('7 cups', '1 coin'), [120, 2.5, 1.0], 1.45, { alpha: 0.98, order: 8 }));
      break;
  }
  return out;
};
