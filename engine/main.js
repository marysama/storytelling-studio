import * as THREE from './lib/three.module.js';
import * as T from './toon.js';
import * as P from './paint.js';
import { SHOTS, TOTAL, shotAt, camAt, dofAt, LIGHTS, lightFor, actorsAt, worldAt, fxAt } from './story.js';

const W = 720, H = 1280; // preset cepat: 720p DOF16 MSAA0 shadow1024 card600
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.08, 1500);
const rx = (a) => a * Math.PI / 180;

// ---------- materials ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 255, 255, 255, 255]); const t = new THREE.DataTexture(d, 2, 1); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t; })();
const toon = (opts) => new THREE.MeshToonMaterial({ gradientMap: grad, ...opts });
const texM = (c, rx_ = 1, ry_ = 1, color = '#ffffff') => toon({ map: P.tex(c, rx_, ry_), color });
const M = {
  plank: texM(P.planks(1), 1, 6), beam: texM(P.beam(2), 1, 2), beamDark: texM(P.beam(3, [28, 36, 30]), 1, 2),
  rot: texM(P.rotten(4), 1, 1), rotB: texM(P.rotten(14), 1, 1),
  stone: texM(P.stone(4), 1, 1), stoneMoss: texM(P.mossy(P.stone(4), 5, 1.2), 1, 1),
  grass: texM(P.grass(6), 40, 40), dirt: texM(P.dirt(7), 6, 30), plaster: texM(P.plaster(8), 1, 1), plaster2: texM(P.plaster(18, 28), 1, 1),
  roof: texM(P.roof(9), 2, 2), marble: texM(P.marble(10), 1, 1), marbleTop: toon({ color: '#ece2cf' }),
  trunk: toon({ color: '#6a4a32' }), cypress: toon({ color: '#3f6b36' }), pine: toon({ color: '#5c8a3c' }), bush: toon({ color: '#6c9a42' }),
  hill: toon({ color: '#7aa64c' }), hillFar: toon({ color: '#86ad60' }), mount: toon({ color: '#8fa7b8' }), snow: toon({ color: '#f4f6fa' }),
  iron: toon({ color: '#5c5a57' }), bronze: toon({ color: '#b08a4a' }), wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }),
  window: toon({ color: '#2b2430' }), red: toon({ color: '#b8282b' }),
};
M.banner = new THREE.MeshToonMaterial({ gradientMap: grad, map: P.tex(P.banner()), alphaTest: 0.5, side: THREE.DoubleSide });
// helmet
const helmetIn = P.tex(P.helmetInside()); helmetIn.wrapS = helmetIn.wrapT = THREE.ClampToEdgeWrapping;
M.helmIn = new THREE.MeshToonMaterial({ gradientMap: grad, map: helmetIn, side: THREE.BackSide });
M.helmOut = toon({ color: '#8f8a7e' });

