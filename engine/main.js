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
  wall: new THREE.MeshBasicMaterial({ color: '#0f3540', fog: true }),
  wallPanel: new THREE.MeshBasicMaterial({ color: '#1d5f70', fog: true }),
  gold: toon({ color: '#e8b13a' }), goldBright: new THREE.MeshBasicMaterial({ color: '#ffd76a', fog: true }),
  curtain: toon({ color: '#a8232e' }), curtainDark: toon({ color: '#7e1822' }),
  floor: texM(P.planks(41), 6, 6), stageEdge: toon({ color: '#5a3a24' }),
  pedestal: toon({ color: '#f2e6cc' }), pedestalTop: toon({ color: '#e8b13a' }),
  bulb: new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: true }),
  star: new THREE.MeshBasicMaterial({ color: '#bfe8f2', fog: true, transparent: true, opacity: 0.8 }),
  cone: new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0.05, depthWrite: false, fog: false, side: THREE.DoubleSide }),
};
const QB = (w,h,d,mat,x,y,z,parent=quiz,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
{ // lantai panggung + dinding belakang panel + trim emas
  const fl = QB(16, 0.12, 14, QM.floor, 0, -0.06, 1.5, quiz, { cast: false }); fl.receiveShadow = true;
  QB(16, 0.5, 0.4, QM.stageEdge, 0, 0.05, 5.2, quiz, { cast: false });
  QB(16, 9, 0.4, QM.wall, 0, 4.5, -3.6, quiz, { cast: false });
  for (let i = -4; i <= 4; i++) QB(1.25, 7.6, 0.12, QM.wallPanel, i * 1.55, 4.1, -3.35, quiz, { cast: false });
  QB(16, 0.22, 0.16, QM.gold, 0, 7.55, -3.3, quiz, { cast: false });
  QB(16, 0.22, 0.16, QM.gold, 0, 0.55, -3.3, quiz, { cast: false });
  // ring neon di belakang bola
  const ring = add(new THREE.TorusGeometry(2.2, 0.07, 10, 64), QM.goldBright, 0, 2.6, -3.15, quiz, { cast: false });
  const ring2 = add(new THREE.TorusGeometry(2.48, 0.035, 8, 64), QM.star, 0, 2.6, -3.18, quiz, { cast: false });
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

// ---------- Nyos stage (x=120): crater lake + two valley branches, NW Cameroon ----------
// Malam biru dalam + lampu minyak hangat; rumah menyebar di KEDUA cabang lembah
// (Nyos/Kam kiri, Cha/Subum kanan), rumah punggungan tetap menyala lebih lama.
// Material toon (kena hemi/sun/fog) supaya malam terbaca; hanya pane/glow basic.
// Kontrak worldState: S.nyos, S.nyosLamps 0..1 (fraksi rumah lembah menyala),
// S.nyosRidge 0..1, S.pipe, S.cups, S.cattle.
const NX = 120;
const nyos = new THREE.Group(); nyos.position.set(NX, 0, 0); world.add(nyos);
const NM = {
  grass: toon({ color: '#2e5a38' }), grassLite: toon({ color: '#3d7042' }), dirt: toon({ color: '#6b4e33' }),
  lake: toon({ color: '#14406e' }), lakeDeep: toon({ color: '#0d2c50' }), rock: toon({ color: '#5a5a58' }),
  rim: toon({ color: '#2a5234' }), rimFar: toon({ color: '#33586e' }), pine: toon({ color: '#24502e' }),
  pine2: toon({ color: '#2f6338' }), leaf: toon({ color: '#38683a' }), trunk: toon({ color: '#4a3626' }),
  thatch: toon({ color: '#7a6238' }), thatchDark: toon({ color: '#5e4a2c' }), zinc: toon({ color: '#8a97a4' }),
  door: toon({ color: '#3e2a1a' }), winDark: toon({ color: '#16202e' }), banana: toon({ color: '#3d8a3a' }),
  corn: toon({ color: '#4a9a44' }), foam: new THREE.MeshBasicMaterial({ color: '#d8e8f2', transparent: true, opacity: 0.5, fog: true }),
  moonStrip: new THREE.MeshBasicMaterial({ color: '#cfe2f2', transparent: true, opacity: 0.32, fog: true, depthWrite: false }),
  pipe: toon({ color: '#c8ccd2' }), pipeBand: toon({ color: '#c23a2a' }),
  spray: new THREE.MeshBasicMaterial({ color: '#e8f4fa', transparent: true, opacity: 0.4, fog: true, depthWrite: false, side: THREE.DoubleSide }),
};
const NB = (w,h,d,mat,x,y,z,parent=nyos,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const NCY = (r0,r1,h,mat,x,y,z,parent=nyos,seg=12,opts={}) => add(new THREE.CylinderGeometry(r0,r1,h,seg), mat, x,y,z,parent,opts);
const nyosLampValley = []; // per rumah: [mesh...] urutan = urutan padam
const nyosLampRidge = [];
// tanah lembah + dua jalan tanah bercabang mengikuti lembah
{ const g = add(new THREE.CircleGeometry(64, 36), NM.grass, 0, -0.03, -10, nyos, { cast: false }); g.rotation.x = -Math.PI / 2;
  for (const s of [-1, 1]) { const p = NB(2.6, 0.05, 19, NM.dirt, s * 5.2, 0.0, -3.4, nyos, { cast: false });
    p.rotation.y = s * 0.42; p.receiveShadow = true;
    const p2 = NB(2.0, 0.05, 12, NM.dirt, s * 2.2, 0.01, 3.4, nyos, { cast: false }); p2.rotation.y = -s * 0.3; }
  const r = P.rng(131); // rumput/gundukan tersebar merata, bukan satu gumpalan
  for (let i = 0; i < 70; i++) { const x = (r() - 0.5) * 30, z = 5 - r() * 17;
    if (Math.abs(x) < 3.4 && z > -4) continue;
    const t = add(new THREE.ConeGeometry(0.14 + r() * 0.16, 0.3 + r() * 0.3, 6), i % 2 ? NM.grassLite : NM.leaf, x, 0.14, z, nyos, { cast: false });
    t.rotation.z = (r() - 0.5) * 0.35; }
}
// danau kawah: elips biru dalam di belakang + tepi batu + strip pantulan bulan + foam
{ const lake = add(new THREE.CircleGeometry(9.5, 40), NM.lake, 0, 0.07, -16, nyos, { cast: false });
  lake.rotation.x = -Math.PI / 2; lake.scale.set(1.25, 0.58, 1); lake.receiveShadow = true;
  const deep = add(new THREE.CircleGeometry(6.4, 36), NM.lakeDeep, -0.6, 0.09, -16.4, nyos, { cast: false });
  deep.rotation.x = -Math.PI / 2; deep.scale.set(1.25, 0.55, 1);
  const foam = noNd(add(new THREE.TorusGeometry(9.5, 0.16, 8, 48), NM.foam, 0, 0.1, -16, nyos, { cast: false }));
  foam.rotation.x = Math.PI / 2; foam.scale.set(1.25, 0.58, 0.5); foam.renderOrder = 1;
  const strip = noNd(add(new THREE.PlaneGeometry(1.1, 8.6), NM.moonStrip, 2.6, 0.12, -16, nyos, { cast: false }));
  strip.rotation.x = -Math.PI / 2; strip.rotation.z = 0.1; strip.renderOrder = 1;
  const r = P.rng(137);
  for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2;
    const x = Math.cos(a) * 11.9, z = -16 + Math.sin(a) * 5.6;
    if (z > -10.6 && Math.abs(x) < 4) continue; // celah bibir utara tempat gas tumpah
    const st = add(new THREE.SphereGeometry(0.4 + r() * 0.55, 9, 7), NM.rock, x, 0.22, z, nyos);
    st.scale.y = 0.55; st.rotation.y = r() * 3; }
}
// rim kawah curam + bukit berlapis + dua danau kawah jauh (shot lakes)
{ const r = P.rng(139);
  for (let i = 0; i < 11; i++) { const x = -30 + i * 6 + (r() - 0.5) * 3, h = 9 + r() * 6;
    add(new THREE.ConeGeometry(7.5 + r() * 3.5, h, 7), i % 2 ? NM.rim : NM.rimFar, x, h / 2 - 1.2, -30 - r() * 7, nyos, { cast: false }); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const h = 5.5 + r() * 3.5;
    add(new THREE.ConeGeometry(5.5 + r() * 2.5, h, 7), i % 2 ? NM.rimFar : NM.rim, s * (15.5 + i * 3.4), h / 2 - 1, -13 - i * 4.5, nyos, { cast: false }); }
  for (const [x, z, s] of [[-19, -27, 3.4], [20, -25, 2.8]]) { // danau kawah tetangga
    const l = add(new THREE.CircleGeometry(s, 28), NM.lake, x, 0.5, z, nyos, { cast: false });
    l.rotation.x = -Math.PI / 2; l.scale.set(1.2, 0.6, 1);
    const rim = add(new THREE.TorusGeometry(s, 0.5, 8, 28), NM.rim, x, 0.5, z, nyos, { cast: false });
    rim.rotation.x = Math.PI / 2; rim.scale.set(1.2, 0.6, 0.7); }
}
// hutan: pinus/eukaliptus + pohon daun lebar tersebar di rim & lembah (~44)
{ const r = P.rng(149);
  for (let i = 0; i < 46; i++) { const x = (r() - 0.5) * 40, z = -6 - r() * 18, h = 2.8 + r() * 2.6;
    if (Math.abs(x) < 12.5 && z > -22 && z < -10) continue; // jangan di danau
    if (Math.abs(x) < 10 && z > -11) continue;               // jangan di desa tengah
    NCY(0.08, 0.12, h * 0.35, NM.trunk, x, h * 0.17, z, nyos, 6, { cast: false });
    if (i % 3 === 2) { const c = add(new THREE.SphereGeometry(0.85 + r() * 0.4, 9, 7), NM.leaf, x, h * 0.72, z, nyos, { cast: false }); c.scale.y = 0.8; }
    else add(new THREE.ConeGeometry(0.7 + r() * 0.45, h * 0.78, 8), i % 2 ? NM.pine : NM.pine2, x, h * 0.62, z, nyos, { cast: false }); }
  for (const [x, z] of [[-11.5, -1.5], [11.8, -2.5], [-13, -6], [13.2, -7], [-6.8, 2.8], [7.4, 3.4]]) {
    NCY(0.09, 0.13, 2.4, NM.trunk, x, 1.2, z, nyos, 6, { cast: false });
    add(new THREE.ConeGeometry(0.85, 2.6, 8), NM.pine2, x, 3.2, z, nyos, { cast: false }); }
}
// rumah bata lumpur compound: dinding tanah, atap curam jerami/seng, halaman,
// jendela hangat (grup lampu lembah/punggungan), pisang + plot jagung dekat rumah
const nyosBanana = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); nyos.add(g);
  NCY(0.08, 0.13, 1.8, toon({ color: '#5a8a44' }), 0, 0.9, 0, g, 7);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2;
    const leaf = add(new THREE.SphereGeometry(1, 8, 6), NM.banana, Math.cos(a) * 0.8, 2.05 + ((i * 37) % 3) * 0.13, Math.sin(a) * 0.8, g, { cast: false });
    leaf.scale.set(1.45, 0.09, 0.32); leaf.rotation.y = -a; leaf.rotation.z = 0.5; } };
const nyosPalm = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); nyos.add(g);
  const tr = NCY(0.07, 0.11, 3.4, NM.trunk, 0, 1.7, 0, g, 7); tr.rotation.z = 0.06;
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2;
    const fr = add(new THREE.SphereGeometry(1, 8, 6), NM.leaf, Math.cos(a) * 0.95, 3.55, Math.sin(a) * 0.95, g, { cast: false });
    fr.scale.set(1.6, 0.07, 0.26); fr.rotation.y = -a; fr.rotation.z = 0.65; } };
const nyosCorn = (x, z, rotY = 0) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY; nyos.add(g);
  NB(2.4, 0.06, 1.7, NM.dirt, 0, 0.03, 0, g, { cast: false });
  for (let i = 0; i < 12; i++) { const cx = -1 + (i % 4) * 0.66, cz = -0.55 + Math.floor(i / 4) * 0.55;
    add(new THREE.ConeGeometry(0.17, 1.05, 6), i % 2 ? NM.corn : NM.banana, cx, 0.55, cz, g, { cast: false }); } };
const nyosHouse = (x, z, w, col, rotY, ridge = false, baseY = 0) => {
  const g = new THREE.Group(); g.position.set(x, baseY, z); g.rotation.y = rotY; nyos.add(g);
  const yard = add(new THREE.CircleGeometry(w * 0.78, 20), NM.dirt, 0, 0.02 - baseY, 2.3, g, { cast: false });
  yard.rotation.x = -Math.PI / 2; yard.scale.set(1.15, 0.75, 1); yard.receiveShadow = true;
  NB(w, 2.3, 3.1, toon({ color: col }), 0, 1.15, 0, g);
  const zinc = (x + z) % 2 > 0;
  const sh = new THREE.Shape(); sh.moveTo(-1.95, 0); sh.lineTo(1.95, 0); sh.lineTo(0, 1.55); sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, { depth: w + 0.7, bevelEnabled: false }); geo.translate(0, 0, -(w + 0.7) / 2);
  const roof = add(geo, [toon({ color: col }), zinc ? NM.zinc : NM.thatch], 0, 2.3, 0, g); roof.rotation.y = Math.PI / 2;
  NB(w + 0.8, 0.13, 0.3, zinc ? NM.zinc : NM.thatchDark, 0, 3.88, 0, g);
  NB(0.8, 1.65, 0.1, NM.door, -w * 0.24, 0.83, 1.58, g, { cast: false });
  const lamps = [];
  for (const wx of [w * 0.26, -w * 0.02]) {
    NB(0.66, 0.76, 0.07, NM.winDark, wx, 1.45, 1.58, g, { cast: false }); // pane gelap di bawah
    const pane = add(box(0.56, 0.66, 0.05), WM.paneWarm, wx, 1.45, 1.62, g, { cast: false });
    const gl = noNd(add(new THREE.PlaneGeometry(1.7, 1.7), WM.glow, wx, 1.45, 1.78, g, { cast: false }));
    gl.renderOrder = 4; lamps.push(pane, gl);
  }
  for (let i = 0; i < 4; i++) NCY(0.04, 0.04, 0.75, NM.trunk, -w * 0.55 + i * w * 0.36, 0.38, 3.15, g, 6, { cast: false }); // pagar halaman
  (ridge ? nyosLampRidge : nyosLampValley).push(lamps);
  return g;
};
// cabang kiri (Nyos/Kam) + cabang kanan (Cha/Subum), menyebar mengikuti jalan
nyosHouse(-4.4, -2.6, 3.6, '#9a6a44', 0.32);  nyosHouse(-6.8, -4.6, 3.9, '#a87850', 0.42);
nyosHouse(-9.2, -3.2, 3.5, '#8a5c3c', 0.55);  nyosHouse(-5.9, -7.4, 3.7, '#b08258', 0.25);
nyosHouse(-10.4, -6.6, 3.8, '#96683f', 0.5);  nyosHouse(-3.6, -5.8, 3.3, '#a06a42', 0.15);
nyosHouse(4.5, -2.8, 3.7, '#a87850', -0.3);   nyosHouse(7.0, -4.8, 3.9, '#96683f', -0.44);
nyosHouse(9.4, -3.4, 3.5, '#9a6a44', -0.56);  nyosHouse(6.1, -7.6, 3.7, '#8a5c3c', -0.24);
nyosHouse(10.6, -6.8, 3.8, '#b08258', -0.5);  nyosHouse(3.7, -6.0, 3.3, '#a06a42', -0.14);
// rumah punggungan (tanah tinggi, lampu bertahan): alas tanah + rumah di atasnya
for (const [x, z, rot] of [[-7.6, -10.2, 0.35], [7.8, -10.4, -0.35], [-12.2, -9.4, 0.6], [12.4, -9.6, -0.6]]) {
  const mound = add(new THREE.ConeGeometry(3.1, 1.5, 10), NM.grassLite, x, 0.72, z, nyos); mound.scale.z = 0.8;
  nyosHouse(x, z, 3.4, '#a87850', rot, true, 1.42);
}
nyosBanana(-3.1, -1.2, 1.1); nyosBanana(3.3, -1.4, 1.05); nyosBanana(-8.0, -2.0, 0.95);
nyosBanana(8.3, -2.2, 1.15); nyosBanana(-6.2, -6.2, 0.9); nyosBanana(6.5, -6.4, 0.9);
nyosCorn(-5.6, 0.4, 0.4); nyosCorn(5.8, 0.2, -0.4); nyosCorn(-9.8, -4.9, 0.7); nyosCorn(10.0, -5.1, -0.7);
nyosPalm(-2.6, 1.8, 1.05); nyosPalm(2.8, 2.0, 0.95); nyosPalm(-11.6, -4.6, 1.1); nyosPalm(11.9, -4.9, 1.0);
// lereng ternak kanan: sapi sederhana merumput (hidup di shot sore, hilang fajar)
const nyosCattle = new THREE.Group(); nyos.add(nyosCattle);
{ const slope = add(new THREE.ConeGeometry(4.6, 1.3, 12), NM.grassLite, 8.6, 0.6, 1.6, nyosCattle); slope.scale.z = 0.75;
  const cow = (x, z, col, rotY) => { const g = new THREE.Group(); g.position.set(x, 1.18, z); g.rotation.y = rotY; nyosCattle.add(g);
    const body = add(new THREE.SphereGeometry(0.52, 12, 9), toon({ color: col }), 0, 0.62, 0, g); body.scale.set(1.45, 0.85, 0.8);
    NB(0.34, 0.4, 0.36, toon({ color: col }), 0.82, 0.42, 0, g); // kepala menunduk merumput
    for (const s of [-1, 1]) { const horn = add(new THREE.TorusGeometry(0.17, 0.035, 6, 12, Math.PI * 0.8), toon({ color: '#e8ddc4' }), 0.82, 0.62, s * 0.2, g, { cast: false });
      horn.rotation.set(s * 0.7, 0.4, 0.6); }
    for (const [lx, lz] of [[-0.5, -0.24], [-0.5, 0.24], [0.5, -0.24], [0.5, 0.24]])
      NCY(0.055, 0.045, 0.62, toon({ color: col }), lx, 0.31, lz, g, 7);
    NCY(0.03, 0.02, 0.7, toon({ color: col }), -0.78, 0.5, 0, g, 6, { cast: false }); };
  cow(7.4, 1.2, '#7a4a30', 0.5); cow(9.3, 2.3, '#e8ddc4', -0.7); cow(8.5, 0.2, '#3a3230', 2.6);
  cow(10.2, 1.0, '#96683f', 1.9); cow(6.9, 2.8, '#5a4632', -2.2);
}
// pipa degassing: 3 pipa vertikal di danau + fountain (toggle S.pipe)
const nyosPipes = new THREE.Group(); nyos.add(nyosPipes);
for (const [x, z, h] of [[-3.2, -15.2, 3.1], [0.4, -16.4, 3.7], [3.8, -15.0, 3.3]]) {
  NCY(0.17, 0.2, h, NM.pipe, x, h / 2, z, nyosPipes, 12);
  NCY(0.22, 0.22, 0.3, NM.pipeBand, x, h - 0.35, z, nyosPipes, 12, { cast: false });
  const foam = noNd(add(new THREE.CircleGeometry(0.85, 18), NM.foam, x, 0.14, z, nyosPipes, { cast: false }));
  foam.rotation.x = -Math.PI / 2; foam.renderOrder = 1;
}
{ const fountain = noNd(add(new THREE.ConeGeometry(0.85, 1.9, 16, 1, true), NM.spray, 0.4, 4.45, -16.4, nyosPipes, { cast: false }));
  fountain.rotation.x = Math.PI; fountain.renderOrder = 3;
  const jet = noNd(add(new THREE.ConeGeometry(0.3, 1.15, 12, 1, true), NM.spray, 0.4, 4.15, -16.4, nyosPipes, { cast: false }));
  jet.renderOrder = 3; }
// teaser 7 cangkir: meja rendah + 7 cangkir warna, digeser worldState (S.cups)
const nyosCups = new THREE.Group(); nyosCups.position.set(0, 0, 3.1); nyos.add(nyosCups);
const nyosCupMeshes = [];
{ NB(4.6, 0.14, 1.1, toon({ color: '#5a3d24' }), 0, 0.72, 0, nyosCups);
  for (const [lx, lz] of [[-2.1, -0.42], [2.1, -0.42], [-2.1, 0.42], [2.1, 0.42]])
    NB(0.12, 0.72, 0.12, toon({ color: '#4a3220' }), lx, 0.36, lz, nyosCups);
  const cols = ['#c23a2a', '#f2c230', '#17a2a8', '#e86a92', '#3dba6b', '#7a3a8e', '#f28c28'];
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.position.set(-1.8 + i * 0.6, 0.79, 0); nyosCups.add(g);
    NCY(0.17, 0.21, 0.34, toon({ color: cols[i] }), 0, 0.17, 0, g, 14);
    NCY(0.22, 0.22, 0.05, toon({ color: '#f6eedd' }), 0, 0.025, 0, g, 14, { cast: false });
    nyosCupMeshes.push(g); }
  const coin = NCY(0.13, 0.13, 0.035, toon({ color: '#ffd76a' }), 0.6, 0.81, 0.42, nyosCups, 18, { cast: false });
  coin.rotation.x = 0.4;
}
const nyosLight = new THREE.PointLight('#ffb45e', 0, 13, 2);
nyosLight.position.set(NX, 2.4, 1.2); scene.add(nyosLight);


// ---------- Marrakech stage (x=180): night market, 7 brass cups, 1 coin ----------
// Lapak pasar malam: dinding terakota lengkung, tenda garis, lentera hangat,
// kerucut rempah di lapak samping, meja kayu tengah. Cangkir kuningan 3D
// digerakkan story.js lewat worldAt().cups7; koin worldAt().coin.
const MX = 180;
const marrakech = new THREE.Group(); marrakech.position.set(MX, 0, 0); world.add(marrakech);
const MM = {
  terra: toon({ color: '#9c5638' }), terraDark: toon({ color: '#7c422a' }),
  plaster: toon({ color: '#d9a878' }), teal: toon({ color: '#146b6e' }),
  wood: texM(P.planks(53), 3, 1), woodDark: toon({ color: '#4a3220' }),
  brass: toon({ color: '#d9a441' }), brassLite: toon({ color: '#e8b13a' }),
  gold: new THREE.MeshBasicMaterial({ color: '#ffd76a', fog: true }),
  glow: new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: true }),
  red: toon({ color: '#a8232e' }), cream: toon({ color: '#f0e2c4' }),
  stone: texM(P.stone(61), 6, 6),
};
const MB = (w,h,d,mat,x,y,z,parent=marrakech,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const MCY = (r0,r1,h,mat,x,y,z,parent=marrakech,seg=14,opts={}) => add(new THREE.CylinderGeometry(r0,r1,h,seg), mat, x,y,z,parent,opts);
{ const fl = MB(18, 0.12, 15, MM.stone, 0, -0.06, 1.5, marrakech, { cast: false }); fl.receiveShadow = true;
  // dinding belakang terakota + 3 lengkung niche teal + trim
  MB(18, 10, 0.4, MM.terra, 0, 5, -4.2, marrakech, { cast: false });
  for (const ax of [-4.6, 0, 4.6]) {
    MB(2.6, 5.6, 0.18, MM.teal, ax, 3.4, -3.95, marrakech, { cast: false });
    const arch = add(new THREE.TorusGeometry(1.3, 0.14, 8, 24, Math.PI), MM.plaster, ax, 6.2, -3.9, marrakech, { cast: false });
    MB(2.9, 0.22, 0.24, MM.plaster, ax, 6.25, -3.9, marrakech, { cast: false });
    // rak botol/rempah di niche: baris toples warna tersebar
    for (let i = 0; i < 4; i++) MCY(0.16, 0.2, 0.55, toon({ color: ['#c23a2a','#f2c230','#3dba6b','#e86a92'][(i + (ax>0?1:0)) % 4] }), ax - 0.85 + i * 0.57, 2.85, -3.8, marrakech, 10, { cast: false });
    MB(2.4, 0.1, 0.4, MM.woodDark, ax, 2.53, -3.8, marrakech, { cast: false });
  }
  MB(18, 0.3, 0.5, MM.plaster, 0, 8.6, -4.0, marrakech, { cast: false });
  // tenda garis merah/krem miring di atas lapak
  for (let i = 0; i < 11; i++) { const aw = MB(1.35, 0.09, 3.4, i % 2 ? MM.red : MM.cream, -6.75 + i * 1.35, 7.55, -2.3, marrakech, { cast: false }); aw.rotation.x = 0.32; }
  // lapak samping: kerucut rempah + karung + lentera di tempatnya (mapping logis)
  for (const s of [-1, 1]) {
    MB(3.2, 0.14, 1.6, MM.wood, s * 3.7, 1.05, -2.1);
    for (const [lx, lz] of [[-1.4,-0.6],[1.4,-0.6],[-1.4,0.6],[1.4,0.6]]) MB(0.14, 1.05, 0.14, MM.woodDark, s * 3.7 + lx, 0.52, -2.1 + lz);
    const cols = ['#e86a1e', '#c23a2a', '#f2c230', '#7a9a3a'];
    for (let i = 0; i < 4; i++) {
      MCY(0.42, 0.5, 0.34, toon({ color: '#8a6a48' }), s * 3.7 - 1.15 + i * 0.77, 1.29, -2.1, marrakech, 12);
      add(new THREE.ConeGeometry(0.4, 0.62, 14), toon({ color: cols[(i + (s>0?2:0)) % 4] }), s * 3.7 - 1.15 + i * 0.77, 1.72, -2.1, marrakech);
    }
    MCY(0.5, 0.62, 0.9, toon({ color: '#b89a6a' }), s * 5.4, 0.45, 0.2, marrakech, 12);
    MCY(0.42, 0.52, 0.75, toon({ color: '#a8885c' }), s * 4.8, 0.38, 0.9, marrakech, 12);
  }
  // lentera gantung berderet + tali lampu melintang
  const r = P.rng(71);
  for (let i = 0; i < 9; i++) {
    const x = -6.4 + i * 1.6, y = 6.55 - Math.abs(i - 4) * 0.14 + (r() - 0.5) * 0.1;
    MCY(0.02, 0.02, 0.7, MM.woodDark, x, y + 0.55, -2.9, marrakech, 6, { cast: false });
    add(new THREE.SphereGeometry(0.21, 12, 10), MM.glow, x, y, -2.9, marrakech, { cast: false });
    MCY(0.1, 0.16, 0.14, MM.brass, x, y + 0.26, -2.9, marrakech, 10, { cast: false });
    MCY(0.16, 0.1, 0.12, MM.brass, x, y - 0.26, -2.9, marrakech, 10, { cast: false });
  }
  for (let i = 0; i < 15; i++) add(new THREE.SphereGeometry(0.07, 8, 8), MM.glow, -6.3 + i * 0.9, 5.55 - Math.sin(i / 14 * Math.PI) * 0.35, -3.1, marrakech, { cast: false });
  // meja kayu tengah tempat cangkir (permukaan y=1.5)
  MB(6.6, 0.16, 1.7, MM.wood, 0, 1.42, 0);
  MB(6.8, 0.1, 1.85, MM.teal, 0, 1.31, 0);
  for (const [lx, lz] of [[-3.0,-0.65],[3.0,-0.65],[-3.0,0.65],[3.0,0.65]]) MB(0.18, 1.35, 0.18, MM.woodDark, lx, 0.67, lz);
  MB(6.2, 0.5, 0.08, MM.red, 0, 0.95, 0.82, marrakech, { cast: false }); // kain depan meja
  for (let i = 0; i < 9; i++) { const d = add(new THREE.ConeGeometry(0.16, 0.3, 4), MM.gold, -2.8 + i * 0.7, 0.95, 0.88, marrakech, { cast: false }); d.rotation.x = Math.PI; d.scale.z = 0.3; }
}
{ // foreground: karpet pola + peti/karung/lentera lantai di sisi (lantai tidak kosong)
  const rug = MB(7.5, 0.04, 3.6, MM.red, 0, 0.02, 2.6, marrakech, { cast: false }); rug.receiveShadow = true;
  MB(7.1, 0.045, 3.2, MM.teal, 0, 0.025, 2.6, marrakech, { cast: false });
  MB(6.6, 0.05, 2.7, toon({ color: '#7e2a30' }), 0, 0.03, 2.6, marrakech, { cast: false });
  for (const s of [-1, 1]) {
    MB(0.95, 0.95, 0.95, MM.wood, s * 3.1, 0.48, 2.2);
    MB(0.75, 0.75, 0.75, MM.woodDark, s * 3.05, 1.32, 2.25);
    MCY(0.42, 0.55, 0.85, toon({ color: '#b89a6a' }), s * 2.35, 0.43, 3.1, marrakech, 12);
    add(new THREE.ConeGeometry(0.36, 0.5, 12), toon({ color: s < 0 ? '#e86a1e' : '#c23a2a' }), s * 2.35, 1.08, 3.1, marrakech);
    add(new THREE.SphereGeometry(0.2, 12, 10), MM.glow, s * 3.1, 1.95, 2.25, marrakech, { cast: false });
    MCY(0.1, 0.15, 0.14, MM.brass, s * 3.1, 2.2, 2.25, marrakech, 10, { cast: false });
    // panggung kecil di belakang meja tempat host berdiri
    MB(1.7, 0.62, 1.1, MM.woodDark, s * 2.28, 0.31, -1.5);
  }
}
// 7 cangkir kuningan identik: badan tirus + rim + knob + pita teal ukir
const cupMeshes = [];
for (let i = 0; i < 7; i++) {
  const g = new THREE.Group(); marrakech.add(g);
  MCY(0.23, 0.32, 0.52, MM.brass, 0, 0.26, 0, g, 20);
  const rim = add(new THREE.TorusGeometry(0.315, 0.035, 8, 28), MM.brassLite, 0, 0.03, 0, g, { cast: false }); rim.rotation.x = Math.PI / 2;
  const band = add(new THREE.TorusGeometry(0.285, 0.028, 8, 28), MM.teal, 0, 0.3, 0, g, { cast: false }); band.rotation.x = Math.PI / 2;
  add(new THREE.SphereGeometry(0.085, 12, 10), MM.brassLite, 0, 0.57, 0, g, { cast: false });
  MCY(0.07, 0.1, 0.1, MM.brass, 0, 0.5, 0, g, 12, { cast: false });
  g.visible = false; g.scale.setScalar(1.02); cupMeshes.push(g);
}
const coinMesh = MCY(0.3, 0.3, 0.07, MM.gold, 0, 1.53, 0, marrakech, 24, { cast: false });
const coinStar = add(new THREE.ConeGeometry(0.16, 0.44, 4), MM.gold, 0, 1.62, 0, marrakech, { cast: false }); coinStar.scale.z = 0.35;
const cupGlow = noNd(add(new THREE.TorusGeometry(0.44, 0.05, 8, 32), MM.gold, 0, 1.52, 0, marrakech, { cast: false }));
cupGlow.rotation.x = Math.PI / 2; cupGlow.visible = false;
const marrakechLight = new THREE.PointLight('#ffb45e', 0, 15, 2);
marrakechLight.position.set(MX, 3.2, 2.2); scene.add(marrakechLight);

// ---------- Racetrack Playa stage (x=210): walking stones, Death Valley ----------
// Playa datar luas: lumpur retak + batu/jejak tersebar logis mengikuti arah
// angin (jejak sejajar ke -z), pegunungan cokelat jauh, kolam dangkal + panel
// es windowpane yang mendorong batu hero. Digerakkan story.js lewat
// worldAt().playa {pond, ice, push, gps}.
const PX = 210;
const playa = new THREE.Group(); playa.position.set(PX, 0, 0); world.add(playa);
const PM = {
  mud: toon({ color: '#c8a878' }), mudDark: toon({ color: '#bf9e6c' }),
  crack: toon({ color: '#a8845c' }), groove: toon({ color: '#9a7c52' }),
  stone: toon({ color: '#6e6258' }), stoneBrown: toon({ color: '#7a5c44' }),
  mount: toon({ color: '#8a5f42' }), mountFar: toon({ color: '#a37a54' }),
  shrub: toon({ color: '#7a7a4e' }), wood: toon({ color: '#6e5236' }),
  pond: new THREE.MeshBasicMaterial({ color: '#7fb8cc', transparent: true, opacity: 0, fog: true }),
  ice: new THREE.MeshBasicMaterial({ color: '#e8f4f8', transparent: true, opacity: 0, fog: true }),
  panel: new THREE.MeshBasicMaterial({ color: '#dceef4', transparent: true, opacity: 0.55, fog: true }),
  gpsBlink: new THREE.MeshBasicMaterial({ color: '#ff4a3a', fog: true }),
};
const PB = (w,h,d,mat,x,y,z,parent=playa,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const playaPanels = [], playaMovers = [], playaBlinks = [];
let playaHero = null, playaHeroPanel = null;
{ const g = add(new THREE.CircleGeometry(75, 40), PM.mud, 0, -0.03, -10, playa, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  const r = P.rng(97);
  // petak lumpur lebih gelap tersebar di seluruh playa (mapping logis)
  for (let i = 0; i < 46; i++) {
    const x = (r() - 0.5) * 44, z = 9 - r() * 38, s = 1.2 + r() * 2.6;
    const p = noNd(add(new THREE.CircleGeometry(s, 18), PM.mudDark, x, 0.005, z, playa, { cast: false }));
    p.rotation.x = -Math.PI / 2; p.scale.y = 0.6 + r() * 0.4; p.material = PM.mudDark;
  }
  // retakan lumpur: garis tipis grid jitter menyebar, bukan ngumpul
  for (let i = 0; i < 110; i++) {
    const x = (r() - 0.5) * 42, z = 9 - r() * 36, len = 0.5 + r() * 1.0;
    const c = PB(len, 0.015, 0.035, PM.crack, x, 0.012, z, playa, { cast: false });
    c.rotation.y = r() * Math.PI;
  }
  // pegunungan cokelat jauh + bukit samping
  for (let i = 0; i < 16; i++) {
    const x = -58 + i * 7.5 + (r() - 0.5) * 4, h = 5 + r() * 6.5;
    const m = add(new THREE.ConeGeometry(8 + r() * 5, h, 9), i % 3 ? PM.mount : PM.mountFar, x, h / 2 - 1.4, -56 - r() * 14, playa, { cast: false });
    m.scale.z = 0.55; m.rotation.y = r() * 3;
    const sh = add(new THREE.ConeGeometry(5 + r() * 3, h * 0.62, 8), PM.mountFar, x + 4.5, h * 0.31 - 1.4, -54 - r() * 10, playa, { cast: false });
    sh.scale.z = 0.55; sh.rotation.y = r() * 3;
  }
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) {
    const h = 3.5 + r() * 4;
    const m = add(new THREE.ConeGeometry(6 + r() * 4, h, 9), i % 2 ? PM.mountFar : PM.mount, s * (27 + i * 5), h / 2 - 1.2, -12 - i * 9, playa, { cast: false });
    m.scale.z = 0.6; m.rotation.y = r() * 3;
  }
  // semak kering hanya di tepi playa (tengah playa gundul, sesuai aslinya)
  for (let i = 0; i < 26; i++) {
    const s = i % 2 ? 1 : -1, x = s * (15 + r() * 9), z = 7 - r() * 30;
    const b = add(new THREE.ConeGeometry(0.35 + r() * 0.3, 0.5 + r() * 0.4, 7), PM.shrub, x, 0.28, z, playa, { cast: false });
    b.rotation.z = (r() - 0.5) * 0.4;
  }
  // jejak + batu: puluhan, sejajar arah angin (-z), menyebar seluruh playa.
  // Sebagian jejak tanpa batu (panel es kandas). 6 batu "movers" ikut push.
  const stoneAt = (x, z, s, mat) => {
    const st = add(new THREE.DodecahedronGeometry(s, 0), mat, x, s * 0.55, z, playa);
    st.scale.y = 0.72; st.rotation.set(r() * 0.6, r() * 3, r() * 0.6); return st;
  };
  for (let i = 0; i < 30; i++) {
    const x = (r() - 0.5) * 34, zEnd = 5 - r() * 26, len = 3.5 + r() * 8, ang = (r() - 0.5) * 0.22;
    if (Math.abs(x) < 2.2 && zEnd > -9) continue; // koridor hero tetap bersih
    const gr = PB(0.24, 0.025, len, PM.groove, x, 0.02, zEnd + len / 2, playa, { cast: false });
    gr.rotation.y = ang;
    if (i % 5 !== 4) { // 1 dari 5 jejak tanpa batu
      const st = stoneAt(x, zEnd, 0.28 + r() * 0.34, i % 2 ? PM.stone : PM.stoneBrown);
      if (playaMovers.length < 6 && Math.abs(x) < 11 && zEnd > -12) playaMovers.push({ m: st, z0: zEnd });
      if (i % 6 === 0) { // unit GPS di atas batu (anak batu, ikut bergerak) + blink
        PB(0.3, 0.16, 0.22, toon({ color: '#2e2a26' }), 0, 0.52, 0, st, { cast: false });
        const bl = noNd(add(new THREE.SphereGeometry(0.055, 8, 8), PM.gpsBlink, 0.1, 0.64, 0, st, { cast: false }));
        playaBlinks.push(bl);
      }
    }
  }
  // jejak hero tengah: alur ganda panjang ke kamera + batu hero bergerak
  PB(0.3, 0.03, 15, PM.groove, 0, 0.025, -0.5, playa, { cast: false });
  playaHero = stoneAt(0, 2.2, 0.52, PM.stoneBrown); playaHero.rotation.set(0, 0.4, 0);
  PB(0.36, 0.18, 0.26, toon({ color: '#2e2a26' }), 0, 0.55, 0, playaHero, { cast: false });
  const hb = noNd(add(new THREE.SphereGeometry(0.06, 8, 8), PM.gpsBlink, 0.12, 0.68, 0, playaHero, { cast: false }));
  playaBlinks.push(hb);
  // kolam dangkal + lembaran es (opacity dari story) + panel es sebesar pintu
  const pond = noNd(add(new THREE.PlaneGeometry(38, 30), PM.pond, 0, 0.05, -4, playa, { cast: false }));
  pond.rotation.x = -Math.PI / 2; pond.renderOrder = 1;
  const ice = noNd(add(new THREE.PlaneGeometry(36, 28), PM.ice, 0, 0.09, -4, playa, { cast: false }));
  ice.rotation.x = -Math.PI / 2; ice.renderOrder = 2;
  for (let i = 0; i < 9; i++) {
    const x = (r() - 0.5) * 24, z = 4 - r() * 20;
    if (Math.abs(x) < 2.4 && z > -8) continue;
    const pn = noNd(PB(1.8 + r() * 1.6, 0.05, 1.3 + r() * 1.1, PM.panel, x, 0.12, z, playa, { cast: false }));
    pn.rotation.y = (r() - 0.5) * 0.7; pn.renderOrder = 3;
    playaPanels.push({ m: pn, x0: x, z0: z });
  }
  playaHeroPanel = noNd(PB(2.2, 0.06, 1.5, PM.panel, 0, 0.13, 3.5, playa, { cast: false }));
  playaHeroPanel.renderOrder = 3;
  // stasiun cuaca peneliti di tepi kiri
  const ws = new THREE.Group(); ws.position.set(-6.2, 0, -3.5); playa.add(ws);
  PB(0.09, 2.6, 0.09, PM.wood, 0, 1.3, 0, ws);
  PB(0.7, 0.5, 0.4, toon({ color: '#e8e2d4' }), 0, 1.5, 0, ws);
  PB(0.9, 0.06, 0.6, toon({ color: '#2e4a6e' }), 0.5, 2.15, 0, ws).rotation.z = -0.4; // panel surya
  for (let i = 0; i < 3; i++) {
    const cup = add(new THREE.SphereGeometry(0.11, 8, 6), toon({ color: '#e8e2d4' }),
      Math.cos(i * 2.1) * 0.3, 2.65, Math.sin(i * 2.1) * 0.3, ws, { cast: false });
    cup.scale.y = 0.6;
  }
  // peti peralatan + jeriken di dekat stasiun (tempat peneliti bekerja)
  PB(0.9, 0.55, 0.6, toon({ color: '#8a5a34' }), -5.2, 0.28, -2.6);
  PB(0.7, 0.45, 0.5, toon({ color: '#146b6e' }), -5.25, 0.78, -2.6);
  PB(0.34, 0.5, 0.34, toon({ color: '#c23a2a' }), -4.5, 0.25, -3.1);
}

// ---------- Museum archive stage (x=240): spot the difference, 16 objects ----------
// Rak arsip museum malam 4x4 = 16 objek sekeluarga warna (kuningan/teal/krem/
// karat), meja arsiparis + lampu hangat di depan, jendela lengkung bulan,
// tangga rak, peti arsip. Digerakkan story.js lewat worldAt().museum
// {round:1|2|3, changed:bool, mask:bool}. Satu perubahan halus per ronde:
// R1 potret miring beda arah, R2 jarum menit jam hilang, R3 dua guci mirip
// bertukar posisi. Framing A/B identik (story.js), mask = bidang gelap.
const UX = 240;
const museum = new THREE.Group(); museum.position.set(UX, 0, 0); world.add(museum);
const UM = {
  wall: toon({ color: '#22384a' }), wallDark: toon({ color: '#182a3a' }),
  wood: texM(P.planks(83), 3, 1), woodDark: toon({ color: '#4a3220' }),
  shelf: toon({ color: '#5a4030' }), shelfBack: toon({ color: '#2e4a52' }),
  brass: toon({ color: '#c8922e' }), brassLite: toon({ color: '#e0aa3e' }),
  teal: toon({ color: '#2a7a7e' }), tealDark: toon({ color: '#1e5a5e' }),
  cream: toon({ color: '#e8dcc0' }), rust: toon({ color: '#a85a38' }),
  burg: toon({ color: '#7a3040' }), navy: toon({ color: '#2e3a5e' }),
  stone: toon({ color: '#9a948a' }), black: toon({ color: '#1c1a22' }),
  gold: new THREE.MeshBasicMaterial({ color: '#ffd76a', fog: true }),
  glow: new THREE.MeshBasicMaterial({ color: '#ffe9a8', fog: true }),
  moonPane: new THREE.MeshBasicMaterial({ color: '#24365e', fog: true }),
  mask: new THREE.MeshBasicMaterial({ color: '#0a0e18', fog: false }),
};
const UB = (w,h,d,mat,x,y,z,parent=museum,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const UCY = (r0,r1,h,mat,x,y,z,parent=museum,seg=14,opts={}) => add(new THREE.CylinderGeometry(r0,r1,h,seg), mat, x,y,z,parent,opts);
const museumObjs = {}; // nama -> group (posisi sel), target perubahan diakses worldState
let museumClockMinute = null, museumMask = null;
{ const fl = UB(20, 0.12, 16, UM.wood, 0, -0.06, 2.0, museum, { cast: false }); fl.receiveShadow = true;
  UB(20, 12, 0.4, UM.wall, 0, 6, -3.4, museum, { cast: false });
  UB(20, 0.5, 0.5, UM.woodDark, 0, 8.9, -3.2, museum, { cast: false });
  // panel dinding + tiang dekor tersebar logis
  for (const px of [-7.6, -5.4, 5.4, 7.6]) UB(0.34, 9.4, 0.24, UM.wallDark, px, 4.7, -3.15, museum, { cast: false });
  // jendela lengkung kiri: bulan + kisi (cahaya malam museum)
  UB(2.0, 4.6, 0.16, UM.moonPane, -6.5, 5.2, -3.12, museum, { cast: false });
  const arch = add(new THREE.TorusGeometry(1.0, 0.11, 8, 24, Math.PI), UM.woodDark, -6.5, 7.5, -3.05, museum, { cast: false });
  const moon = noNd(add(new THREE.CircleGeometry(0.34, 20), UM.glow, -6.85, 6.7, -3.0, museum, { cast: false }));
  for (let i = 0; i < 3; i++) UB(0.07, 4.6, 0.08, UM.black, -7.15 + i * 0.65, 5.2, -3.02, museum, { cast: false });
  for (let i = 0; i < 4; i++) UB(2.0, 0.07, 0.08, UM.black, -6.5, 3.6 + i * 1.05, -3.02, museum, { cast: false });
  // lukisan kecil kanan + label arsip (dinding tidak kosong)
  for (const [px, py, col] of [[6.5, 6.4, UM.teal], [6.5, 4.7, UM.rust], [-6.5, 2.2, UM.burg]]) {
    UB(1.7, 1.25, 0.1, UM.woodDark, px, py, -3.1, museum, { cast: false });
    UB(1.45, 1.0, 0.12, col, px, py, -3.08, museum, { cast: false });
    UB(0.5, 0.16, 0.13, UM.cream, px, py - 0.85, -3.08, museum, { cast: false });
  }
  // rak arsip tengah: 4 kolom x 4 baris, punggung teal gelap
  UB(7.6, 6.3, 0.18, UM.shelfBack, 0, 3.85, -1.55, museum, { cast: false });
  for (const vx of [-3.7, -1.85, 0, 1.85, 3.7]) UB(0.16, 6.3, 0.85, UM.shelf, vx, 3.85, -1.15);
  for (const hy of [0.78, 2.23, 3.68, 5.13, 6.92]) UB(7.6, 0.16, 0.9, UM.shelf, 0, hy, -1.15);
  UB(7.9, 0.3, 1.0, UM.woodDark, 0, 7.12, -1.15);
  // tangga rak miring kanan + rel kuningan atas
  const lad = new THREE.Group(); lad.position.set(4.55, 0, -0.55); lad.rotation.z = -0.16; museum.add(lad);
  UB(0.1, 6.6, 0.1, UM.woodDark, -0.34, 3.3, 0, lad); UB(0.1, 6.6, 0.1, UM.woodDark, 0.34, 3.3, 0, lad);
  for (let i = 0; i < 9; i++) { const r = UCY(0.035, 0.035, 0.68, UM.brass, 0, 0.7 + i * 0.66, 0, lad, 8, { cast: false }); r.rotation.z = Math.PI / 2; }
  const rail = UCY(0.04, 0.04, 7.6, UM.brass, 0, 6.62, -0.45, museum, 8, { cast: false }); rail.rotation.z = Math.PI / 2;
  // peti arsip bertumpuk di lantai kiri/kanan (tempatnya, bukan ngumpul di rak)
  for (const [px, py, pz, col] of [[-5.2,0.42,0.4,UM.wood],[-5.15,1.18,0.35,UM.tealDark],[-4.1,0.36,1.15,UM.burg],
                                   [5.9,0.42,0.9,UM.wood],[5.85,1.16,0.85,UM.navy],[4.9,0.34,1.9,UM.rust]]) {
    UB(1.35, 0.72, 0.95, col, px, py, pz);
    UB(0.7, 0.3, 0.06, UM.cream, px, py + 0.08, pz + 0.5, museum, { cast: false });
  }
  // meja arsiparis depan bawah + lampu meja hangat + buku besar + kunci
  UB(6.4, 0.16, 1.5, UM.wood, 0, 0.78, 2.35);
  for (const [lx, lz] of [[-2.95,1.8],[2.95,1.8],[-2.95,2.9],[2.95,2.9]]) UB(0.16, 0.78, 0.16, UM.woodDark, lx, 0.39, lz);
  UB(1.25, 0.14, 0.9, UM.burg, -1.5, 0.93, 2.35); UB(1.1, 0.1, 0.78, UM.cream, -1.5, 1.02, 2.35, museum, { cast: false });
  UCY(0.3, 0.38, 0.1, UM.brass, 2.35, 0.91, 2.3, museum, 14);
  UCY(0.035, 0.035, 0.75, UM.brass, 2.35, 1.3, 2.3, museum, 8, { cast: false });
  add(new THREE.ConeGeometry(0.44, 0.42, 16, 1, true), UM.tealDark, 2.35, 1.78, 2.3, museum, { cast: false });
  add(new THREE.SphereGeometry(0.15, 12, 10), UM.glow, 2.35, 1.62, 2.3, museum, { cast: false });
  // karpet arsip depan
  UB(8.2, 0.04, 3.2, UM.burg, 0, 0.02, 2.9, museum, { cast: false });
  UB(7.7, 0.045, 2.75, UM.navy, 0, 0.025, 2.9, museum, { cast: false });
  // lampu gantung tengah atas
  UCY(0.025, 0.025, 1.1, UM.black, 0, 8.35, 0.6, museum, 6, { cast: false });
  add(new THREE.ConeGeometry(0.62, 0.5, 16, 1, true), UM.brass, 0, 7.72, 0.6, museum, { cast: false });
  add(new THREE.SphereGeometry(0.2, 12, 10), UM.glow, 0, 7.55, 0.6, museum, { cast: false });
}
// 16 objek rak: sel [kolom x, alas y]; semua di z=-1.05, ukuran ~0.85-1.15
const UCOL = [-2.775, -0.925, 0.925, 2.775], UROW = [0.86, 2.31, 3.76, 5.21];
const uCell = (name, c, r) => { const g = new THREE.Group(); g.position.set(UCOL[c], UROW[r], -1.05); museum.add(g);
  g.userData.home = [UCOL[c], UROW[r]]; museumObjs[name] = g; return g; };
{ // baris bawah: gulungan, teko, guci polos (swap B), patung dada
  let g = uCell('scrolls', 0, 0);
  for (let i = 0; i < 3; i++) { const s = UCY(0.13, 0.13, 0.95, i % 2 ? UM.cream : UM.rust, -0.24 + i * 0.24, 0.5, 0, g, 12); s.rotation.z = (i - 1) * 0.1;
    const band = add(new THREE.TorusGeometry(0.135, 0.03, 6, 16), UM.burg, -0.24 + i * 0.24, 0.5, 0, g, { cast: false }); band.rotation.x = Math.PI / 2; }
  UCY(0.42, 0.34, 0.18, UM.woodDark, 0, 0.09, 0, g, 14);
  g = uCell('kettle', 1, 0);
  add(new THREE.SphereGeometry(0.4, 16, 12), UM.brass, 0, 0.42, 0, g).scale.y = 0.82;
  const sp = UCY(0.05, 0.1, 0.52, UM.brass, -0.45, 0.52, 0, g, 10); sp.rotation.z = 0.85;
  const hd = add(new THREE.TorusGeometry(0.3, 0.045, 8, 20, Math.PI), UM.woodDark, 0, 0.72, 0, g, { cast: false });
  UCY(0.09, 0.13, 0.16, UM.woodDark, 0, 0.78, 0, g, 10, { cast: false });
  g = uCell('jarPlain', 2, 0); // guci mirip A: krem, leher polos, tanpa knob
  add(new THREE.SphereGeometry(0.4, 16, 12), UM.cream, 0, 0.42, 0, g).scale.y = 1.05;
  UCY(0.24, 0.4, 0.78, UM.cream, 0, 0.4, 0, g, 16);
  UCY(0.17, 0.24, 0.3, UM.cream, 0, 0.92, 0, g, 14);
  const lip = add(new THREE.TorusGeometry(0.19, 0.035, 8, 20), UM.rust, 0, 1.07, 0, g, { cast: false }); lip.rotation.x = Math.PI / 2;
  g = uCell('bust', 3, 0);
  UB(0.62, 0.18, 0.5, UM.stone, 0, 0.09, 0, g); UCY(0.2, 0.3, 0.42, UM.stone, 0, 0.39, 0, g, 12);
  add(new THREE.SphereGeometry(0.27, 14, 12), UM.stone, 0, 0.82, 0, g).scale.y = 1.12;
  add(new THREE.ConeGeometry(0.07, 0.2, 8), UM.stone, 0, 0.78, 0.26, g, { cast: false }).rotation.x = 1.2;
  // baris 2: kunci besar, kaca pembesar, potret miring (R1), jam pasir
  g = uCell('keys', 0, 1);
  const ring = add(new THREE.TorusGeometry(0.3, 0.05, 8, 24), UM.brassLite, 0, 0.78, 0, g, { cast: false });
  for (const dx of [-0.16, 0.16]) { UB(0.09, 0.62, 0.06, UM.brass, dx, 0.32, 0, g, { cast: false });
    UB(0.2, 0.09, 0.06, UM.brass, dx + 0.08, 0.08, 0, g, { cast: false }); }
  g = uCell('magnifier', 1, 1);
  const lens = add(new THREE.TorusGeometry(0.34, 0.055, 8, 28), UM.brass, 0, 0.72, 0, g, { cast: false });
  const glass = noNd(add(new THREE.CircleGeometry(0.32, 24), new THREE.MeshBasicMaterial({ color: '#bfe0e8', transparent: true, opacity: 0.35, fog: true }), 0, 0.72, 0.01, g, { cast: false }));
  const mh = UCY(0.05, 0.06, 0.55, UM.woodDark, 0.22, 0.24, 0, g, 10); mh.rotation.z = 0.5;
  g = uCell('portrait', 2, 1); // R1: miring +0.17 rad (A) -> -0.17 (B)
  g.rotation.z = 0.17;
  UB(0.78, 1.02, 0.09, UM.woodDark, 0, 0.56, 0, g);
  UB(0.62, 0.86, 0.11, UM.teal, 0, 0.56, 0.01, g, { cast: false });
  add(new THREE.SphereGeometry(0.17, 12, 10), UM.cream, 0, 0.74, 0.08, g, { cast: false });
  UB(0.44, 0.34, 0.06, UM.burg, 0, 0.34, 0.08, g, { cast: false });
  g = uCell('hourglass', 3, 1);
  UCY(0.34, 0.34, 0.09, UM.woodDark, 0, 0.05, 0, g, 14); UCY(0.34, 0.34, 0.09, UM.woodDark, 0, 1.08, 0, g, 14);
  add(new THREE.ConeGeometry(0.27, 0.48, 14), UM.cream, 0, 0.82, 0, g, { cast: false }).rotation.x = Math.PI;
  add(new THREE.ConeGeometry(0.27, 0.48, 14), UM.cream, 0, 0.32, 0, g, { cast: false });
  for (const dx of [-0.3, 0.3]) UCY(0.035, 0.035, 1.05, UM.brass, dx, 0.56, 0, g, 8, { cast: false });
  // baris 3: jam dinding (R2 jarum menit), guci berpita (swap A), teleskop, tumpukan buku
  g = uCell('clock', 0, 2);
  const face = UCY(0.46, 0.46, 0.12, UM.cream, 0, 0.58, 0, g, 24); face.rotation.x = Math.PI / 2;
  const rim2 = add(new THREE.TorusGeometry(0.46, 0.06, 8, 28), UM.woodDark, 0, 0.58, 0.05, g, { cast: false });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2;
    UB(0.045, 0.1, 0.04, UM.black, Math.sin(a) * 0.36, 0.58 + Math.cos(a) * 0.36, 0.09, g, { cast: false }).rotation.z = -a; }
  const hourH = UB(0.07, 0.3, 0.04, UM.black, 0.08, 0.66, 0.1, g, { cast: false }); hourH.rotation.z = -0.7;
  museumClockMinute = UB(0.05, 0.42, 0.04, UM.burg, -0.05, 0.76, 0.11, g, { cast: false });
  museumClockMinute.rotation.z = 0.35;
  add(new THREE.SphereGeometry(0.06, 10, 8), UM.brass, 0, 0.58, 0.12, g, { cast: false });
  g = uCell('jarBand', 1, 2); // guci mirip B: krem + pita teal + knob tutup
  add(new THREE.SphereGeometry(0.4, 16, 12), UM.cream, 0, 0.42, 0, g).scale.y = 1.05;
  UCY(0.24, 0.4, 0.78, UM.cream, 0, 0.4, 0, g, 16);
  const jband = add(new THREE.TorusGeometry(0.35, 0.045, 8, 22), UM.teal, 0, 0.52, 0, g, { cast: false }); jband.rotation.x = Math.PI / 2;
  UCY(0.17, 0.24, 0.3, UM.cream, 0, 0.92, 0, g, 14);
  add(new THREE.SphereGeometry(0.1, 12, 10), UM.tealDark, 0, 1.13, 0, g, { cast: false });
  g = uCell('telescope', 2, 2);
  const tube = UCY(0.11, 0.16, 1.05, UM.brass, 0, 0.72, 0, g, 14); tube.rotation.z = 0.62;
  const tube2 = UCY(0.07, 0.1, 0.4, UM.tealDark, 0.42, 0.98, 0, g, 12); tube2.rotation.z = 0.62;
  for (const dx of [-0.3, 0, 0.3]) { const leg = UCY(0.035, 0.035, 0.72, UM.woodDark, dx, 0.32, 0, g, 8); leg.rotation.z = dx * 1.1; }
  g = uCell('books', 3, 2);
  const bcols = [UM.burg, UM.teal, UM.navy, UM.rust];
  for (let i = 0; i < 4; i++) { const b = UB(0.72 - i * 0.06, 0.17, 0.52, bcols[i], (i % 2 ? 0.05 : -0.04), 0.1 + i * 0.18, 0, g);
    b.rotation.y = (i - 1.5) * 0.09; UB(0.6 - i * 0.06, 0.1, 0.54, UM.cream, (i % 2 ? 0.09 : 0), 0.1 + i * 0.18, 0, g, { cast: false }); }
  // baris atas: vas tinggi, globe, topeng, lentera
  g = uCell('vase', 0, 3);
  UCY(0.16, 0.36, 0.85, UM.teal, 0, 0.44, 0, g, 16);
  UCY(0.13, 0.17, 0.34, UM.tealDark, 0, 1.0, 0, g, 12);
  const vband = add(new THREE.TorusGeometry(0.3, 0.04, 8, 22), UM.brassLite, 0, 0.55, 0, g, { cast: false }); vband.rotation.x = Math.PI / 2;
  g = uCell('globe', 1, 3);
  add(new THREE.SphereGeometry(0.4, 18, 14), UM.teal, 0, 0.66, 0, g);
  add(new THREE.SphereGeometry(0.16, 10, 8), UM.rust, -0.18, 0.8, 0.3, g, { cast: false }).scale.set(1.3, 0.8, 0.5);
  add(new THREE.SphereGeometry(0.13, 10, 8), UM.brassLite, 0.22, 0.5, 0.3, g, { cast: false }).scale.set(1.2, 0.9, 0.5);
  const gring = add(new THREE.TorusGeometry(0.46, 0.035, 8, 28), UM.brass, 0, 0.66, 0, g, { cast: false }); gring.rotation.x = 0.42;
  UCY(0.3, 0.38, 0.14, UM.woodDark, 0, 0.07, 0, g, 14); UCY(0.05, 0.05, 0.3, UM.woodDark, 0, 0.26, 0, g, 8, { cast: false });
  g = uCell('mask', 2, 3);
  add(new THREE.SphereGeometry(0.38, 16, 12), UM.rust, 0, 0.62, 0, g).scale.set(0.82, 1.08, 0.55);
  for (const dx of [-0.15, 0.15]) add(new THREE.SphereGeometry(0.07, 10, 8), UM.black, dx, 0.72, 0.18, g, { cast: false }).scale.set(1.3, 0.7, 0.5);
  add(new THREE.ConeGeometry(0.08, 0.3, 8), UM.brass, 0, 0.52, 0.22, g, { cast: false }).rotation.x = 1.25;
  UB(0.3, 0.07, 0.05, UM.cream, 0, 0.3, 0.18, g, { cast: false });
  UCY(0.04, 0.04, 0.34, UM.woodDark, 0, 0.12, 0, g, 8, { cast: false });
  g = uCell('lantern', 3, 3);
  UB(0.52, 0.09, 0.52, UM.black, 0, 0.05, 0, g); UB(0.52, 0.09, 0.52, UM.black, 0, 1.0, 0, g);
  UB(0.4, 0.82, 0.4, UM.glow, 0, 0.53, 0, g, { cast: false });
  for (const [dx, dz] of [[-0.24,-0.24],[0.24,-0.24],[-0.24,0.24],[0.24,0.24]]) UB(0.07, 0.95, 0.07, UM.black, dx, 0.53, dz, g, { cast: false });
  const lring = add(new THREE.TorusGeometry(0.14, 0.035, 8, 18), UM.brass, 0, 1.16, 0, g, { cast: false });
}
museumMask = noNd(add(new THREE.PlaneGeometry(16, 20), UM.mask, 0, 4.2, 4.6, museum, { cast: false }));
museumMask.visible = false; museumMask.renderOrder = 9;
const museumLight = new THREE.PointLight('#ffc06a', 0, 16, 2);
museumLight.position.set(UX + 2.35, 2.2, 2.6); scene.add(museumLight);


// ---------- Ringing Rocks stage (x=330): sound mystery, Pennsylvania ----------
// Ladang bongkahan diabase gelap di clearing hutan (pohon hanya di tepi,
// sesuai aslinya), batu hero + cincin gelombang bunyi, bendera survei,
// retak magma, frost, garis tension emas. worldAt().ringing
// {ring, survey, magma, frost, tension}.
const KX = 330;
const ringing = new THREE.Group(); ringing.position.set(KX, 0, 0); world.add(ringing);
const KM = {
  ground: toon({ color: '#5a6b46' }), leaf: toon({ color: '#4e5f3a' }),
  rock: toon({ color: '#4c4a4e' }), rockLite: toon({ color: '#625e5a' }),
  rockBrown: toon({ color: '#6b5644' }), trunk: toon({ color: '#5a4030' }),
  pine: toon({ color: '#2e5a3e' }), pineFar: toon({ color: '#3e6e52' }),
  wood: toon({ color: '#6e5236' }), flag: toon({ color: '#e86a1e' }),
  gold: new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, fog: true }),
  magma: new THREE.MeshBasicMaterial({ color: '#ff7a2a', transparent: true, opacity: 0, fog: true }),
  frost: new THREE.MeshBasicMaterial({ color: '#eef6fa', transparent: true, opacity: 0, fog: true }),
  tension: new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, fog: true }),
};
const KB = (w,h,d,mat,x,y,z,parent=ringing,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const ringWaves = [], surveyFlags = [], frostCaps = [];
let ringHero = null;
{ const g = add(new THREE.CircleGeometry(70, 40), KM.ground, 0, -0.03, -8, ringing, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  const r = P.rng(149);
  for (let i = 0; i < 40; i++) { // serasah daun tersebar logis
    const x = (r() - 0.5) * 40, z = 8 - r() * 34, sc = 1.0 + r() * 2.4;
    const q = noNd(add(new THREE.CircleGeometry(sc, 16), KM.leaf, x, 0.005, z, ringing, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.6 + r() * 0.4;
  }
  // hutan pinus hanya di tepi clearing (tengah ladang gundul, sesuai asli)
  const tree = (x, z, h, mat) => {
    KB(0.28, h * 0.45, 0.28, KM.trunk, x, h * 0.22, z, ringing, { cast: false });
    const c1 = add(new THREE.ConeGeometry(h * 0.3, h * 0.75, 9), mat, x, h * 0.68, z, ringing, { cast: false });
    const c2 = add(new THREE.ConeGeometry(h * 0.2, h * 0.5, 9), mat, x, h * 0.95, z, ringing, { cast: false });
  };
  for (let i = 0; i < 26; i++) tree(-42 + i * 3.4 + (r() - 0.5) * 2, -26 - r() * 14, 6 + r() * 5, i % 3 ? KM.pine : KM.pineFar);
  for (const sd of [-1, 1]) for (let i = 0; i < 12; i++)
    tree(sd * (19 + r() * 9), 7 - i * 3.2 - r() * 2, 5.5 + r() * 4.5, i % 2 ? KM.pineFar : KM.pine);
  // bongkahan diabase: puluhan, menyebar seluruh ladang, ukuran bervariasi
  const boulder = (x, z, sc, mat) => {
    const b = add(new THREE.DodecahedronGeometry(sc, 0), mat, x, sc * 0.52, z, ringing);
    b.scale.y = 0.78; b.rotation.set(r() * 0.7, r() * 3, r() * 0.7); return b;
  };
  for (let i = 0; i < 64; i++) {
    const x = (r() - 0.5) * 36, z = 7 - r() * 30;
    if (Math.abs(x) < 2.6 && z > -6) continue; // koridor hero bersih
    const sc = 0.35 + r() * 0.95;
    const b = boulder(x, z, sc, i % 3 === 0 ? KM.rockBrown : (i % 2 ? KM.rock : KM.rockLite));
    if (i % 4 === 0) { // frost cap (muncul shot frost)
      const cap = noNd(add(new THREE.SphereGeometry(sc * 0.82, 12, 8), KM.frost, x, sc * 0.95, z, ringing, { cast: false }));
      cap.scale.y = 0.32; frostCaps.push(cap);
    }
    if (i % 5 === 0) { // bendera survei oranye (shot survey/third)
      const fg = new THREE.Group(); fg.position.set(x + sc * 0.7, sc * 0.9, z); ringing.add(fg);
      KB(0.04, 0.85, 0.04, KM.wood, 0, 0.42, 0, fg, { cast: false });
      KB(0.42, 0.26, 0.03, KM.flag, 0.22, 0.72, 0, fg, { cast: false });
      fg.visible = false; surveyFlags.push(fg);
    }
  }
  // batu hero tengah bertengger di atas batu lain (yang berdering) + tetangga diam
  boulder(0, 0.4, 0.85, KM.rockLite);
  ringHero = boulder(0, 0.2, 0.78, KM.rock); ringHero.position.y = 1.05; ringHero.rotation.set(0.2, 0.5, 0.1);
  boulder(2.3, 0.9, 0.7, KM.rockBrown); boulder(-2.4, 1.1, 0.62, KM.rockLite);
  // cincin gelombang bunyi dari batu hero (skala+opacity dari story)
  for (let i = 0; i < 3; i++) {
    const w = noNd(add(new THREE.TorusGeometry(1.0, 0.045, 8, 48), KM.gold.clone(), 0, 1.15, 0.2, ringing, { cast: false }));
    w.rotation.x = Math.PI / 2.6; w.visible = false; ringWaves.push(w);
  }
  // garis tension emas di permukaan hero + retak magma di tanah
  for (let i = 0; i < 7; i++) {
    const t = noNd(KB(0.5 + r() * 0.5, 0.035, 0.035, KM.tension, (r() - 0.5) * 0.9, 1.15 + (r() - 0.5) * 0.7, 0.85, ringing, { cast: false }));
    t.rotation.z = (r() - 0.5) * 1.6;
  }
  for (let i = 0; i < 16; i++) {
    const m = noNd(KB(1.2 + r() * 2.2, 0.03, 0.09, KM.magma, (r() - 0.5) * 22, 0.03, 2 - r() * 16, ringing, { cast: false }));
    m.rotation.y = r() * Math.PI;
  }
  // papan tanda taman + palu bersandar di batu hero
  KB(0.12, 1.5, 0.12, KM.wood, -4.6, 0.75, 2.6); KB(0.12, 1.5, 0.12, KM.wood, -3.4, 0.75, 2.6);
  KB(1.7, 0.85, 0.09, KM.wood, -4.0, 1.35, 2.6);
  KB(1.45, 0.6, 0.1, toon({ color: '#2e5a3e' }), -4.0, 1.35, 2.62, ringing, { cast: false });
  const ham = new THREE.Group(); ham.position.set(1.05, 0.55, 1.15); ham.rotation.z = -0.7; ringing.add(ham);
  KB(0.07, 0.85, 0.07, KM.wood, 0, 0, 0, ham);
  KB(0.34, 0.16, 0.16, toon({ color: '#3a3a42' }), 0, 0.48, 0, ham);
}
const ringingLight = new THREE.PointLight('#ffd76a', 0, 14, 2);
ringingLight.position.set(KX, 2.4, 2.4); scene.add(ringingLight);


// ---------- Count-it stage (x=360): observatorium Atacama, kuis hitung ----------
// Langit malam gurun Chili: kubah observatorium + teleskop, Andes jauh,
// bintang + Bima Sakti, bulan sabit, lampu merah astronom. Meteor/plane
// digerakkan story.js lewat worldAt().countit {events:[{x,y,ang,len,col,
// alpha,plane}]} — pool 24 streak (kepala + ekor), posisi relatif stage.
const AX = 360;
const countit = new THREE.Group(); countit.position.set(AX, 0, 0); world.add(countit);
const AM = {
  ground: toon({ color: '#4a3830' }), groundLite: toon({ color: '#5c463a' }),
  rock: toon({ color: '#5a4a42' }), rockDark: toon({ color: '#42342e' }),
  andes: toon({ color: '#38425e' }), andesFar: toon({ color: '#2c3550' }),
  snow: toon({ color: '#c8d4e8' }), dome: toon({ color: '#d8dce2' }),
  domeShade: toon({ color: '#aeb6c2' }), dark: toon({ color: '#1c1a22' }),
  tube: toon({ color: '#26356e' }), brass: toon({ color: '#c8922e' }),
  cactus: toon({ color: '#2e5a44' }), wall: toon({ color: '#8a6a52' }),
  roof: toon({ color: '#5a3a2e' }),
  warmWin: new THREE.MeshBasicMaterial({ color: '#ffb45e', fog: true }),
  redLamp: new THREE.MeshBasicMaterial({ color: '#ff4a3a', fog: true }),
  moon: new THREE.MeshBasicMaterial({ color: '#f4ecd8', fog: false }),
  moonCut: new THREE.MeshBasicMaterial({ color: '#0a1428', fog: false }),
  milky: new THREE.MeshBasicMaterial({ color: '#aebfe0', transparent: true, opacity: 0.03, fog: false }),
};
const AB = (w,h,d,mat,x,y,z,parent=countit,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const meteorPool = [];
{ const g = add(new THREE.CircleGeometry(70, 40), AM.ground, 0, -0.03, -8, countit, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  const r = P.rng(211);
  for (let i = 0; i < 34; i++) { // bercak tanah gurun tersebar
    const x = (r() - 0.5) * 44, z = 8 - r() * 32, sc = 1.0 + r() * 2.6;
    const q = noNd(add(new THREE.CircleGeometry(sc, 16), AM.groundLite, x, 0.005, z, countit, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.55 + r() * 0.4;
  }
  // Andes jauh: kerucut lebar berlapis + tutup salju, membentang penuh
  for (let i = 0; i < 9; i++) {
    const x = -34 + i * 8.5 + (r() - 0.5) * 3, h = 6.5 + r() * 4.5, rad = 7 + r() * 4, zz = -24 - r() * 6;
    add(new THREE.ConeGeometry(rad, h, 7), i % 2 ? AM.andes : AM.andesFar, x, h / 2 - 0.4, zz, countit, { cast: false });
    add(new THREE.ConeGeometry(rad * 0.34, h * 0.34, 7), AM.snow, x, h - h * 0.17 - 0.4, zz, countit, { cast: false });
  }
  // bintang: Points tersebar di kubah langit + pita Bima Sakti diagonal
  const starPos = [];
  for (let i = 0; i < 420; i++) starPos.push((r() - 0.5) * 64, 4.5 + r() * 24, -26 - r() * 8);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#e8eefc', size: 3.2, sizeAttenuation: false, fog: false }));
  countit.add(stars);
  for (let i = 0; i < 46; i++) {
    const t = i / 45, x = -20 + t * 38, y = 23 - t * 12 + (r() - 0.5) * 2.2;
    const m = noNd(add(new THREE.CircleGeometry(0.9 + r() * 1.5, 14), AM.milky, x, y, -27, countit, { cast: false })); m.scale.y = 0.45;
  }
  // bulan sabit kanan atas
  noNd(add(new THREE.CircleGeometry(1.15, 24), AM.moon, 13.5, 16.5, -26, countit, { cast: false }));
  noNd(add(new THREE.CircleGeometry(1.0, 24), AM.moonCut, 14.05, 16.85, -25.9, countit, { cast: false }));
  // kubah observatorium kiri: silinder + kubah setengah bola + celah gelap
  const domeBase = add(new THREE.CylinderGeometry(2.3, 2.45, 2.6, 20), AM.domeShade, -4.7, 1.3, -5.5, countit);
  add(new THREE.SphereGeometry(2.35, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), AM.dome, -4.7, 2.6, -5.5, countit);
  const slit = AB(0.85, 2.5, 0.3, AM.dark, -3.55, 3.6, -4.6, countit, { cast: false });
  slit.rotation.z = -0.62;
  AB(0.8, 1.3, 0.14, AM.dark, -4.7, 0.65, -3.02, countit, { cast: false }); // pintu
  AB(0.55, 0.55, 0.12, AM.redLamp, -3.35, 1.7, -3.35, countit, { cast: false }); // lampu merah astronom
  // teleskop tripod tengah-kiri mengarah ke langit
  const tele = new THREE.Group(); tele.position.set(-0.9, 0, -2.6); countit.add(tele);
  for (const a of [0, 2.1, 4.2]) {
    const leg = add(new THREE.CylinderGeometry(0.05, 0.05, 1.7, 8), AM.dark,
      Math.sin(a) * 0.42, 0.8, Math.cos(a) * 0.42, tele);
    leg.rotation.z = Math.sin(a) * 0.45; leg.rotation.x = -Math.cos(a) * 0.45;
  }
  const tube = add(new THREE.CylinderGeometry(0.34, 0.4, 2.5, 16), AM.tube, 0.35, 2.15, 0, tele);
  tube.rotation.z = -0.85;
  const tubeRim = add(new THREE.CylinderGeometry(0.42, 0.42, 0.22, 16), AM.brass, 1.28, 2.95, 0, tele);
  tubeRim.rotation.z = -0.85;
  const eye = add(new THREE.CylinderGeometry(0.09, 0.12, 0.5, 10), AM.dark, -0.72, 1.28, 0, tele);
  eye.rotation.z = -0.85;
  // bangunan kecil kanan + jendela hangat + antena
  AB(3.4, 1.9, 2.2, AM.wall, 5.6, 0.95, -6.5);
  const rf = AB(3.8, 0.24, 2.6, AM.roof, 5.6, 2.02, -6.5); rf.rotation.z = 0.06;
  AB(0.7, 0.7, 0.12, AM.warmWin, 4.9, 1.15, -5.38, countit, { cast: false });
  AB(0.7, 0.7, 0.12, AM.warmWin, 6.3, 1.15, -5.38, countit, { cast: false });
  AB(0.06, 2.6, 0.06, AM.dark, 7.1, 3.1, -6.8, countit, { cast: false });
  add(new THREE.SphereGeometry(0.13, 10, 8), AM.redLamp, 7.1, 4.45, -6.8, countit, { cast: false });
  // batu + kaktus tersebar logis di gurun (tepi, koridor tengah bersih)
  for (let i = 0; i < 42; i++) {
    const x = (r() - 0.5) * 34, z = 6 - r() * 24;
    if (Math.abs(x) < 3.4 && z > -7) continue;
    const sc = 0.22 + r() * 0.65;
    const b = add(new THREE.DodecahedronGeometry(sc, 0), i % 2 ? AM.rock : AM.rockDark, x, sc * 0.5, z, countit);
    b.scale.y = 0.75; b.rotation.set(r() * 0.7, r() * 3, r() * 0.7);
  }
  const cactus = (x, z, h) => {
    add(new THREE.CylinderGeometry(0.21, 0.25, h, 10), AM.cactus, x, h / 2, z, countit);
    add(new THREE.SphereGeometry(0.21, 10, 8), AM.cactus, x, h, z, countit);
    for (const sd of [-1, 1]) {
      const arm = add(new THREE.CylinderGeometry(0.13, 0.13, h * 0.42, 8), AM.cactus, x + sd * 0.48, h * 0.68, z, countit);
      const el = add(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 8), AM.cactus, x + sd * 0.3, h * 0.5, z, countit);
      el.rotation.z = Math.PI / 2;
    }
  };
  cactus(-8.6, -3.5, 2.3); cactus(9.2, -4.5, 2.7); cactus(-11.5, -8, 3.1); cactus(12, -9, 2.4); cactus(7.8, 1.5, 1.7);
  AB(1.1, 0.7, 0.8, AM.roof, 2.6, 0.35, -1.6);
  AB(0.9, 0.55, 0.7, AM.wall, 2.55, 0.98, -1.6);
  AB(0.34, 0.5, 0.34, AM.dark, -2.2, 0.25, 0.6, countit, { cast: false });
  AB(0.24, 0.3, 0.24, AM.redLamp, -2.2, 0.32, 0.6, countit, { cast: false });
  for (let i = 0; i < 9; i++) {
    const st = noNd(add(new THREE.CircleGeometry(0.42 + r() * 0.3, 12), AM.groundLite,
      -1.6 + i * 0.42 + (r() - 0.5) * 0.5, 0.012, 3.4 - i * 0.85, countit, { cast: false }));
    st.rotation.x = -Math.PI / 2; st.scale.y = 0.62;
  }
  // pool meteor: kepala terang + ekor memudar; plane = titik merah berkedip
  for (let i = 0; i < 24; i++) {
    const grp = new THREE.Group(); grp.visible = false; countit.add(grp);
    const headMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false });
    const tailMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: false });
    const head = noNd(add(new THREE.SphereGeometry(0.17, 12, 10), headMat, 0, 0, 0, grp, { cast: false }));
    const tail = noNd(add(new THREE.BoxGeometry(1, 0.11, 0.11), tailMat, -0.5, 0, 0, grp, { cast: false }));
    meteorPool.push({ grp, head, tail, headMat, tailMat });
  }
}
const countitLight = new THREE.PointLight('#ff5a44', 0, 15, 2);
countitLight.position.set(AX - 3.2, 2.2, -1.5); scene.add(countitLight);


// ---------- Shanay-Timpishka stage (x=390): sungai beruap Amazon Peru ----------
// Sungai termal milky-turquoise membujur menjauh (z), hutan lebat kedua tepi,
// mudflat mineral + batu tersebar, kolam hot spring, uap naik di sepanjang
// sungai, probe termometer anchor di tepi depan, retak fault oranye (shot
// penjelasan), streak hujan (shot rain). worldAt().shanay
// {steam 0..1, fault 0..1, rain 0..1, temp 0..1 jarum probe}.
const SX = 390;
const shanay = new THREE.Group(); shanay.position.set(SX, 0, 0); world.add(shanay);
const SM = {
  ground: toon({ color: '#3d5a34' }), leafPatch: toon({ color: '#4a6b3a' }),
  mud: toon({ color: '#b89a6e' }), mudDark: toon({ color: '#9a7c54' }),
  mineral: toon({ color: '#e07a2e' }), mineralLite: toon({ color: '#f2c230' }),
  river: new THREE.MeshBasicMaterial({ color: '#5fc4b8', fog: true }),
  riverLite: new THREE.MeshBasicMaterial({ color: '#9fe0d4', transparent: true, opacity: 0.35, fog: true }),
  pool: new THREE.MeshBasicMaterial({ color: '#7fd8cc', fog: true }),
  rock: toon({ color: '#6b625a' }), rockLite: toon({ color: '#857a6e' }),
  trunk: toon({ color: '#5a4030' }), canopy: toon({ color: '#256034' }),
  canopyLite: toon({ color: '#2e7040' }), canopyFar: toon({ color: '#35684a' }),
  palm: toon({ color: '#3a8a4e' }), wood: toon({ color: '#7a5434' }),
  steam: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: true, depthWrite: false }),
  bubble: new THREE.MeshBasicMaterial({ color: '#eafffa', transparent: true, opacity: 0.8, fog: true }),
  fault: new THREE.MeshBasicMaterial({ color: '#ff7a2a', transparent: true, opacity: 0, fog: true }),
  rain: new THREE.MeshBasicMaterial({ color: '#bcd8f0', transparent: true, opacity: 0, fog: true }),
  dial: toon({ color: '#f4ecd8' }), needle: new THREE.MeshBasicMaterial({ color: '#d83a2a', fog: true }),
  probeMetal: toon({ color: '#8a929c' }),
};
const SB = (w,h,d,mat,x,y,z,parent=shanay,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const steamPuffs = [], bubblePool = [], rainStreaks = [];
let probeNeedle = null;
{ const g = add(new THREE.CircleGeometry(75, 40), SM.ground, 0, -0.04, -10, shanay, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  const r = P.rng(307);
  for (let i = 0; i < 46; i++) { // serasah/belukar tanah hutan tersebar
    const sd = r() < 0.5 ? -1 : 1;
    const x = sd * (5.4 + r() * 20), z = 8 - r() * 40, sc = 1.0 + r() * 2.6;
    const q = noNd(add(new THREE.CircleGeometry(sc, 16), SM.leafPatch, x, 0.005, z, shanay, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.55 + r() * 0.4;
  }
  // sungai: strip panjang menjauh, sedikit berkelok via segmen miring
  for (let i = 0; i < 9; i++) {
    const z = 4.2 - i * 6.2, xo = Math.sin(i * 0.9) * 0.8;
    const seg = noNd(add(new THREE.PlaneGeometry(5.4, 6.8), SM.river, xo, 0.02, z - 3, shanay, { cast: false }));
    seg.rotation.x = -Math.PI / 2; seg.rotation.z = Math.cos(i * 0.9) * 0.07;
    const lite = noNd(add(new THREE.PlaneGeometry(2.0, 6.6), SM.riverLite, xo - 1.2, 0.035, z - 3, shanay, { cast: false }));
    lite.rotation.x = -Math.PI / 2; lite.rotation.z = seg.rotation.z;
  }
  const apron = noNd(add(new THREE.PlaneGeometry(17, 4.6), SM.mud, 0, 0.014, 6.4, shanay, { cast: false }));
  apron.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 16; i++) {
    const q = noNd(add(new THREE.CircleGeometry(0.3 + r() * 0.7, 14), i % 3 ? SM.mineral : SM.mudDark,
      (r() - 0.5) * 13, 0.028, 4.8 + r() * 3.4, shanay, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.5 + r() * 0.5;
  }
  // mudflat mineral kedua tepi sungai + bercak oranye/kuning belerang
  for (const sd of [-1, 1]) {
    const mf = noNd(add(new THREE.PlaneGeometry(2.8, 58), SM.mud, sd * 4.0, 0.012, -18, shanay, { cast: false }));
    mf.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 22; i++) {
      const x = sd * (2.9 + r() * 2.2), z = 5 - r() * 48, sc = 0.35 + r() * 0.9;
      const q = noNd(add(new THREE.CircleGeometry(sc, 14), i % 3 ? SM.mineral : SM.mineralLite, x, 0.025, z, shanay, { cast: false }));
      q.rotation.x = -Math.PI / 2; q.scale.y = 0.5 + r() * 0.5;
    }
    // kolam hot spring di mudflat: cakram milky + cincin mineral
    for (const pz of [-4.5, -13, -24]) {
      const px = sd * (3.9 + r() * 0.7);
      const ring = noNd(add(new THREE.CircleGeometry(1.25, 22), SM.mineral, px, 0.03, pz, shanay, { cast: false }));
      ring.rotation.x = -Math.PI / 2;
      const pool = noNd(add(new THREE.CircleGeometry(0.95, 22), SM.pool, px, 0.045, pz, shanay, { cast: false }));
      pool.rotation.x = -Math.PI / 2;
    }
  }
  // batu sungai tersebar di tepi + sebagian di air dangkal
  for (let i = 0; i < 52; i++) {
    const sd = r() < 0.5 ? -1 : 1;
    const inWater = r() < 0.3;
    const x = inWater ? (r() - 0.5) * 4.2 : sd * (2.9 + r() * 2.6);
    const z = 3.8 - r() * 44, sc = inWater ? 0.16 + r() * 0.34 : 0.2 + r() * 0.45;
    const b = add(new THREE.DodecahedronGeometry(sc, 0), i % 2 ? SM.rock : SM.rockLite, x, sc * 0.45, z, shanay);
    b.scale.y = 0.72; b.rotation.set(r() * 0.6, r() * 3, r() * 0.6);
  }
  // hutan Amazon lebat: pohon kanopi bola berlapis kedua tepi + latar jauh,
  // palem daun kipas di dekat tepi. Mapping menyebar, sungai tetap terbuka.
  const tree = (x, z, h, mat) => {
    SB(0.3, h * 0.55, 0.3, SM.trunk, x, h * 0.27, z, shanay, { cast: false });
    const c1 = add(new THREE.SphereGeometry(h * 0.34, 12, 10), mat, x, h * 0.78, z, shanay, { cast: false });
    c1.scale.y = 0.78;
    const c2 = add(new THREE.SphereGeometry(h * 0.24, 11, 9), mat, x + h * 0.2, h * 0.95, z + 0.3, shanay, { cast: false });
    c2.scale.y = 0.75;
    const c3 = add(new THREE.SphereGeometry(h * 0.2, 10, 8), mat, x - h * 0.22, h * 0.66, z - 0.2, shanay, { cast: false });
    c3.scale.y = 0.8;
  };
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 30; i++) {
      const z = 8 - i * 1.9 - r() * 1.4;
      const x = sd * (6.6 + (i % 3) * 3.2 + r() * 2.2);
      tree(x, z, 5.5 + r() * 4.5, i % 3 === 0 ? SM.canopyLite : (i % 3 === 1 ? SM.canopy : SM.canopyFar));
    }
    for (let i = 0; i < 9; i++) { // palem dekat tepi
      const x = sd * (5.7 + r() * 1.4), z = 4 - i * 5.2 - r() * 2, h = 3.6 + r() * 1.6;
      const tr = SB(0.16, h, 0.16, SM.trunk, x, h / 2, z, shanay, { cast: false });
      tr.rotation.z = sd * 0.1;
      for (let k = 0; k < 6; k++) {
        const fr = add(new THREE.ConeGeometry(0.32, 2.0, 6), SM.palm, x, h + 0.25, z, shanay, { cast: false });
        fr.scale.z = 0.28;
        fr.rotation.set(Math.sin(k * 1.05) * 1.15, k * 1.05, Math.cos(k * 1.05) * 1.15);
        fr.position.x += Math.cos(k * 1.05) * 0.75; fr.position.z += Math.sin(k * 1.05) * 0.75;
      }
    }
  }
  for (let i = 0; i < 22; i++) tree(-40 + i * 3.8 + (r() - 0.5) * 2, -46 - r() * 12, 7 + r() * 5, i % 2 ? SM.canopyFar : SM.canopy);
  // uap: pool puff putih gepeng naik berputar di sepanjang sungai (animasi f)
  for (let i = 0; i < 42; i++) {
    const mat = SM.steam.clone();
    const m = noNd(add(new THREE.SphereGeometry(1, 12, 10), mat, 0, 1, 0, shanay, { cast: false }));
    m.scale.set(1.4, 0.55, 1.0); m.visible = false;
    steamPuffs.push({ m, mat, x: (r() - 0.5) * 4.2, z: 3.8 - r() * 38, ph: r(), sp: 0.5 + r() * 0.7, sc: 0.55 + r() * 0.95 });
  }
  // gelembung hot spring di permukaan sungai/kolam (pulse skala)
  for (let i = 0; i < 30; i++) {
    const inPool = i % 3 === 0;
    const x = inPool ? (i % 2 ? 3.95 : -3.95) + (r() - 0.5) * 1.1 : (r() - 0.5) * 4.4;
    const z = inPool ? [-4.5, -13, -24][i % 3] + (r() - 0.5) * 1.1 : 3.5 - r() * 32;
    const m = noNd(add(new THREE.SphereGeometry(0.13, 10, 8), SM.bubble, x, 0.06, z, shanay, { cast: false }));
    m.scale.y = 0.55;
    bubblePool.push({ m, ph: r() });
  }
  // retak fault oranye menyala melintasi mudflat/sungai (shot penjelasan)
  for (let i = 0; i < 18; i++) {
    const m = noNd(SB(1.4 + r() * 2.6, 0.04, 0.22, SM.fault, (r() - 0.5) * 11, 0.05, 3 - r() * 30, shanay, { cast: false }));
    m.rotation.y = (r() - 0.5) * 0.9;
  }
  // streak hujan miring (shot rain): pool jatuh berputar
  for (let i = 0; i < 60; i++) {
    const m = noNd(add(new THREE.BoxGeometry(0.06, 1.15, 0.06), SM.rain, 0, 4, 0, shanay, { cast: false }));
    m.rotation.z = 0.22; m.visible = false;
    rainStreaks.push({ m, x: (r() - 0.5) * 22, z: 6 - r() * 26, ph: r() });
  }
  // anchor: probe termometer di tepi depan kiri — tiang masuk air + dial bulat
  const probe = new THREE.Group(); probe.position.set(-2.12, 0, 4.35); shanay.add(probe);
  SB(0.09, 1.9, 0.09, SM.probeMetal, 0, 0.75, 0, probe);
  SB(0.5, 0.09, 0.09, SM.wood, 0, 1.62, 0, probe);
  const dial = add(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 24), SM.dial, 0, 1.95, 0, probe);
  dial.rotation.x = Math.PI / 2;
  const rim = add(new THREE.TorusGeometry(0.42, 0.05, 8, 28), SM.mineral, 0, 1.95, 0.05, probe, { cast: false });
  probeNeedle = new THREE.Group(); probeNeedle.position.set(0, 1.95, 0.09); probe.add(probeNeedle);
  const nd = noNd(add(new THREE.BoxGeometry(0.05, 0.34, 0.03), SM.needle, 0, 0.14, 0, probeNeedle, { cast: false }));
  add(new THREE.SphereGeometry(0.07, 10, 8), SM.needle, 0, 0, 0, probeNeedle, { cast: false });
  // papan kayu kecil tepi sungai (tanpa teks — teks di kartu FX)
  SB(0.12, 1.3, 0.12, SM.wood, 3.3, 0.65, 3.6); SB(0.12, 1.3, 0.12, SM.wood, 4.4, 0.65, 3.6);
  SB(1.5, 0.75, 0.09, SM.wood, 3.85, 1.15, 3.6);
  SB(1.28, 0.52, 0.1, toon({ color: '#1e5a4e' }), 3.85, 1.15, 3.62, shanay, { cast: false });
}
const shanayLight = new THREE.PointLight('#ffd9a0', 0, 16, 2);
shanayLight.position.set(SX, 2.6, 3.2); scene.add(shanayLight);

// ---------- Odd-one-out stage (x=420): savana Nairobi, wildlife rescue ----------
// Senja savana Kenya: akasia flat-top, rumput emas menyebar, pagar kayu,
// pondok rescue bertanda salib, waterhole, bukit jauh. Panel hewan 2x2
// digambar story.js sebagai fx card. worldAt().oddone = true.
const OX = 420;
const oddone = new THREE.Group(); oddone.position.set(OX, 0, 0); world.add(oddone);
const OM = {
  ground: toon({ color: '#c99a58' }), groundLite: toon({ color: '#dda868' }),
  grass: toon({ color: '#a89a4a' }), grassDry: toon({ color: '#c4b45e' }),
  trunk: toon({ color: '#5a4030' }), canopy: toon({ color: '#72924a' }),
  canopyLite: toon({ color: '#8aa85e' }), hill: toon({ color: '#8a6a52' }),
  hillFar: toon({ color: '#a07a5e' }), wall: toon({ color: '#f0e2c4' }),
  roof: toon({ color: '#9a5a3a' }), wood: toon({ color: '#6b4a2f' }),
  dark: toon({ color: '#2e2118' }), rock: toon({ color: '#8a7a68' }),
  red: toon({ color: '#c23a2a' }),
  warmWin: new THREE.MeshBasicMaterial({ color: '#ffb45e', fog: true }),
  water: new THREE.MeshBasicMaterial({ color: '#7fb8cc', transparent: true, opacity: 0.8, fog: true }),
};
const OB = (w,h,d,mat,x,y,z,parent=oddone,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
{ const g = add(new THREE.CircleGeometry(75, 40), OM.ground, 0, -0.03, -10, oddone, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  const r = P.rng(307);
  for (let i = 0; i < 36; i++) { // bercak tanah kering tersebar
    const x = (r() - 0.5) * 48, z = 8 - r() * 34, sc = 1.0 + r() * 2.8;
    const q = noNd(add(new THREE.CircleGeometry(sc, 16), OM.groundLite, x, 0.005, z, oddone, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.55 + r() * 0.4;
  }
  // bukit jauh membentang penuh di horizon
  for (let i = 0; i < 8; i++) {
    const x = -38 + i * 10.5 + (r() - 0.5) * 3, h = 4.5 + r() * 3.5;
    const m = add(new THREE.ConeGeometry(9 + r() * 4, h, 9), i % 2 ? OM.hill : OM.hillFar, x, h / 2 - 0.8, -30 - r() * 7, oddone, { cast: false });
    m.scale.z = 0.55;
  }
  // akasia flat-top: batang bercabang + payung kanopi pipih berlapis
  const acacia = (x, z, s = 1) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); oddone.add(t);
    const trunk = add(new THREE.CylinderGeometry(0.16, 0.26, 2.6, 9), OM.trunk, 0, 1.3, 0, t);
    trunk.rotation.z = 0.1;
    for (const a of [-0.75, -0.25, 0.35, 0.8]) {
      const br = add(new THREE.CylinderGeometry(0.07, 0.12, 1.9, 8), OM.trunk, Math.sin(a) * 0.85, 3.05, Math.cos(a) * 0.3, t);
      br.rotation.z = -a * 0.95;
    }
    for (let i = 0; i < 5; i++) {
      const cx = (r() - 0.5) * 2.6, cz = (r() - 0.5) * 1.4;
      const c = add(new THREE.SphereGeometry(1.35 + r() * 0.7, 12, 9), i % 2 ? OM.canopy : OM.canopyLite, cx, 3.95 + r() * 0.35, cz, t, { cast: false });
      c.scale.y = 0.32;
    }
  };
  acacia(-7.5, -6, 1.15); acacia(8.2, -7.5, 1.3); acacia(-12.5, -12, 1.5);
  acacia(13, -13, 1.6); acacia(-4.8, -15, 1.7); acacia(5.5, -17, 1.8);
  // rumput emas: rumpun kerucut tipis tersebar mengikuti tanah (koridor tengah bersih)
  for (let i = 0; i < 150; i++) {
    const x = (r() - 0.5) * 40, z = 7 - r() * 30;
    if (Math.abs(x) < 3.2 && z > -6) continue;
    const h = 0.3 + r() * 0.4;
    const tuft = add(new THREE.ConeGeometry(0.16 + r() * 0.14, h, 6), i % 3 ? OM.grass : OM.grassDry, x, h / 2, z, oddone, { cast: false });
    tuft.rotation.z = (r() - 0.5) * 0.35;
  }
  // pagar kayu rescue: tiang + 2 rel membentang kiri-kanan belakang cast
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 6; i++) OB(0.14, 1.15, 0.14, OM.wood, sd * (3.6 + i * 1.7), 0.57, -3.4 - i * 0.35);
    const rail1 = OB(9.2, 0.1, 0.08, OM.wood, sd * 7.8, 1.02, -4.25); rail1.rotation.y = -sd * 0.2;
    const rail2 = OB(9.2, 0.1, 0.08, OM.wood, sd * 7.8, 0.58, -4.25); rail2.rotation.y = -sd * 0.2;
  }
  // pondok rescue kiri: dinding krem, atap seng miring, salib merah, jendela hangat
  OB(3.6, 2.2, 2.6, OM.wall, -6.4, 1.1, -8.5);
  const rf = OB(4.1, 0.2, 3.1, OM.roof, -6.4, 2.42, -8.5); rf.rotation.z = 0.1;
  OB(0.85, 1.45, 0.12, OM.dark, -5.7, 0.72, -7.18, oddone, { cast: false });
  OB(0.75, 0.75, 0.12, OM.warmWin, -7.3, 1.35, -7.18, oddone, { cast: false });
  OB(0.62, 0.62, 0.1, toon({ color: '#ffffff' }), -6.4, 2.95, -7.6, oddone, { cast: false });
  OB(0.16, 0.46, 0.12, OM.red, -6.4, 2.95, -7.58, oddone, { cast: false });
  OB(0.46, 0.16, 0.12, OM.red, -6.4, 2.95, -7.58, oddone, { cast: false });
  // waterhole kanan depan + batu tepi
  const wh = noNd(add(new THREE.CircleGeometry(1.9, 24), OM.water, 5.4, 0.03, 2.2, oddone, { cast: false }));
  wh.rotation.x = -Math.PI / 2; wh.scale.y = 0.55;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, sc = 0.2 + r() * 0.3;
    const b = add(new THREE.DodecahedronGeometry(sc, 0), OM.rock, 5.4 + Math.cos(a) * 2.0, sc * 0.45, 2.2 + Math.sin(a) * 1.15, oddone);
    b.scale.y = 0.7;
  }
  // batu + semak tersebar, peti pakan + ember dekat pagar
  for (let i = 0; i < 26; i++) {
    const x = (r() - 0.5) * 36, z = 6 - r() * 26;
    if (Math.abs(x) < 3.4 && z > -6) continue;
    const sc = 0.2 + r() * 0.55;
    const b = add(new THREE.DodecahedronGeometry(sc, 0), i % 2 ? OM.rock : OM.canopy, x, sc * 0.45, z, oddone);
    b.scale.y = 0.72; b.rotation.y = r() * 3;
  }
  OB(1.05, 0.65, 0.8, OM.wood, 3.1, 0.32, -2.2);
  OB(0.85, 0.5, 0.65, OM.roof, 3.05, 0.9, -2.2);
  add(new THREE.CylinderGeometry(0.3, 0.24, 0.5, 12), OM.red, -3.2, 0.25, -1.8, oddone);
  // jalan tanah ke pondok
  for (let i = 0; i < 8; i++) {
    const st = noNd(add(new THREE.CircleGeometry(0.5 + r() * 0.35, 12), OM.groundLite,
      -0.8 - i * 0.62 + (r() - 0.5) * 0.4, 0.012, 3.6 - i * 1.35, oddone, { cast: false }));
    st.rotation.x = -Math.PI / 2; st.scale.y = 0.6;
  }
}
const oddoneLight = new THREE.PointLight('#ffd9a0', 0, 16, 2);
oddoneLight.position.set(OX, 2.8, 3.4); scene.add(oddoneLight);

// ---------- Lake Natron stage (x=450): danau soda merah Tanzania ----------
// Danau merah/oranye luas membujur menjauh, tepi garam putih retak di
// foreground, patung burung putih kaku BESAR di tepi (anchor frame 0,
// kontras putih vs merah), patung kecil lain di tepi, Ol Doinyo Lengai
// kerucut di latar, akasia kering, flamingo pink massal di air dangkal,
// uap/gelembung tipis di shallows. Patung TIDAK dianimasikan (kaku =
// kontras hidup vs mati); air/flamingo/uap bergerak.
// worldAt().natron {flamingo 0..1 fraksi kawanan tampak, steam 0..1,
// crust 0..1 lapisan sodium carbonate tumbuh di patung hero + debu garam}.
const TX = 450;
const natron = new THREE.Group(); natron.position.set(TX, 0, 0); world.add(natron);
const TM = {
  dry: toon({ color: '#c9a06a' }), dryLite: toon({ color: '#dcbc86' }),
  crust: toon({ color: '#f4ecd8' }), crustCream: toon({ color: '#e8d9b8' }),
  crustPink: toon({ color: '#f0d4c4' }), crack: toon({ color: '#8a6a4e' }),
  lakeDeep: new THREE.MeshBasicMaterial({ color: '#8e1f2a', fog: true }),
  lakeMid: new THREE.MeshBasicMaterial({ color: '#b82e2e', fog: true }),
  lakeShal: new THREE.MeshBasicMaterial({ color: '#d84a2e', fog: true }),
  lakeEdge: new THREE.MeshBasicMaterial({ color: '#e86a3a', transparent: true, opacity: 0.75, fog: true }),
  chalk: toon({ color: '#f6f0e2' }), chalkSh: toon({ color: '#ddd2bc' }),
  chalkGrey: toon({ color: '#c9bda6' }), eyeDark: toon({ color: '#3a2e26' }),
  trunk: toon({ color: '#6b4a34' }), deadWood: toon({ color: '#9a8874' }),
  canopyDry: toon({ color: '#8a8a52' }), canopyDry2: toon({ color: '#a89a5e' }),
  mount: toon({ color: '#7a6a5e' }), mountAsh: toon({ color: '#b8a894' }),
  hill: toon({ color: '#a87e56' }), hillFar: toon({ color: '#bc9668' }),
  rock: toon({ color: '#8a7a68' }),
  flam: toon({ color: '#f28bb4' }), flamDark: toon({ color: '#d84a7e' }),
  flamLeg: toon({ color: '#b83a5e' }), beak: toon({ color: '#f6eedd' }),
  steam: new THREE.MeshBasicMaterial({ color: '#fff4e6', transparent: true, opacity: 0, fog: true, depthWrite: false }),
  bubble: new THREE.MeshBasicMaterial({ color: '#ffe8d8', transparent: true, opacity: 0.85, fog: true }),
  dust: new THREE.MeshBasicMaterial({ color: '#fff8ea', transparent: true, opacity: 0, fog: true, depthWrite: false }),
};
const TB = (w,h,d,mat,x,y,z,parent=natron,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const natronGlints = [], natronFlamingos = [], natronSteam = [],
  natronBubbles = [], natronCrustBlobs = [], natronDust = [];
{ const r = P.rng(503);
  const g = add(new THREE.CircleGeometry(80, 40), TM.dry, 0, -0.04, -12, natron, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  for (let i = 0; i < 34; i++) { // bercak tanah kering tersebar di luar danau
    const sd = r() < 0.5 ? -1 : 1;
    const q = noNd(add(new THREE.CircleGeometry(1.2 + r() * 3, 16), TM.dryLite,
      sd * (9 + r() * 26), 0.005, 6 - r() * 40, natron, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.5 + r() * 0.4;
  }
  // danau merah bergradasi: jauh gelap -> tengah merah -> shallows oranye.
  // Tepi danau di z~2.4 (foreground = crust garam tempat cast/patung).
  const lakePlane = (w, d, mat, y, z) => {
    const m = noNd(add(new THREE.PlaneGeometry(w, d), mat, 0, y, z, natron, { cast: false }));
    m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
  };
  lakePlane(90, 40, TM.lakeDeep, 0.015, -38);
  lakePlane(72, 26, TM.lakeMid, 0.025, -17);
  lakePlane(56, 13, TM.lakeShal, 0.035, -4.2);
  lakePlane(48, 3.2, TM.lakeEdge, 0.045, 0.9);
  // glint permukaan: strip tipis berkilau, opacity/posisi dianimasikan (shimmer)
  for (let i = 0; i < 30; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: i % 3 ? '#ffd9a0' : '#fff0d8',
      transparent: true, opacity: 0.25, fog: true, depthWrite: false });
    const m = noNd(add(new THREE.PlaneGeometry(0.9 + r() * 2.2, 0.09), mat,
      (r() - 0.5) * 30, 0.06, 1.2 - r() * 26, natron, { cast: false }));
    m.rotation.x = -Math.PI / 2; m.rotation.z = (r() - 0.5) * 0.35;
    natronGlints.push({ m, mat, x0: m.position.x, ph: r() });
  }
  // tepi garam: apron crust foreground + lempeng poligon retak menyebar
  const apron = noNd(add(new THREE.PlaneGeometry(26, 7.5), TM.crustCream, 0, 0.02, 5.6, natron, { cast: false }));
  apron.rotation.x = -Math.PI / 2; apron.receiveShadow = true;
  for (let i = 0; i < 90; i++) {
    const shore = i < 58; // mayoritas di foreground/tepi, sisanya menyusur tepi danau
    const x = shore ? (r() - 0.5) * 22 : (r() < 0.5 ? -1 : 1) * (6.5 + r() * 9);
    const z = shore ? 2.6 + r() * 6.4 : 2.2 - r() * 24;
    const sc = 0.45 + r() * 1.15;
    const plate = noNd(add(new THREE.CircleGeometry(sc, 5 + Math.floor(r() * 3)),
      i % 4 === 0 ? TM.crustPink : (i % 2 ? TM.crust : TM.crustCream), x, 0.035 + r() * 0.02, z, natron, { cast: false }));
    plate.rotation.x = -Math.PI / 2; plate.rotation.z = r() * 3; plate.scale.y = 0.62 + r() * 0.35;
    plate.receiveShadow = true;
  }
  for (let i = 0; i < 42; i++) { // garis retak gelap di antara lempeng
    const cr = noNd(TB(0.7 + r() * 1.6, 0.025, 0.07, TM.crack,
      (r() - 0.5) * 20, 0.05, 2.8 + r() * 6, natron, { cast: false }));
    cr.rotation.y = r() * 3;
  }
  for (let i = 0; i < 26; i++) { // kristal garam kecil berkilau di tepi
    const c = add(new THREE.ConeGeometry(0.09 + r() * 0.1, 0.22 + r() * 0.3, 5),
      TM.crust, (r() - 0.5) * 18, 0.12, 2.7 + r() * 5.5, natron, { cast: false });
    c.rotation.z = (r() - 0.5) * 0.5;
  }
  // Ol Doinyo Lengai: kerucut vulkanik abu-abu cokelat + kawah + streak abu,
  // bukit kering membentang di horizon kanan/kiri.
  const lengai = add(new THREE.ConeGeometry(14, 15, 11), TM.mount, -15, 6.6, -52, natron, { cast: false });
  lengai.scale.z = 0.62;
  const crater = add(new THREE.TorusGeometry(2.6, 0.55, 8, 20), TM.mountAsh, -15, 13.9, -52, natron, { cast: false });
  crater.rotation.x = Math.PI / 2; crater.scale.z = 0.7;
  for (let i = 0; i < 6; i++) { // streak abu terang menuruni lereng
    const st = add(new THREE.ConeGeometry(1.1 + r() * 1.2, 8 + r() * 4, 6), TM.mountAsh,
      -15 + (r() - 0.5) * 11, 5.5 + r() * 3, -46.5 - r() * 2, natron, { cast: false });
    st.scale.z = 0.3; st.rotation.z = (r() - 0.5) * 0.55;
  }
  for (let i = 0; i < 7; i++) {
    const x = 2 + i * 9.5 + (r() - 0.5) * 3, h = 4 + r() * 3.6;
    const m = add(new THREE.ConeGeometry(8.5 + r() * 4, h, 9), i % 2 ? TM.hill : TM.hillFar,
      x, h / 2 - 0.8, -36 - r() * 9, natron, { cast: false });
    m.scale.z = 0.55;
  }
  for (let i = 0; i < 3; i++) { // bukit jauh kiri di belakang Lengai
    const h = 5 + r() * 3;
    const m = add(new THREE.ConeGeometry(10 + r() * 4, h, 9), TM.hillFar,
      -34 + i * 8, h / 2 - 0.8, -44 - r() * 8, natron, { cast: false });
    m.scale.z = 0.55;
  }
  // akasia kering sedikit: batang bercabang + payung kanopi tipis kekuningan
  const acaciaDry = (x, z, s, dead = false) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); natron.add(t);
    const trunk = add(new THREE.CylinderGeometry(0.14, 0.24, 2.5, 9), dead ? TM.deadWood : TM.trunk, 0, 1.25, 0, t);
    trunk.rotation.z = 0.12;
    for (const a of [-0.8, -0.3, 0.35, 0.85]) {
      const br = add(new THREE.CylinderGeometry(0.05, 0.1, 1.9, 8), dead ? TM.deadWood : TM.trunk,
        Math.sin(a) * 0.85, 2.95, Math.cos(a) * 0.28, t);
      br.rotation.z = -a * 0.95;
    }
    if (!dead) for (let i = 0; i < 4; i++) {
      const c = add(new THREE.SphereGeometry(1.15 + r() * 0.6, 11, 8),
        i % 2 ? TM.canopyDry : TM.canopyDry2, (r() - 0.5) * 2.4, 3.8 + r() * 0.3, (r() - 0.5) * 1.2, t, { cast: false });
      c.scale.y = 0.3;
    }
    return t;
  };
  acaciaDry(-8.6, -3.5, 1.05); acaciaDry(9.4, -6, 1.25); acaciaDry(-13, -13, 1.5);
  const deadTree = acaciaDry(5.6, 1.6, 0.92, true); // pohon mati kanan tepi: rumah patung kelelawar
  // ---- patung hewan chalky (kaku total, tanpa animasi) ----
  // Burung patung: badan elipsoid + sayap pipih + leher melengkung + paruh
  // panjang + ekor; hero=true menambah gumpalan crust yang bisa tumbuh.
  const statueBird = (x, z, s, rotY, hero = false) => {
    const b = new THREE.Group(); b.position.set(x, 0, z); b.rotation.y = rotY;
    b.scale.setScalar(s); natron.add(b);
    // tunggul/ranting tempat bertengger (gaya foto Brandt: spesimen di ranting)
    const stump = add(new THREE.CylinderGeometry(0.13, 0.2, 1.15, 9), TM.deadWood, 0, 0.57, 0, b);
    stump.rotation.z = 0.14;
    const branch = add(new THREE.CylinderGeometry(0.07, 0.1, 1.7, 8), TM.deadWood, 0.18, 1.18, 0, b);
    branch.rotation.z = Math.PI / 2 - 0.1;
    for (const sd of [-1, 1]) // kaki kurus kaku mencengkeram ranting
      add(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 7), TM.chalkGrey, sd * 0.16, 1.38, 0, b, { cast: false });
    const body = add(new THREE.SphereGeometry(0.62, 16, 12), TM.chalk, 0, 1.78, 0, b);
    body.scale.set(1.28, 0.92, 0.82); body.rotation.z = -0.16;
    const wing = add(new THREE.SphereGeometry(0.52, 14, 10), TM.chalkSh, -0.1, 1.82, 0.4, b, { cast: false });
    wing.scale.set(1.35, 0.78, 0.3); wing.rotation.z = -0.28; // sayap terlipat kaku
    for (let i = 0; i < 3; i++) { // alur bulu sayap
      const gr = TB(0.85 - i * 0.14, 0.035, 0.03, TM.chalkGrey, -0.14, 1.94 - i * 0.17, 0.56, b, { cast: false });
      gr.rotation.z = -0.28;
    }
    const tail = add(new THREE.ConeGeometry(0.3, 1.05, 8), TM.chalkSh, -0.92, 1.72, 0, b, { cast: false });
    tail.scale.z = 0.32; tail.rotation.z = Math.PI / 2 + 0.38; // ekor menjuntai kaku
    // leher S kaku: segmen bola menanjak ke kepala
    for (let i = 0; i < 4; i++) {
      const seg = add(new THREE.SphereGeometry(0.21 - i * 0.025, 12, 10), TM.chalk,
        0.62 + Math.sin(i * 0.85) * 0.14 + i * 0.1, 2.02 + i * 0.24, 0, b, { cast: false });
      seg.scale.y = 1.25;
    }
    const head = add(new THREE.SphereGeometry(0.3, 14, 11), TM.chalk, 1.12, 3.02, 0, b);
    head.scale.set(1.12, 0.94, 0.86);
    const beak = add(new THREE.ConeGeometry(0.13, 0.85, 9), TM.chalkGrey, 1.62, 2.9, 0, b, { cast: false });
    beak.rotation.z = -Math.PI / 2 - 0.22; beak.scale.z = 0.6; // paruh panjang menunduk
    add(new THREE.SphereGeometry(0.055, 8, 8), TM.eyeDark, 1.24, 3.1, 0.24, b, { cast: false }); // mata kosong
    if (hero) { // gumpalan sodium carbonate: skala tumbuh ikut worldAt crust
      const spots = [[-0.3, 2.18, 0.3, 0.3], [0.35, 2.05, 0.38, 0.24], [-0.72, 1.8, 0.34, 0.26],
        [0.78, 2.5, 0.16, 0.18], [1.12, 3.3, 0.1, 0.17], [-0.05, 1.42, 0.42, 0.22],
        [0.55, 1.6, 0.4, 0.2], [-1.05, 1.45, 0.1, 0.16]];
      for (const [bx, by, bz, bs] of spots) {
        const blob = add(new THREE.SphereGeometry(bs, 10, 8), TM.crust, bx, by, bz, b, { cast: false });
        blob.scale.set(1.25, 0.72, 0.8);
        natronCrustBlobs.push({ m: blob, base: blob.scale.clone() });
      }
      for (let i = 0; i < 5; i++) { // tetesan garam membeku di bawah ranting
        const drip = add(new THREE.ConeGeometry(0.07, 0.4 + r() * 0.3, 7), TM.crust,
          -0.55 + i * 0.34, 0.92, 0.06, b, { cast: false });
        drip.rotation.x = Math.PI;
        natronCrustBlobs.push({ m: drip, base: drip.scale.clone() });
      }
    }
    return b;
  };
  // ANCHOR frame 0: patung burung putih BESAR kiri-tengah tepi danau merah
  statueBird(-1.15, 2.35, 0.86, -0.32, true);
  // patung kecil lain di tepi (deretan shot statues): burung + flamingo kaku
  statueBird(3.4, 1.15, 0.52, 0.5);
  statueBird(-4.6, 0.7, 0.46, -0.15);
  statueBird(6.8, -0.6, 0.4, 0.9);
  statueBird(-7.2, -1.8, 0.42, 0.25);
  { // patung kelelawar tergantung kaku di pohon mati kanan
    const bat = new THREE.Group(); bat.position.set(5.15, 2.62, 1.75); bat.rotation.z = 0.15; natron.add(bat);
    const bd = add(new THREE.SphereGeometry(0.3, 12, 10), TM.chalk, 0, -0.42, 0, bat, { cast: false });
    bd.scale.set(0.82, 1.3, 0.7);
    add(new THREE.SphereGeometry(0.19, 11, 9), TM.chalk, 0, -0.92, 0, bat, { cast: false });
    for (const sd of [-1, 1]) {
      const ear = add(new THREE.ConeGeometry(0.09, 0.3, 7), TM.chalkSh, sd * 0.13, -1.18, 0, bat, { cast: false });
      ear.rotation.x = Math.PI;
      const wg = add(new THREE.ConeGeometry(0.34, 1.05, 7), TM.chalkSh, sd * 0.42, -0.5, 0, bat, { cast: false });
      wg.scale.z = 0.22; wg.rotation.z = sd * 0.5 + Math.PI; // sayap terlipat membungkus badan
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.34, 6), TM.chalkGrey, sd * 0.12, -0.05, 0, bat, { cast: false });
    }
  }
  // batu tepi tersebar
  for (let i = 0; i < 30; i++) {
    const sd = r() < 0.5 ? -1 : 1;
    const sc = 0.18 + r() * 0.42;
    const b = add(new THREE.DodecahedronGeometry(sc, 0), i % 2 ? TM.rock : TM.chalkGrey,
      sd * (3.2 + r() * 9), sc * 0.45, 3.4 - r() * 13, natron);
    b.scale.y = 0.68; b.rotation.y = r() * 3;
  }
  // ---- flamingo lesser massal di air dangkal (hidup: bobbing + sayap) ----
  const flamingo = (x, z, s, thr) => {
    const f = new THREE.Group(); f.position.set(x, 0, z);
    f.rotation.y = (r() - 0.5) * 1.5; f.scale.setScalar(s); natron.add(f);
    for (const sd of [-1, 1]) // kaki kurus pink di air dangkal
      add(new THREE.CylinderGeometry(0.03, 0.03, 0.95, 6), TM.flamLeg, sd * 0.13, 0.47, 0, f, { cast: false });
    const body = add(new THREE.SphereGeometry(0.46, 14, 11), TM.flam, 0, 1.12, 0, f, { cast: false });
    body.scale.set(1.3, 0.88, 0.8); body.rotation.z = -0.1;
    const wing = add(new THREE.SphereGeometry(0.4, 12, 9), TM.flamDark, -0.08, 1.2, 0.3, f, { cast: false });
    wing.scale.set(1.35, 0.72, 0.26); wing.rotation.z = -0.22;
    const tail = add(new THREE.ConeGeometry(0.2, 0.62, 8), TM.flamDark, -0.68, 1.22, 0, f, { cast: false });
    tail.scale.z = 0.4; tail.rotation.z = Math.PI / 2 + 0.3;
    const feed = r() < 0.42; // sebagian menunduk makan di air (perilaku asli)
    for (let i = 0; i < 4; i++) {
      const t = i / 3;
      const nx = feed ? 0.5 + Math.sin(t * 2.2) * 0.3 : 0.48 + Math.sin(t * 2.6) * 0.16;
      const ny = feed ? 1.3 - t * 0.95 : 1.32 + t * 0.78;
      const seg = add(new THREE.SphereGeometry(0.13 - i * 0.012, 10, 8), TM.flam, nx, ny, 0, f, { cast: false });
      seg.scale.y = 1.3;
    }
    const hx = feed ? 0.82 : 0.62, hy = feed ? 0.34 : 2.18;
    add(new THREE.SphereGeometry(0.17, 11, 9), TM.flam, hx, hy, 0, f, { cast: false });
    const bk = add(new THREE.ConeGeometry(0.08, 0.42, 8), TM.beak, hx + 0.24, hy - 0.1, 0, f, { cast: false });
    bk.rotation.z = -Math.PI / 2 - 0.65; bk.scale.z = 0.6; // paruh bengkok ke bawah
    natronFlamingos.push({ g: f, wing, y0: 0, ph: r(), thr });
  };
  for (let i = 0; i < 52; i++) {
    // kawanan rapat di shallows tengah, menyebar ke jauh; ambang thr acak
    // supaya fraksi tampak naik mulus ikut worldAt().natron.flamingo.
    const row = i / 52;
    const x = (r() - 0.5) * (11 + row * 17);
    const z = -2.6 - row * 15 - r() * 2.2;
    flamingo(x, z, 0.82 + r() * 0.4, r());
  }
  // uap tipis di shallows panas + gelembung permukaan dekat tepi
  for (let i = 0; i < 26; i++) {
    const mat = TM.steam.clone();
    const m = noNd(add(new THREE.SphereGeometry(1, 12, 10), mat, 0, 1, 0, natron, { cast: false }));
    m.scale.set(1.5, 0.5, 1.0); m.visible = false;
    natronSteam.push({ m, mat, x: (r() - 0.5) * 17, z: 0.8 - r() * 11, ph: r(), sp: 0.5 + r() * 0.7, sc: 0.5 + r() * 0.9 });
  }
  for (let i = 0; i < 30; i++) {
    const m = noNd(add(new THREE.SphereGeometry(0.11, 10, 8), TM.bubble,
      (r() - 0.5) * 15, 0.07, 1.4 - r() * 8.5, natron, { cast: false }));
    m.scale.y = 0.55;
    natronBubbles.push({ m, ph: r() });
  }
  // debu garam tertiup angin di tepi kering (shot statues)
  for (let i = 0; i < 36; i++) {
    const m = noNd(add(new THREE.BoxGeometry(0.55, 0.045, 0.045), TM.dust, 0, 0.3, 0, natron, { cast: false }));
    m.visible = false;
    natronDust.push({ m, z: 1.8 + r() * 5.5, y: 0.14 + r() * 0.85, ph: r(), sp: 0.55 + r() * 0.8 });
  }
}
const natronLight = new THREE.PointLight('#ffd9a0', 0, 16, 2);
natronLight.position.set(TX, 2.7, 3.4); scene.add(natronLight);