// ---------- ink / normal-depth contract ----------
const NOINK = 'noink'; // userData flag: never outlined (cards, fx, water handled specially)
const ndMat = new THREE.ShaderMaterial({
  vertexShader: `varying vec3 vN; varying float vD; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vD = -mv.z; gl_Position = projectionMatrix*mv; }`,
  fragmentShader: `varying vec3 vN; varying float vD; void main(){ vec3 n = normalize(vN); if(!gl_FrontFacing) n = -n; gl_FragColor = vec4(n*.5+.5, vD); }`,
  side: THREE.DoubleSide,
});
const cardNd = (map) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map } },
  vertexShader: `varying vec2 vUv; varying float vD; void main(){ vUv=uv; vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `uniform sampler2D map; varying vec2 vUv; varying float vD; void main(){ if(texture2D(map,vUv).a<.5) discard; gl_FragColor=vec4(0.,0.,0.,vD); }`,
  side: THREE.DoubleSide,
});
const waterNd = new THREE.ShaderMaterial({
  vertexShader: `varying float vD; void main(){ vec4 mv = modelViewMatrix*vec4(position,1.); vD=-mv.z; gl_Position=projectionMatrix*mv; }`,
  fragmentShader: `varying float vD; void main(){ gl_FragColor=vec4(.5,1.,.5,vD); }`,
});

// ---------- helpers ----------
const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene, opts = {}) => {
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = opts.cast ?? true; m.receiveShadow = true; parent.add(m); return m;
};
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
/** box with world-scaled UVs per face (texel density 1 tile per `t` metres) */
const tbox = (w, h, d, t = 2) => {
  const g = box(w, h, d), uv = g.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) { const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / t, uv.getY(i) * dims[f][1] / t); }
  return g;
};

// ---------- sky ----------
const skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3() }, sunCol: { value: new THREE.Color() }, sunSize: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({
  uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false,
  vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: `uniform vec3 top, hor, sunDir, sunCol; uniform float sunSize; varying vec3 vP;
    void main(){ float h = clamp(vP.y,0.,1.); vec3 c = mix(hor, top, pow(h, .55)); if(vP.y<0.) c = hor;
      float s = dot(normalize(vP), normalize(sunDir)); c += sunCol * (smoothstep(1.-sunSize, 1.-sunSize*.6, s) + .35*pow(max(s,0.), 24.)*step(.001,sunSize));
      gl_FragColor = vec4(c,1.); }`,
}));
sky.userData.sky = true; scene.add(sky);

// ---------- lights ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#ffffff', 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffffff', 2); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2;
scene.add(sun); scene.add(sun.target);
scene.fog = new THREE.Fog('#ffffff', 40, 600);
// Satu lampu hangat tunggal per set (horor: gelap + satu sumber hangat). Karakter = kartu
// MeshBasic, jadi PointLight hanya menyentuh background — desain master tidak berubah.
// Intensitas diskalakan applyLight menurut gelapnya preset (siang nyaris mati, malam penuh).
const lanternLight = new THREE.PointLight('#ffb45e', 0, 11, 2); lanternLight.position.set(-1.85, 2.3, -2.35); scene.add(lanternLight); // lentera teras rumah
const lampLight = new THREE.PointLight('#ffc06a', 0, 10, 2); lampLight.position.set(30.2, 2.75, -0.55); scene.add(lampLight); // lampu gantung interior
let warmF = 0; // faktor gelap preset aktif, diisi applyLight

// ---------- world ----------
// "Don't Answer the Well" set: wooden house + yard + stone well + bamboo fence/laundry/forest,
// plus a separate interior stage at x=30 (table, four chairs, window, door, corridor frame).
const DECK = 0; // ground height (cards stand at y=0)
const world = new THREE.Group(); scene.add(world);
const waterU = { t: { value: 0 }, deep: { value: new THREE.Color('#2f6f8f') }, shal: { value: new THREE.Color('#5fa8bf') }, glint: { value: new THREE.Color('#e9f6ff') } }; // kept for applyLight; no river in this set
const WM = {
  wall: texM(P.planks(21), 1, 1), wallDark: texM(P.planks(22), 1, 1, '#9a7a5c'),
  beam: texM(P.beam(23, [28, 42, 34]), 1, 1), roofDark: texM(P.roof(24), 2, 2, '#7e8aa0'),
  stoneMoss: texM(P.mossy(P.stone(25), 26, 1.4), 2, 1), stone: texM(P.stone(25), 1, 1),
  grass: texM(P.grass(27), 26, 26), dirt: texM(P.dirt(28), 8, 8),
  bamboo: texM(P.bamboo(31), 1, 3), bambooPale: texM(P.bamboo(34), 1, 2, '#d8e2b0'),
  tatami: texM(P.tatami(32), 3, 2), shoji: texM(P.shoji(33), 2, 1),
  plasterWarm: texM(P.plaster(35, 36), 2, 1),
  leaf: toon({ color: '#3e6b34' }), leafDark: toon({ color: '#2e5429' }), bush: toon({ color: '#4c7a38' }),
  trunk: toon({ color: '#5a4230' }), hill: toon({ color: '#4a6b46' }), mount: toon({ color: '#5d7186' }),
  wood: toon({ color: '#7a5434' }), woodDark: toon({ color: '#4e3520' }), doorM: toon({ color: '#5f3d24' }),
  black: toon({ color: '#10141c' }), iron: toon({ color: '#3c4048' }),
  puddle: new THREE.MeshBasicMaterial({ color: '#7fa6c4', transparent: true, opacity: 0.42, fog: true }),
  paneNight: new THREE.MeshBasicMaterial({ color: '#1a2c47', fog: true }),
  paneWarm: new THREE.MeshBasicMaterial({ color: '#ffcf87', fog: true }),
  glow: new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,205,120', 0.95)), transparent: true, depthWrite: false, fog: false }),
  beamCone: new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.30, depthWrite: false, fog: false, side: THREE.DoubleSide }),
};
const B = (w, h, d, mat, x, y, z, parent = world, opts = {}) => add(tbox(w, h, d, 2), mat, x, y, z, parent, opts);
const CY = (r0, r1, h, mat, x, y, z, parent = world, seg = 12, opts = {}) => add(new THREE.CylinderGeometry(r0, r1, h, seg), mat, x, y, z, parent, opts);
const noNd = (m) => { m.userData.ndSkip = true; m.castShadow = false; return m; };

// ground, yard, path, puddles
const ground = add(new THREE.CircleGeometry(90, 40), WM.grass, 0, -0.02, -6, world, { cast: false }); ground.rotation.x = -Math.PI / 2;
const yard = add(new THREE.CircleGeometry(9.5, 32), WM.dirt, 0, 0.0, -1.5, world, { cast: false }); yard.rotation.x = -Math.PI / 2; yard.scale.set(1.15, 0.85, 1);
{ const r = P.rng(41);
  for (let i = 0; i < 9; i++) { const s = CY(0.30 + r() * 0.10, 0.34 + r() * 0.10, 0.06, toon({ color: '#9a948a' }), -1.6 + i * 0.18 + Math.sin(i * 1.4) * 0.35, 0.035, 4.6 - i * 0.92, world, 9, { cast: false }); s.scale.z = 0.78; }
  for (const [x, z, s] of [[1.9, 2.6, 0.95], [-3.6, 1.9, 0.8], [4.7, 0.5, 0.9], [-0.7, -2.5, 0.7], [2.3, -3.5, 0.8]]) {
    const p = noNd(add(new THREE.CircleGeometry(s, 22), WM.puddle, x, 0.015, z, world, { cast: false })); p.rotation.x = -Math.PI / 2; p.scale.y = 0.62; p.renderOrder = 1;
  }
  for (let i = 0; i < 40; i++) { const x = (r() - 0.5) * 17, z = -8 + r() * 13; if ((Math.abs(x + 3.4) < 4 && z < -3) || (Math.abs(x) < 3.2 && z > -2.5)) continue;
    const t = add(new THREE.ConeGeometry(0.10 + r() * 0.08, 0.24 + r() * 0.18, 6), i % 2 ? WM.bush : WM.leaf, x, 0.12, z, world, { cast: false }); t.rotation.z = (r() - 0.5) * 0.4; }
  for (let i = 0; i < 12; i++) { const b = add(new THREE.SphereGeometry(0.5 + r() * 0.55, 10, 8), i % 2 ? WM.bush : WM.leafDark, (r() - 0.5) * 16.5, 0.32, -8.6 + r() * 1.6, world); b.scale.y = 0.68; }
}

// ---------- wooden house (back-left, front faces +z) ----------
const house = new THREE.Group(); house.position.set(-3.4, 0, -6.2); world.add(house);
B(7.2, 3.4, 5.0, WM.wall, 0, 1.7, 0, house);
B(7.5, 0.35, 5.3, WM.beam, 0, 3.45, 0, house); // eave beam
{ // gabled roof prism, ridge along x
  const sh = new THREE.Shape(); sh.moveTo(-3.05, 0); sh.lineTo(3.05, 0); sh.lineTo(0, 1.85); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 8.3, bevelEnabled: false }); g.translate(0, 0, -4.15);
  const roof = add(g, [WM.wallDark, WM.roofDark], 0, 3.55, 0, house); roof.rotation.y = Math.PI / 2;
  B(8.5, 0.18, 0.34, WM.woodDark, 0, 5.42, 0, house); // ridge cap
}
// porch
B(7.2, 0.22, 1.5, WM.wallDark, 0, 0.11, 3.2, house);
for (const x of [-3.3, -1.1, 1.1, 3.3]) CY(0.09, 0.09, 2.5, WM.beam, x, 1.45, 3.85, house, 8);
{ const pr = B(7.6, 0.14, 1.9, WM.roofDark, 0, 2.82, 3.35, house); pr.rotation.x = 0.22; }
B(1.6, 0.16, 0.7, WM.stone, 0.4, 0.08, 4.25, house); // step
// door + windows (warm panes, toggled by worldState via paneMats)
const paneMats = [];
const win = (parent, x, y, z, w = 1.15, h = 1.25) => {
  B(w + 0.18, h + 0.18, 0.1, WM.woodDark, x, y, z, parent, { cast: false });
  const pane = add(box(w, h, 0.06), WM.paneWarm, x, y, z + 0.04, parent, { cast: false }); paneMats.push(pane);
  B(0.06, h, 0.05, WM.woodDark, x, y, z + 0.09, parent, { cast: false });
  B(w, 0.06, 0.05, WM.woodDark, x, y, z + 0.09, parent, { cast: false });
  const gl = noNd(add(new THREE.PlaneGeometry(w * 2.1, h * 2.1), WM.glow, x, y, z + 0.16, parent, { cast: false })); gl.renderOrder = 4; paneMats.push(gl);
  return pane;
};
B(1.15, 2.25, 0.12, WM.doorM, 0.4, 1.32, 2.53, house, { cast: false });
B(0.08, 2.25, 0.06, WM.woodDark, 0.4, 1.32, 2.61, house, { cast: false });
{ const knob = add(new THREE.SphereGeometry(0.06, 8, 8), WM.iron, 0.82, 1.3, 2.64, house, { cast: false }); }
win(house, -2.2, 1.95, 2.53); win(house, 2.5, 1.95, 2.53, 1.0, 1.1);
// porch lantern
const lantern = new THREE.Group(); lantern.position.set(1.55, 2.45, 3.8); house.add(lantern);
CY(0.02, 0.02, 0.4, WM.iron, 0, 0.2, 0, lantern, 6, { cast: false });
B(0.3, 0.38, 0.3, WM.paneWarm, 0, -0.15, 0, lantern, { cast: false });
B(0.4, 0.07, 0.4, WM.woodDark, 0, 0.07, 0, lantern, { cast: false });
const lanternGlow = noNd(add(new THREE.PlaneGeometry(1.7, 1.7), WM.glow, 0, -0.15, 0.1, lantern, { cast: false })); lanternGlow.renderOrder = 4;
// crates + suitcases by the porch (arrival)
B(0.85, 0.6, 0.55, toon({ color: '#8a5a34' }), -2.6, 0.52, 3.3, house);
B(0.7, 0.5, 0.45, toon({ color: '#5d7a8a' }), -2.55, 1.07, 3.3, house);
B(0.62, 0.85, 0.3, toon({ color: '#a03a34' }), 2.9, 0.65, 3.35, house);

// ---------- stone well (right of yard) ----------
const well = new THREE.Group(); well.position.set(3.1, 0, -1.6); world.add(well);
{ const wall = add(new THREE.CylinderGeometry(1.06, 1.18, 1.05, 18, 1, true), WM.stoneMoss, 0, 0.52, 0, well); wall.material = WM.stoneMoss;
  const rim = add(new THREE.TorusGeometry(1.04, 0.13, 10, 22), WM.stone, 0, 1.06, 0, well); rim.rotation.x = Math.PI / 2;
  const dark = add(new THREE.CircleGeometry(1.0, 22), WM.black, 0, 0.94, 0, well, { cast: false }); dark.rotation.x = -Math.PI / 2;
  CY(1.2, 1.32, 0.22, WM.stone, 0, 0.11, 0, well, 18); // base ring
}
const lidG = new THREE.Group(); lidG.position.set(-1.0, 1.12, 0); well.add(lidG); // pivots at left rim
for (let i = 0; i < 5; i++) { const z = -0.72 + i * 0.36, len = 2 * Math.sqrt(Math.max(0.1, 1 - z * z)) * 0.98;
  B(len, 0.09, 0.33, i % 2 ? WM.wallDark : WM.wall, 1.0, 0, z, lidG); }
B(0.16, 0.07, 1.5, WM.beam, 0.45, 0.08, 0, lidG); B(0.16, 0.07, 1.5, WM.beam, 1.55, 0.08, 0, lidG);
const hairG = new THREE.Group(); hairG.visible = false; well.add(hairG); // strand escaping the lid (shot 9)
for (let i = 0; i < 7; i++) { const h = B(0.035, 0.55 + (i % 3) * 0.14, 0.035, WM.black, 0.72 + i * 0.07, 0.82, 0.88, hairG, { cast: false }); h.rotation.z = 0.12 * Math.sin(i * 2.1); }
for (const s of [-1, 1]) CY(0.09, 0.11, 2.5, WM.beam, s * 1.28, 1.25, 0, well, 8);
{ const bar = CY(0.075, 0.075, 2.85, WM.wood, 0, 2.42, 0, well, 8); bar.rotation.z = Math.PI / 2;
  CY(0.16, 0.16, 0.7, WM.woodDark, 0, 2.42, 0, well, 10).rotation.z = Math.PI / 2; // drum
  CY(0.022, 0.022, 1.15, WM.iron, 0.1, 1.85, 0, well, 6, { cast: false }); // rope
  const bucket = CY(0.24, 0.19, 0.34, WM.wallDark, 0.1, 1.18, 0, well, 12); bucket.position.x = 1.45; bucket.position.y = 0.17; // bucket on ground beside
}
// moss blobs + rocks at the well base
{ const r = P.rng(51); for (let i = 0; i < 8; i++) { const a = r() * 6.28;
  const m = add(new THREE.SphereGeometry(0.16 + r() * 0.14, 8, 6), WM.leafDark, Math.cos(a) * 1.22, 0.14 + r() * 0.5, Math.sin(a) * 1.22, well, { cast: false }); m.scale.y = 0.55; } }

// ---------- laundry line (left yard) ----------
const laundry = new THREE.Group(); world.add(laundry);
for (const x of [-6.3, -2.3]) { CY(0.06, 0.07, 2.35, WM.bambooPale, x, 1.17, 0.7, laundry, 8);
  const arm = CY(0.04, 0.04, 0.8, WM.bambooPale, x, 2.28, 0.7, laundry, 6); arm.rotation.x = Math.PI / 2; }
const clothG = new THREE.Group(); clothG.position.set(-4.3, 2.3, 0.7); laundry.add(clothG);
{ const line = CY(0.016, 0.016, 4.0, WM.iron, 0, 0, 0, clothG, 5, { cast: false }); line.rotation.z = Math.PI / 2;
  const cloth = (x, w, h, col) => { const c = B(w, h, 0.045, toon({ color: col }), x, -h / 2 - 0.02, 0, clothG, { cast: false }); c.rotation.z = 0.03 * Math.sin(x * 5); return c; };
  cloth(-1.55, 0.85, 1.05, '#f0e4cc'); cloth(-0.55, 0.62, 0.8, '#e0a81e'); cloth(0.35, 0.8, 1.15, '#26355c'); cloth(1.25, 0.7, 0.9, '#b8c8d8'); cloth(1.85, 0.45, 0.6, '#c25a7a');
}

// ---------- bamboo fence ----------
const fenceRun = (x0, z0, x1, z1) => {
  const len = Math.hypot(x1 - x0, z1 - z0), n = Math.max(2, Math.round(len / 0.62));
  for (let i = 0; i <= n; i++) { const t = i / n, h = 1.18 + ((i * 37) % 5) * 0.045;
    CY(0.052, 0.058, h, i % 3 ? WM.bambooPale : WM.bamboo, x0 + (x1 - x0) * t, h / 2, z0 + (z1 - z0) * t, world, 7); }
  for (const y of [0.45, 0.95]) { const rail = CY(0.04, 0.04, len, WM.bamboo, (x0 + x1) / 2, y, (z0 + z1) / 2, world, 6);
    rail.rotation.z = Math.PI / 2; rail.rotation.y = -Math.atan2(z1 - z0, x1 - x0); }
};
fenceRun(-8.6, -9.8, 8.6, -9.8); fenceRun(-8.6, -9.8, -8.6, 4.4); fenceRun(8.6, -9.8, 8.6, 4.4);
fenceRun(-8.6, 4.4, -2.4, 4.4); fenceRun(3.6, 4.4, 8.6, 4.4); // front fence with gate gap

// ---------- bamboo forest + hills ----------
{ const r = P.rng(61);
  const stalk = (x, z, h) => { const s = CY(0.085 + r() * 0.05, 0.11 + r() * 0.05, h, r() < 0.6 ? WM.bamboo : WM.bambooPale, x, h / 2, z, world, 7);
    s.rotation.z = (r() - 0.5) * 0.06;
    for (let k = 0; k < 2; k++) { const lf = add(new THREE.SphereGeometry(0.48 + r() * 0.32, 9, 7), k ? WM.leaf : WM.leafDark, x + (r() - 0.5) * 0.9, h * (0.68 + k * 0.24), z + (r() - 0.5) * 0.5, world, { cast: false });
      // Daun bambu lollipop (11 Des): bulat pipih simetris -> rumpun memanjang, miring acak.
      lf.scale.set(2.35, 0.28, 0.72); lf.rotation.y = r() * 3; lf.rotation.z = (r() - 0.5) * 0.5; } };
  for (let i = 0; i < 40; i++) stalk(-16 + r() * 32, -11.5 - r() * 7, 7 + r() * 4.5);
  for (let i = 0; i < 11; i++) { stalk(-10.5 - r() * 4, -9 + r() * 13, 6.5 + r() * 4); stalk(10.5 + r() * 4, -9 + r() * 13, 6.5 + r() * 4); }
  window.__origHills = [];
  for (let i = 0; i < 7; i++) { const a = r() * Math.PI * 2, d = 95 + r() * 70;
    const h = add(new THREE.SphereGeometry(34 + r() * 26, 18, 10), i % 2 ? WM.hill : WM.mount, Math.cos(a) * d, -9, Math.sin(a) * d - 20, world, { cast: false }); h.scale.y = 0.48; window.__origHills.push(h); }
}
// clouds: painted billboards far away (no fog, no ink)
const clouds = [];
{ const r = P.rng(90);
  for (let i = 0; i < 11; i++) {
    const c = document.createElement('canvas'); c.width = 600; c.height = 400; const pen = new T.Pen(c.getContext('2d')); pen.ol = 0;
    pen.g.translate(300, 200); pen.g.scale(1.4, 1.2); pen.g.translate(-300, -200); T.fxCloud(pen, i + 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.667), new THREE.MeshBasicMaterial({ map: P.tex(c), transparent: true, fog: false, depthWrite: false }));
    const a = r() * Math.PI * 2, d = 620 + r() * 220; m.position.set(Math.cos(a) * d, 130 + r() * 150, Math.sin(a) * d); m.scale.setScalar(170 + r() * 130);
    m.userData.ndSkip = true; m.renderOrder = -1; scene.add(m); clouds.push(m);
  } }

// ---------- flashlight beam (worldState aims it) ----------
const beam = noNd(add(new THREE.ConeGeometry(1.05, 4.6, 20, 1, true), WM.beamCone, 0, -10, 0, world, { cast: false }));
beam.renderOrder = 6; beam.visible = false;
const beamSpot = noNd(add(new THREE.CircleGeometry(0.85, 20), new THREE.MeshBasicMaterial({ map: P.tex(P.radial('255,240,190', 0.45)), transparent: true, depthWrite: false, fog: false }), 0, -10, 0, world, { cast: false }));
beamSpot.renderOrder = 6; beamSpot.visible = false;

// ---------- interior stage (x=30): dining room / corridor ----------
const IX = 30;
const room = new THREE.Group(); room.position.set(IX, 0, 0); world.add(room);
B(11, 0.16, 8.4, WM.wallDark, 0, -0.08, 0, room); // floor, top at y=0
{ const tat = add(new THREE.PlaneGeometry(7.6, 4.6), WM.tatami, -0.4, 0.012, -0.4, room, { cast: false }); tat.rotation.x = -Math.PI / 2; tat.receiveShadow = true; }
B(11, 4.4, 0.28, WM.plasterWarm, 0, 2.2, -3.35, room); // back wall
B(0.28, 4.4, 8.4, WM.shoji, -5.2, 2.2, 0, room); // left shoji wall
B(0.28, 4.4, 5.0, WM.plasterWarm, 5.2, 2.2, -1.6, room); // right wall (partial)
B(11, 0.3, 0.4, WM.beam, 0, 4.35, -3.3, room); // top beam
for (const x of [-5.0, -2.5, 0, 2.5, 5.0]) B(0.24, 4.4, 0.34, WM.beam, x, 2.2, -3.28, room, { cast: false });
// window on back wall: night pane, moon, well silhouette outside
const roomPane = (() => {
  B(1.9, 1.7, 0.12, WM.woodDark, -2.3, 2.25, -3.18, room, { cast: false });
  const pane = add(box(1.68, 1.48, 0.06), WM.paneNight, -2.3, 2.25, -3.14, room, { cast: false });
  const moon = noNd(add(new THREE.CircleGeometry(0.2, 18), new THREE.MeshBasicMaterial({ color: '#f2ecd8', fog: false }), -2.85, 2.72, -3.09, room, { cast: false }));
  // tiny well silhouette in the window
  B(0.62, 0.34, 0.05, WM.black, -1.95, 1.78, -3.09, room, { cast: false });
  B(0.07, 0.62, 0.05, WM.black, -2.28, 2.05, -3.09, room, { cast: false });
  B(0.07, 0.62, 0.05, WM.black, -1.62, 2.05, -3.09, room, { cast: false });
  B(0.8, 0.07, 0.05, WM.black, -1.95, 2.36, -3.09, room, { cast: false });
  B(0.06, 1.48, 0.05, WM.woodDark, -2.3, 2.25, -3.08, room, { cast: false });
  B(1.68, 0.06, 0.05, WM.woodDark, -2.3, 2.25, -3.08, room, { cast: false });
  return pane;
})();
// door on back wall (right) — the knocking door; pivots for worldState
B(1.3, 2.5, 0.14, WM.woodDark, 2.3, 1.25, -3.2, room, { cast: false });
const roomDoor = new THREE.Group(); roomDoor.position.set(1.75, 0, -3.12); room.add(roomDoor);
B(1.1, 2.35, 0.09, WM.doorM, 0.55, 1.18, 0, roomDoor, { cast: false });
B(0.9, 0.08, 0.05, WM.woodDark, 0.55, 1.85, 0.07, roomDoor, { cast: false });
B(0.9, 0.08, 0.05, WM.woodDark, 0.55, 0.55, 0.07, roomDoor, { cast: false });
add(new THREE.SphereGeometry(0.055, 8, 8), WM.iron, 0.98, 1.15, 0.09, roomDoor, { cast: false });
// wall clock + picture
{ const clock = CY(0.34, 0.34, 0.07, toon({ color: '#f2ead8' }), 0.9, 3.15, -3.16, room, 20, { cast: false }); clock.rotation.x = Math.PI / 2;
  B(0.05, 0.24, 0.04, WM.black, 0.9, 3.24, -3.1, room, { cast: false });
  const hand = B(0.04, 0.3, 0.04, WM.black, 0.98, 3.12, -3.1, room, { cast: false }); hand.rotation.z = -1.1;
  B(1.0, 0.75, 0.07, WM.woodDark, -4.2, 2.7, -3.18, room, { cast: false });
  B(0.84, 0.59, 0.05, toon({ color: '#7fa6a0' }), -4.2, 2.7, -3.14, room, { cast: false });
}
// dining table + four chairs
const chair = (x, z, rotY) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; room.add(g);
  B(0.52, 0.07, 0.5, WM.wood, 0, 0.48, 0, g);
  for (const [lx, lz] of [[-0.21, -0.2], [0.21, -0.2], [-0.21, 0.2], [0.21, 0.2]]) B(0.06, 0.48, 0.06, WM.woodDark, lx, 0.24, lz, g);
  B(0.52, 0.62, 0.06, WM.wood, 0, 0.85, -0.24, g); B(0.4, 0.1, 0.05, WM.woodDark, 0, 1.02, -0.24, g, { cast: false });
  return g; };
B(2.7, 0.12, 1.45, WM.wood, 0.2, 0.78, -0.55, room);
for (const [lx, lz] of [[-1.2, -1.15], [1.6, -1.15], [-1.2, 0.05], [1.6, 0.05]]) B(0.1, 0.78, 0.1, WM.woodDark, lx, 0.39, lz, room);
chair(-0.7, 0.55, Math.PI); chair(1.1, 0.55, Math.PI); chair(-0.7, -1.65, 0); const chair4 = chair(1.1, -1.65, 0); // fourth chair (bunny sits here, shot 13)
// bowls / teapot on table
CY(0.16, 0.1, 0.1, toon({ color: '#b8c8d8' }), -0.5, 0.89, -0.6, room, 12, { cast: false });
CY(0.16, 0.1, 0.1, toon({ color: '#e0a81e' }), 0.9, 0.89, -0.45, room, 12, { cast: false });
add(new THREE.SphereGeometry(0.19, 12, 10), WM.iron, 0.25, 0.96, -0.7, room, { cast: false }).scale.y = 0.8;
// hanging lamp over table
const lamp = new THREE.Group(); lamp.position.set(0.2, 4.3, -0.55); room.add(lamp);
CY(0.02, 0.02, 1.15, WM.iron, 0, -0.57, 0, lamp, 6, { cast: false });
const lampShade = add(new THREE.ConeGeometry(0.52, 0.42, 16, 1, true), toon({ color: '#37505a', side: THREE.DoubleSide }), 0, -1.32, 0, lamp, { cast: false });
const lampBulb = add(new THREE.SphereGeometry(0.13, 12, 10), WM.paneWarm, 0, -1.48, 0, lamp, { cast: false });
const lampGlow = noNd(add(new THREE.PlaneGeometry(2.6, 2.6), WM.glow, 0, -1.5, 0.12, lamp, { cast: false })); lampGlow.renderOrder = 4;
// wet footprints: door -> fourth chair (shot 13; toggled)
const printsG = new THREE.Group(); printsG.visible = false; room.add(printsG);
{ const pm = new THREE.MeshBasicMaterial({ color: '#2c3844', transparent: true, opacity: 0.75, fog: true });
  for (let i = 0; i < 7; i++) { const t = i / 6, x = 2.25 + (1.15 - 2.25) * t + (i % 2 ? 0.17 : -0.17), z = -2.7 + (-1.35 + 2.7) * t;
    const fp = noNd(add(new THREE.CircleGeometry(0.11, 12), pm, x, 0.02, z, printsG, { cast: false })); fp.rotation.x = -Math.PI / 2; fp.scale.set(0.72, 1.5, 1); fp.rotation.z = 0.5; fp.renderOrder = 1; } }
// corridor doorframe in the foreground (shot 7 dolly)
for (const s of [-1, 1]) B(0.3, 3.6, 0.34, WM.beam, s * 1.75, 1.8, 2.9, room);
B(3.9, 0.34, 0.38, WM.beam, 0, 3.62, 2.9, room);
B(1.5, 3.3, 0.1, WM.shoji, -2.65, 1.65, 2.9, room); // slid-open shoji panel
// shelf with jars (left wall)
B(0.5, 0.08, 2.2, WM.wood, -4.85, 1.9, -1.2, room);
for (let i = 0; i < 4; i++) CY(0.14, 0.16, 0.34 + (i % 2) * 0.14, toon({ color: ['#a03a34', '#5d7a8a', '#e0a81e', '#6b4a8f'][i] }), -4.85, 2.12 + (i % 2) * 0.07, -2.0 + i * 0.55, room, 10, { cast: false });


// ---------- bathroom stage (x=60): Bloody Mary set minimal ----------
// Kamar mandi kecil: dinding ubin, cermin besar, wastafel, dua lilin, pintu.
// Desain default kit; yang berubah hanya set + lighting mencekam.
const BX = 60;
const bath = new THREE.Group(); bath.position.set(BX, 0, 0); world.add(bath);
const tileMat = texM(P.plaster(61, 62), 3, 2, '#3d4a55');
const tileDark = texM(P.plaster(63, 64), 3, 2, '#232d36');
B(7, 0.16, 6, tileDark, 0, -0.08, 0, bath);
B(7, 4.2, 0.28, tileMat, 0, 2.1, -2.6, bath);
B(0.28, 4.2, 6, tileDark, -3.4, 2.1, 0, bath);
B(0.28, 4.2, 6, tileDark, 3.4, 2.1, 0, bath);
for (let i = -3; i <= 3; i++) B(0.04, 4.2, 0.05, WM.iron, i, 2.1, -2.44, bath, { cast: false });
for (let i = 0; i < 4; i++) B(7, 0.04, 0.05, WM.iron, 0, 0.6 + i, -2.44, bath, { cast: false });
// mirror: frame + dark glass + fog layer (opacity dari worldState)
B(1.9, 2.5, 0.12, WM.woodDark, 0, 1.85, -2.42, bath, { cast: false });
const mirrorGlass = noNd(add(box(1.66, 2.26, 0.05),
  new THREE.MeshBasicMaterial({ color: '#1c2a38', fog: true }), 0, 1.85, -2.35, bath, { cast: false }));
const mirrorFog = noNd(add(new THREE.PlaneGeometry(1.66, 2.26),
  new THREE.MeshBasicMaterial({ color: '#7e97a8', transparent: true, opacity: 0, fog: true }), 0, 1.85, -2.31, bath, { cast: false }));
mirrorFog.renderOrder = 3;
// sink counter + basin + faucet
B(2.4, 0.12, 0.85, toon({ color: '#e8e4da' }), 0, 0.82, -2.0, bath);
B(2.2, 0.78, 0.75, toon({ color: '#4a5a60' }), 0, 0.4, -2.02, bath);
CY(0.34, 0.26, 0.16, toon({ color: '#f2eee4' }), 0, 0.92, -2.0, bath, 16, { cast: false });
CY(0.035, 0.035, 0.34, WM.iron, 0, 1.08, -2.28, bath, 8, { cast: false });
{ const sp = CY(0.03, 0.03, 0.34, WM.iron, 0, 1.24, -2.13, bath, 8, { cast: false }); sp.rotation.x = Math.PI / 2; }
// candles on the counter + flames + glow
const candleFlames = [];
for (const cx of [0.55]) { // satu lilin = satu cahaya hangat (pola referensi)
  CY(0.07, 0.085, 0.34, toon({ color: '#f0e6d2' }), cx, 1.05, -2.05, bath, 10, { cast: false });
  const fl = noNd(add(new THREE.SphereGeometry(0.055, 10, 8), WM.paneWarm, cx, 1.30, -2.05, bath, { cast: false }));
  fl.scale.y = 1.9;
  const gl = noNd(add(new THREE.PlaneGeometry(1.5, 1.5), WM.glow, cx, 1.32, -1.92, bath, { cast: false }));
  gl.renderOrder = 4;
  candleFlames.push(fl, gl);
}
const candleLight = new THREE.PointLight('#ffb45e', 0, 9, 2);
candleLight.position.set(BX + 0.55, 1.45, -1.7); scene.add(candleLight);
const bathLight = new THREE.PointLight('#dfeaf2', 0, 12, 2);
bathLight.position.set(BX, 3.4, 0.6); scene.add(bathLight);
// door (right wall) + towel + small window high left
B(0.12, 2.5, 1.15, WM.doorM, 3.28, 1.25, -1.2, bath, { cast: false });
add(new THREE.SphereGeometry(0.055, 8, 8), WM.iron, 3.18, 1.15, -0.78, bath, { cast: false });
B(0.5, 0.95, 0.06, toon({ color: '#2e3742' }), -2.2, 1.55, -2.42, bath, { cast: false });
B(0.95, 0.8, 0.1, WM.woodDark, -2.35, 3.15, -2.44, bath, { cast: false });
B(0.8, 0.65, 0.05, WM.paneNight, -2.35, 3.15, -2.38, bath, { cast: false });



// ---------- Yoro stage (x=90): Honduras science set, BUKAN horor/sumur ----------
// Lembah pegunungan pinus, jalan tanah lumpur + genangan, rumah adobe warna
// cerah atap genteng merah, gereja putih plaza, pisang, saluran air ke sungai
// Machigua, bunting festival. Cahaya pagi sesudah badai / siang festival.
const YX = 90;
const yoro = new THREE.Group(); yoro.position.set(YX, 0, 0); world.add(yoro);
const YM = {
  grass: new THREE.MeshBasicMaterial({ color: '#69a84e', fog: true }), dirtWet: new THREE.MeshBasicMaterial({ color: '#8a6844', fog: true }), mud: new THREE.MeshBasicMaterial({ color: '#6b4e33', fog: true }),
  puddle: new THREE.MeshBasicMaterial({ color: '#bfe0f2', transparent: true, opacity: 0.85, fog: true }),
  tile: toon({ color: '#b84a32' }), tile2: toon({ color: '#a03e2a' }), white: toon({ color: '#f7f2e6' }),
  wood: toon({ color: '#7a5434' }), door: toon({ color: '#5a3a24' }), winDark: toon({ color: '#2e4250' }),
  pine: new THREE.MeshBasicMaterial({ color: '#2e6b3e', fog: true }), pine2: new THREE.MeshBasicMaterial({ color: '#3d8148', fog: true }), mount: new THREE.MeshBasicMaterial({ color: '#4f8f5c', fog: true }),
  mountFar: new THREE.MeshBasicMaterial({ color: '#79ac7e', fog: true }), banana: toon({ color: '#4da33e' }), trunk: toon({ color: '#6a4a32' }),
  river: new THREE.MeshBasicMaterial({ color: '#4a9ec4', fog: true }),
  riverFoam: new THREE.MeshBasicMaterial({ color: '#e8f6fc', transparent: true, opacity: 0.8, fog: true }),
  stone: toon({ color: '#9a948a' }),
};
const YB = (w,h,d,mat,x,y,z,parent=yoro,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const YCY = (r0,r1,h,mat,x,y,z,parent=yoro,seg=12,opts={}) => add(new THREE.CylinderGeometry(r0,r1,h,seg), mat, x,y,z,parent,opts);
// tanah hijau + jalan tanah basah memanjang ke kamera
{ const g = add(new THREE.CircleGeometry(70,36), YM.grass, 0,-0.03,-8, yoro,{cast:false}); g.rotation.x=-Math.PI/2;
  const road = YB(7.5,0.06,30, YM.dirtWet, 0,0.0,-2, yoro,{cast:false}); road.receiveShadow=true;
  const r = P.rng(71);
  for (let i=0;i<26;i++){ const x=(r()-0.5)*6.6, z=6-r()*17;
    const p=noNd(add(new THREE.CircleGeometry(0.35+r()*0.75,20), YM.puddle, x,0.045,z,yoro,{cast:false}));
    p.rotation.x=-Math.PI/2; p.scale.y=0.6; p.renderOrder=1; }
  for (let i=0;i<30;i++){ const x=(r()-0.5)*7, z=6-r()*17; // bekas roda / lumpur
    const m=YB(0.5+r()*0.8,0.03,0.16, YM.mud, x,0.04,z,yoro,{cast:false}); m.rotation.y=r()*3; }
}
// pegunungan pinus berlapis + hutan pinus
{ const r=P.rng(73);
  for (let i=0;i<9;i++){ const x=-52+i*13+(r()-0.5)*5, h=15+r()*10;
    const m=add(new THREE.ConeGeometry(13+r()*7,h,7), i%2?YM.mount:YM.mountFar, x,h/2-1,-52-r()*14,yoro,{cast:false}); }
  for (let i=0;i<46;i++){ const x=-24+r()*48, z=-15-r()*8, h=3.2+r()*3;
    if (Math.abs(x)<6 && z>-15) continue;
    YCY(0.09,0.13,h*0.35,YM.trunk,x,h*0.17,z,yoro,6,{cast:false});
    add(new THREE.ConeGeometry(0.75+r()*0.5,h*0.75,8), i%2?YM.pine:YM.pine2, x,h*0.62,z,yoro,{cast:false}); }
}
// rumah adobe warna cerah atap genteng merah (baris belakang + samping)
const yoroHouse=(x,z,w,col,rotY=0)=>{
  const g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=rotY; yoro.add(g);
  YB(w,2.5,3.4, toon({color:col}), 0,1.25,0,g);
  const sh=new THREE.Shape(); sh.moveTo(-2.05,0); sh.lineTo(2.05,0); sh.lineTo(0,1.25); sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:w+0.7,bevelEnabled:false}); geo.translate(0,0,-(w+0.7)/2);
  const roof=add(geo,[toon({color:col}),YM.tile],0,2.5,0,g); roof.rotation.y=Math.PI/2;
  YB(w+0.8,0.14,0.3,YM.tile2,0,3.78,0,g); // bubungan genteng
  YB(0.85,1.75,0.1,YM.door,-w*0.22,0.88,1.73,g,{cast:false});
  YB(0.8,0.85,0.08,YM.winDark,w*0.24,1.55,1.73,g,{cast:false});
  YB(0.92,0.1,0.12,YM.white,w*0.24,2.02,1.73,g,{cast:false});
  YB(w*0.9,0.14,1.0,YM.wood,0,0.07,2.15,g); // teras
  for (const px of [-w*0.42,w*0.42]) YCY(0.06,0.06,2.0,YM.wood,px,1.0,2.55,g,6);
  const pr=YB(w,0.1,1.25,YM.tile,0,2.08,2.2,g); pr.rotation.x=0.24;
  return g;
};
yoroHouse(-5.4,-6.6,4.4,'#17a2a8'); yoroHouse(-0.4,-7.0,4.6,'#f2c230');
yoroHouse(4.8,-6.6,4.4,'#f28c28'); yoroHouse(9.0,-5.4,4.0,'#e86a92',-0.35);
yoroHouse(-9.8,-4.8,4.0,'#f7f2e6',0.4);
// gereja putih kolonial + menara lonceng (kiri belakang)
{ const ch=new THREE.Group(); ch.position.set(8.4,0,-9.0); ch.rotation.y=-0.18; yoro.add(ch);
  YB(3.6,3.4,5,YM.white,0,1.7,0,ch);
  const sh=new THREE.Shape(); sh.moveTo(-2.1,0); sh.lineTo(2.1,0); sh.lineTo(0,1.3); sh.closePath();
  const geo=new THREE.ExtrudeGeometry(sh,{depth:5.6,bevelEnabled:false}); geo.translate(0,0,-2.8);
  const roof=add(geo,[YM.white,YM.tile],0,3.4,0,ch); roof.rotation.y=Math.PI/2;
  YB(1.5,6.2,1.5,YM.white,0,3.1,2.9,ch); // menara
  YB(0.8,1.3,0.1,YM.winDark,0,5.2,3.68,ch,{cast:false}); // bukaan lonceng
  const bell=add(new THREE.ConeGeometry(0.32,0.5,10), toon({color:'#c9a13a'}),0,5.15,3.72,ch,{cast:false});
  const cap=add(new THREE.ConeGeometry(1.25,1.1,4), YM.tile,0,6.75,2.9,ch); cap.rotation.y=Math.PI/4;
  YB(0.09,0.85,0.09,YM.wood,0,7.65,2.9,ch,{cast:false}); YB(0.55,0.09,0.09,YM.wood,0,7.78,2.9,ch,{cast:false});
  YB(1.1,2.2,0.1,YM.door,0,1.1,2.53,ch,{cast:false});
  YB(0.7,1.1,0.08,YM.winDark,-1.1,2.1,2.53,ch,{cast:false}); YB(0.7,1.1,0.08,YM.winDark,1.1,2.1,2.53,ch,{cast:false});
}
// pohon pisang pekarangan
const banana=(x,z,s=1)=>{ const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(s); yoro.add(g);
  YCY(0.09,0.14,1.9,toon({color:'#7aa64c'}),0,0.95,0,g,7);
  for (let i=0;i<7;i++){ const a=i/7*Math.PI*2;
    const leaf=add(new THREE.SphereGeometry(1,8,6), YM.banana, Math.cos(a)*0.85,2.15+((i*37)%3)*0.14,Math.sin(a)*0.85,g,{cast:false});
    leaf.scale.set(1.5,0.09,0.34); leaf.rotation.y=-a; leaf.rotation.z=0.5; }
  add(new THREE.SphereGeometry(0.22,8,6), toon({color:'#f2d230'}),0.3,1.55,0.25,g,{cast:false}).scale.y=1.5;
};
banana(-4.4,-4.6,1.15); banana(6.4,-4.8,1.05); banana(-7.6,-2.6,0.95); banana(8.6,-1.8,1.2); banana(3.4,-5.4,0.85);
// saluran air tepi jalan -> sungai Machigua (kanan)
{ const drain=YB(0.55,0.05,24, YM.river, 4.15,0.05,-1, yoro,{cast:false});
  for (let i=0;i<12;i++){ const f=YB(0.3,0.02,0.7,YM.riverFoam,4.15,0.09,6-i*1.9,yoro,{cast:false}); }
  const river=YB(4.6,0.05,30, YM.river, 9.6,0.02,-3, yoro,{cast:false});
  const r=P.rng(79);
  for (let i=0;i<16;i++) YB(0.5+r()*1.4,0.02,0.22,YM.riverFoam,8+r()*3.2,0.07,5-r()*20,yoro,{cast:false});
  for (let i=0;i<14;i++){ const st=add(new THREE.SphereGeometry(0.22+r()*0.3,8,6),YM.stone,7.1+(r()-0.5)*0.7,0.1,6-r()*20,yoro); st.scale.y=0.6; }
}
// plaza festival: bunting warna-warni, payung, marimba, gerobak hias ikan
const yoroFest = new THREE.Group(); yoro.add(yoroFest);
{ const cols=['#e84a3a','#f2c230','#17a2a8','#e86a92','#3d8148','#f28c28'];
  // pennant segitiga festival di plaza saja (bukan jemuran kotak), tiang di ujung
  for (const z of [-4.2,-1.8,0.6]){
    for (const px of [-6.5,6.5]) YCY(0.05,0.06,4.4,YM.wood,px,2.2,z,yoroFest,7);
    const line=YCY(0.015,0.015,13,YM.wood,0,4.35,z,yoroFest,5,{cast:false}); line.rotation.z=Math.PI/2;
    for (let i=0;i<17;i++){ const x=-6+i*0.75, sag=Math.sin(i/16*Math.PI)*-0.5;
      const flag=add(new THREE.ConeGeometry(0.24,0.55,3),toon({color:cols[i%6]}),x,4.05+sag,z,yoroFest,{cast:false});
      flag.rotation.z=Math.PI; flag.scale.z=0.18; }
  }
  for (const [x,z,c] of [[-3.6,1.6,'#e84a3a'],[3.2,2.6,'#17a2a8'],[-5.8,-1.4,'#f2c230']]){
    YCY(0.04,0.04,2.3,YM.wood,x,1.15,z,yoroFest,6);
    add(new THREE.ConeGeometry(1.05,0.45,10),toon({color:c}),x,2.5,z,yoroFest); }
  // marimba: meja + bilah kayu
  const mb=new THREE.Group(); mb.position.set(-3.4,0,-3.0); mb.rotation.y=0.3; yoroFest.add(mb);
  YB(2.2,0.12,0.8,YM.wood,0,0.85,0,mb);
  for (let i=0;i<10;i++) YB(0.16,0.06,0.62-i*0.03,toon({color:i%2?'#c98a4e':'#a86a34'}),-0.95+i*0.21,0.95,0,mb,{cast:false});
  for (const [lx,lz] of [[-1,-0.3],[1,-0.3],[-1,0.3],[1,0.3]]) YB(0.09,0.85,0.09,YM.wood,lx,0.42,lz,mb);
  // gerobak parade bermotif ikan
  const cart=new THREE.Group(); cart.position.set(3.4,0,-4.4); cart.rotation.y=-0.25; yoroFest.add(cart);
  YB(2.6,0.9,1.3,toon({color:'#17a2a8'}),0,0.95,0,cart);
  YB(2.7,0.16,1.4,toon({color:'#f2c230'}),0,1.48,0,cart);
  for (const s of [-1,1]){ const w=YCY(0.42,0.42,0.12,YM.wood,s*0.9,0.42,0.72,cart,14); w.rotation.x=Math.PI/2; }
  const fishBody=add(new THREE.SphereGeometry(0.55,12,8),toon({color:'#cfe0ea'}),0,2.05,0,cart); fishBody.scale.set(1.7,0.62,0.4);
  const tail=add(new THREE.ConeGeometry(0.42,0.7,4),toon({color:'#9fc0d4'}),1.15,2.05,0,cart); tail.rotation.z=-Math.PI/2; tail.scale.z=0.35;
  add(new THREE.SphereGeometry(0.09,8,8),toon({color:'#22303e'}),-0.62,2.18,0.24,cart,{cast:false});
}

// ---------- Quiz stage (x=150): studio kuis WhoaLab, BUKAN set fenomena ----------
// Ruang studio malam: dinding teal panel emas, tirai merah samping, ring neon,
// 5 pedestal, bola 3D yang posisinya digerakkan story.js lewat worldAt().balls.
// Bola adalah mesh 3D asli (bayangan + highlight) supaya shuffle terbaca jujur.
const QX = 150;
const quiz = new THREE.Group(); quiz.position.set(QX, 0, 0); world.add(quiz);
const QM = {
  wall: new THREE.MeshBasicMaterial({ color: '#14424e', fog: true }),
  wallPanel: new THREE.MeshBasicMaterial({ color: '#1a5464', fog: true }),
  gold: toon({ color: '#e8b13a' }), goldBright: new THREE.MeshBasicMaterial({ color: '#ffd76a', fog: true }),
  curtain: toon({ color: '#a8232e' }), curtainDark: toon({ color: '#7e1822' }),
  floor: texM(P.planks(41), 6, 6), stageEdge: toon({ color: '#5a3a24' }),
  pedestal: toon({ color: '#f2e6cc' }), pedestalTop: toon({ color: '#e8b13a' }),
  bulb: new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: true }),
  star: new THREE.MeshBasicMaterial({ color: '#bfe8f2', fog: true, transparent: true, opacity: 0.8 }),
  cone: new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.13, depthWrite: false, fog: false, side: THREE.DoubleSide }),
};
const QB = (w,h,d,mat,x,y,z,parent=quiz,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
{ // lantai panggung + dinding belakang panel + trim emas
  const fl = QB(16, 0.12, 14, QM.floor, 0, -0.06, 1.5, quiz, { cast: false }); fl.receiveShadow = true;
  QB(16, 0.5, 0.4, QM.stageEdge, 0, 0.05, 5.2, quiz, { cast: false });
  QB(16, 9, 0.4, QM.wall, 0, 4.5, -3.6, quiz, { cast: false });
  for (let i = -3; i <= 3; i++) QB(1.7, 7.6, 0.12, QM.wallPanel, i * 2.15, 4.1, -3.35, quiz, { cast: false });
  QB(16, 0.22, 0.16, QM.gold, 0, 7.55, -3.3, quiz, { cast: false });
  QB(16, 0.22, 0.16, QM.gold, 0, 0.55, -3.3, quiz, { cast: false });
  // ring neon di belakang bola
  const ring = add(new THREE.TorusGeometry(2.55, 0.07, 10, 64), QM.goldBright, 0, 2.75, -3.15, quiz, { cast: false });
  const ring2 = add(new THREE.TorusGeometry(2.85, 0.035, 8, 64), QM.star, 0, 2.75, -3.18, quiz, { cast: false });
  // bintang/dots tersebar di dinding (mapping merata, bukan satu gumpalan)
  const r = P.rng(97);
  for (let i = 0; i < 70; i++) {
    const x = (r() - 0.5) * 13, y = 1 + r() * 6.4;
    if (Math.hypot(x, y - 2.75) < 3.1) continue;
    add(new THREE.SphereGeometry(0.035 + r() * 0.04, 6, 6), QM.star, x, y, -3.28, quiz, { cast: false });
  }
  // tirai samping berlipat
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++)
    QB(0.55, 8.6, 0.5, i % 2 ? QM.curtain : QM.curtainDark, s * (4.6 + i * 0.42), 4.3, -2.6 + i * 0.16, quiz, { cast: false });
  QB(11.5, 0.7, 0.6, QM.curtainDark, 0, 8.15, -2.7, quiz, { cast: false }); // valance atas
  for (let i = 0; i < 13; i++) add(new THREE.SphereGeometry(0.09, 8, 8), QM.bulb, -4.8 + i * 0.8, 7.72, -2.55, quiz, { cast: false });
  // kerucut spotlight dari atas kiri/kanan ke panggung
  for (const s of [-1, 1]) {
    const cone = add(new THREE.ConeGeometry(2.3, 7.6, 24, 1, true), QM.cone, s * 2.1, 4.4, -0.6, quiz, { cast: false });
    cone.rotation.z = s * 0.32; cone.renderOrder = 3;
    add(new THREE.SphereGeometry(0.17, 10, 10), QM.bulb, s * 3.3, 8.0, -0.6, quiz, { cast: false });
  }
  // 5 pedestal berjajar (slot bola x=-1.7..1.7)
  for (let i = 0; i < 5; i++) {
    const x = -1.7 + i * 0.85;
    add(new THREE.CylinderGeometry(0.30, 0.38, 1.5, 18), QM.pedestal, x, 0.75, 0, quiz);
    add(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 18), QM.pedestalTop, x, 1.56, 0, quiz);
    add(new THREE.CylinderGeometry(0.46, 0.52, 0.14, 18), QM.gold, x, 0.07, 0, quiz);
  }
}
// bola 3D x5: grup berisi sphere toon + highlight; story.js mengatur pos/warna/skala
const quizBalls = [];
for (let i = 0; i < 5; i++) {
  const g = new THREE.Group(); quiz.add(g);
  const mat = toon({ color: '#2a7fd4' });
  const sph = add(new THREE.SphereGeometry(0.34, 28, 22), mat, 0, 0, 0, g);
  const hi = add(new THREE.SphereGeometry(0.10, 12, 10),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.85, fog: true }),
    -0.13, 0.16, 0.27, g, { cast: false });
  hi.scale.set(1, 0.7, 0.35);
  const stripe = add(new THREE.TorusGeometry(0.335, 0.035, 8, 40), QM.goldBright, 0, 0, 0, g, { cast: false });
  stripe.rotation.x = Math.PI / 2.6;
  g.visible = false;
  quizBalls.push({ g, mat });
}

// ---------- helmet prop (3D) ----------
const helmet = new THREE.Group(); scene.add(helmet); helmet.visible = false;
{
  const inGeo = new THREE.SphereGeometry(0.98, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  const uv = inGeo.attributes.uv, pos = inGeo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 - pos.getX(i) / 2.1, 0.5 - pos.getZ(i) / 2.1);
  add(inGeo, M.helmIn, 0, 0, 0, helmet);
  add(new THREE.SphereGeometry(1.0, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), M.helmOut, 0, 0, 0, helmet);
  const band = add(new THREE.TorusGeometry(1.0, 0.07, 8, 48), toon({ color: '#a88a4a' }), 0, 0.02, 0, helmet); band.rotation.x = Math.PI / 2;
  const crest = add(new THREE.CylinderGeometry(1.3, 1.3, 0.22, 32, 1, false, 0, Math.PI), toon({ color: '#8d4b3f' }), 0, 0.95, 0, helmet);
  crest.rotation.z = Math.PI / 2; crest.rotation.y = Math.PI / 2; crest.scale.set(1, 1, 0.6);
}

// ---------- cards ----------
const CW = 600, CH = 1000, CM = 2.25; // canvas px, card height in metres (design 600x1000 -> 2.25 m)
const cardGeo = new THREE.PlaneGeometry(CM * 0.6, CM); cardGeo.translate(0, CM / 2 - CM * 0.025, 0);
const blobTex = P.tex(P.radial('20,14,30', 0.6));
class Card {
  constructor(scale = 1) {
    [this.c, this.g] = (() => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return [c, c.getContext('2d')]; })();
    this.t = new THREE.CanvasTexture(this.c); this.t.colorSpace = THREE.SRGBColorSpace; this.t.anisotropy = 4;
    this.mat = new THREE.MeshBasicMaterial({ map: this.t, transparent: true, alphaTest: 0.02, side: THREE.DoubleSide, fog: true });
    this.mesh = new THREE.Mesh(cardGeo, this.mat); this.mesh.userData.nd = cardNd(this.t); this.mesh.castShadow = true;
    this.mesh.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: this.t, alphaTest: 0.5 });
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, fog: true }));
    this.blob.rotation.x = -Math.PI / 2; this.blob.userData.ndSkip = true; this.blob.renderOrder = 1;
    scene.add(this.mesh); scene.add(this.blob); this.key = ''; this.mesh.visible = this.blob.visible = false;
  }
  draw(key, fn) {
    if (key === this.key) return; this.key = key;
    const g = this.g; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, CW, CH); g.setTransform(CW / 600, 0, 0, CH / 1000, 0, 0);
    const p = new T.Pen(g); fn(p); this.t.needsUpdate = true;
  }
}
const cards = []; const getCard = (i) => cards[i] || (cards[i] = new Card());

// ---------- render targets & post ----------
const rtColor = new THREE.WebGLRenderTarget(W, H, { samples: 0, type: THREE.HalfFloatType });
const rtNd = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
const rtInk = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const fsCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), fsGeo = new THREE.PlaneGeometry(2, 2);
const fs = (mat) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(fsGeo, mat)); return s; };
const inkU = { col: { value: rtColor.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, px: { value: 1.6 }, fogCol: { value: new THREE.Color() },
  sat: { value: 1.08 }, lift: { value: new THREE.Color(0, 0, 0) }, gain: { value: new THREE.Color(1, 1, 1) }, vig: { value: 0.22 }, flash: { value: 0 } };
const inkScene = fs(new THREE.ShaderMaterial({ uniforms: inkU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D col, nd; uniform vec2 res; uniform float px, sat, vig, flash; uniform vec3 fogCol, lift, gain; varying vec2 vUv;
  float edgeAt(vec2 uv, float r){
    vec4 c = texture2D(nd, uv); if (dot(c.rgb,c.rgb) < .01) return 0.; float d = c.a; vec3 n = c.rgb*2.-1.;
    float e = 0.; float rr = r * clamp(7./d, .62, 1.25);
    for (int i=0;i<16;i++){ float a = float(i)*.785398 + (i>7 ? .39 : 0.); float k = i>7 ? .5 : 1.;
      vec2 o = vec2(cos(a), sin(a))*rr*k/res; vec4 s = texture2D(nd, uv+o);
      float ds = s.a; bool card = dot(s.rgb,s.rgb) < .01;
      if (card && ds > 0.) continue;            // character cards: never outlined by the world ink
      if (card) ds = 1e4;                        // sky
      vec3 ns = s.rgb*2.-1.;
      e = max(e, smoothstep(.006, .02, (ds - d)/d));                           // depth jump, near side only
      if (!card && abs(ds-d)/d < .06) e = max(e, smoothstep(.88, .72, dot(n, ns)) * .9); // crease
    }
    return e * (1. - smoothstep(140., 520., d)*.8);
  }
  void main(){
    vec3 c = texture2D(col, vUv).rgb;
    float e = edgeAt(vUv, px);
    c = mix(c, vec3(.012,.01,.014), e);
    if (flash < -0.5) c = vec3(e);
    float l = dot(c, vec3(.299,.587,.114)); c = mix(vec3(l), c, sat);
    c = c*gain + lift;
    vec2 q = vUv-.5; c *= 1. - vig*dot(q*vec2(1.,.75), q*vec2(1.,.75))*2.2;
    c = mix(c, vec3(1.), flash);
    gl_FragColor = vec4(c,1.); }` }));