// ---------- Storm quiz stage (x=480): padang badai + termometer raksasa ----------
// Padang rumput prairie (pagar, silo, turbin angin, bukit jauh), awan
// badai gelap menggantung, matahari tetap menyala di kanan (mustahil =
// frame 0), termometer raksasa kiri-tengah (hero, tidak tertutup cast),
// petir zigzag menyambar batang penangkal di puncaknya, hujan streak,
// ring gelombang kejut guntur. worldAt().storm {bolt 0..1 intensitas
// kilat, mercury 0..1 kolom merah (0,35 = garis permukaan Matahari),
// rain 0..1, rings 0..1 ring kejut mengembang}.
const ZX = 480;
const storm = new THREE.Group(); storm.position.set(ZX, 0, 0); world.add(storm);
const ZM = {
  ground: toon({ color: '#5a7248' }), groundLite: toon({ color: '#6e8a54' }),
  groundDry: toon({ color: '#8a9a58' }), mud: toon({ color: '#5f6b3f' }),
  grass: toon({ color: '#4a7a3e' }), grassDry: toon({ color: '#a8a85e' }),
  fence: toon({ color: '#7a5c3e' }), fenceDark: toon({ color: '#5e4630' }),
  hill: toon({ color: '#4e6e52' }), hillFar: toon({ color: '#5e7e66' }),
  silo: toon({ color: '#b8c2cc' }), siloRoof: toon({ color: '#8a4a3a' }),
  barn: toon({ color: '#9c3a32' }), barnRoof: toon({ color: '#5e4630' }),
  turbine: toon({ color: '#e8ecf0' }), rock: toon({ color: '#7d8478' }),
  cloud: toon({ color: '#3a4658' }), cloudLite: toon({ color: '#4e5e72' }),
  cloudDark: toon({ color: '#2c3646' }),
  // papan krem lebih gelap + merkuri merah jenuh + kaca tipis: kolom
  // dulu terbaca pink pucat di stills (kaca 0,28 mencuci merahnya).
  board: toon({ color: '#e7d7b4' }), navy: toon({ color: '#1e3a6e' }),
  tick: toon({ color: '#2e3440' }),
  glass: new THREE.MeshBasicMaterial({ color: '#cfe8f2', transparent: true, opacity: 0.12, fog: true, depthWrite: false }),
  mercury: new THREE.MeshBasicMaterial({ color: '#e1061f', fog: true }),
  sunBand: new THREE.MeshBasicMaterial({ color: '#ffd76a', fog: true }),
  sunDisc: new THREE.MeshBasicMaterial({ color: '#ffd76a', fog: true }),
  sunCore: new THREE.MeshBasicMaterial({ color: '#fff3c4', fog: true }),
  sunRay: new THREE.MeshBasicMaterial({ color: '#f2a83a', transparent: true, opacity: 0.9, fog: true }),
  boltCore: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.95, fog: false, depthWrite: false }),
  boltGlow: new THREE.MeshBasicMaterial({ color: '#ffdf5e', transparent: true, opacity: 0.5, fog: false, depthWrite: false }),
  rain: new THREE.MeshBasicMaterial({ color: '#bcd8ee', transparent: true, opacity: 0.4, fog: true, depthWrite: false }),
  ring: new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0, fog: true, depthWrite: false }),
  puddle: new THREE.MeshBasicMaterial({ color: '#8fb2cc', transparent: true, opacity: 0.5, fog: true }),
};
const ZB = (w,h,d,mat,x,y,z,parent=storm,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const stormRain = [], stormRings = [], stormRotors = [], stormClouds = [];
let stormMercury = null, stormMercuryCap = null, stormBolt = null, stormSunRays = null;
{ const r = P.rng(601);
  const g = add(new THREE.CircleGeometry(85, 40), ZM.ground, 0, -0.04, -14, storm, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  for (let i = 0; i < 46; i++) { // bercak padang tersebar di SELURUH plain
    const q = noNd(add(new THREE.CircleGeometry(1.1 + r() * 3.2, 16),
      i % 3 ? ZM.groundLite : ZM.groundDry,
      (r() - 0.5) * 58, 0.005, 7 - r() * 46, storm, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.5 + r() * 0.4;
  }
  // apron tanah basah hijau-cokelat hanya di sekitar hero (dulu bidang
  // lumpur cokelat 26x7,5 menelan sepertiga bawah frame). Foreground
  // dekat kamera = padang rumput berbercak + genangan + rumpun kecil.
  const apron = noNd(add(new THREE.PlaneGeometry(24, 4.6), ZM.mud, 0, 0.02, 3.9, storm, { cast: false }));
  apron.rotation.x = -Math.PI / 2; apron.receiveShadow = true;
  for (let i = 0; i < 30; i++) { // bercak prairie foreground, tersebar penuh
    const q = noNd(add(new THREE.CircleGeometry(0.7 + r() * 1.5, 16),
      i % 4 === 0 ? ZM.mud : (i % 3 ? ZM.groundLite : ZM.groundDry),
      (r() - 0.5) * 23, 0.012 + (i % 5) * 0.002, 8.6 - r() * 12, storm, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.45 + r() * 0.35;
  }
  for (let i = 0; i < 14; i++) { // genangan hujan foreground, lebih kecil
    const p = noNd(add(new THREE.CircleGeometry(0.45 + r() * 0.65, 20), ZM.puddle,
      (r() - 0.5) * 20, 0.035, 2.2 + r() * 6.0, storm, { cast: false }));
    p.rotation.x = -Math.PI / 2; p.scale.y = 0.55; p.renderOrder = 1;
  }
  // rumpun rumput tersebar logis di seluruh plain (bukan mengelompok);
  // dekat kamera jauh lebih kecil supaya tidak jadi piramida raksasa.
  for (let i = 0; i < 230; i++) {
    let x = (r() - 0.5) * 46, z = 8 - r() * 35;
    if (Math.abs(x + 1) < 1.4 && z > -0.5 && z < 3.4) x += 2.6; // jangan tutupi termometer
    const near = z > 2.5 ? 0.45 : 1;
    const h = (0.24 + r() * 0.32) * near;
    const t = add(new THREE.ConeGeometry((0.1 + r() * 0.1) * (z > 2.5 ? 0.6 : 1), h, 5),
      i % 3 ? ZM.grass : ZM.grassDry, x, h / 2, z, storm, { cast: false });
    t.scale.z = 0.7;
    t.rotation.z = (r() - 0.5) * 0.55; t.rotation.x = (r() - 0.5) * 0.25;
  }
  for (let i = 0; i < 26; i++) { // batu kecil tersebar, kecil dekat kamera
    const z = 6 - r() * 24;
    const sc = (0.14 + r() * 0.34) * (z > 3 ? 0.55 : 1);
    const b = add(new THREE.DodecahedronGeometry(sc, 0), ZM.rock,
      (r() - 0.5) * 30, sc * 0.45, z, storm);
    b.scale.y = 0.68; b.rotation.y = r() * 3;
  }
  // pagar prairie membentang di belakang hero + segmen diagonal kanan
  for (let x = -14.3; x <= 14.3; x += 2.2)
    ZB(0.15, 1.18, 0.15, ZM.fenceDark, x, 0.59, -4.6, storm, { cast: false });
  for (const y of [0.58, 0.98]) ZB(29.4, 0.1, 0.07, ZM.fence, 0, y, -4.6, storm, { cast: false });
  for (let i = 0; i < 6; i++) {
    const x = 14.3 + i * 1.55, z = -4.6 - i * 1.35;
    ZB(0.15, 1.18, 0.15, ZM.fenceDark, x, 0.59, z, storm, { cast: false });
    if (i < 5) for (const y of [0.58, 0.98]) {
      const rail = ZB(2.1, 0.1, 0.07, ZM.fence, x + 0.78, y, z - 0.68, storm, { cast: false });
      rail.rotation.y = Math.atan2(1.35, 1.55);
    }
  }
  // bukit jauh membentang horizon
  for (let i = 0; i < 8; i++) {
    const x = -30 + i * 8.6 + (r() - 0.5) * 3, h = 4.5 + r() * 4;
    const m = add(new THREE.ConeGeometry(9 + r() * 4.5, h, 9),
      i % 2 ? ZM.hill : ZM.hillFar, x, h / 2 - 0.9, -36 - r() * 9, storm, { cast: false });
    m.scale.z = 0.55;
  }
  // silo biji-bijian kiri-belakang + gudang merah kanan-belakang
  { const silo = new THREE.Group(); silo.position.set(-11.5, 0, -16); storm.add(silo);
    add(new THREE.CylinderGeometry(1.65, 1.65, 6.6, 16), ZM.silo, 0, 3.3, 0, silo, { cast: false });
    add(new THREE.ConeGeometry(1.95, 1.5, 16), ZM.siloRoof, 0, 7.35, 0, silo, { cast: false });
    for (const y of [1.7, 3.4, 5.1]) {
      const band = add(new THREE.TorusGeometry(1.67, 0.05, 6, 28), ZM.fenceDark, 0, y, 0, silo, { cast: false });
      band.rotation.x = Math.PI / 2;
    }
    ZB(0.7, 1.4, 0.1, ZM.fenceDark, 0, 0.7, 1.66, silo, { cast: false });
  }
  { const barn = new THREE.Group(); barn.position.set(11, 0, -14.5); barn.rotation.y = -0.3; storm.add(barn);
    ZB(4.6, 2.7, 3.4, ZM.barn, 0, 1.35, 0, barn, { cast: false });
    const sh = new THREE.Shape(); sh.moveTo(-2.0, 0); sh.lineTo(2.0, 0); sh.lineTo(0, 1.5); sh.closePath();
    const rg = new THREE.ExtrudeGeometry(sh, { depth: 5.0, bevelEnabled: false }); rg.translate(0, 0, -2.5);
    const roof = add(rg, ZM.barnRoof, 0, 2.7, 0, barn, { cast: false }); roof.rotation.y = Math.PI / 2;
    ZB(1.3, 1.8, 0.1, ZM.board, -0.9, 0.9, 1.72, barn, { cast: false });
    ZB(0.85, 0.85, 0.1, ZM.board, 1.1, 1.8, 1.72, barn, { cast: false });
  }
  // turbin angin jauh (rotor berputar pelan di worldState)
  const turbine = (x, z, s) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); storm.add(t);
    add(new THREE.CylinderGeometry(0.14, 0.3, 7.2, 10), ZM.turbine, 0, 3.6, 0, t, { cast: false });
    ZB(0.5, 0.5, 1.3, ZM.turbine, 0, 7.25, -0.3, t, { cast: false });
    const rotor = new THREE.Group(); rotor.position.set(0, 7.25, 0.45); t.add(rotor);
    add(new THREE.SphereGeometry(0.3, 10, 8), ZM.turbine, 0, 0, 0, rotor, { cast: false });
    for (let i = 0; i < 3; i++) {
      const blade = ZB(0.34, 3.1, 0.07, ZM.turbine, 0, 1.65, 0, rotor, { cast: false });
      const holder = new THREE.Group(); holder.rotation.z = i * Math.PI * 2 / 3;
      rotor.add(holder); holder.add(blade); blade.position.set(0, 1.65, 0);
    }
    stormRotors.push({ g: rotor, ph: r() * 6 });
  };
  turbine(-17, -25, 1.15); turbine(15.5, -28, 1.3); turbine(21.5, -19, 0.9);
  // matahari mustahil: cakram + sinar di kanan-belakang, tetap menyala
  // walau awan badai menggantung (pertanyaan frame 0).
  { const sunG = new THREE.Group(); sunG.position.set(7.6, 6.6, -21); storm.add(sunG);
    const rays = new THREE.Group(); sunG.add(rays); stormSunRays = rays;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      const ray = noNd(add(new THREE.ConeGeometry(0.42, 1.9, 6), ZM.sunRay,
        Math.cos(a) * 2.85, Math.sin(a) * 2.85, 0, rays, { cast: false }));
      ray.rotation.z = a - Math.PI / 2;
    }
    noNd(add(new THREE.CircleGeometry(2.0, 32), ZM.sunDisc, 0, 0, 0.05, sunG, { cast: false }));
    noNd(add(new THREE.CircleGeometry(1.5, 32), ZM.sunCore, 0, 0, 0.1, sunG, { cast: false }));
  }
  // massa awan badai: bola pipih bergerombol di atas (hindari matahari)
  const cloudMass = (x, y, z, s) => {
    const c = new THREE.Group(); c.position.set(x, y, z); storm.add(c);
    for (let i = 0; i < 6; i++) {
      const m = add(new THREE.SphereGeometry((1.5 + r() * 1.7) * s, 12, 10),
        i % 3 === 0 ? ZM.cloudDark : (i % 2 ? ZM.cloud : ZM.cloudLite),
        (r() - 0.5) * 6.4 * s, (r() - 0.5) * 1.1 * s, (r() - 0.5) * 2.2 * s, c, { cast: false });
      m.scale.y = 0.38;
    }
    stormClouds.push({ g: c, x0: x, ph: r() * 6 });
    return c;
  };
  cloudMass(-3.2, 9.3, -5, 1.25);           // awan sumber petir di atas hero
  cloudMass(-12, 10.2, -16, 1.6); cloudMass(1, 11, -20, 1.8);
  cloudMass(15, 10.6, -17, 1.5); cloudMass(-20, 9.6, -12, 1.3);
  cloudMass(9, 12, -27, 2.0); cloudMass(-9, 12.4, -28, 2.1);
  // ---- TERMOMETER RAKSASA hero kiri-tengah (x=-1, z=1,6) ----
  { const th = new THREE.Group(); th.position.set(-1.0, 0, 1.6); storm.add(th);
    ZB(2.1, 0.28, 1.35, ZM.navy, 0, 0.14, 0, th);                       // alas
    add(new THREE.CylinderGeometry(0.88, 1.0, 0.4, 18), ZM.navy, 0, 0.46, 0, th);
    ZB(1.0, 5.0, 0.14, ZM.board, 0, 3.0, -0.34, th);                     // papan skala
    ZB(1.12, 0.22, 0.2, ZM.navy, 0, 5.55, -0.34, th);                    // mahkota papan
    for (let i = 0; i <= 10; i++) {                                      // garis skala
      const y = 1.05 + i * 0.42, major = i % 5 === 0;
      ZB(major ? 0.42 : 0.26, 0.055, 0.05, ZM.tick, 0.34, y, -0.25, th, { cast: false });
    }
    const bulb = add(new THREE.SphereGeometry(0.64, 18, 14), ZM.mercury, 0, 0.88, 0, th);
    bulb.scale.y = 0.92;
    const mercGeo = new THREE.CylinderGeometry(0.23, 0.23, 1, 14); mercGeo.translate(0, 0.5, 0);
    stormMercury = add(mercGeo, ZM.mercury, 0, 0.88, 0, th, { cast: false });
    stormMercuryCap = add(new THREE.SphereGeometry(0.24, 12, 10), ZM.mercury, 0, 3.2, 0, th, { cast: false });
    const glass = noNd(add(new THREE.CylinderGeometry(0.35, 0.35, 4.45, 18), ZM.glass, 0, 3.1, 0, th, { cast: false }));
    glass.renderOrder = 3;
    const glassBulb = noNd(add(new THREE.SphereGeometry(0.72, 18, 14), ZM.glass, 0, 0.88, 0, th, { cast: false }));
    glassBulb.scale.y = 0.92; glassBulb.renderOrder = 3;
    // garis permukaan Matahari di 0,35: pita kuning + pelat matahari kecil
    const bandY = 0.88 + 0.35 * 4.2;
    const band = add(new THREE.TorusGeometry(0.44, 0.075, 8, 24), ZM.sunBand, 0, bandY, 0, th, { cast: false });
    band.rotation.x = Math.PI / 2;
    ZB(1.04, 0.15, 0.06, ZM.sunBand, 0, bandY, -0.24, th, { cast: false });
    ZB(0.85, 0.46, 0.08, ZM.board, -0.92, bandY, 0, th, { cast: false });
    add(new THREE.SphereGeometry(0.17, 12, 10), ZM.sunDisc, -0.92, bandY, 0.08, th, { cast: false });
    add(new THREE.SphereGeometry(0.38, 14, 11), ZM.navy, 0, 5.42, 0, th); // tutup tabung
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8), ZM.tick, 0, 5.95, 0, th, { cast: false });
    add(new THREE.SphereGeometry(0.11, 10, 8), ZM.sunBand, 0, 6.4, 0, th, { cast: false }); // ujung penangkal
  }
  // ---- petir zigzag: awan -> ujung penangkal termometer + cabang ----
  // Revisi stills 24 Des: jalur lama miring lebar + segmen tebal terbaca
  // bingkai berlian emas. Sekarang nyaris vertikal di atas batang (x=-1),
  // 5 tekukan sudut lancip, inti putih tipis + glow kuning tipis, cabang
  // lebih tipis/pendek — terbaca petir menyambar di frame 0 ukuran HP.
  { stormBolt = new THREE.Group(); storm.add(stormBolt);
    const seg = (a, b, rad, mat) => {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const len = va.distanceTo(vb);
      const m = noNd(add(new THREE.CylinderGeometry(rad, rad * 0.8, len, 7), mat, 0, 0, 0, stormBolt, { cast: false }));
      m.position.copy(va).add(vb).multiplyScalar(0.5);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      m.renderOrder = 5; return m;
    };
    const joint = (a, rad, mat) => {
      const m = noNd(add(new THREE.SphereGeometry(rad, 8, 6), mat, a[0], a[1], a[2], stormBolt, { cast: false }));
      m.renderOrder = 5; return m;
    };
    const main = [[-1.45, 8.8, 0.9], [-0.72, 7.95, 1.1], [-1.28, 7.3, 1.3],
      [-0.7, 6.78, 1.45], [-1.12, 6.52, 1.55], [-1.0, 6.42, 1.6]];
    const branch = [[-0.72, 7.95, 1.1], [-0.18, 7.25, 0.95], [-0.48, 6.6, 0.85]];
    const branch2 = [[-1.28, 7.3, 1.3], [-1.92, 6.72, 1.05], [-1.68, 6.08, 0.95]];
    for (const pts of [main, branch, branch2]) {
      const glowR = pts === main ? 0.11 : 0.06, coreR = pts === main ? 0.05 : 0.028;
      for (let i = 0; i < pts.length - 1; i++) {
        seg(pts[i], pts[i + 1], glowR, ZM.boltGlow);
        seg(pts[i], pts[i + 1], coreR, ZM.boltCore);
        if (i > 0) { joint(pts[i], glowR, ZM.boltGlow); joint(pts[i], coreR, ZM.boltCore); }
      }
    }
    // kilau titik sambaran di ujung penangkal
    joint([-1.0, 6.42, 1.6], 0.17, ZM.boltGlow);
    joint([-1.0, 6.42, 1.6], 0.09, ZM.boltCore);
  }
  // streak hujan jatuh (opacity + posisi di worldState)
  for (let i = 0; i < 120; i++) {
    const m = noNd(add(new THREE.BoxGeometry(0.035, 0.58, 0.035), ZM.rain, 0, 4, 0, storm, { cast: false }));
    m.rotation.z = 0.18; m.renderOrder = 4;
    stormRain.push({ m, x: (r() - 0.5) * 27, z: -7 + r() * 14, ph: r() });
  }
  // ring gelombang kejut guntur: di tanah + menghadap kamera di hero
  for (let i = 0; i < 3; i++) {
    const mat = ZM.ring.clone();
    const m = noNd(add(new THREE.TorusGeometry(1, 0.055, 8, 40), mat, -1.0, 0.22, 1.6, storm, { cast: false }));
    m.rotation.x = Math.PI / 2; m.visible = false; m.renderOrder = 4;
    stormRings.push({ m, mat, flat: true, off: i / 3 });
  }
  for (let i = 0; i < 2; i++) {
    const mat = ZM.ring.clone();
    const m = noNd(add(new THREE.TorusGeometry(1, 0.05, 8, 40), mat, -1.0, 3.1, 2.0, storm, { cast: false }));
    m.visible = false; m.renderOrder = 4;
    stormRings.push({ m, mat, flat: false, off: i / 2 });
  }
}
const stormLight = new THREE.PointLight('#cfe0ff', 0, 30, 2);
stormLight.position.set(ZX - 1, 5.5, 4.5); scene.add(stormLight);

// ---------- Upward waterfall stage (x=510): Kinder Downfall, Peak District ----------
// Plateau peat moorland (heather ungu, rumput cokelat, gritstone boulders)
// di y=4,2, sungai kecil mengalir ke tepi tebing gritstone berlapis, muka
// tebing turun ke lantai lembah y=0 tempat cast berdiri kecil. Hero =
// kolom air: aliran jatuh dari tepi lalu tetesan/semburan terdorong balik
// NAIK melewati tepi oleh updraft (reverse waterfall, angin >75 km/jam).
// worldAt().falls {flow 0..1 volume air (musim panas ~0,15 trickle),
// wind 0..1 updraft (0 = jatuh normal ke kolam, 1 = naik penuh),
// spray 0..1 awan semburan di atas plateau, arrows 0..1 panah updraft,
// cloud 0..1 awan badai abu}.
const FX_ = 510;
const falls = new THREE.Group(); falls.position.set(FX_, 0, 0); world.add(falls);
const FM = {
  peat: toon({ color: '#5e4a33' }), peatDark: toon({ color: '#4a3826' }),
  moor: toon({ color: '#6e6b3e' }), moorLite: toon({ color: '#8a854e' }),
  moorDry: toon({ color: '#a3905a' }), grass: toon({ color: '#5c7a3e' }),
  heather: toon({ color: '#8e4a9e' }), heatherLite: toon({ color: '#b06ab8' }),
  heatherDark: toon({ color: '#6e357e' }),
  grit: toon({ color: '#7d7468' }), gritDark: toon({ color: '#5c5348' }),
  gritLite: toon({ color: '#998c7a' }), gritWarm: toon({ color: '#8a7057' }),
  valley: toon({ color: '#66703f' }), valleyLite: toon({ color: '#7d8a4e' }),
  hill: toon({ color: '#4e6046' }), hillFar: toon({ color: '#64755c' }),
  rock: toon({ color: '#7d7466' }),
  river: new THREE.MeshBasicMaterial({ color: '#3e7ca8', fog: true }),
  riverFoam: new THREE.MeshBasicMaterial({ color: '#e8f4fa', transparent: true, opacity: 0.85, fog: true }),
  sheet: new THREE.MeshBasicMaterial({ color: '#cfe8f4', transparent: true, opacity: 0.55, fog: true, depthWrite: false, side: THREE.DoubleSide }),
  drop: new THREE.MeshBasicMaterial({ color: '#eaf6fc', transparent: true, opacity: 0.95, fog: true }),
  dropBlue: new THREE.MeshBasicMaterial({ color: '#a8d4ec', transparent: true, opacity: 0.9, fog: true }),
  spray: new THREE.MeshBasicMaterial({ color: '#f2f8fc', transparent: true, opacity: 0.5, fog: true, depthWrite: false }),
  pool: new THREE.MeshBasicMaterial({ color: '#2e6a94', fog: true }),
  poolFoam: new THREE.MeshBasicMaterial({ color: '#eef8fc', transparent: true, opacity: 0.8, fog: true, depthWrite: false }),
  arrow: new THREE.MeshBasicMaterial({ color: '#7fe0f2', transparent: true, opacity: 0, fog: true, depthWrite: false }),
  arrowHead: new THREE.MeshBasicMaterial({ color: '#ffd76a', transparent: true, opacity: 0, fog: true, depthWrite: false }),
  streak: new THREE.MeshBasicMaterial({ color: '#dff2fa', transparent: true, opacity: 0, fog: true, depthWrite: false }),
  cloud: new THREE.MeshBasicMaterial({ color: '#7d8ca0', fog: true }), cloudLite: new THREE.MeshBasicMaterial({ color: '#97a6ba', fog: true }),
  cloudDark: new THREE.MeshBasicMaterial({ color: '#66758c', fog: true }),
  fence: toon({ color: '#6e5638' }), path: toon({ color: '#8a7350' }),
};
const FB = (w,h,d,mat,x,y,z,parent=falls,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
const fallsDrops = [], fallsSpray = [], fallsTufts = [], fallsClouds = [],
  fallsStreaks = [], fallsFoam = [];
let fallsSheet = null, fallsSheet2 = null, fallsRiver = null, fallsPoolFoam = null;
const EDGE_Y = 4.2, EDGE_Z = -2.0; // tepi tebing tempat air jatuh
{ const r = P.rng(701);
  // lantai lembah foreground (cast berdiri di sini, skala kecil vs tebing)
  const g = add(new THREE.CircleGeometry(80, 40), FM.valley, 0, -0.04, 2, falls, { cast: false });
  g.rotation.x = -Math.PI / 2; g.receiveShadow = true;
  for (let i = 0; i < 40; i++) { // bercak lembah tersebar penuh
    const q = noNd(add(new THREE.CircleGeometry(0.9 + r() * 2.6, 16),
      i % 3 ? FM.valleyLite : FM.moorDry, (r() - 0.5) * 46, 0.005, 9 - r() * 12, falls, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.5 + r() * 0.4;
  }
  // plateau peat: blok besar, permukaan moorland di y=4,2, muka di z=-2
  const plateauBlock = FB(56, EDGE_Y, 30, FM.peatDark, 0, EDGE_Y / 2, EDGE_Z - 15, falls, { cast: false });
  plateauBlock.userData.ndSkip = true; plateauBlock.receiveShadow = false; // grazing top = ink hitam tanpa ini
  const top = noNd(add(new THREE.PlaneGeometry(56, 30), new THREE.MeshBasicMaterial({ color: '#6e6b3e', fog: true }), 0, EDGE_Y + 0.01, EDGE_Z - 15, falls, { cast: false }));
  top.rotation.x = -Math.PI / 2; top.receiveShadow = false;
  for (let i = 0; i < 60; i++) { // bercak peat/rumput kering di plateau
    const q = noNd(add(new THREE.CircleGeometry(0.8 + r() * 2.8, 16),
      [FM.peat, FM.moorLite, FM.moorDry, FM.peatDark][i % 4].clone(),
      (r() - 0.5) * 48, EDGE_Y + 0.02 + (i % 5) * 0.002, EDGE_Z - 0.6 - r() * 24, falls, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.5 + r() * 0.4; q.receiveShadow = false;
  }
  // muka tebing gritstone berlapis (strata): pita horizontal beda warna +
  // blok-blok menonjol acak supaya tidak terbaca tembok rata
  const strata = [FM.grit, FM.gritDark, FM.gritLite, FM.gritWarm, FM.grit, FM.gritDark];
  strata.forEach((mat, i) => {
    FB(56, EDGE_Y / strata.length + 0.06, 0.5, mat, 0, EDGE_Y - (i + 0.5) * EDGE_Y / strata.length,
      EDGE_Z + 0.1 + (i % 2) * 0.14, falls, { cast: false });
  });
  for (let i = 0; i < 78; i++) { // blok gritstone menonjol di muka tebing
    const w = 0.65 + r() * 1.5, h = 0.32 + r() * 0.45;
    const b = FB(w, h, 0.35 + r() * 0.4, [FM.grit, FM.gritLite, FM.gritWarm, FM.gritDark][i % 4],
      (r() - 0.5) * 40, 0.35 + r() * (EDGE_Y - 0.6), EDGE_Z + 0.35 + r() * 0.3, falls);
    b.rotation.z = (r() - 0.5) * 0.08;
    if (Math.abs(b.position.x) < 1.6) b.position.x += Math.sign(b.position.x || 1) * 2.2; // jangan tutup air
  }
  // bibir tepi: batu-batu gritstone di sepanjang edge (anchor garis tepi)
  for (let i = 0; i < 30; i++) {
    const x = -15 + i * 1.05 + (r() - 0.5) * 0.4;
    if (Math.abs(x) < 1.3) continue; // celah air terjun
    const s = add(new THREE.DodecahedronGeometry(0.32 + r() * 0.34, 0),
      i % 3 ? FM.grit : FM.gritLite, x, EDGE_Y + 0.14, EDGE_Z + 0.25 + (r() - 0.5) * 0.5, falls);
    s.scale.y = 0.62; s.rotation.set(r() * 3, r() * 3, r() * 3);
  }
  // sungai River Kinder di plateau menuju tepi + busa aliran
  fallsRiver = FB(1.25, 0.07, 17, FM.river, 0, EDGE_Y + 0.05, EDGE_Z - 8.2, falls, { cast: false });
  fallsRiver.userData.ndSkip = true; fallsRiver.receiveShadow = false;
  for (let i = 0; i < 14; i++) {
    const f = noNd(add(new THREE.PlaneGeometry(0.5 + r() * 0.8, 0.32), FM.riverFoam,
      (r() - 0.5) * 1.1, EDGE_Y + 0.1, EDGE_Z - 0.5 - i * 1.15, falls, { cast: false }));
    f.rotation.x = -Math.PI / 2; f.renderOrder = 1;
    fallsFoam.push({ m: f, z0: EDGE_Z - 0.5 - i * 1.15, ph: r() });
  }
  // lembaran air jatuh dari tepi (skala/opacity ikut flow+wind)
  fallsSheet = noNd(add(new THREE.PlaneGeometry(1.15, EDGE_Y - 0.7), FM.sheet,
    0, EDGE_Y - (EDGE_Y - 0.7) / 2, EDGE_Z + 0.42, falls, { cast: false }));
  fallsSheet.renderOrder = 3;
  fallsSheet2 = noNd(add(new THREE.PlaneGeometry(0.8, EDGE_Y - 0.5),
    FM.sheet.clone(), 0, EDGE_Y - (EDGE_Y - 0.5) / 2, EDGE_Z + 0.55, falls, { cast: false }));
  fallsSheet2.renderOrder = 3;
  // kolam di kaki tebing + cincin busa
  const pool = add(new THREE.CircleGeometry(1.85, 26), FM.pool, 0, 0.03, EDGE_Z + 1.7, falls, { cast: false });
  pool.rotation.x = -Math.PI / 2; pool.scale.set(1.25, 0.62, 1); pool.receiveShadow = true;
  fallsPoolFoam = noNd(add(new THREE.TorusGeometry(0.95, 0.09, 8, 30), FM.poolFoam,
    0, 0.07, EDGE_Z + 1.15, falls, { cast: false }));
  fallsPoolFoam.rotation.x = Math.PI / 2; fallsPoolFoam.scale.set(1.3, 0.62, 0.5);
  fallsPoolFoam.renderOrder = 1;
  // aliran keluar kolam menuju kamera (sungai lembah)
  FB(0.85, 0.05, 9, FM.river, 0.7, 0.025, EDGE_Z + 6.2, falls, { cast: false }).rotation.y = 0.1;
  // heather ungu: rumpun bola pipih tersebar plateau + lembah (ciri Peak
  // District); tuft rumput kerucut miring ikut angin (fallsTufts)
  const heatherAt = (x, y, z, s) => {
    const g = new THREE.Group(); g.position.set(x, y, z); falls.add(g);
    for (let k = 0; k < 4; k++) {
      const b = add(new THREE.SphereGeometry(0.3 + r() * 0.22, 9, 7),
        [FM.heather, FM.heatherLite, FM.heatherDark][(k + i0) % 3],
        (r() - 0.5) * 0.55, 0.16 + r() * 0.12, (r() - 0.5) * 0.55, g, { cast: false });
      b.scale.y = 0.62;
    }
    g.scale.setScalar(s); return g;
  };
  let i0 = 0;
  for (i0 = 0; i0 < 64; i0++) { // plateau: hindari sungai tengah
    let x = (r() - 0.5) * 40; if (Math.abs(x) < 1.8) x += Math.sign(x || 1) * 2.6;
    heatherAt(x, EDGE_Y + 0.02, EDGE_Z - 0.8 - r() * 20, 0.55 + r() * 0.65);
  }
  for (i0 = 0; i0 < 30; i0++) { // lembah foreground
    let x = (r() - 0.5) * 30; if (Math.abs(x) < 2.4) x += Math.sign(x || 1) * 3;
    heatherAt(x, 0, 6.5 - r() * 8, 0.5 + r() * 0.6);
  }
  for (const hx of [-5.6, -3.9, -2.5, 2.5, 3.9, 5.6]) heatherAt(hx, EDGE_Y + 0.02, EDGE_Z - 0.75, 0.75);
  heatherAt(-3.4, 0, 5.2, 0.8); heatherAt(3.6, 0, 5.6, 0.7);
  for (let i = 0; i < 90; i++) { // tuft rumput: plateau + lembah, miring angin
    const onTop = i < 58;
    let x = (r() - 0.5) * (onTop ? 38 : 28);
    if (onTop && Math.abs(x) < 1.5) x += Math.sign(x || 1) * 2.2;
    const t = add(new THREE.ConeGeometry(0.1 + r() * 0.07, 0.3 + r() * 0.22, 6),
      i % 3 ? FM.grass : FM.moorDry, x, (onTop ? EDGE_Y : 0) + 0.2,
      onTop ? EDGE_Z - 0.7 - r() * 18 : 6.8 - r() * 8.5, falls, { cast: false });
    fallsTufts.push({ m: t, ph: r() * 6.28, onTop });
  }
  // boulders gritstone tersebar plateau + kaki tebing (skala manusia)
  for (let i = 0; i < 26; i++) {
    const onTop = i < 15;
    let x = (r() - 0.5) * 36; if (Math.abs(x) < 2) x += Math.sign(x || 1) * 3;
    const s = add(new THREE.DodecahedronGeometry(0.45 + r() * 0.85, 0),
      i % 3 ? FM.grit : FM.rock, x, (onTop ? EDGE_Y : 0) + 0.3,
      onTop ? EDGE_Z - 1 - r() * 16 : EDGE_Z + 1.2 + r() * 5, falls);
    s.scale.y = 0.72; s.rotation.set(r() * 3, r() * 3, r() * 3);
  }
  // pagar kayu + jalur pendaki di lembah (konteks Peak District, bukan kosong)
  for (let i = 0; i < 6; i++) {
    const x = -9.5 + i * 1.35;
    FB(0.09, 0.95, 0.09, FM.fence, x, 0.48, 3.6, falls);
    if (i < 5) { const rail = FB(1.4, 0.07, 0.05, FM.fence, x + 0.67, 0.78, 3.6, falls, { cast: false });
      const rail2 = FB(1.4, 0.07, 0.05, FM.fence, x + 0.67, 0.42, 3.6, falls, { cast: false }); }
  }
  const path = FB(1.5, 0.04, 11, FM.path, -4.6, 0.02, 2.2, falls, { cast: false });
  path.rotation.y = 0.32;
  // bukit moor jauh berlapis di belakang plateau + samping
  for (let i = 0; i < 10; i++) {
    const x = -52 + i * 11.5 + (r() - 0.5) * 4, h = 9 + r() * 7;
    const m = add(new THREE.ConeGeometry(11 + r() * 6, h, 8), i % 2 ? FM.hill : FM.hillFar,
      x, h / 2 - 1.5, -46 - r() * 16, falls, { cast: false });
    m.scale.z = 0.6;
  }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const h = 6 + r() * 5;
    const m = add(new THREE.ConeGeometry(8 + r() * 4, h, 8), i % 2 ? FM.hillFar : FM.hill,
      s * (26 + i * 6), h / 2 - 1.2, -8 - i * 9, falls, { cast: false });
    m.scale.z = 0.65;
  }
  // awan badai abu menggantung (opacity/skala ikut cloud; musim panas hilang)
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    g.position.set(-20 + i * 5 + (r() - 0.5) * 3, 13.4 + r() * 2.6, -18 - r() * 12);
    for (let k = 0; k < 5; k++) {
      const b = add(new THREE.SphereGeometry(1.6 + r() * 1.5, 10, 8),
        [FM.cloud, FM.cloudLite, FM.cloudDark][k % 3],
        (r() - 0.5) * 3.6, (r() - 0.5) * 0.9, (r() - 0.5) * 1.6, g, { cast: false });
      b.scale.y = 0.5;
    }
    falls.add(g);
    fallsClouds.push({ g, x0: g.position.x, ph: r() * 6.28 });
  }
  // tetesan air hero: siklus jatuh -> terdorong naik melewati tepi ->
  // terbawa balik di atas plateau (diatur worldState ikut wind/flow)
  for (let i = 0; i < 180; i++) {
    const s = 0.045 + r() * 0.065;
    const m = noNd(add(new THREE.SphereGeometry(s, 8, 7), i % 3 ? FM.drop : FM.dropBlue,
      0, EDGE_Y, EDGE_Z + 0.5, falls, { cast: false }));
    m.scale.y = 1.7; m.renderOrder = 4;
    fallsDrops.push({ m, xo: (r() - 0.5) * 1.05, ph: r(), sp: 0.75 + r() * 0.55, thr: r() });
  }
  // awan semburan di atas tepi/plateau (puff putih mengembang + hanyut)
  for (let i = 0; i < 26; i++) {
    const mat = FM.spray.clone();
    const m = noNd(add(new THREE.SphereGeometry(1, 12, 10), mat, 0, EDGE_Y + 1, EDGE_Z, falls, { cast: false }));
    m.renderOrder = 4;
    fallsSpray.push({ m, mat, xo: (r() - 0.5) * 1.7, ph: r(), sp: 0.5 + r() * 0.6, sc: 0.3 + r() * 0.45 });
  }
  // panah updraft: 3 jalur melengkung menghantam muka tebing lalu naik
  // (segmen silinder cyan + kepala kerucut kuning, opacity ikut arrows)
  const seg = (a, b, rad, mat) => {
    const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    const m = noNd(add(new THREE.CylinderGeometry(rad, rad, d.length(), 8), mat,
      (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, falls, { cast: false }));
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    m.renderOrder = 5; return m;
  };
  for (const [ox, oy, sc] of [[-3.4, 0.9, 1], [-1.7, 0.55, 0.82], [2.6, 0.7, 0.9]]) {
    const pts = [[ox - 2.6 * sc, oy, EDGE_Z + 1.5], [ox - 0.9 * sc, oy + 0.55 * sc, EDGE_Z + 1.35],
      [ox + 0.35 * sc, oy + 1.5 * sc, EDGE_Z + 1.2], [ox + 0.75 * sc, oy + 3.1 * sc, EDGE_Z + 1.05],
      [ox + 0.8 * sc, oy + 4.7 * sc, EDGE_Z + 0.95]];
    for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1], 0.085 * sc, FM.arrow);
    const head = noNd(add(new THREE.ConeGeometry(0.3 * sc, 0.72 * sc, 10), FM.arrowHead,
      pts[4][0], pts[4][1] + 0.34 * sc, pts[4][2], falls, { cast: false }));
    head.renderOrder = 5;
  }
  // streak angin horizontal menuju tebing (bergerak -z lalu hilang di muka)
  for (let i = 0; i < 42; i++) {
    const m = noNd(add(new THREE.BoxGeometry(0.045, 0.045, 0.85), FM.streak,
      0, 2, 2, falls, { cast: false }));
    m.renderOrder = 4;
    fallsStreaks.push({ m, x: (r() - 0.5) * 15, y: 0.5 + r() * 3.4, ph: r(), sp: 0.7 + r() * 0.7 });
  }
}
const fallsLight = new THREE.PointLight('#dfeef8', 0, 22, 2);
fallsLight.position.set(FX_, 6.5, 4.5); scene.add(fallsLight);


// ---------- Blue-blood quiz stage (x=540 lab / x=554 pantai) ----------
// Lab terang mint/putih: dinding panel, jendela blinds, rak flask warna,
// bench + mikroskop + tabung rack, poster diagram vena, lampu plafon.
// Pantai twist di x=554: pasir krem, air teal dangkal + busa, batu,
// rumput pantai. Hero (forearm/tabung/kulit/kepiting) = kartu FX canvas
// di story.js; stage ini environment-nya, beda total dari moorland
// waterfall / prairie badai / danau soda natron.
// worldAt().blueblood {shore} — shore true hanya grup twist.
const BBX = 540;
const bblab = new THREE.Group(); bblab.position.set(BBX, 0, 0); world.add(bblab);
const bbshore = new THREE.Group(); bbshore.position.set(BBX + 14, 0, 0); world.add(bbshore);
const BM = {
  wall: toon({ color: '#dff0ec' }), wallLite: toon({ color: '#f2f8f6' }),
  mint: toon({ color: '#9fd4c8' }), teal: toon({ color: '#0e7a7e' }),
  tealDark: toon({ color: '#0a5a5e' }), floor: toon({ color: '#cfe4e0' }),
  floorLine: toon({ color: '#bcd8d2' }), bench: toon({ color: '#f6f2e8' }),
  benchSide: toon({ color: '#7fa8b8' }), steel: toon({ color: '#9ab4c0' }),
  dark: toon({ color: '#2e3a42' }), white: toon({ color: '#ffffff' }),
  poster: toon({ color: '#17303e' }), veinBlue: toon({ color: '#2e7fe8' }),
  bloodRed: toon({ color: '#c21824' }), skinTone: toon({ color: '#e8b088' }),
  sand: toon({ color: '#e8d8ae' }), sandDark: toon({ color: '#d8c28e' }),
  rock: toon({ color: '#8a8078' }), grass: toon({ color: '#5c8a42' }),
  water: new THREE.MeshBasicMaterial({ color: '#3fa8bc', fog: true }),
  waterLite: new THREE.MeshBasicMaterial({ color: '#7fd0dc', transparent: true, opacity: 0.75, fog: true }),
  foam: new THREE.MeshBasicMaterial({ color: '#f2fbfc', transparent: true, opacity: 0.9, fog: true }),
  glass: new THREE.MeshBasicMaterial({ color: '#cfeef4', transparent: true, opacity: 0.5, fog: true }),
  lampGlow: new THREE.MeshBasicMaterial({ color: '#ffffff', fog: true }),
};
const BB = (w, h, d, mat, x, y, z, parent = bblab, opts = {}) => add(tbox(w, h, d, 2), mat, x, y, z, parent, opts);
const bbFlaskCols = ['#e84a6e', '#2e9ee8', '#f2c230', '#3ac26e', '#8a4ae8', '#e8842e'];
{ const r = P.rng(811);
  // lantai ubin pale + garis grid
  const fl = add(new THREE.CircleGeometry(30, 36), BM.floor, 0, -0.03, 2, bblab, { cast: false });
  fl.rotation.x = -Math.PI / 2;
  for (let i = -4; i <= 4; i++) {
    BB(16, 0.02, 0.07, BM.floorLine, 0, 0.0, i * 1.7 + 1, bblab, { cast: false });
    BB(0.07, 0.02, 15, BM.floorLine, i * 1.7, 0.0, 1, bblab, { cast: false });
  }
  // dinding belakang panel mint/putih + garis teal
  BB(20, 9.5, 0.4, BM.wall, 0, 4.4, -4.6, bblab, { cast: false });
  for (let i = 0; i < 6; i++) BB(2.9, 9.5, 0.12, i % 2 ? BM.wallLite : BM.wall, -7.5 + i * 3, 4.4, -4.35, bblab, { cast: false });
  BB(20, 0.34, 0.14, BM.teal, 0, 6.9, -4.32, bblab, { cast: false });
  BB(20, 0.5, 0.14, BM.mint, 0, 0.45, -4.32, bblab, { cast: false });
  // jendela blinds kiri + cahaya siang
  BB(3.4, 3.6, 0.16, BM.white, -5.6, 5.0, -4.28, bblab, { cast: false });
  for (let i = 0; i < 9; i++) BB(3.1, 0.2, 0.1, i % 2 ? BM.mint : BM.wallLite, -5.6, 3.55 + i * 0.37, -4.18, bblab, { cast: false });
  // poster diagram vena kanan: panel gelap + garis vena biru + tabung merah
  BB(3.0, 4.0, 0.16, BM.poster, 5.7, 5.0, -4.28, bblab, { cast: false });
  BB(2.6, 0.3, 0.1, BM.white, 5.7, 6.55, -4.16, bblab, { cast: false });
  const posterArm = BB(0.85, 2.5, 0.1, BM.skinTone, 5.15, 4.7, -4.15, bblab, { cast: false });
  posterArm.rotation.z = 0.5;
  for (let i = 0; i < 3; i++) {
    const v = BB(0.11, 1.9 - i * 0.35, 0.1, BM.veinBlue, 4.95 + i * 0.32, 4.75, -4.1, bblab, { cast: false });
    v.rotation.z = 0.5 - i * 0.28;
  }
  BB(0.5, 1.5, 0.1, BM.bloodRed, 6.45, 4.55, -4.12, bblab, { cast: false });
  BB(0.62, 0.22, 0.1, BM.white, 6.45, 5.4, -4.12, bblab, { cast: false });
  // rak dinding + flask/erlenmeyer warna-warni (dua tingkat, kiri-kanan)
  for (const sx of [-3.4, 3.4]) for (const sy of [5.9, 4.55]) {
    BB(3.6, 0.14, 0.85, BM.steel, sx, sy, -3.95, bblab, { cast: false });
    for (let i = 0; i < 5; i++) {
      const fx = sx - 1.4 + i * 0.7, col = bbFlaskCols[(i + (sy > 5 ? 2 : 0) + (sx > 0 ? 3 : 0)) % 6];
      const liq = toon({ color: col });
      if (i % 2) { // erlenmeyer kerucut
        add(new THREE.ConeGeometry(0.24, 0.52, 14), liq, fx, sy + 0.33, -3.95, bblab, { cast: false });
        add(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 10), BM.glass, fx, sy + 0.68, -3.95, bblab, { cast: false });
      } else { // botol bulat leher
        add(new THREE.SphereGeometry(0.24, 14, 12), liq, fx, sy + 0.3, -3.95, bblab, { cast: false });
        add(new THREE.CylinderGeometry(0.08, 0.11, 0.34, 10), BM.glass, fx, sy + 0.62, -3.95, bblab, { cast: false });
      }
    }
  }
  // bench lab memanjang + kabinet teal + pintu/gagang
  BB(11.5, 0.24, 1.7, BM.bench, 0, 1.52, -3.1, bblab, { cast: false });
  BB(11.5, 1.4, 1.5, BM.tealDark, 0, 0.72, -3.15, bblab, { cast: false });
  for (let i = 0; i < 6; i++) {
    BB(1.62, 1.1, 0.1, BM.teal, -4.7 + i * 1.88, 0.74, -2.36, bblab, { cast: false });
    BB(0.5, 0.08, 0.08, BM.steel, -4.7 + i * 1.88, 1.12, -2.3, bblab, { cast: false });
  }
  // mikroskop di bench kiri
  BB(0.85, 0.14, 0.6, BM.dark, -3.7, 1.71, -3.0, bblab, { cast: false });
  const scopeArm = BB(0.18, 1.05, 0.2, BM.dark, -3.95, 2.25, -3.05, bblab, { cast: false });
  scopeArm.rotation.z = 0.22;
  const scopeTube = add(new THREE.CylinderGeometry(0.13, 0.16, 0.95, 12), BM.steel, -3.62, 2.62, -3.0, bblab, { cast: false });
  scopeTube.rotation.z = 0.55;
  BB(0.7, 0.08, 0.55, BM.steel, -3.62, 1.98, -3.0, bblab, { cast: false });
  // rack tabung reaksi kanan bench: tabung merah/biru/kuning
  BB(1.9, 0.34, 0.55, BM.benchSide, 3.8, 1.82, -3.0, bblab, { cast: false });
  for (let i = 0; i < 6; i++) {
    const col = ['#c21824', '#2e7fe8', '#f2c230'][i % 3];
    add(new THREE.CylinderGeometry(0.11, 0.11, 0.78, 10), toon({ color: col }), 3.08 + i * 0.29, 2.2, -3.0, bblab, { cast: false });
    add(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 10), BM.white, 3.08 + i * 0.29, 2.64, -3.0, bblab, { cast: false });
  }
  // beaker besar + cairan teal tengah-kiri bench
  add(new THREE.CylinderGeometry(0.42, 0.36, 0.85, 16), BM.glass, -1.9, 2.06, -3.0, bblab, { cast: false });
  add(new THREE.CylinderGeometry(0.38, 0.33, 0.5, 16), toon({ color: '#2ec4b6' }), -1.9, 1.9, -3.0, bblab, { cast: false });
  // tanaman pot + kursi lab + jam dinding + lampu plafon
  add(new THREE.CylinderGeometry(0.34, 0.26, 0.55, 12), toon({ color: '#c86a4a' }), 5.3, 0.28, -1.6, bblab, { cast: false });
  for (let i = 0; i < 7; i++) {
    const leaf = add(new THREE.ConeGeometry(0.16, 1.15, 8), BM.grass, 5.3 + Math.cos(i * 0.9) * 0.22, 1.05, -1.6 + Math.sin(i * 0.9) * 0.22, bblab, { cast: false });
    leaf.rotation.z = Math.cos(i * 0.9) * 0.5; leaf.rotation.x = Math.sin(i * 0.9) * 0.5;
  }
  add(new THREE.CylinderGeometry(0.52, 0.52, 0.16, 18), BM.teal, -4.9, 1.06, -1.2, bblab, { cast: false });
  add(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 10), BM.steel, -4.9, 0.52, -1.2, bblab, { cast: false });
  const clock = add(new THREE.CylinderGeometry(0.55, 0.55, 0.12, 24), BM.white, 0, 7.85, -4.25, bblab, { cast: false });
  clock.rotation.x = Math.PI / 2;
  BB(0.07, 0.4, 0.06, BM.dark, 0, 8.02, -4.16, bblab, { cast: false });
  const clockMin = BB(0.06, 0.34, 0.06, BM.bloodRed, 0.13, 7.8, -4.16, bblab, { cast: false });
  clockMin.rotation.z = -0.9;
  for (const lx of [-3.2, 3.2]) BB(3.6, 0.16, 1.1, BM.lampGlow, lx, 8.7, -1.8, bblab, { cast: false });
  // lantai foreground aksen lingkaran teal (panggung hero)
  const ring = noNd(add(new THREE.TorusGeometry(2.5, 0.09, 8, 44), BM.mint, 0, 0.03, 1.1, bblab, { cast: false }));
  ring.rotation.x = Math.PI / 2;
}
{ const r = P.rng(823);
  // pantai: pasir, air teal dangkal di belakang, garis busa, batu, rumput
  const sand = add(new THREE.CircleGeometry(34, 36), BM.sand, 0, -0.03, 3, bbshore, { cast: false });
  sand.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 26; i++) {
    const q = noNd(add(new THREE.CircleGeometry(0.5 + r() * 1.5, 14),
      i % 2 ? BM.sandDark : BM.sand, (r() - 0.5) * 22, 0.005, 5.5 - r() * 7, bbshore, { cast: false }));
    q.rotation.x = -Math.PI / 2;
  }
  const sea = BB(46, 0.1, 17, BM.water, 0, 0.02, -10.5, bbshore, { cast: false });
  sea.receiveShadow = false;
  BB(46, 0.08, 3.2, BM.waterLite, 0, 0.05, -3.4, bbshore, { cast: false });
  for (let i = 0; i < 4; i++) { // garis busa ombak sejajar pantai
    const foamLine = BB(30 - i * 3, 0.06, 0.34, BM.foam, (r() - 0.5) * 3, 0.07, -2.1 - i * 1.15, bbshore, { cast: false });
    foamLine.rotation.y = (r() - 0.5) * 0.06;
  }
  for (let i = 0; i < 12; i++) { // batu pantai
    const rock = add(new THREE.DodecahedronGeometry(0.28 + r() * 0.5, 0), BM.rock,
      (r() - 0.5) * 18, 0.18, -1.6 - r() * 2.4 + (i % 3), bbshore, { cast: false });
    rock.rotation.set(r() * 3, r() * 3, r() * 3);
  }
  for (let i = 0; i < 22; i++) { // rumput pantai di pasir kering
    const gx = (r() - 0.5) * 20, gz = 2.6 + r() * 3.4;
    for (let k = 0; k < 3; k++) {
      const blade = add(new THREE.ConeGeometry(0.07, 0.75 + r() * 0.4, 6), BM.grass,
        gx + (k - 1) * 0.14, 0.36, gz, bbshore, { cast: false });
      blade.rotation.z = (k - 1) * 0.34;
    }
  }
  // kerang kecil + bintang laut oranye di pasir depan
  for (let i = 0; i < 8; i++)
    add(new THREE.SphereGeometry(0.13, 10, 8), toon({ color: i % 2 ? '#f6e3d8' : '#e8a8b8' }),
      (r() - 0.5) * 12, 0.07, 1.4 + r() * 2.6, bbshore, { cast: false });
  const star = add(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 5), toon({ color: '#e8842e' }), -3.4, 0.08, 2.2, bbshore, { cast: false });
  star.rotation.y = 0.6;
}
const bblabLight = new THREE.PointLight('#e8fbff', 0, 24, 2);
bblabLight.position.set(BBX, 7.5, 3.5); scene.add(bblabLight);

// ---------- Dragon blood tree stage (x=570 plateau Socotra) ----------
// Dataran tinggi kapur arid pucat: tanah kapur krem + retakan, puncak
// granit jauh mirip Hajhir (lavender-abu), pohon naga latar kecil,
// semak jarang + rumput kering, batu kapur, keranjang resin + peti
// lapangan di sisi. Hero pohon payung raksasa = kartu FX canvas di
// story.js; stage ini environment-nya, beda total dari lab mint /
// pantai / moorland waterfall. worldAt().dragontree {mist} — mist
// 0..1 menggerakkan kabut tipis melintasi plateau (beat twist).
const DTX = 570;
const dtstage = new THREE.Group(); dtstage.position.set(DTX, 0, 0); world.add(dtstage);
const DM = {
  ground: toon({ color: '#e6d5ac' }), groundDark: toon({ color: '#d9c08e' }),
  limestone: toon({ color: '#efe3c2' }), rock: toon({ color: '#c9b48c' }),
  rockDark: toon({ color: '#a98f66' }), peak: toon({ color: '#9a8fa8' }),
  peakFar: toon({ color: '#b3a8c2' }), trunk: toon({ color: '#8a6a4e' }),
  crown: toon({ color: '#3e6b34' }), crownLite: toon({ color: '#54803e' }),
  shrub: toon({ color: '#7a8a4e' }), sage: toon({ color: '#9aa87a' }),
  straw: toon({ color: '#d9b96a' }), resin: toon({ color: '#8e1420' }),
  clay: toon({ color: '#b85a32' }), basket: toon({ color: '#c8a86a' }),
  crate: toon({ color: '#7a5a38' }), mist: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, fog: true }),
};
const DB = (w, h, d, mat, x, y, z, parent = dtstage, opts = {}) => add(tbox(w, h, d, 2), mat, x, y, z, parent, opts);
const dtMist = [];
{ const r = P.rng(907);
  // tanah plateau kapur krem + bercak + retakan kering
  const gnd = add(new THREE.CircleGeometry(60, 36), DM.ground, 0, -0.03, -6, dtstage, { cast: false });
  gnd.rotation.x = -Math.PI / 2;
  for (let i = 0; i < 30; i++) {
    const q = noNd(add(new THREE.CircleGeometry(0.6 + r() * 1.9, 14),
      i % 2 ? DM.groundDark : DM.limestone, (r() - 0.5) * 30, 0.005, 6 - r() * 20, dtstage, { cast: false }));
    q.rotation.x = -Math.PI / 2; q.scale.y = 0.55 + r() * 0.3;
  }
  for (let i = 0; i < 16; i++) { // retakan tanah kering
    const cr = DB(0.9 + r() * 1.6, 0.02, 0.07, DM.rockDark, (r() - 0.5) * 18, 0.01, 4.5 - r() * 12, dtstage, { cast: false });
    cr.rotation.y = r() * Math.PI;
  }
  // puncak granit Hajhir jauh berlapis lavender-abu
  for (let i = 0; i < 12; i++) {
    const x = -52 + i * 9.5 + (r() - 0.5) * 4, h = 11 + r() * 13;
    const m = add(new THREE.ConeGeometry(10 + r() * 6, h, 7), i % 3 ? DM.peak : DM.peakFar,
      x, h / 2 - 2.2, -46 - r() * 14, dtstage, { cast: false });
    m.scale.z = 0.55; m.rotation.y = r() * 3;
  }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { // lereng plateau sisi
    const h = 4.5 + r() * 4;
    const m = add(new THREE.ConeGeometry(7 + r() * 4, h, 8), i % 2 ? DM.rock : DM.groundDark,
      s * (20 + i * 6), h / 2 - 1.4, -12 - i * 8, dtstage, { cast: false });
    m.scale.z = 0.6;
  }
  // pohon naga latar: batang tebal + cabang menyebar + mahkota payung pipih
  const bgTree = (x, z, s) => {
    const t = new THREE.Group(); t.position.set(x, 0, z); t.scale.setScalar(s); dtstage.add(t);
    add(new THREE.CylinderGeometry(0.34, 0.62, 2.2, 10), DM.trunk, 0, 1.1, 0, t, { cast: false });
    for (let i = 0; i < 7; i++) {
      const a = i / 7 * Math.PI * 2;
      const br = add(new THREE.CylinderGeometry(0.07, 0.16, 1.9, 7), DM.trunk,
        Math.cos(a) * 0.85, 2.75, Math.sin(a) * 0.85, t, { cast: false });
      br.rotation.z = Math.cos(a) * 0.95; br.rotation.x = -Math.sin(a) * 0.95;
    }
    const cr = add(new THREE.SphereGeometry(2.15, 18, 12), DM.crown, 0, 3.55, 0, t, { cast: false });
    cr.scale.set(1.25, 0.34, 1.25);
    const cr2 = add(new THREE.SphereGeometry(1.7, 16, 10), DM.crownLite, 0.3, 3.85, 0.2, t, { cast: false });
    cr2.scale.set(1.2, 0.3, 1.2);
  };
  bgTree(-8.5, -11, 0.95); bgTree(9.2, -13, 1.1); bgTree(-13.5, -17, 1.3);
  bgTree(14.5, -18, 1.4); bgTree(-5.5, -19, 1.15); bgTree(6.0, -21, 1.25);
  // batu kapur berserak + lempeng plateau
  for (let i = 0; i < 22; i++) {
    const rock = add(new THREE.DodecahedronGeometry(0.24 + r() * 0.62, 0),
      i % 3 ? DM.rock : DM.limestone, (r() - 0.5) * 22, 0.16, 4.5 - r() * 15, dtstage, { cast: false });
    rock.rotation.set(r() * 3, r() * 3, r() * 3); rock.scale.y = 0.65;
  }
  for (const [x, z, w] of [[-6.5, -3.5, 3.4], [7.0, -4.5, 4.0], [-9.5, 1.5, 2.6], [10, 0.5, 3.0]]) {
    const slab = DB(w, 0.5, w * 0.62, DM.limestone, x, 0.22, z, dtstage, { cast: false });
    slab.rotation.y = (r() - 0.5) * 0.7;
  }
  // semak jarang + rumput kering jerami
  for (let i = 0; i < 30; i++) {
    const gx = (r() - 0.5) * 24, gz = 5 - r() * 17;
    if (Math.abs(gx) < 2.6 && gz > -3) continue; // jaga tengah bersih untuk hero
    for (let k = 0; k < 3; k++) {
      const blade = add(new THREE.ConeGeometry(0.09, 0.55 + r() * 0.5, 6),
        k ? DM.shrub : DM.straw, gx + (k - 1) * 0.17, 0.3, gz, dtstage, { cast: false });
      blade.rotation.z = (k - 1) * 0.38;
    }
    if (i % 3 === 0) {
      const bush = add(new THREE.SphereGeometry(0.42 + r() * 0.3, 10, 8), DM.sage, gx, 0.32, gz - 0.4, dtstage, { cast: false });
      bush.scale.y = 0.62;
    }
  }
  // keranjang anyaman berisi bongkahan resin merah + kendi tanah liat (kiri)
  add(new THREE.CylinderGeometry(0.62, 0.44, 0.72, 14, 1, true), DM.basket, -4.6, 0.36, 2.4, dtstage, { cast: false });
  add(new THREE.TorusGeometry(0.62, 0.07, 8, 20), DM.basket, -4.6, 0.72, 2.4, dtstage, { cast: false }).rotation.x = Math.PI / 2;
  for (let i = 0; i < 7; i++) {
    const chunk = add(new THREE.DodecahedronGeometry(0.17 + r() * 0.1, 0), DM.resin,
      -4.6 + (r() - 0.5) * 0.7, 0.78 + r() * 0.14, 2.4 + (r() - 0.5) * 0.7, dtstage, { cast: false });
    chunk.rotation.set(r() * 3, r() * 3, r() * 3);
  }
  add(new THREE.SphereGeometry(0.44, 14, 12), DM.clay, -5.7, 0.42, 1.9, dtstage, { cast: false }).scale.y = 1.12;
  add(new THREE.CylinderGeometry(0.17, 0.24, 0.42, 12), DM.clay, -5.7, 0.98, 1.9, dtstage, { cast: false });
  // peti lapangan kayu + buku catatan di atasnya (kanan)
  DB(1.5, 0.85, 1.0, DM.crate, 4.8, 0.43, 2.2, dtstage, { cast: false });
  DB(1.58, 0.14, 1.08, DM.rockDark, 4.8, 0.92, 2.2, dtstage, { cast: false });
  const notebook = DB(0.72, 0.09, 0.52, toon({ color: '#f6f2e8' }), 4.65, 1.04, 2.2, dtstage, { cast: false });
  notebook.rotation.y = 0.4;
  DB(0.66, 0.1, 0.46, toon({ color: '#0e7a7e' }), 4.65, 1.02, 2.2, dtstage, { cast: false }).rotation.y = 0.4;
  // kabut tipis plateau (beat twist): gumpalan putih pipih melayang
  for (let i = 0; i < 10; i++) {
    const mat = DM.mist.clone();
    const m = noNd(add(new THREE.SphereGeometry(1, 14, 10), mat, 0, 3, -6, dtstage, { cast: false }));
    m.renderOrder = 4; m.receiveShadow = false;
    dtMist.push({ m, mat, x: (r() - 0.5) * 16, y: 2.2 + r() * 2.6, z: -3 - r() * 7, ph: r(), sc: 1.1 + r() * 1.3 });
  }
}
const dtLight = new THREE.PointLight('#ffe2b0', 0, 26, 2);
dtLight.position.set(DTX - 6, 7.5, 4.5); scene.add(dtLight);