const dofU = { src: { value: rtInk.texture }, nd: { value: rtNd.texture }, res: { value: new THREE.Vector2(W, H) }, focus: { value: 5 }, cinf: { value: 0 }, near: { value: 1 } };
const dofScene = fs(new THREE.ShaderMaterial({ uniforms: dofU, vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }`,
  fragmentShader: `uniform sampler2D src, nd; uniform vec2 res; uniform float focus, cinf, near; varying vec2 vUv;
  float coc(vec2 uv){ float d = texture2D(nd, uv).a; if (d <= 0.) d = 2000.; float k = 1. - focus/d; return k > 0. ? cinf*k : min(-k*cinf*near, cinf*1.4); }
  void main(){
    float c0 = coc(vUv);
    if (cinf < .5 || c0 < .6) { gl_FragColor = linearToOutputTexel(vec4(texture2D(src, vUv).rgb, 1.)); return; }
    vec3 acc = vec3(0.); float wsum = 0.;
    for (int i=0;i<16;i++){ float fi = float(i); float r = sqrt((fi+.5)/16.); float a = fi*2.39996;
      vec2 o = vec2(cos(a), sin(a))*r*c0/res; float cs = coc(vUv+o);
      float w = smoothstep(r*c0-1.5, r*c0+.5, cs + .5);
      acc += texture2D(src, vUv+o).rgb*w; wsum += w; }
    gl_FragColor = linearToOutputTexel(vec4(acc/max(wsum,1e-3), 1.)); }` }));
// final copy with sRGB handled by the renderer output (we render to screen with linear->sRGB in the shader chunk)
dofScene.children[0].material.toneMapped = false;

// ---------- per-frame state ----------
const tmpV = new THREE.Vector3();
function applyLight(L, f) {
  hemi.color.set(L.sky); hemi.groundColor.set(L.ground); hemi.intensity = L.hemi;
  sun.color.set(L.sun); sun.intensity = L.sunI;
  scene.fog.color.set(L.fog); scene.fog.near = L.fogNear; scene.fog.far = L.fogFar;
  skyU.top.value.set(L.skyTop); skyU.hor.value.set(L.skyHor); skyU.sunCol.value.set(L.sunDisc || '#000'); skyU.sunSize.value = L.sunSize || 0;
  inkU.sat.value = L.sat; inkU.gain.value.set(L.gain || '#ffffff'); inkU.lift.value.set(L.lift || '#000000');
  warmF = Math.min(1, Math.max(0.06, 1.35 - L.hemi)); // siang ~0.2, senja ~0.37, malam/hujan 0.93-1
  waterU.deep.value.set(L.waterDeep); waterU.shal.value.set(L.waterShal); waterU.glint.value.set(L.glint);
}
function placeSun(L, focus) {
  // sun direction from azimuth/elevation in world space
  const az = rx(L.az), el = rx(L.el); tmpV.set(Math.cos(el) * Math.cos(az), Math.sin(el), Math.cos(el) * Math.sin(az));
  skyU.sunDir.value.copy(tmpV);
  sun.position.copy(focus).addScaledVector(tmpV, 80); sun.target.position.copy(focus);
  const ext = L.shadowExt || 30, sc = sun.shadow.camera; sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 1; sc.far = 200; sc.updateProjectionMatrix();
}

function worldState(S, f) {
  lidG.rotation.z = S.lid || 0;                    // well lid ajar (shots 9/14)
  hairG.visible = !!S.hair;                        // hair strand escaping the lid
  clothG.rotation.z = Math.sin(f * 0.045) * 0.035; // laundry sway
  clothG.rotation.x = Math.sin(f * 0.03 + 1) * 0.02;
  const winOn = S.windows !== false;
  for (const m of paneMats) { if (m.geometry.type === 'PlaneGeometry') m.visible = winOn; else m.material = winOn ? WM.paneWarm : WM.paneNight; }
  lanternGlow.visible = winOn;
  lanternLight.intensity = winOn ? 13 * warmF : 0; // kolam cahaya hangat di teras, sisanya gelap
  roomPane.material = S.pane === 'day' ? WM.paneWarm : WM.paneNight;
  const lampOn = S.lamp !== false;
  lampGlow.visible = lampOn; lampBulb.material = lampOn ? WM.paneWarm : WM.iron;
  lampLight.intensity = lampOn ? 11 * warmF : 0; // flicker shot answer ikut mati-nyala lampu
  printsG.visible = !!S.prints;
  yoroFest.visible = !!S.festival;
  quiz.visible = !!S.quiz;
  if (S.balls) S.balls.forEach((b, i) => { const qb = quizBalls[i]; if (!qb) return;
    qb.g.visible = true; qb.g.position.set(b.x - QX, b.y, b.z);
    qb.g.scale.setScalar(b.s || 1); qb.mat.color.set(b.color); });
  if (window.__origHills) for (const h of window.__origHills) h.visible = !S.yoro;                    // wet footprints (shot 13)
  // Bloody Mary bathroom: lilin flicker, kabut cermin, lampu kamar mandi
  const candleOn = S.candle !== 0 && S.candle !== undefined ? !!S.candle : false;
  const flick = 0.82 + 0.18 * Math.sin(f * 0.9) * Math.sin(f * 0.37 + 1.3);
  candleFlames.forEach((m) => { m.visible = candleOn; });
  candleLight.intensity = candleOn ? 9 * flick : 0;
  mirrorFog.material.opacity = (S.mirrorFog || 0) * 0.55;
  bathLight.intensity = S.bathLight ? 14 : 0;
  roomDoor.rotation.y = S.door || 0;
  if (S.beam) {                                    // flashlight cone: apex at hand, base on target
    const from = new THREE.Vector3(...S.beam.from), to = new THREE.Vector3(...S.beam.to);
    const len = from.distanceTo(to);
    beam.visible = beamSpot.visible = true;
    beam.position.copy(from).add(to).multiplyScalar(0.5);
    beam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize());
    // Panjang kerucut = jarak (pas), tapi radius minimum supaya beam pendek (shot sumur)
    // tetap kelihatan; sebelumnya scale seragam len/4.6 membuat beam sumur nyaris hilang.
    const bs = Math.max(len / 4.6, 0.35);
    beam.scale.set(bs * 1.4, len / 4.6, bs * 1.4);
    beamSpot.scale.setScalar(0.45);
    beamSpot.position.copy(to).lerp(from, 0.04); beamSpot.lookAt(from);
  } else beam.visible = beamSpot.visible = false;
  waterU.t.value = f / 30;
}

function drawActors(list, cam) {
  cards.forEach((c) => { c.mesh.visible = c.blob.visible = false; });
  list.forEach((a, i) => {
    const c = getCard(i);
    c.draw(a.key, a.draw);
    c.mesh.visible = true; c.mesh.position.set(a.x, a.y, a.z);
    const s = a.s || 1; c.mesh.scale.set(s * (a.flip ? -1 : 1), s, s);
    c.mesh.rotation.set(0, Math.atan2(cam.position.x - a.x, cam.position.z - a.z) + (a.yaw || 0), a.roll || 0);
    c.mat.color.set(a.tint || '#ffffff'); c.mat.opacity = a.alpha ?? 1;
    c.mesh.castShadow = a.shadow !== false;
    c.mesh.renderOrder = a.order || 2;
    if (a.blob !== false && a.y < DECK + 0.5) { c.blob.visible = true; c.blob.position.set(a.x, (a.ground ?? DECK) + 0.02, a.z); c.blob.scale.set(0.95 * s, 0.6 * s, 1); }
  });
}

const helmetState = (h) => {
  helmet.visible = !!h; if (!h) return;
  helmet.position.set(h.x, h.y, h.z); helmet.rotation.set(h.rx || 0, h.ry || 0, h.rz || 0); helmet.scale.setScalar(h.s || 0.17);
};

const swapForNd = (on) => {
  scene.traverse((o) => {
    if (!o.isMesh) return;
    if (on) {
      o.userData.mat0 = o.material;
      if (o.userData.ndSkip) { o.userData.vis0 = o.visible; o.visible = false; return; }
      if (o === sky || o.userData.sky) { o.userData.vis0 = o.visible; o.visible = false; return; }
      o.material = o.userData.nd || ndMat;
    } else {
      o.material = o.userData.mat0; if (o.userData.vis0 !== undefined) { o.visible = o.userData.vis0; delete o.userData.vis0; }
    }
  });
};

window.renderFrame = (f) => {
  const S = shotAt(f), L = lightFor(S, f), C = camAt(f);
  applyLight(L, f);
  camera.position.set(...C.pos); camera.up.set(0, 1, 0); camera.lookAt(...C.look); camera.rotateZ(rx(C.roll || 0));
  camera.fov = C.fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  const W_ = worldAt(f); worldState(W_, f);
  placeSun(L, new THREE.Vector3(...(C.shadowAt || C.look)));
  drawActors([...actorsAt(f, T), ...fxAt(f, T)], camera);
  helmetState(W_.helmet);
  sky.position.copy(camera.position);
  for (const c of clouds) c.quaternion.copy(camera.quaternion);
  // pass A: colour
  renderer.setRenderTarget(rtColor); renderer.setClearColor(0x000000, 1); renderer.clear(); renderer.render(scene, camera);
  // pass B: normal + depth
  const fog = scene.fog; scene.fog = null; const sm = renderer.shadowMap.enabled; renderer.shadowMap.enabled = false; renderer.shadowMap.autoUpdate = false;
  swapForNd(true); renderer.setRenderTarget(rtNd); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(scene, camera); swapForNd(false);
  scene.fog = fog; renderer.shadowMap.enabled = sm; renderer.shadowMap.autoUpdate = true;
  if (window.DEBUG_ND) { const dm = new THREE.MeshBasicMaterial({ map: rtNd.texture }); const ds = fs(dm); renderer.setRenderTarget(null); renderer.render(ds, fsCam); return true; }
  // ink + grade
  const D = dofAt(f);
  inkU.px.value = 2.5; inkU.flash.value = window.DEBUG_E ? -1 : (C.flash || 0); inkU.vig.value = L.vig ?? 0.22;
  renderer.setRenderTarget(rtInk); renderer.render(inkScene, fsCam);
  // lens
  dofU.focus.value = D.focus; dofU.cinf.value = D.cinf; dofU.near.value = D.near ?? 1;
  renderer.setRenderTarget(null); renderer.render(dofScene, fsCam);
  return true;
};
window.TOTAL = TOTAL;
window.ready = true;