// ---------- Mawsynram + kamar galau stage (x=270 / x=300) ----------
const RX = 270, GX = 300;
const rainStage = new THREE.Group(); rainStage.position.set(RX, 0, 0); world.add(rainStage);
const galauStage = new THREE.Group(); galauStage.position.set(GX, 0, 0); world.add(galauStage);
const RM = {
  hill: toon({ color: '#2e5a3e' }), hillFar: toon({ color: '#3e6e52' }),
  ground: toon({ color: '#3a5c42' }), mud: toon({ color: '#5a4632' }),
  wall: toon({ color: '#e8dcc0' }), wall2: toon({ color: '#c8d8d2' }),
  roof: toon({ color: '#7a8a94' }), roofRust: toon({ color: '#9a5a3a' }),
  wood: toon({ color: '#5a4030' }), bamboo: toon({ color: '#c8a86a' }),
  puddle: new THREE.MeshBasicMaterial({ color: '#7fb8cc', transparent: true, opacity: 0.55, fog: true }),
  falls: new THREE.MeshBasicMaterial({ color: '#cfe8f2', transparent: true, opacity: 0.75, fog: true }),
  warm: new THREE.MeshBasicMaterial({ color: '#ffd9a8', fog: true }),
  gwall: toon({ color: '#3a4258' }), gfloor: toon({ color: '#4a3a30' }),
  bed: toon({ color: '#5a6a8e' }), blanket: toon({ color: '#7a3040' }),
  phone: new THREE.MeshBasicMaterial({ color: '#bfe0ff', fog: true }),
  dark: toon({ color: '#1c1e28' }),
};
const RB = (w,h,d,mat,x,y,z,parent=rainStage,opts={}) => add(tbox(w,h,d,2), mat, x,y,z,parent,opts);
{ const r = P.rng(131);
  const g = add(new THREE.CircleGeometry(60, 36), RM.ground, 0, -0.03, -8, rainStage, { cast:false });
  g.rotation.x = -Math.PI/2; g.receiveShadow = true;
  // bukit Khasi hijau berlapis + air terjun
  for (let i=0;i<14;i++){ const x=-46+i*7+(r()-0.5)*3, h=7+r()*8;
    const m=add(new THREE.ConeGeometry(9+r()*5,h,9), i%3?RM.hill:RM.hillFar, x, h/2-1.6, -42-r()*12, rainStage,{cast:false});
    m.scale.z=0.55; }
  for (const s of [-1,1]) for (let i=0;i<5;i++){ const h=4+r()*4;
    const m=add(new THREE.ConeGeometry(6+r()*4,h,9), i%2?RM.hillFar:RM.hill, s*(24+i*5), h/2-1.2, -10-i*8, rainStage,{cast:false});
    m.scale.z=0.6; }
  for (const fx of [-13, 15]) { const wf = RB(1.1, 9, 0.15, RM.falls, fx, 3.2, -30, rainStage, {cast:false}); wf.rotation.z = fx<0?0.12:-0.1; }
  // jalan lumpur + genangan menyebar logis
  RB(3.2, 0.04, 30, RM.mud, 0, 0.01, -4, rainStage, {cast:false});
  for (let i=0;i<22;i++){ const x=(r()-0.5)*26, z=6-r()*24, s=0.7+r()*1.5;
    const p=noNd(add(new THREE.CircleGeometry(s,16), RM.puddle, x, 0.03, z, rainStage,{cast:false}));
    p.rotation.x=-Math.PI/2; p.scale.y=0.55+r()*0.3; p.renderOrder=1; }
  // rumah atap seng miring dua sisi jalan, jendela hangat
  const house=(x,z,wall,roof,s=1)=>{ const h=new THREE.Group(); h.position.set(x,0,z); h.scale.setScalar(s); rainStage.add(h);
    RB(3.2,2.1,2.6,wall,0,1.05,0,h); const rf=RB(3.8,0.14,3.1,roof,0,2.45,0,h); rf.rotation.z=0.16;
    RB(0.8,1.4,0.1,RM.wood,0.6,0.7,1.32,h,{cast:false});
    RB(0.7,0.7,0.1,RM.warm,-0.8,1.35,1.32,h,{cast:false});
    RB(0.08,1.5,0.08,RM.wood,-1.5,0.75,1.6,h); RB(0.08,1.5,0.08,RM.wood,1.5,0.75,1.6,h);
    RB(3.4,0.1,0.9,roof,0,1.62,1.65,h).rotation.x=0.25; };
  house(-5.6,-2,RM.wall,RM.roof); house(5.8,-3.5,RM.wall2,RM.roofRust,1.1);
  house(-7.5,-9,RM.wall2,RM.roof,1.2); house(8,-11,RM.wall,RM.roof,1.25);
  house(-4.8,3.8,RM.wall,RM.roofRust,0.85); house(5.2,3.2,RM.wall2,RM.roof,0.9);
  // knup payung bambu kerucut di tepi jalan + jemuran basah + pohon pisang
  for (const [x,z] of [[-2.6,1.5],[3.1,-0.5],[-3.4,-6],[4.2,-8]]){
    add(new THREE.ConeGeometry(0.95,1.15,12,1,true), RM.bamboo, x, 1.15, z, rainStage);
    RB(0.07,1.0,0.07,RM.wood,x,0.5,z); }
  RB(0.08,1.9,0.08,RM.wood,-6.4,0.95,4.6); RB(0.08,1.9,0.08,RM.wood,-3.8,0.95,4.6);
  const line=RB(2.7,0.03,0.03,RM.dark,-5.1,1.85,4.6,rainStage,{cast:false});
  for (let i=0;i<3;i++) RB(0.62,0.85,0.05,toon({color:['#e86a92','#f2c230','#40b2b8'][i]}),-5.9+i*0.8,1.38,4.6,rainStage,{cast:false});
  for (let i=0;i<16;i++){ const s=i%2?1:-1, x=s*(9+r()*9), z=5-r()*22;
    RB(0.14,1.6,0.14,RM.wood,x,0.8,z);
    for (let j=0;j<5;j++){ const lf=add(new THREE.ConeGeometry(0.32,1.7,6), RM.hillFar, x+Math.cos(j*1.26)*0.55, 1.95, z+Math.sin(j*1.26)*0.55, rainStage,{cast:false});
      lf.rotation.set(Math.sin(j*1.26)*0.9,0,Math.cos(j*1.26)*0.9); } }
  // lonceng batu teaser di kanan jalan
  const bell=add(new THREE.DodecahedronGeometry(0.85,0), toon({color:'#6e6258'}), 3.4,0.62,-5.5,rainStage);
  bell.scale.y=0.85;
}
{ // kamar galau: dinding, jendela hujan, kasur, meja HP menyala, jam, foto
  const GB=(w,h,d,mat,x,y,z,opts={})=>RB(w,h,d,mat,x,y,z,galauStage,opts);
  GB(18,0.12,14,RM.gfloor,0,-0.06,1.5,{cast:false});
  GB(18,11,0.4,RM.gwall,0,5.5,-3.2,{cast:false});
  // jendela besar kiri: kaca biru malam + tetes hujan garis
  GB(3.4,4.6,0.16,new THREE.MeshBasicMaterial({color:'#24365e',fog:true}),-3.6,4.4,-2.95,{cast:false});
  for (let i=0;i<4;i++) GB(0.09,4.6,0.08,RM.dark,-4.9+i*0.87,4.4,-2.85,{cast:false});
  GB(3.4,0.09,0.08,RM.dark,-3.6,4.4,-2.85,{cast:false});
  const moon=noNd(add(new THREE.CircleGeometry(0.34,20), RM.warm, -4.5,6.1,-2.82,galauStage,{cast:false}));
  // kasur + selimut + bantal kanan
  GB(4.6,0.55,2.2,RM.bed,3.6,0.45,-1.2); GB(4.7,0.22,2.3,RM.blanket,3.55,0.82,-1.2);
  GB(1.1,0.3,1.5,toon({color:'#e8dcc0'}),5.2,0.95,-1.2);
  GB(4.8,1.5,0.18,RM.wood,3.6,0.95,-2.4);
  // meja kecil tengah + HP menyala (chat kosong) + lampu hangat redup
  GB(2.6,0.14,1.2,RM.wood,0.1,0.82,1.15);
  for (const [lx,lz] of [[-1.05,0.7],[1.25,0.7],[-1.05,1.6],[1.25,1.6]]) GB(0.13,0.82,0.13,RM.wood,lx,0.41,lz);
  const ph=GB(0.34,0.62,0.07,RM.dark,0.75,1.2,1.05); ph.rotation.x=-0.35;
  const scr=GB(0.28,0.54,0.08,RM.phone,0.75,1.21,1.07,{cast:false}); scr.rotation.x=-0.35;
  GB(0.2,0.09,0.09,toon({color:'#ffffff'}),0.7,1.36,1.1,{cast:false}).rotation.x=-0.35;
  add(new THREE.CylinderGeometry(0.3,0.38,0.1,14), RM.bamboo, -0.75,0.94,1.15,galauStage);
  add(new THREE.ConeGeometry(0.44,0.42,16,1,true), toon({color:'#e8a86a'}), -0.75,1.55,1.15,galauStage,{cast:false});
  add(new THREE.SphereGeometry(0.14,12,10), RM.warm, -0.75,1.42,1.15,galauStage,{cast:false});
  // jam dinding + foto berdua miring + karpet
  const face=add(new THREE.CylinderGeometry(0.62,0.62,0.12,24), toon({color:'#e8dcc0'}), 3.9,5.6,-2.9,galauStage,{cast:false});
  face.rotation.x=Math.PI/2;
  GB(0.07,0.42,0.05,RM.dark,3.9,5.82,-2.8,{cast:false});
  GB(0.05,0.52,0.05,toon({color:'#c23a2a'}),4.08,5.48,-2.8,{cast:false}).rotation.z=0.9;
  const fr=GB(1.5,1.1,0.09,RM.wood,0.6,5.2,-2.92); fr.rotation.z=-0.07;
  GB(1.28,0.9,0.1,toon({color:'#8aa4b4'}),0.6,5.2,-2.9,{cast:false}).rotation.z=-0.07;
  add(new THREE.SphereGeometry(0.2,12,10), toon({color:'#c98a5a'}), 0.35,5.32,-2.82,galauStage,{cast:false});
  add(new THREE.SphereGeometry(0.2,12,10), toon({color:'#e8b088'}), 0.85,5.32,-2.82,galauStage,{cast:false});
  GB(7.5,0.04,3.0,toon({color:'#34425e'}),0.4,0.02,2.6,{cast:false});
  // kursi kosong seberang meja (yang ditunggu tidak datang)
  GB(0.95,0.12,0.95,RM.wood,-2.3,0.72,1.9); GB(0.95,1.15,0.12,RM.wood,-2.3,1.35,2.32);
  for (const [lx,lz] of [[-2.7,1.55],[-1.9,1.55],[-2.7,2.25],[-1.9,2.25]]) GB(0.11,0.72,0.11,RM.wood,lx,0.36,lz);
}
const galauLight = new THREE.PointLight('#ffb98a', 0, 15, 2);
galauLight.position.set(GX - 0.75, 1.9, 1.6); scene.add(galauLight);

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
  quiz.visible = !!S.quiz && !S.nyos && !S.marrakech && !S.playa && !S.museum && !S.ringing && !S.countit && !S.shanay && !S.oddone && !S.natron && !S.storm && !S.falls && !S.blueblood && !S.dragontree;
  // Nyos/Marrakech stage: sembunyikan stage tetangga + awan cat (bocor di wide)
  nyos.visible = !!S.nyos;
  marrakech.visible = !!S.marrakech;
  playa.visible = !!S.playa;
  museum.visible = !!S.museum;
  ringing.visible = !!S.ringing;
  countit.visible = !!S.countit;
  shanay.visible = !!S.shanay;
  oddone.visible = !!S.oddone;
  oddoneLight.intensity = S.oddone ? 6 * warmF : 0;
  natron.visible = !!S.natron;
  if (S.natron) {
    const Nt = S.natron, flamI = Nt.flamingo ?? 0.15,
      steamI = Nt.steam ?? 0.3, crustI = Nt.crust ?? 0.55;
    // air merah shimmer: glint berkilau bergantian + geser pelan
    for (const gl of natronGlints) {
      const tw = 0.5 + 0.5 * Math.sin(f * 0.11 + gl.ph * 40);
      gl.mat.opacity = 0.1 + tw * 0.42;
      gl.m.position.x = gl.x0 + Math.sin(f * 0.016 + gl.ph * 20) * 0.45;
    }
    // flamingo hidup: fraksi tampak ikut param, bobbing + kepak sayap;
    // patung TIDAK bergerak sama sekali (kontras hidup vs mati).
    for (const fl of natronFlamingos) {
      fl.g.visible = fl.thr < flamI;
      if (!fl.g.visible) continue;
      fl.g.position.y = Math.abs(Math.sin(f * 0.045 + fl.ph * 30)) * 0.055;
      fl.g.rotation.z = Math.sin(f * 0.03 + fl.ph * 24) * 0.022;
      fl.wing.rotation.z = -0.22 + Math.max(0, Math.sin(f * 0.09 + fl.ph * 36)) ** 3 * 0.55;
    }
    // uap shallows naik berputar + gelembung pulse (ikut steam)
    for (const pf of natronSteam) {
      const cyc = (f / 30 * 0.13 * pf.sp + pf.ph) % 1;
      pf.m.visible = steamI > 0.03;
      pf.m.position.set(pf.x + Math.sin(f * 0.018 + pf.ph * 9) * 0.35, 0.28 + cyc * 1.9, pf.z);
      const sc = pf.sc * (0.55 + cyc * 1.2);
      pf.m.scale.set(sc * 1.55, sc * 0.5, sc);
      pf.mat.opacity = Math.sin(cyc * Math.PI) * 0.16 * steamI;
    }
    for (const bb of natronBubbles) {
      const cyc = (f / 30 * 0.85 + bb.ph) % 1;
      const sc = 0.45 + Math.sin(cyc * Math.PI) * 1.15 * (0.35 + steamI * 0.65);
      bb.m.scale.set(sc, sc * 0.55, sc);
    }
    // lapisan sodium carbonate di patung hero tumbuh ikut crust;
    // debu garam tertiup saat crust penuh (tepi kering berangin).
    const cs = 0.25 + crustI * 1.05;
    for (const cb of natronCrustBlobs)
      cb.m.scale.set(cb.base.x * cs, cb.base.y * cs, cb.base.z * cs);
    TM.dust.opacity = Math.max(0, crustI - 0.72) * 1.5;
    for (const du of natronDust) {
      du.m.visible = crustI > 0.74;
      const cyc = (f / 30 * 0.16 * du.sp + du.ph) % 1;
      du.m.position.set(-11 + cyc * 22, du.y + Math.sin(f * 0.05 + du.ph * 20) * 0.08, du.z);
    }
    natronLight.intensity = 5 * warmF + 3 * flamI;
  } else natronLight.intensity = 0;
  storm.visible = !!S.storm;
  if (S.storm) {
    const St = S.storm, boltI = St.bolt ?? 0.5, mercI = St.mercury ?? 0.55,
      rainI = St.rain ?? 0.45, ringsI = St.rings ?? 0;
    // kolom merkuri: skala dari dasar tabung (geometri origin di bawah),
    // tutup bola mengikuti puncak kolom. 0,35 = garis permukaan Matahari.
    const colH = Math.max(0.04, mercI * 4.2);
    stormMercury.scale.y = colH;
    stormMercuryCap.position.y = 0.88 + colH;
    // kilat berkedip deterministik per frame (pseudo-random dari f):
    // tidak pernah padam total saat bolt tinggi, frame 0 tetap terbaca.
    const hash = Math.abs(Math.sin((f + 7) * 127.1) * 43758.5453) % 1;
    const flick = 0.72 + 0.28 * hash;
    const boltVis = Math.min(1, boltI * flick);
    ZM.boltCore.opacity = boltVis;
    ZM.boltGlow.opacity = boltVis * 0.55;
    stormBolt.visible = boltI > 0.03;
    stormBolt.scale.set(1 + boltVis * 0.03, 1, 1);
    stormLight.intensity = 30 * boltI * flick + 3 * warmF;
    // hujan streak jatuh miring tertiup angin
    ZM.rain.opacity = 0.75 * rainI;
    for (const rs of stormRain) {
      rs.m.visible = rainI > 0.03;
      const cyc = (f / 30 * 0.85 + rs.ph) % 1;
      rs.m.position.set(rs.x + cyc * 1.3, 7.6 - cyc * 7.6, rs.z);
    }
    // ring gelombang kejut guntur mengembang + memudar (rings = prog grup)
    for (const rg of stormRings) {
      const ph = (ringsI + rg.off) % 1;
      rg.m.visible = ringsI > 0.01;
      if (!rg.m.visible) continue;
      const sc = rg.flat ? 0.7 + ph * 6.2 : 0.55 + ph * 3.4;
      rg.m.scale.set(sc, sc, 1);
      rg.mat.opacity = (1 - ph) * 0.8;
    }
    // turbin berputar pelan, sinar matahari berputar sangat pelan,
    // awan badai bergeser halus (hidup, bukan statis)
    for (const rt of stormRotors) rt.g.rotation.z = f * 0.02 + rt.ph;
    if (stormSunRays) stormSunRays.rotation.z = f * 0.004;
    for (const cl of stormClouds)
      cl.g.position.x = cl.x0 + Math.sin(f * 0.008 + cl.ph) * 0.55;
  } else stormLight.intensity = 0;
  falls.visible = !!S.falls;
  if (S.falls) {
    const Fw = S.falls, flowI = Fw.flow ?? 1, windI = Fw.wind ?? 1,
      sprayI = Fw.spray ?? 0.7, arrowI = Fw.arrows ?? 0, cloudI = Fw.cloud ?? 1;
    // lembaran jatuh: menyempit saat trickle, memudar saat angin meniup
    // aliran pecah jadi tetesan (reveal: sheet hilang, drops yang bicara)
    const sheetW = 0.18 + flowI * 0.82;
    fallsSheet.scale.x = sheetW;
    fallsSheet.material.opacity = (0.14 + flowI * 0.42) * (1 - windI * 0.55);
    fallsSheet2.scale.x = sheetW;
    fallsSheet2.material.opacity = (0.2 + flowI * 0.5) * (1 - windI * 0.45);
    fallsRiver.scale.x = 0.3 + flowI * 0.7;
    for (const fo of fallsFoam) { // busa sungai mengalir menuju tepi
      const cyc = (f / 30 * 0.14 + fo.ph) % 1;
      fo.m.position.z = EDGE_Z - 0.4 - cyc * 15.5;
      fo.m.visible = flowI > 0.12;
    }
    // tetesan: jatuh dari tepi, lalu (ikut wind) berbalik naik melewati
    // tepi dan terbawa ke belakang di atas plateau; wind 0 = jatuh ke kolam
    for (const d of fallsDrops) {
      d.m.visible = d.thr < 0.15 + flowI * 0.85;
      if (!d.m.visible) continue;
      const cyc = (f / 30 * 0.42 * d.sp + d.ph) % 1;
      // jalur jatuh normal
      const yFall = EDGE_Y - cyc * (EDGE_Y - 0.25);
      const zFall = EDGE_Z + 0.5 + cyc * 0.55;
      // jalur reverse: turun sebentar, pecah, naik melewati tepi, hanyut balik
      let yUp, zUp;
      if (cyc < 0.3) { const u = cyc / 0.3; yUp = EDGE_Y - u * 1.7; zUp = EDGE_Z + 0.5 + u * 0.25; }
      else { const u = (cyc - 0.3) / 0.7;
        yUp = EDGE_Y - 1.7 + Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.62) * 4.6;
        zUp = EDGE_Z + 0.75 - u * u * 4.6; }
      const w = windI * windI * (3 - 2 * windI); // smoothstep wind
      d.m.position.set(d.xo * (0.35 + flowI * 0.65) + Math.sin(f * 0.09 + d.ph * 30) * 0.05,
        yFall + (yUp - yFall) * w, zFall + (zUp - zFall) * w);
      const stretch = 1.7 - w * Math.max(0, cyc - 0.3) * 0.9; // pecah jadi bulat saat naik
      d.m.scale.y = stretch;
    }
    // awan semburan mengembang di atas tepi, hanyut ke belakang plateau
    for (const pf of fallsSpray) {
      const cyc = (f / 30 * 0.16 * pf.sp + pf.ph) % 1;
      pf.m.visible = sprayI > 0.03;
      if (!pf.m.visible) continue;
      pf.m.position.set(pf.xo * (0.5 + sprayI), EDGE_Y + 0.55 + cyc * 2.1,
        EDGE_Z + 0.4 - cyc * 4.2);
      const sc = pf.sc * (0.4 + sprayI * 0.9) * (0.55 + cyc * 1.5);
      pf.m.scale.set(sc * 1.15, sc * 0.62, sc);
      pf.mat.opacity = Math.sin(cyc * Math.PI) * 0.26 * sprayI;
    }
    // busa kolam berdenyut ikut flow; angin kencang = kolam lebih tenang
    const pf2 = (0.55 + flowI * 0.6) * (1 - windI * 0.35) * (1 + Math.sin(f * 0.14) * 0.06);
    fallsPoolFoam.scale.set(1.3 * pf2, 0.62 * pf2, 0.5);
    fallsPoolFoam.material.opacity = 0.25 + flowI * 0.55;
    // panah updraft + streak angin menuju muka tebing
    FM.arrow.opacity = arrowI * 0.92;
    FM.arrowHead.opacity = arrowI;
    FM.streak.opacity = Math.max(arrowI, windI * 0.55) * 0.75;
    for (const st of fallsStreaks) {
      const cyc = (f / 30 * 0.55 * st.sp + st.ph) % 1;
      st.m.visible = FM.streak.opacity > 0.03;
      st.m.position.set(st.x, st.y + cyc * cyc * 1.6, 4.6 - cyc * 6.1);
    }
    // rumput/heather tuft miring tertiup ke arah tebing/plateau ikut wind
    for (const t of fallsTufts)
      t.m.rotation.x = -windI * (0.55 + Math.sin(f * 0.16 + t.ph) * 0.16);
    // awan badai bergeser; musim panas (cloud 0) awan menyusut hilang
    for (const cl of fallsClouds) {
      cl.g.visible = cloudI > 0.04;
      cl.g.position.x = cl.x0 + Math.sin(f * 0.006 + cl.ph) * 1.1 - f * 0.0;
      const cs = 0.35 + cloudI * 0.65;
      cl.g.scale.set(cs, cs, cs);
    }
    fallsLight.intensity = 4 * warmF + 5 * sprayI;
  } else fallsLight.intensity = 0;
  bblab.visible = !!S.blueblood && !S.blueblood.shore;
  bbshore.visible = !!S.blueblood && !!S.blueblood.shore;
  bblabLight.intensity = S.blueblood ? 5 + 5 * warmF : 0;
  dtstage.visible = !!S.dragontree;
  if (S.dragontree) {
    const mistI = S.dragontree.mist ?? 0;
    for (const pf of dtMist) {
      const cyc = (f / 30 * 0.045 + pf.ph) % 1;
      pf.m.visible = mistI > 0.03;
      pf.m.position.set(-11 + cyc * 22, pf.y + Math.sin(f * 0.02 + pf.ph * 20) * 0.22, pf.z);
      pf.m.scale.set(pf.sc * 1.9, pf.sc * 0.42, pf.sc);
      pf.mat.opacity = Math.sin(cyc * Math.PI) * 0.20 * mistI;
    }
    dtLight.intensity = 4 * warmF + 4 * mistI;
  } else dtLight.intensity = 0;
  rainStage.visible = !!S.rainGalau && !S.rainGalau.galau;
  galauStage.visible = !!S.rainGalau && !!S.rainGalau.galau;
  galauLight.intensity = (S.rainGalau && S.rainGalau.galau) ? 12 * warmF : 0;
  yoro.visible = !S.nyos && !S.marrakech && !S.playa && !S.museum && !S.ringing && !S.countit && !S.shanay && !S.oddone && !S.natron && !S.storm && !S.rainGalau && !S.falls && !S.blueblood && !S.dragontree;
  room.visible = bath.visible = !S.nyos && !S.marrakech && !S.playa && !S.museum && !S.ringing && !S.countit && !S.shanay && !S.oddone && !S.natron && !S.storm && !S.rainGalau && !S.falls && !S.blueblood && !S.dragontree;
  for (const c of clouds) c.visible = !S.nyos && !S.marrakech && !S.playa && !S.museum && !S.ringing && !S.countit && !S.shanay && !S.oddone && !S.natron && !S.storm && !S.rainGalau && !S.falls && !S.blueblood && !S.dragontree;
  if (S.museum) {
    const Mu = S.museum, ch = !!Mu.changed;
    // reset ke adegan A dulu, lalu satu perubahan ronde aktif bila changed
    if (museumObjs.portrait) museumObjs.portrait.rotation.z = 0.17;
    if (museumClockMinute) museumClockMinute.visible = true;
    for (const nm of ['jarBand', 'jarPlain']) { const o = museumObjs[nm];
      if (o) o.position.set(o.userData.home[0], o.userData.home[1], -1.05); }
    if (ch && Mu.round === 1 && museumObjs.portrait) museumObjs.portrait.rotation.z = -0.17;
    if (ch && Mu.round === 2 && museumClockMinute) museumClockMinute.visible = false;
    if (ch && Mu.round === 3 && museumObjs.jarBand && museumObjs.jarPlain) {
      const a = museumObjs.jarBand, b = museumObjs.jarPlain;
      a.position.set(b.userData.home[0], b.userData.home[1], -1.05);
      b.position.set(a.userData.home[0], a.userData.home[1], -1.05);
    }
    if (museumMask) museumMask.visible = !!Mu.mask;
    museumLight.intensity = 14 * warmF;
  } else museumLight.intensity = 0;
  if (S.playa) {
    const P_ = S.playa, push = P_.push || 0;
    PM.pond.opacity = 0.38 * (P_.pond || 0);
    PM.ice.opacity = 0.2 * (P_.ice || 0);
    const showPanels = (P_.ice || 0) > 0.25;
    for (const pn of playaPanels) { pn.m.visible = showPanels;
      pn.m.position.set(pn.x0 + push * 0.7, 0.12, pn.z0 - push * 3.2); }
    playaHeroPanel.visible = showPanels;
    playaHeroPanel.position.set(0, 0.13, 3.5 - push * 4.5);
    if (playaHero) playaHero.position.z = 2.2 - push * 4.5;
    for (const mv of playaMovers) mv.m.position.z = mv.z0 - push * 1.6;
    const blinkOn = !!P_.gps && (f % 36) < 7;
    for (const bl of playaBlinks) bl.visible = blinkOn;
  }
  if (S.ringing) {
    const R_ = S.ringing, rp = R_.ring || 0;
    ringWaves.forEach((w, i) => {
      const ph = (rp + i / 3) % 1;
      w.visible = rp > 0;
      w.scale.setScalar(0.7 + ph * 3.2);
      w.material.opacity = rp > 0 ? (1 - ph) * 0.85 : 0;
    });
    for (const fg of surveyFlags) fg.visible = !!R_.survey;
    KM.magma.opacity = 0.9 * (R_.magma || 0);
    KM.frost.opacity = 0.85 * (R_.frost || 0);
    KM.tension.opacity = 0.9 * (R_.tension || 0);
    ringingLight.intensity = rp > 0 ? 10 * warmF * (1 - rp * 0.5) : 4 * warmF;
  } else ringingLight.intensity = 0;
  if (S.countit) {
    const evs = S.countit.events || [];
    meteorPool.forEach((mp, i) => {
      const e = evs[i];
      if (!e) { mp.grp.visible = false; return; }
      mp.grp.visible = true;
      mp.grp.position.set(e.x, e.y, -12);
      mp.grp.rotation.z = e.ang;
      const col = e.col === 'gold' ? '#ffd76a' : e.col === 'red' ? '#ff4a3a' : '#f4f8ff';
      mp.headMat.color.set(col); mp.tailMat.color.set(col);
      mp.headMat.opacity = e.alpha;
      mp.tailMat.opacity = e.plane ? 0 : e.alpha * 0.55;
      mp.tail.scale.x = e.len; mp.tail.position.x = -e.len / 2;
      const hs = e.plane ? 0.8 : 1 + e.alpha * 0.5;
      mp.head.scale.setScalar(hs);
    });
    countitLight.intensity = 7 * warmF;
  } else countitLight.intensity = 0;
  if (S.shanay) {
    const Sh = S.shanay, steamI = Sh.steam ?? 0.7;
    for (const pf of steamPuffs) {
      const cyc = (f / 30 * 0.14 * pf.sp + pf.ph) % 1;
      pf.m.visible = steamI > 0.03;
      pf.m.position.set(pf.x + Math.sin(f * 0.02 + pf.ph * 9) * 0.3, 0.3 + cyc * 2.1, pf.z);
      const sc = pf.sc * (0.55 + cyc * 1.15);
      pf.m.scale.set(sc * 1.5, sc * 0.55, sc);
      pf.mat.opacity = Math.sin(cyc * Math.PI) * 0.17 * steamI;
    }
    for (const bb of bubblePool) {
      const cyc = (f / 30 * 0.9 + bb.ph) % 1;
      const sc = 0.5 + Math.sin(cyc * Math.PI) * 1.1 * (0.4 + steamI * 0.6);
      bb.m.scale.set(sc, sc * 0.55, sc);
    }
    SM.fault.opacity = 0.9 * (Sh.fault || 0);
    SM.rain.opacity = 0.85 * (Sh.rain || 0);
    for (const rs of rainStreaks) {
      rs.m.visible = (Sh.rain || 0) > 0.03;
      const cyc = (f / 30 * 0.85 + rs.ph) % 1;
      rs.m.position.set(rs.x + cyc * 1.4, 6.5 - cyc * 6.5, rs.z);
    }
    if (probeNeedle) probeNeedle.rotation.z = 2.25 - (Sh.temp ?? 0.86) * 4.5;
    shanayLight.intensity = 5 * warmF + 6 * (Sh.fault || 0);
  } else shanayLight.intensity = 0;
  if (S.marrakech) {
    if (S.cups7) S.cups7.forEach((c, i) => { const g = cupMeshes[i]; if (!g) return;
      g.visible = true; g.position.set(c.x - MX, 1.5 + (c.lift || 0), c.z); });
    const cn = S.coin || {};
    coinMesh.visible = coinStar.visible = !!cn.visible;
    if (cn.visible) { coinMesh.position.set(cn.x - MX, 1.53, cn.z); coinStar.position.set(cn.x - MX, 1.64 + 0.05 * Math.sin(f * 0.3), cn.z); coinStar.rotation.y = f * 0.12; }
    cupGlow.visible = !!cn.glow;
    if (cn.glow) cupGlow.position.set(cn.glowX - MX, 1.52, cn.glowZ || 0);
    marrakechLight.intensity = 13 * warmF;
  } else marrakechLight.intensity = 0;
  if (S.nyos) {
    const lit = (groups, frac) => groups.forEach((lamps, i) => {
      const on = i < Math.round((frac ?? 1) * groups.length);
      for (const m of lamps) m.visible = on; });
    lit(nyosLampValley, S.nyosLamps);   // fraksi rumah lembah yang lampunya menyala
    lit(nyosLampRidge, S.nyosRidge);    // punggungan bertahan lebih lama
    nyosPipes.visible = !!S.pipe;
    nyosCattle.visible = S.cattle !== false;
    nyosCups.visible = !!S.cups;
    if (S.cups) nyosCupMeshes.forEach((g, i) => { // cangkir meluncur cepat teaser
      g.position.x = -1.8 + i * 0.6 + Math.sin(f * 0.32 + i * 2.1) * 0.34;
      g.position.z = Math.cos(f * 0.32 + i * 2.1) * 0.16; });
    nyosLight.intensity = 12 * warmF;
  } else nyosLight.intensity = 0;
  if (S.balls) S.balls.forEach((b, i) => { const qb = quizBalls[i]; if (!qb) return;
    qb.g.visible = true; qb.g.position.set(b.x - QX, b.y, b.z);
    qb.g.scale.setScalar(b.s || 1); qb.mat.color.set(b.color); });
  if (window.__origHills) for (const h of window.__origHills) h.visible = !S.yoro && !S.nyos && !S.marrakech && !S.playa && !S.museum && !S.ringing && !S.countit && !S.shanay && !S.oddone && !S.natron && !S.storm && !S.rainGalau && !S.falls && !S.blueblood && !S.dragontree;          // wet footprints (shot 13)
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
