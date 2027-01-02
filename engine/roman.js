FACE.talk = { eye: ["dot", "dot"], brow: [0, 0], mouth: "o" };
FACE.snore = { eye: ["dash", "dash"], brow: [0, -1], mouth: "o" };
FACE.stubborn = { eye: ["lid", "lid"], brow: [4, -3], mouth: "frown" };
FACE.squint = { eye: ["slit", "slit"], brow: [3, -2], mouth: "dash" };
FACE.worried = { eye: ["small", "small"], brow: [-5, 3], mouth: "wave" };
FACE.plead = { eye: ["shock", "shock"], brow: [-6, 2], mouth: "o" };

// ---------------- Roman-era cast (our own designs), built on the Pen / blob / face helpers above ----------------
const STEEL = "#aeb6bf", BRASS = "#d9a845", LEATHER = "#7a4a2a";
export const OUTFITS = {
  legion: { tunic: "#b8322f", cape: "#8f2228", skin: SKIN, helmet: true, armor: true, spear: true, shield: true },
  old: { tunic: "#9c4a3c", cape: "#6e3330", skin: "#f3d6bb", helmet: "old", armor: true, spear: true, shield: false, beard: "#f4f1ea", brows: "#f4f1ea" },
  toga: { tunic: "#f1ead8", skin: "#f5c9a0", toga: "#6b3c8f", hair: "#3b2a20", stout: true },
  civA: { tunic: "#4f7fb8", skin: "#f5c9a0", hair: "#5a3b2a" },
  civB: { tunic: "#d9a441", skin: SKIN, hair: "#2b211c", dress: "#c25a7a" },
  civC: { tunic: "#5d8a3a", skin: "#c99067", hair: "#1e1714", stout: true },
  workA: { tunic: "#8a5d3b", skin: "#f5c9a0", cap: "#c2733a", apron: "#d8c9a6" },
  workB: { tunic: "#3f6a6f", skin: "#ecd0b6", cap: "#5b4a8a", moustache: "#4a3020" },
  // ---- "Don't Answer the Well" fixed cast: BIG-HEAD identity (kepala sangat besar,
  // badan kartu pendek, kaki stick pendek) — tiap karakter beda rambut/warna/aksesori ----
  father: { big: 150, tunic: "#2e4a6b", skin: "#f5c9a0", hair: "#1d1712", pants: "#23272e", shoes: "#4a3423", shirt: true, scarf: "#c22e2e" },
  mother: { big: 148, tunic: "#f2e3c2", skin: "#ffe2c2", hair: "#5a341e", dress: "#1f6f6b", longHair: "#5a341e", sweater: true, hairpin: "#e0a81e", shoes: "#5a3b2a" },
  mia: { big: 160, tunic: "#e8a812", skin: "#ffe2c2", hair: "#241a16", dress: "#e8a812", clip: "#c22e2e", twintails: "#241a16", bunny: true, shoes: "#8a3a2a" },
  grandma: { big: 146, tunic: "#7a4fa3", skin: "#f3d6bb", hair: "#c9c4bb", dress: "#53386f", bun: "#b9b4ac", beads: true, glasses: true, sash: "#e0a81e", shoes: "#3a2e3a" },
  headman: { big: 150, tunic: "#8a5a30", skin: "#e8c39a", cap: "#3f5a3a", pants: "#40382e", shoes: "#33261a", cardigan: true, cane: true, moustache: "#f0ece2", brows: "#f0ece2" },
  wellgirl: { big: 162, tunic: "#e3e0d2", skin: "#ece7d8", dress: "#d8d5c8", faceHair: "#100c0a", shoes: "#d8d5c8" },
  // ---- Bloody Mary cast: desain default kit, beda rambut/kostum saja ----
  lena: { big: 154, tunic: "#11161f", skin: "#232b38", hair: "#05070a", dress: "#0b0f16", longHair: "#05070a", shoes: "#05070a" },
  june: { big: 150, tunic: "#10141c", skin: "#1e2632", hair: "#05070a", pants: "#0a0e14", shirt: true, shoes: "#05070a" },
  // ---- Yoro Honduras cast (science, bukan horor): warga kota kecil Honduras ----
  yoroGirl: { big: 158, tunic: "#f2b705", skin: "#c98a5e", hair: "#241610", dress: "#f2b705", twintails: "#241610", shoes: "#7a4a2a" },
  yoroMother: { big: 148, tunic: "#17a2a8", skin: "#c98a5e", hair: "#2b1a12", dress: "#e86a92", longHair: "#2b1a12", apron: "#fff4e0", shoes: "#5a3b2a" },
  yoroFather: { big: 150, tunic: "#3f7a4a", skin: "#b97a4e", hair: "#1d120c", cap: "#d9b96a", pants: "#3a4a5a", shirt: true, shoes: "#2e2a26" },
  yoroGrandma: { big: 146, tunic: "#8a4a7a", skin: "#c99067", hair: "#d8d2c8", dress: "#5a3a6b", bun: "#cfc8bc", glasses: true, sash: "#e0a81e", shoes: "#3a2e3a" },
  padre: { big: 150, tunic: "#6b4a2f", skin: "#d9a878", hair: "#3a2a1e", beard: "#4a3828", dress: "#5a3d26", shoes: "#3a2a1a" },
  villagerA: { big: 148, tunic: "#e84a3a", skin: "#b97a4e", hair: "#1d120c", cap: "#2456a8", pants: "#2e3a4a", shirt: true, shoes: "#33302c" },
  villagerB: { big: 148, tunic: "#f28c28", skin: "#c98a5e", hair: "#241610", dress: "#2a9d8f", longHair: "#241610", shoes: "#5a3b2a" },
  villagerC: { big: 148, tunic: "#ffffff", skin: "#a86a42", hair: "#160e08", cap: "#e8e3d8", pants: "#6b4a2f", shirt: true, shoes: "#33302c" },
  mary: { big: 168, tunic: "#39424e", skin: "#9aa5b1", dress: "#2c343f", longHair: "#04060a", hair: "#04060a", shoes: "#2c343f" },
};

/** galea: iron bowl, brass brow band, cheek guards, transverse red crest */
const galea = (p, H, cx, hc, light, thick, ow, old, u) => {
  const crest = old ? "#8d4b3f" : "#d2372f", bowl = old ? "#8f8a7e" : STEEL;
  // crest (behind the bowl top)
  const cy0 = hc - H.b * 0.98;
  const cr = ellPts(cx, cy0, 0.66 * 2 * H.a, 0.42 * 2 * H.b, 180, 360, 0, 40);
  cr.push([cx + 0.66 * 2 * H.a * 0.98, cy0 + 4 * u], [cx - 0.66 * 2 * H.a * 0.98, cy0 + 4 * u]);
  const crP = [...ellPts(cx, cy0 + 2 * u, 0.62 * 2 * H.a, 0.36 * 2 * H.b, 180, 360, 0, 40)];
  p.shadedFill(crP, crest, mul(crest, [0.7, 0.62, 0.7]), light, 0.62 * 2 * H.a, 0.3);
  p.clip(crP, () => { for (let i = -9; i <= 9; i++) p.stroke([[cx + i * 7.4 * u, cy0], [cx + i * 9.4 * u, cy0 - 0.62 * H.b * Math.cos(i / 11)]], 1.4 * u, mul(crest, [0.62, 0.55, 0.62])); });
  if (old) p.clip(crP, () => { for (let i = 0; i < 6; i++) p.ell(cx + (i - 3) * 22 * u, cy0 - 18 * u - (i % 2) * 10 * u, 9 * u, 5 * u, "#6f6a5e", 0); });
  p.inkRing(crP, ow * 0.85, thick);
  p.poly(rrect(cx - 10 * u, cy0 - 6 * u, cx + 10 * u, cy0 + 6 * u, 3 * u), BRASS, 2 * u);
  // bowl: upper head cap
  const bandY = hc - H.b * 0.42;
  const bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  p.shadedFill(bp, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => {
    p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 4 * u, "#ffffff55");
    if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (3 + (i % 3) * 2) * u, (2 + (i % 2)) * u, "#8a4b22", 0);
  });
  p.inkRing(bp, ow * 0.9, thick);
  p.band([[cx - H.a * 1.04, bandY], [cx + H.a * 1.04, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
  for (const s of [-1, 1]) p.dot(cx + s * 0.55 * H.a, bandY, 2.2 * u, "#fff3c4");
};
const cheeks = (p, H, cx, hc, light, ow, old, u) => {
  const bowl = old ? "#8f8a7e" : STEEL;
  for (const s of [-1, 1]) {
    const x0 = cx + s * 0.78 * H.a, x1 = cx + s * 1.07 * H.a, y0 = hc - H.b * 0.42, y1 = hc + H.b * 0.48;
    const pts = [[x0, y0], [x1, y0], [x1 - s * 0.04 * H.a, y1 - 0.1 * H.b], [x0 + s * 0.06 * H.a, y1], [x0 - s * 0.05 * H.a, (y0 + y1) / 2]];
    p.shadedFill(pts, bowl, mul(bowl, [0.62, 0.64, 0.72]), light, 0.2 * H.a, 0.3);
    p.poly(pts, null, ow * 0.8);
    p.dot((x0 + x1) / 2, (y0 + y1) / 2 - 0.05 * H.b, 2.2 * u, BRASS);
  }
};
const cobweb = (p, cx, cy, r, u) => {
  const g = p.g; g.save(); g.globalAlpha = 0.8;
  for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); p.stroke([[cx, cy], [cx + Math.cos(a) * r, cy + Math.sin(a) * r]], 1.1 * u, "#f2f2f2"); }
  for (let k = 1; k <= 4; k++) { const rr = r * k / 4.3, pts = []; for (let i = 0; i < 7; i++) { const a = -Math.PI * (0.05 + 0.9 * i / 6); pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } p.stroke(pts, 1 * u, "#f2f2f2"); }
  g.restore();
};

/** front-facing Roman-era character. opts: expr, blink, look, facing, seed, L/R arm poses, tilt, headTilt, bob, nohelmet, light */
export const romanFront = (p, key, opts = {}) => {
  const O = typeof key === "string" ? OUTFITS[key] : key;
  const { expr = "neutral", blink = 0, look = 0, facing = 0, seed = 3, L = "hang", R = O.spear ? "spear" : "hang", tilt = 0, headTilt = 0,
    bob = 0, nohelmet = false, light = rad(-120), web = false, step = 0 } = opts;
  const lid = lidOf(blink), skin = O.skin ?? SKIN;
  const H = headBlob(seed, O.big || 118, facing), W = 2 * H.a, HH = 2 * H.b, u = W / 100;
  // big-head cast: torso + kaki dipendekkan supaya kepala mendominasi frame
  const torsoL = O.big ? 0.82 : (O.stout ? 1.12 : 1.08), legsL = O.big ? 0.78 : 1.38, sole = 975;
  const torsoBot = sole - legsL * HH - bob * HH, chin = torsoBot - torsoL * HH, hc = chin - H.b, hipY = torsoBot - 0.12 * HH;
  const thick = thickAngle(light), ow = 5 * u, cx = 300;
  const legCol = O.pants || mix(O.tunic, INK, 0.62), armCol = mix(O.tunic, INK, 0.5);
  const helmet = !!O.helmet && !nohelmet, old = O.helmet === "old";
  p.rot = null;
  // ---- cape behind everything ----
  if (O.cape) {
    const cp = [[cx - 0.48 * W, chin + 0.08 * HH], [cx + 0.48 * W, chin + 0.08 * HH], [cx + 0.62 * W, sole - 0.55 * HH], [cx + 0.2 * W, sole - 0.45 * HH], [cx - 0.2 * W, sole - 0.5 * HH], [cx - 0.62 * W, sole - 0.55 * HH]];
    p.gradFill(cp, O.cape, mul(O.cape, [0.6, 0.6, 0.7]), light); p.inkRing(cp, ow * 0.8, thick);
  }
  // ---- legs ----
  const dress = !!O.dress;
  for (const side of [-1, 1]) {
    const up = Math.max(0, Math.sin(Math.PI * 2 * (step + (side > 0 ? 0.5 : 0)))) * 30 * (step ? 1 : 0);
    const hx = cx + side * 16 * u, fx = cx + side * 22 * u, fy = sole - 4 * u - up;
    p.stroke(curve([hx, hipY], [(hx + fx) / 2 + side * 2 * u, (hipY + fy) / 2], [fx, fy]), 5.8 * u, legCol);
    const sandal = O.shoes || (O.helmet ? LEATHER : "#5a3b2a");
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u + 3, INK);
    p.stroke([[fx - side * 3 * u, fy], [fx + side * 13 * u, fy + 0.5 * u]], 7.5 * u, sandal);
    if (O.helmet) for (let k = 1; k <= 3; k++) p.stroke([[fx - 4 * u, fy - k * 0.07 * HH], [fx + 4 * u, fy - k * 0.07 * HH - 2 * u]], 2 * u, LEATHER);
  }
  if (O.longHair) { // hair falling behind the shoulders (fixed cast: mother)
    const lh = [[cx - 0.52 * W, hc - 0.1 * HH], [cx + 0.52 * W, hc - 0.1 * HH], [cx + 0.46 * W, torsoBot + 0.1 * HH], [cx + 0.2 * W, torsoBot - 0.02 * HH], [cx - 0.2 * W, torsoBot + 0.06 * HH], [cx - 0.46 * W, torsoBot + 0.1 * HH]];
    p.gradFill(lh, O.longHair, mul(O.longHair, [0.62, 0.6, 0.68]), light); p.inkRing(lh, ow * 0.8, thick);
  }
  // ---- upper body ----
  p.rot = tilt ? [rad(tilt), cx, hipY] : null;
  const T = { a: (0.4 * W) / 1.06 * (O.stout ? 1.12 : 1), b: 0.5 * (torsoBot - (chin - 0.25 * HH)), nTop: 2.2, nBot: 2.6, egg: O.stout ? 0.17 : 0.12, asym: 0.04 * facing, rot: 0, noise: 0.006, seed: seed + 7 };
  const tcx = cx + 3 * u * facing, tcy = torsoBot - T.b, tp = blobPts(tcx, tcy, T);
  const S = (side) => [tcx + side * 0.85 * T.a, chin + 0.12 * HH];
  const arm = (side, pose) => {
    const s = S(side), X = (k) => tcx + side * (T.a * 1.1 + k * u);
    switch (pose) {
      case "spear": return { pts: [s, [X(6), s[1] + 0.42 * HH], [X(10), s[1] + 0.2 * HH]], front: false };
      case "point": return { pts: [s, [X(28), s[1] - 0.02 * HH], [X(62), s[1] - 0.1 * HH]], front: false, finger: true };
      case "up": return { pts: [s, [X(14), s[1] - 0.3 * HH], [X(22), s[1] - 0.75 * HH]], front: false };
      case "wave": return { pts: [s, [X(16), s[1] - 0.2 * HH], [X(30 + 10 * Math.sin(opts.wv || 0)), s[1] - 0.62 * HH]], front: false };
      case "hip": return { pts: [s, [X(22), s[1] + 0.3 * HH], [tcx + side * T.a * 0.95, torsoBot - 0.3 * HH]], front: false };
      case "belly": return { pts: [s, [X(8), s[1] + 0.45 * HH], [tcx + side * 0.25 * T.a, torsoBot - 0.35 * HH]], front: true };
      case "temple": return { pts: [s, [X(26), s[1] + 0.05 * HH], [cx + side * (H.a + 16 * u), hc - 0.1 * HH]], front: false, swirl: true };
      case "lift": return { pts: [s, [X(20), s[1] - 0.25 * HH], [X(4), s[1] - 0.82 * HH]], front: false };
      case "shield": return { pts: [s, [X(4), s[1] + 0.4 * HH], [tcx + side * 0.6 * T.a, torsoBot - 0.1 * HH]], front: true };
      case "cross": return { pts: [s, [X(2), s[1] + 0.38 * HH], [tcx - side * 0.45 * T.a, s[1] + 0.32 * HH]], front: true };
      case "reach": { const lf = (opts.lift || 0) * 0.62 * HH; return { pts: [s, [X(42), s[1] - 0.12 * HH - lf * 0.6], [X(82), s[1] - 0.5 * HH - lf]], front: false }; }
      case "cheek": return { pts: [s, [X(16), s[1] + 0.05 * HH], [cx + side * (H.a + 2 * u), hc + 0.25 * H.b]], front: false };
      case "thumb": return { pts: [s, [X(20), s[1] + 0.12 * HH], [X(44), s[1] - 0.12 * HH]], front: false, thumb: true };
      default: return { pts: [s, [X(4), s[1] + 0.48 * HH], [X(3), chin + 1.04 * HH]], front: false };
    }
  };
  const arms = [arm(-1, L), arm(1, R)];
  const drawArm = (a) => {
    p.stroke(curve(a.pts[0], a.pts[1], a.pts[2]), 5.2 * u, armCol);
    const [hx, hy] = a.pts[2];
    p.dot(hx, hy, 5.5 * u);
    if (a.finger) { const dx = a.pts[2][0] - a.pts[1][0], dy = a.pts[2][1] - a.pts[1][1], l = Math.hypot(dx, dy); p.stroke([[hx, hy], [hx + dx / l * 14 * u, hy + dy / l * 14 * u]], 2.6 * u); }
    if (a.thumb) p.stroke([[hx, hy], [hx + Math.sign(hx - cx) * 6 * u, hy - 12 * u]], 2.6 * u);
  };
  // spear behind
  if (O.spear && R === "spear") {
    const [hx, hy] = arms[1].pts[2], s0 = [hx + 2 * u, sole - 2 * u], s1 = [hx - 3 * u, 70];
    p.band([s0, s1], old ? "#6d5236" : "#8a5a34", 4.2 * u, 1.4 * u, "round");
    const tip = [[s1[0] - 7 * u, s1[1] + 6 * u], [s1[0], s1[1] - 34 * u], [s1[0] + 7 * u, s1[1] + 6 * u], [s1[0], s1[1] + 14 * u]];
    p.poly(tip, old ? "#8b7c6a" : "#c9cfd6", 2 * u);
    if (web) cobweb(p, s1[0] - 2 * u, s1[1] + 60 * u, 70 * u, u);
  }
  for (const a of arms) if (!a.front) drawArm(a);
  // torso
  if (dress) {
    const D = { a: 0.5 * W * 0.98, b: 0.5 * ((sole - 0.35 * HH) - (chin - 0.2 * HH)), nTop: 2.0, nBot: 3.0, egg: 0.35, asym: 0, rot: 0, noise: 0.006, seed: seed + 9 };
    const dp = blobPts(cx, sole - 0.35 * HH - D.b, D);
    p.gradFill(dp, O.dress, mul(O.dress, SH_CLOTH), light); p.inkRing(dp, ow, thick);
  }
  // skirt / pteruges below the torso
  if (!dress) {
    const sk = [[tcx - 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 0.92 * T.a, torsoBot - 0.2 * HH], [tcx + 1.0 * T.a, torsoBot + 0.3 * HH], [tcx - 1.0 * T.a, torsoBot + 0.3 * HH]];
    p.gradFill(sk, O.pants || O.tunic, mul(O.pants || O.tunic, SH_CLOTH), light); p.poly(sk, null, ow * 0.8);
    if (O.armor) for (let i = -3; i <= 3; i++) { const x = tcx + i * 0.27 * T.a, st = [[x - 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot - 0.05 * HH], [x + 9 * u, torsoBot + 0.22 * HH], [x - 9 * u, torsoBot + 0.22 * HH]]; p.poly(st, old ? "#5e4632" : LEATHER, 1.6 * u); }
  }
  p.gradFill(tp, O.tunic, mul(O.tunic, SH_CLOTH), light);
  p.clip(tp, () => {
    if (O.armor) {
      const top = chin - 0.1 * HH, bot = torsoBot - 0.25 * HH, n = 5;
      for (let i = 0; i < n; i++) {
        const y0 = top + (bot - top) * i / n, y1 = top + (bot - top) * (i + 1) / n;
        const c = old ? (i % 2 ? "#8d8679" : "#9a9384") : (i % 2 ? "#a7b0ba" : "#bcc4cc");
        p.poly([[tcx - 1.5 * T.a, y0], [tcx + 1.5 * T.a, y0 + 3 * u], [tcx + 1.5 * T.a, y1 + 3 * u], [tcx - 1.5 * T.a, y1]], c, 1.8 * u);
      }
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.2 * HH], [tcx + 1.4 * T.a, torsoBot - 0.2 * HH]], LEATHER, 0.08 * HH, 1.5 * u);
      for (let i = -2; i <= 2; i++) p.dot(tcx + i * 0.3 * T.a, torsoBot - 0.2 * HH, 2.4 * u, BRASS);
      if (old) for (let i = 0; i < 5; i++) p.ell(tcx + Math.sin(i * 1.7) * 0.7 * T.a, top + (bot - top) * ((i * 0.31) % 1), 6 * u, 3 * u, "#8a4b22", 0);
    } else {
      p.band([[tcx - 1.4 * T.a, torsoBot - 0.24 * HH], [tcx + 1.4 * T.a, torsoBot - 0.24 * HH]], O.apron ? "#5a3b2a" : "#e2c27a", 0.05 * HH, 1.2 * u);
      if (O.toga) p.band([[tcx - 1.0 * T.a, chin - 0.1 * HH], [tcx + 1.1 * T.a, torsoBot - 0.1 * HH]], O.toga, 0.16 * HH, 1.6 * u);
      if (O.apron) p.poly([[tcx - 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.55 * T.a, torsoBot - 0.2 * HH], [tcx + 0.6 * T.a, torsoBot + 0.2 * HH], [tcx - 0.6 * T.a, torsoBot + 0.2 * HH]], O.apron, 1.6 * u);
      p.stroke([[tcx - 0.2 * T.a, chin + 0.02 * HH], [tcx, chin + 0.16 * HH], [tcx + 0.2 * T.a, chin + 0.02 * HH]], 2 * u);
      if (O.shirt) { // grey work shirt: collar + button placket
        p.poly([[tcx - 0.34 * T.a, chin - 0.04 * HH], [tcx, chin + 0.24 * HH], [tcx + 0.34 * T.a, chin - 0.04 * HH], [tcx + 0.16 * T.a, chin - 0.1 * HH], [tcx, chin + 0.1 * HH], [tcx - 0.16 * T.a, chin - 0.1 * HH]], mul(O.tunic, [0.72, 0.74, 0.8]), 1.6 * u);
        p.stroke([[tcx, chin + 0.24 * HH], [tcx, torsoBot - 0.28 * HH]], 2 * u);
        for (let k = 0; k < 4; k++) p.dot(tcx, chin + (0.34 + k * 0.17) * HH, 2.2 * u, "#2e3238");
        p.poly(rrect(tcx + 0.28 * T.a, chin + 0.34 * HH, tcx + 0.62 * T.a, chin + 0.52 * HH, 2 * u), mul(O.tunic, [0.82, 0.84, 0.88]), 1.4 * u);
      }
      if (O.sweater) for (let k = 0; k < 5; k++) p.stroke([[tcx - 1.3 * T.a, chin + (0.18 + k * 0.17) * HH], [tcx + 1.3 * T.a, chin + (0.18 + k * 0.17) * HH]], 1.6 * u, "#d8c8a4");
      if (O.cardigan) { // open brown cardigan over a cream shirt
        p.poly([[tcx - 0.3 * T.a, chin - 0.05 * HH], [tcx + 0.3 * T.a, chin - 0.05 * HH], [tcx + 0.42 * T.a, torsoBot - 0.2 * HH], [tcx - 0.42 * T.a, torsoBot - 0.2 * HH]], "#efe6d2", 1.6 * u);
        for (let k = 0; k < 3; k++) p.dot(tcx + 0.52 * T.a, chin + (0.3 + k * 0.24) * HH, 2.4 * u, "#3a2a1a");
      }
    }
  });
  p.inkRing(tp, ow, thick);
  if (O.armor) for (const s of [-1, 1]) { // shoulder plates
    const sp = ellPts(tcx + s * 0.72 * T.a, chin + 0.1 * HH, 0.42 * T.a, 0.13 * HH, 180, 360, s * 8, 20);
    p.poly(sp, old ? "#9a9384" : "#c5ccd3", 1.8 * u);
  }
  if (O.moss) {/* reserved */}
  for (const a of arms) if (a.front) drawArm(a);
  // ---- fixed-cast props (held, drawn over the torso) ----
  if (opts.flash) { const [hx, hy] = arms[1].pts[2]; // father's flashlight in the right hand
    p.poly(rrect(hx - 4 * u, hy - 16 * u, hx + 26 * u, hy + 2 * u, 4 * u), "#2e3238", 2 * u);
    p.ell(hx + 27 * u, hy - 7 * u, 6 * u, 9 * u, "#ffe9a8", 2 * u); p.dot(hx + 27 * u, hy - 7 * u, 2.6 * u, "#fffbe8");
  }
  if (O.beads) { const [hx, hy] = arms[0].pts[2]; // grandma's prayer beads looped in the left hand
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; p.dot(hx + Math.cos(a) * 13 * u, hy + 16 * u + Math.sin(a) * 20 * u, 3 * u, i % 3 ? "#5a3a22" : "#8a5a34"); }
  }
  if (O.cane) { const [hx, hy] = arms[1].pts[2]; // village head's walking stick to the ground
    p.band([[hx + 2 * u, hy - 14 * u], [hx + 10 * u, sole - 2 * u]], "#5a3d22", 4.5 * u, 1.6 * u, "round");
    p.stroke([[hx + 2 * u, hy - 14 * u], [hx - 10 * u, hy - 20 * u]], 4.5 * u, "#5a3d22");
  }
  if (O.bunny && opts.bunny !== false) bunnyAt(p, cx, torsoBot - 0.42 * HH, 0.62 * u, light);
  // shield in front, held by the left hand
  if (O.shield && L === "shield") {
    const sx = tcx - 0.55 * T.a, sy = torsoBot + 0.05 * HH, sw = 0.36 * W, sh = 0.78 * HH;
    const sp = rrect(sx - sw, sy - sh, sx + sw, sy + sh, 8 * u);
    p.gradFill(sp, "#c0302c", "#7d1d22", light);
    p.clip(sp, () => {
      p.band([[sx - sw, sy], [sx + sw, sy]], BRASS, 6 * u, 1.2 * u);
      p.band([[sx, sy - sh], [sx, sy + sh]], BRASS, 6 * u, 1.2 * u);
      for (const s of [-1, 1]) { p.stroke([[sx + s * 12 * u, sy - 14 * u], [sx + s * 34 * u, sy - 46 * u], [sx + s * 22 * u, sy - 44 * u], [sx + s * 46 * u, sy - 74 * u]], 3.5 * u, BRASS); p.stroke([[sx + s * 12 * u, sy + 14 * u], [sx + s * 34 * u, sy + 46 * u], [sx + s * 22 * u, sy + 44 * u], [sx + s * 46 * u, sy + 74 * u]], 3.5 * u, BRASS); }
      p.stroke(ellPts(sx - sw * 0.5, sy - sh * 0.7, sw * 0.3, sh * 0.1, 200, 320, 0, 10), 3 * u, "#ffffff44");
    });
    p.ell(sx, sy, 13 * u, 13 * u, "#e6c068", 2.2 * u);
    p.inkRing(sp, ow, thick);
  }
  // ---- head ----
  const [cpx, cpy] = rotAbout([cx, chin], rad(tilt), [cx, hipY]);
  const Ah = tilt + headTilt;
  p.rot = Ah ? [rad(Ah), cx, chin, cpx - cx, cpy - chin] : null;
  if (helmet) galea(p, H, cx, hc, light, thick, ow, old, u);
  const hp = blobPts(cx, hc, H);
  if (O.hair && !helmet) { const hb = blobPts(cx, hc - 0.03 * HH, { ...H, a: H.a * 1.04, b: H.b * 1.05 }); p.poly(hb, O.hair, 0); }
  p.shadedFill(hp, skin, mul(skin, SH_SKIN), light, H.a);
  p.inkRing(hp, ow, thick);
  if (helmet) {
    const bandY = hc - H.b * 0.42, bp = ellPts(cx, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
    p.shadedFill(bp, old ? "#8f8a7e" : STEEL, mul(old ? "#8f8a7e" : STEEL, [0.62, 0.64, 0.72]), light, H.a, 0.4);
    p.clip(bp, () => { p.stroke(ellPts(cx - 20 * u, bandY - 0.3 * H.b, 0.25 * H.a, 0.18 * H.b, 200, 300, 0, 16), 5 * u, "#ffffff66");
      if (old) for (let i = 0; i < 9; i++) p.ell(cx + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
    p.poly(bp, null, ow * 0.9);
    p.band([[cx - H.a * 1.05, bandY], [cx + H.a * 1.05, bandY]], old ? "#a88a4a" : BRASS, 7 * u, 1.8 * u, "round");
    p.poly(rrect(cx - 4 * u, bandY - 0.55 * H.b, cx + 4 * u, bandY - 3 * u, 2 * u), old ? "#a88a4a" : BRASS, 1.5 * u);
    cheeks(p, H, cx, hc, light, ow, old, u);
  } else if (O.cap) hatOn(p, { hat: "cap", cap: O.cap, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.hair) hatOn(p, { hat: "hair", hair: O.hair, jacket: O.tunic }, hp, H, cx, hc, light, seed, facing, false);
  else if (O.helmet && nohelmet) { // bald old head with white side tufts
    for (const s of [-1, 1]) p.ell(cx + s * 0.9 * H.a, hc - 0.1 * H.b, 0.22 * H.a, 0.3 * H.b, "#f4f1ea", 3 * u);
  }
  if (O.beard) {
    const bd = blobPts(cx + 6 * u * facing, hc + 0.85 * H.b, { a: 0.62 * H.a, b: 0.75 * H.b, nTop: 2.4, nBot: 1.6, egg: -0.35, asym: 0, rot: 0, noise: 0.02, seed: seed + 4 });
    p.shadedFill(bd, O.beard, mul(O.beard, [0.86, 0.86, 0.92]), light, 0.6 * H.a, 0.3);
    p.clip(bd, () => { for (let i = -3; i <= 3; i++) p.stroke([[cx + i * 9 * u, hc + 0.45 * H.b], [cx + i * 7 * u, hc + 1.35 * H.b]], 1.2 * u, "#c9c4bb"); });
    p.inkRing(bd, ow * 0.8, thick);
  }
  faceFront(p, cx, hc, W, expr, facing, look, lid, helmet, skin, O.beard ? O.beard : O.moustache, !!O.stout);
  // ---- identitas cast: aksesori khas per karakter (terbaca di HP) ----
  if (O.scarf) { // ayah: syal merah melingkar + ujung menjuntai
    p.band([[cx - 0.62 * H.a, chin + 0.02 * HH], [cx + 0.62 * H.a, chin + 0.02 * HH]], O.scarf, 0.16 * HH, 2.2 * u, "round");
    p.poly([[cx + 0.3 * H.a, chin + 0.08 * HH], [cx + 0.58 * H.a, chin + 0.08 * HH], [cx + 0.5 * H.a, chin + 0.52 * HH], [cx + 0.24 * H.a, chin + 0.44 * HH]], O.scarf, 2 * u);
    for (let k = 0; k < 3; k++) p.stroke([[cx + (0.28 + k * 0.1) * H.a, chin + 0.46 * HH], [cx + (0.28 + k * 0.1) * H.a, chin + 0.56 * HH]], 2 * u, O.scarf);
  }
  if (O.sash) p.band([[tcx - 1.2 * T.a, torsoBot - 0.42 * HH], [tcx + 1.2 * T.a, torsoBot - 0.42 * HH]], O.sash, 0.13 * HH, 2 * u); // nenek: sabuk emas
  if (O.glasses) { // nenek: kacamata bulat besar
    for (const sd of [-1, 1]) { const gx = cx + 7 * u * facing + sd * 0.34 * H.a, gy = hc - 0.06 * H.b;
      p.stroke(ellPts(gx, gy, 0.3 * H.a, 0.3 * H.b, 0, 360, 0, 28), 3.4 * u, "#2a211c"); }
    p.stroke([[cx - 0.08 * H.a, hc - 0.1 * H.b], [cx + 0.08 * H.a, hc - 0.1 * H.b]], 3 * u, "#2a211c");
  }
  if (O.twintails) for (const sd of [-1, 1]) { // Mia: kuncir dua menjuntai
    const tp2 = [[cx + sd * 0.82 * H.a, hc - 0.45 * H.b], [cx + sd * 1.18 * H.a, hc - 0.1 * H.b],
      [cx + sd * 1.12 * H.a, chin + 0.34 * HH], [cx + sd * 0.86 * H.a, chin + 0.2 * HH], [cx + sd * 0.8 * H.a, hc + 0.1 * H.b]];
    p.gradFill(tp2, O.twintails, mul(O.twintails, [0.7, 0.68, 0.75]), light); p.inkRing(tp2, ow * 0.8, thick);
    p.dot(cx + sd * 0.9 * H.a, hc - 0.42 * H.b, 5 * u, "#c22e2e");
  }
  if (O.hairpin) { const hx2 = cx - 0.66 * H.a, hy2 = hc - 0.62 * H.b; // ibu: jepit emas + bunga
    p.stroke([[hx2 - 16 * u, hy2 + 8 * u], [hx2 + 18 * u, hy2 - 10 * u]], 3.4 * u, O.hairpin);
    for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2; p.ell(hx2 + 20 * u + Math.cos(a) * 8 * u, hy2 - 12 * u + Math.sin(a) * 8 * u, 6.5 * u, 6.5 * u, "#e88aa8", 1.6 * u); }
    p.dot(hx2 + 20 * u, hy2 - 12 * u, 4 * u, O.hairpin);
  }
  if (O.bun) { p.ell(cx, hc - H.b * 1.02, 0.34 * H.a, 0.3 * H.b, O.bun, 3 * u); // grandma's grey bun (sanggul)
    p.stroke(ellPts(cx, hc - H.b * 1.02, 0.24 * H.a, 0.2 * H.b, 200, 340, 0, 12), 1.6 * u, "#8a857c"); }
  if (O.clip) { const bx = cx + 0.62 * H.a, by = hc - 0.72 * H.b; // Mia's red hair clip / bow
    p.poly([[bx, by], [bx + 20 * u, by - 11 * u], [bx + 20 * u, by + 11 * u]], O.clip, 2 * u);
    p.poly([[bx, by], [bx - 4 * u, by - 15 * u], [bx + 12 * u, by - 4 * u]], O.clip, 2 * u);
    p.dot(bx + 3 * u, by, 4 * u, "#8f1d1d"); }
  if (O.faceHair) { // the well girl: black hair curtain covering the whole face
    const fh = [[cx - 0.94 * H.a, hc - 0.92 * H.b], [cx + 0.94 * H.a, hc - 0.92 * H.b], [cx + 0.86 * H.a, chin + 0.62 * HH],
      [cx + 0.5 * H.a, chin + 0.42 * HH], [cx + 0.24 * H.a, chin + 0.72 * HH], [cx, chin + 0.46 * HH], [cx - 0.24 * H.a, chin + 0.74 * HH],
      [cx - 0.5 * H.a, chin + 0.42 * HH], [cx - 0.86 * H.a, chin + 0.62 * HH]];
    p.gradFill(fh, O.faceHair, "#2a2426", light); p.inkRing(fh, ow * 0.9, thick);
    for (let i = -6; i <= 6; i++) p.stroke([[cx + i * 0.13 * H.a, hc - 0.8 * H.b], [cx + i * 0.15 * H.a + (i % 2 ? 4 : -4) * u, chin + 0.5 * HH]], 1.5 * u, i % 2 ? "#3a3438" : "#060505");
  }
  if (O.brows) for (const s of [-1, 1]) p.ell(cx + 7 * u * facing + s * 14 * u, hc - 20 * u, 11 * u, 5 * u, O.brows, 2 * u);
  if (O.beard) { // re-draw the mouth over the beard for open mouths
    if (expr === "shock" || expr === "snore") p.ell(cx + 8 * u * facing, hc + 22 * u, 6 * u, 7 * u, "#5a1e28", 2 * u);
  }
  p.rot = null;
  if (arms.some((a) => a.swirl)) { // cuckoo swirl next to the temple
    const a = arms.find((x) => x.swirl), [hx, hy] = a.pts[2], ph = opts.swirl || 0, pts = [];
    for (let i = 0; i < 40; i++) { const t = i / 40 * Math.PI * 4 + ph, r = (4 + i * 0.7) * u; pts.push([hx + Math.cos(t) * r, hy - 40 * u + Math.sin(t) * r]); }
    p.stroke(pts, 3 * u, "#ffffff"); p.stroke(pts, 1.4 * u, INK);
  }
};

/** Mia's stuffed bunny, drawn at (x,y) centre, s = unit scale */
const bunnyAt = (p, x, y, s, light = rad(-120)) => {
  const u = s * 10;
  for (const sd of [-1, 1]) { const ear = ellPts(x + sd * 3.4 * u, y - 8.6 * u, 1.9 * u, 5.2 * u, 0, 360, sd * 14, 20);
    p.gradFill(ear, "#e8e2d4", "#c9c0aa", light); p.poly(ear, null, 0.28 * u);
    p.ell(x + sd * 3.4 * u, y - 8.4 * u, 0.9 * u, 3.6 * u, "#e8a8b8", 0); }
  const bd = ellPts(x, y + 3.4 * u, 5.4 * u, 6.4 * u, 0, 360, 0, 28);
  p.gradFill(bd, "#efe8da", "#cfc4ac", light); p.poly(bd, null, 0.3 * u);
  p.ell(x, y + 4.6 * u, 3.2 * u, 4.2 * u, "#fbf6ea", 0);
  const hd = ellPts(x, y - 3.4 * u, 5.8 * u, 5.2 * u, 0, 360, 0, 28);
  p.gradFill(hd, "#f4eee0", "#d3c8ae", light); p.poly(hd, null, 0.3 * u);
  for (const sd of [-1, 1]) { p.dot(x + sd * 2.1 * u, y - 4.2 * u, 0.62 * u, "#241a16"); p.ell(x + sd * 5.6 * u, y + 6.8 * u, 2.2 * u, 1.5 * u, "#e8e2d4", 0.24 * u); }
  p.poly([[x - 0.8 * u, y - 2.4 * u], [x + 0.8 * u, y - 2.4 * u], [x, y - 1.4 * u]], "#d87a92", 0.18 * u);
  p.stroke([[x, y - 1.4 * u], [x, y - 0.6 * u]], 0.24 * u);
};
/** standalone bunny card (on the fourth chair) */
export const bunnyCard = (p) => bunnyAt(p, 300, 640, 1.15);

/** loose helmet prop card (lifted off the old soldier) */
export const helmetCard = (p) => {
  const H = headBlob(3, 118, 0), u = 2 * H.a / 100, hc = 560, light = rad(-120), thick = thickAngle(light), ow = 5 * u;
  galea(p, H, 300, hc, light, thick, ow, true, u);
  const bandY = hc - H.b * 0.42, bp = ellPts(300, bandY, H.a * 1.05, H.b * 0.66, 180, 360, 0, 48);
  // dark inside visible from below
  p.ell(300, bandY, H.a * 1.05, 0.12 * H.b, "#2a221e", 0);
  p.shadedFill(bp, "#8f8a7e", mul("#8f8a7e", [0.62, 0.64, 0.72]), light, H.a, 0.4);
  p.clip(bp, () => { for (let i = 0; i < 9; i++) p.ell(300 + Math.sin(i * 2.3) * 0.8 * H.a, bandY - (0.08 + 0.5 * ((i * 0.37) % 1)) * H.b, (4 + (i % 3) * 2) * u, (2.5 + (i % 2)) * u, "#8a4b22", 0); });
  p.poly(bp, null, ow * 0.9);
  p.band([[300 - H.a * 1.05, bandY], [300 + H.a * 1.05, bandY]], "#a88a4a", 7 * u, 1.8 * u, "round");
  cheeks(p, H, 300, hc, light, ow, true, u);
};

/** ZZZ for the sleeping guard */
export const fxZ = (p, t) => {
  const g = p.g; g.save(); g.font = "900 120px Arial Black, Arial"; g.lineJoin = "round";
  for (let i = 0; i < 3; i++) {
    const k = (t + i / 3) % 1, x = 220 + i * 70 + Math.sin(k * 6) * 20, y = 700 - k * 500, s = 0.5 + k * 0.7;
    g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = Math.min(1, (1 - k) * 2.5);
    g.lineWidth = 16; g.strokeStyle = INK; g.strokeText("Z", 0, 0); g.fillStyle = "#ffffff"; g.fillText("Z", 0, 0); g.restore();
  }
  g.restore();
};
/** falling leaf */
export const fxLeaf = (p, col) => { p.poly([[300, 380], [420, 470], [300, 620], [180, 470]], col, 14); p.stroke([[300, 400], [300, 600]], 8); };
/** dust cloud puff (k 0..1 growth) */
export const fxDust = (p, k, col = "#e8dcc4") => {
  const g = p.g; g.save(); g.globalAlpha = Math.max(0, 1 - k * k);
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, r = 90 + 150 * k; p.ell(300 + Math.cos(a) * r, 520 + Math.sin(a) * r * 0.6, 120 + 60 * k, 100 + 50 * k, col, 12); }
  p.ell(300, 520, 170 + 110 * k, 140 + 80 * k, col, 0);
  g.restore();
};
export const fxDrip = (p) => p.ell(300, 500, 40, 64, "#9fd4ff", 10);
export const fxWood = (p, seed) => { p.poly([[200, 420], [400, 400], [420, 560], [230, 600]], "#5b3d22", 14); p.stroke([[240, 450], [380, 440]], 6, "#3a2614"); p.ell(330, 520, 26, 18, "#4d7a32", 0); };

export const headCenter = (seed = 3) => { const H = headBlob(seed, 118, 0), HH = 2 * H.b; return 975 - 1.38 * HH - 1.08 * HH - H.b; };

// ================= Karakter L TERKUNCI (dipilih user 14 Des 2026) =================
// Berbadan berisi 2.5D kepala besar: badan mungil berisi, torso volume lembut
// shading sisi kanan + highlight kiri, lengan/kaki kapsul berisi, bot karet,
// kepala besar ekspresif terbaca di HP. Port dari proof ronde 3 opsi L.
// Fondasi karakter semua episode berikutnya. Bukan bean-head/desain kampung.
export const CHARL = {
  yoroGirl:   { skin:'#eeb78c', skinSh:'#d69a6e', hair:'#261c18', style:'girl', shirt:'#f6c434', pants:'#465fa0', boots:'#3a5c42' },
  yoroMother: { skin:'#dea074', skinSh:'#c48458', hair:'#261c18', style:'bun', shirt:'#40b2b8', pants:'#965478', apron:'#fcf8ee', boots:'#3a5c42' },
  yoroFather: { skin:'#cd8e62', skinSh:'#b2744c', hair:'#261c18', style:'hat', shirt:'#548c5c', pants:'#604c3a', boots:'#3a5c42' },
  yoroGrandma:{ skin:'#dea074', skinSh:'#c48458', hair:'#d8d2c8', style:'bunGrey', shirt:'#8a4a7a', pants:'#5a3a6b', glasses:true, boots:'#3a2e3a' },
  padre:      { skin:'#e8b088', skinSh:'#cc9064', hair:'#3a2a1e', style:'beard', shirt:'#6b4a2f', pants:'#5a3d26', boots:'#3a2a1a' },
  villagerA:  { skin:'#cd8e62', skinSh:'#b2744c', hair:'#1d120c', style:'cap', cap:'#2456a8', shirt:'#e84a3a', pants:'#2e3a4a', boots:'#33302c' },
  villagerB:  { skin:'#eeb78c', skinSh:'#d69a6e', hair:'#241610', style:'girl', shirt:'#f28c28', pants:'#2a9d8f', boots:'#5a3b2a' },
  villagerC:  { skin:'#c48458', skinSh:'#a86a42', hair:'#160e08', style:'cap', cap:'#e8e3d8', shirt:'#f4f0e6', pants:'#6b4a2f', boots:'#33302c' },
  // Lake Nyos (16 Des 2026): cast Kamerun BARU, bukan Yoro/kuis. Kulit cokelat
  // dalam jelas beda dari yoroGirl #eeb78c; siluet cornrows/toghu/crop.
  nyosLead:     { skin:'#6e4026', skinSh:'#59331e', hair:'#171008', style:'cornrows', headTie:'#26356e', shirt:'#146b6e', pants:'#26356e', skirt:true, pattern:'wax', patternCol:'#f2c230', patternCol2:'#7fd4c8', faceW:1.0, blush:'#a85a44', boots:'#3a2a1e' },
  nyosElder:    { skin:'#5d3822', skinSh:'#4a2c1a', hair:'#8a8378', beard:'#7a7264', style:'toghu', cap:'#1c1a22', shirt:'#1c1a22', pants:'#242028', faceW:0.9, blush:'#8a4a3a', boots:'#2a211c' },
  nyosHerder:   { skin:'#7a4a2c', skinSh:'#633c22', hair:'#14100c', style:'crop', shirt:'#b04a2e', pants:'#33302e', faceW:0.9, blush:'#a85a44', boots:'#4a3626' },
  nyosVillagerA:{ skin:'#7f5233', skinSh:'#684228', hair:'#1a100a', style:'cornrows', headTie:'#b03a5e', shirt:'#7a3a8e', pants:'#b86a2e', skirt:true, pattern:'dots', patternCol:'#f6e3b8', patternCol2:'#e86a92', faceW:0.96, blush:'#b06a50', boots:'#3a2a1e' },
  nyosVillagerB:{ skin:'#654026', skinSh:'#50321e', hair:'#120c08', style:'crop', shirt:'#2e7a4a', pants:'#5a4632', pattern:'stripes', patternCol:'#f2c230', patternCol2:'#f6e3b8', faceW:0.92, blush:'#96604a', boots:'#33302c' },
  // Marrakech 7 cups (17 Des 2026): cast BARU beda total dari Yoro/kuis/Nyos.
  // Host: fez merah + janggut pendek + djellaba krem trim teal/emas.
  marrakechHost:{ skin:'#b97a4e', skinSh:'#9c6238', hair:'#1c120c', beard:'#241610', style:'fez', shirt:'#f0e2c4', pants:'#7a4a2e', pattern:'stripes', patternCol:'#146b6e', patternCol2:'#c8922e', faceW:0.94, blush:'#c47a52', boots:'#4a2e1c' },
  marrakechGuest:{ skin:'#c98a5a', skinSh:'#a96f42', hair:'#2a1a12', style:'scarf', headTie:'#a8234e', shirt:'#146b6e', pants:'#5a2e4e', pattern:'dots', patternCol:'#f2c230', patternCol2:'#e86a92', faceW:0.92, blush:'#d48a62', boots:'#3a2a3a' },
  // Walking Stones Death Valley (18 Des 2026): cast peneliti lapangan BARU.
  // Lead: topi lebar khaki + ponytail cokelat + jaket rust + ransel teal.
  desertLead:   { skin:'#e8b088', skinSh:'#cc9064', hair:'#5a3a22', style:'field', shirt:'#b85a32', pants:'#4a4238', pack:'#146b6e', vest:'#d9c9a0', faceW:0.92, blush:'#e89a72', boots:'#5a4030' },
  desertPartner:{ skin:'#c98a5a', skinSh:'#a96f42', hair:'#3a2e26', beard:'#8a8078', style:'bucket', shirt:'#7a8a5e', pants:'#5a4a38', pack:'#8a4a32', vest:'#c9b890', faceW:0.94, blush:'#d48a62', boots:'#4a3626' },
  // Museum archive spot-the-difference (19 Des 2026): penjaga malam BARU.
  // Topi peaked navy + badge emas, janggut abu rapi, kacamata, seragam navy.
  // Mawsynram galau sample (19 Des 2026): cast Khasi BARU.
  khasiLead:    { skin:'#c98a5a', skinSh:'#a96f42', hair:'#1c120c', style:'girl', shirt:'#146b6e', pants:'#7a3040', pattern:'dots', patternCol:'#f2c230', patternCol2:'#e86a92', faceW:0.94, blush:'#d48a62', boots:'#2e3a2e' },
  khasiElder:   { skin:'#b97a4e', skinSh:'#9c6238', hair:'#8a8078', beard:'#a89e92', style:'cap', cap:'#5a4632', shirt:'#6e563e', pants:'#3e4a3a', faceW:0.92, blush:'#c47a52', boots:'#2e2a22' },
  // Ringing Rocks Pennsylvania (20 Des 2026): ranger + remaja BARU.
  rangerLead:   { skin:'#eec39a', skinSh:'#d69a6e', hair:'#8a3a22', style:'ranger', shirt:'#2e6b4e', pants:'#5a4632', vest:'#7a5230', faceW:0.92, blush:'#e89a72', boots:'#4a3424' },
  visitorTeen:  { skin:'#a8683e', skinSh:'#8a5230', hair:'#1c120c', style:'crop', shirt:'#6e3a8e', pants:'#2e3a4a', glasses:true, faceW:0.94, blush:'#c47a52', boots:'#2a211c' },
  // Count-it Atacama (21 Des 2026): astronom Chili BARU. Beanie teal +
  // rambut keriting hitam + parka mustard + syal merah; partner topi oranye.
  astroLead:    { skin:'#b97a4e', skinSh:'#9c6238', hair:'#171008', style:'astro', shirt:'#d9a02e', pants:'#2e3a4a', faceW:0.94, blush:'#c47a52', boots:'#3a2a1e' },
  astroPartner: { skin:'#8a5a36', skinSh:'#71482a', hair:'#2a1c12', beard:'#4a3a2c', style:'cap', cap:'#e86a1e', shirt:'#7a3040', pants:'#33302e', glasses:true, faceW:0.92, blush:'#a86844', boots:'#2a211c' },
  // Shanay-Timpishka Peru (22 Des 2026): peneliti + pemandu lokal BARU.
  // Lead: kepang hitam satu + topi rimba olive pita oranye + kemeja krem +
  // rompi oranye; pemandu: cap merah + janggut pendek + kemeja hijau.
  shanayLead:   { skin:'#b97a4e', skinSh:'#9c6238', hair:'#171008', style:'jungle', shirt:'#f0e2c4', pants:'#2e4a3a', vest:'#e86a1e', faceW:0.94, blush:'#c47a52', boots:'#3a2a1e' },
  shanayGuide:  { skin:'#8a5a36', skinSh:'#71482a', hair:'#1c120c', beard:'#2a1c12', style:'guide', cap:'#c23a2a', shirt:'#2e7a4a', pants:'#6b5636', faceW:0.92, blush:'#a86844', boots:'#2e2118' },
  museumGuard:  { skin:'#d9a878', skinSh:'#bc8858', hair:'#8a8078', beard:'#a89e92', style:'guard', shirt:'#26356e', pants:'#1c2438', glasses:true, faceW:0.9, blush:'#d48a62', boots:'#241c16' },
  // Odd-one-out Nairobi (23 Des 2026): ranger + dokter hewan BARU.
  // Lead: locs terikat ke atas + anting emas + kemeja coral + rompi olive;
  // vet: turban teal + janggut + kacamata + kemeja krem + stetoskop.
  safariLead:   { skin:'#5d3822', skinSh:'#4a2c1a', hair:'#120c08', style:'locs', shirt:'#e85a4a', pants:'#4a4238', vest:'#6e7a42', faceW:0.94, blush:'#8a4a3a', boots:'#3a2a1e' },
  safariVet:    { skin:'#b97a4e', skinSh:'#9c6238', hair:'#1c120c', beard:'#241610', style:'vet', shirt:'#f0e6d2', pants:'#3a4a5e', glasses:true, faceW:0.92, blush:'#c47a52', boots:'#2e2118' },
  // Lake Natron Tanzania (24 Des 2026): cast BARU beda total dari safari/
  // shanay. Lead: perempuan Maasai — rambut pendek, shuka merah kotak-kotak
  // menyilang + lilit pinggang, kalung manik-manik putih/merah/biru berlapis,
  // anting manik menjuntai. Hormat, bukan karikatur: tanpa pelebaran telinga.
  // Guide: peneliti lokal — bucket hat krem pita cokelat, kacamata, kemeja
  // biru langit, rompi cokelat (vest renderer yang ada).
  natronLead:   { skin:'#63381f', skinSh:'#4f2c18', hair:'#120c08', style:'maasai', shirt:'#b8232e', pants:'#26356e', faceW:0.94, blush:'#8a4a3a', boots:'#4a2e1c' },
  natronGuide:  { skin:'#7a4a2c', skinSh:'#633c22', hair:'#171008', style:'natronGuide', cap:'#e8dcc0', shirt:'#7fb8d8', pants:'#8a7a52', vest:'#7a5230', glasses:true, faceW:0.92, blush:'#a85a44', boots:'#33261a' },
  // Quiz higher-or-lower padang badai (25 Des 2026): storm chaser BARU
  // beda total dari natron/safari/shanay. Lead: perempuan kulit gelap,
  // helm putih, rambut streak perak, jaket navy garis reflektif perak,
  // bot hujan kuning. Partner: kulit terang, bob hitam, jas hujan pink
  // berhood, bot navy.
  stormLead:    { skin:'#654026', skinSh:'#50321e', hair:'#2a2a32', style:'stormLead', shirt:'#1e3a6e', pants:'#2e3440', faceW:0.94, blush:'#96604a', boots:'#f2c230' },
  stormPartner: { skin:'#f2c9a4', skinSh:'#d9a878', hair:'#171008', style:'stormPartner', shirt:'#e85a92', pants:'#3a4a5e', faceW:0.94, blush:'#f49682', boots:'#26356e' },
  // Upward waterfall Peak District (31 Des 2026): pendaki BARU beda total
  // dari stormLead/stormPartner/natron/safari. Lead: perempuan kulit
  // terang, beanie mustard, kepang pirang samping, jaket waterproof merah
  // bata, ransel teal. Partner: laki-laki kulit sawo, flat cap cokelat,
  // janggut pendek, jaket teal, syal krem, ransel oranye.
  hikerLead:    { skin:'#f0c8a0', skinSh:'#d9a878', hair:'#c8923a', style:'hikerLead', shirt:'#b83a2a', pants:'#3a3f4a', pack:'#146b6e', faceW:0.94, blush:'#e89a72', boots:'#4a3424' },
  hikerPartner: { skin:'#b97a4e', skinSh:'#9c6238', hair:'#2a1c12', beard:'#3a2a1c', style:'hikerPartner', shirt:'#1e6e6e', pants:'#5a4a38', pack:'#e86a1e', faceW:0.92, blush:'#c47a52', boots:'#33261a' },
  // Quiz blue blood (2 Jan 2027): lab technician BARU beda total dari
  // hiker/storm/natron. Ponytail hitam ikat teal, scrubs teal V-neck +
  // undershirt putih, badge ID, kacamata, celana navy, sepatu putih.
  labTech:      { skin:'#d9a878', skinSh:'#bc8858', hair:'#171008', style:'labTech', shirt:'#0e7a7e', pants:'#26356e', glasses:true, faceW:0.94, blush:'#d48a62', boots:'#f4f0e6' },
  // Dragon blood tree Socotra (3 Jan 2027): pemandu lokal + botanis
  // lapangan BARU beda total dari labTech/hiker/storm/natron. Guide:
  // sorban krem berlipat + janggut hitam + kemeja rust selempang krem +
  // lilit pinggang indigo bergaris. Botanist: rambut keriting hitam
  // mengembang + bandana coral + kemeja olive + binokular di dada.
  socotraGuide: { skin:'#8a5a36', skinSh:'#71482a', hair:'#171008', beard:'#241610', style:'socotraGuide', shirt:'#c85a2e', pants:'#26356e', faceW:0.92, blush:'#a86844', boots:'#4a3424' },
  botanist:     { skin:'#b97a4e', skinSh:'#9c6238', hair:'#1c120c', style:'botanist', shirt:'#6e7a42', pants:'#8a7a52', faceW:0.94, blush:'#c47a52', boots:'#3a2a1e' },
};
const _shade=(hex,f)=>{const n=parseInt(hex.slice(1),16);const c=v=>Math.max(0,Math.min(255,Math.round(v*f)));
  return `rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`;};
export const charL=(p,key,opts={})=>{
  const O=CHARL[key]||CHARL.yoroGirl, g=p.g;
  const {expr='smile',blink=0,look=0,L='hang',R='hang',bob=0,headTilt=0,wv=0}=opts;
  const INK='#2b201c', cx=300, ground=975-bob*900, hgt=900;
  const r=hgt*0.165, bw=hgt*0.15, hipY=ground-hgt*0.36, shoY=ground-hgt*0.68, headCy=shoY-r*0.98;
  g.save(); g.lineJoin='round'; g.lineCap='round';
  const ell=(x,y,rx,ry,fill,stroke,lw)=>{g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);
    if(fill){g.fillStyle=fill;g.fill();} if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||4;g.stroke();}};
  const poly=(pts,fill,stroke,lw)=>{g.beginPath();pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();
    if(fill){g.fillStyle=fill;g.fill();} if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||4;g.stroke();}};
  const capsule=(a,b,w,col)=>{ // kapsul berisi: bayangan + highlight offset kiri-atas
    g.strokeStyle=_shade(col.startsWith('#')?col:'#888888',0.8);g.lineWidth=w;
    g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();
    g.strokeStyle=_shade(col.startsWith('#')?col:'#888888',1.07);g.lineWidth=w*0.62;
    g.beginPath();g.moveTo(a[0]-w*0.14,a[1]-w*0.1);g.lineTo(b[0]-w*0.14,b[1]-w*0.1);g.stroke();};
  const rr=(x,y,w,h,rad,fill,stroke,lw)=>{g.beginPath();g.roundRect(x,y,w,h,rad);
    if(fill){g.fillStyle=fill;g.fill();} if(stroke){g.strokeStyle=stroke;g.lineWidth=lw||4;g.stroke();}};
  // kaki kapsul berisi + bot karet
  const step=bw*0.72;
  for(const sgn of [-1,1]){
    capsule([cx+sgn*step*0.55,hipY],[cx+sgn*step,ground-hgt*0.05],hgt*0.085,O.pants);
    rr(cx+sgn*step-hgt*0.05,ground-hgt*0.055,hgt*0.135,hgt*0.057,14,O.boots,INK,4);
  }
  // rok lilit wax-print (Nyos lead/villager): trapesium di atas kaki + motif
  if(O.skirt){ const sk=[[cx-bw*0.95,hipY-hgt*0.02],[cx+bw*0.95,hipY-hgt*0.02],[cx+bw*1.12,hipY+hgt*0.24],[cx-bw*1.12,hipY+hgt*0.24]];
    poly(sk,O.pants,_shade(O.pants,0.55),6);
    g.save(); g.beginPath(); sk.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.closePath(); g.clip();
    for(let ry=0;ry<3;ry++) for(let rx2=0;rx2<5;rx2++){ const px=cx-bw*0.8+rx2*bw*0.4+(ry%2)*bw*0.2, py=hipY+hgt*0.03+ry*hgt*0.075;
      poly([[px,py-13],[px+15,py],[px,py+13],[px-15,py]],ry%2?O.patternCol2:O.patternCol); }
    g.restore(); }
  // torso volume membulat + shading sisi kanan + highlight kiri
  if(O.pack){ rr(cx-bw*1.18,shoY+hgt*0.02,bw*0.42,(hipY-shoY)*0.92,16,O.pack,INK,4);
    rr(cx+bw*0.76,shoY+hgt*0.02,bw*0.42,(hipY-shoY)*0.92,16,O.pack,INK,4); }
  const torso=[[cx-bw*0.82,shoY],[cx+bw*0.82,shoY],[cx+bw,hipY],[cx+bw*0.7,hipY+hgt*0.045],[cx-bw*0.7,hipY+hgt*0.045],[cx-bw,hipY]];
  poly(torso,O.shirt,_shade(O.shirt,0.55),6);
  poly([[cx+bw*0.34,shoY+6],[cx+bw*0.82,shoY],[cx+bw,hipY],[cx+bw*0.7,hipY+hgt*0.045],[cx+bw*0.3,hipY+hgt*0.04]],_shade(O.shirt,0.84));
  g.globalAlpha=0.35; ell(cx-bw*0.54,(shoY+hipY)/2,bw*0.24,(hipY-shoY)*0.42,_shade(O.shirt,1.12)); g.globalAlpha=1;
  // motif wax-print di torso (clip ke bentuk torso): belah ketupat/titik/garis
  if(O.pattern){ g.save(); g.beginPath(); torso.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.closePath(); g.clip();
    if(O.pattern==='stripes'){ for(let i=0;i<5;i++){ g.fillStyle=i%2?O.patternCol2:O.patternCol;
      g.globalAlpha=0.85; g.fillRect(cx-bw,shoY+14+i*(hipY-shoY)/4.4,bw*2,13); } g.globalAlpha=1; }
    else for(let ry=0;ry<4;ry++) for(let rx2=0;rx2<4;rx2++){
      const px=cx-bw*0.66+rx2*bw*0.44+(ry%2)*bw*0.22, py=shoY+hgt*0.045+ry*hgt*0.072, col=(rx2+ry)%2?O.patternCol2:O.patternCol;
      if(O.pattern==='dots'){ ell(px,py,13,13,col); ell(px,py,5,5,O.shirt); }
      else { poly([[px,py-17],[px+19,py],[px,py+17],[px-19,py]],col); ell(px,py,5,5,O.shirt); } }
    g.restore(); }
  if(O.vest){ poly([[cx-bw*0.82,shoY],[cx-bw*0.18,shoY],[cx-bw*0.3,hipY],[cx-bw,hipY]],O.vest,_shade(O.vest,0.7),4);
    poly([[cx+bw*0.82,shoY],[cx+bw*0.18,shoY],[cx+bw*0.3,hipY],[cx+bw,hipY]],_shade(O.vest,0.92),_shade(O.vest,0.7),4);
    rr(cx-bw*0.72,hipY-hgt*0.09,bw*0.4,hgt*0.06,8,_shade(O.vest,0.85),INK,3);
    rr(cx+bw*0.32,hipY-hgt*0.09,bw*0.4,hgt*0.06,8,_shade(O.vest,0.85),INK,3); }
  if(O.style==='astro'){ // parka astronom: syal merah + resleting + saku
    rr(cx-bw*0.62,shoY-hgt*0.015,bw*1.24,hgt*0.075,18,'#b83a2e',INK,4);
    rr(cx-bw*0.1,shoY+hgt*0.05,bw*0.2,hgt*0.16,8,'#9c2e24',INK,3);
    g.strokeStyle=_shade(O.shirt,0.55); g.lineWidth=6; g.beginPath();
    g.moveTo(cx,shoY+hgt*0.06); g.lineTo(cx,hipY); g.stroke();
    rr(cx-bw*0.72,hipY-hgt*0.1,bw*0.42,hgt*0.065,8,_shade(O.shirt,0.85),INK,3);
    rr(cx+bw*0.3,hipY-hgt*0.1,bw*0.42,hgt*0.065,8,_shade(O.shirt,0.85),INK,3); }
  if(O.style==='guard'){ // seragam penjaga: kancing emas, badge dada, sabuk + gesper
    for(let i=0;i<3;i++) ell(cx,shoY+hgt*0.07+i*hgt*0.085,9,9,'#ffd76a',INK,2.5);
    ell(cx-bw*0.48,shoY+hgt*0.09,17,17,'#ffd76a',INK,3.5);
    ell(cx-bw*0.48,shoY+hgt*0.09,8,8,'#26356e');
    rr(cx-bw*0.98,hipY-hgt*0.035,bw*1.96,hgt*0.045,8,'#141c30',INK,3);
    rr(cx-20,hipY-hgt*0.032,40,hgt*0.04,6,'#c8922e',INK,3); }
  if(O.style==='vet'){ // stetoskop melingkar leher + dada logam
    g.strokeStyle='#26356e'; g.lineWidth=11; g.beginPath();
    g.moveTo(cx-bw*0.42,shoY+hgt*0.01);
    g.quadraticCurveTo(cx-bw*0.5,shoY+hgt*0.2,cx-bw*0.12,shoY+hgt*0.22);
    g.quadraticCurveTo(cx+bw*0.3,shoY+hgt*0.24,cx+bw*0.42,shoY+hgt*0.05); g.stroke();
    ell(cx+bw*0.44,shoY+hgt*0.1,21,21,'#c8d4e8',INK,4);
    ell(cx+bw*0.44,shoY+hgt*0.1,10,10,'#7d8aa0'); }
  if(O.style==='stormLead'){ // jaket storm chaser: garis reflektif perak + resleting + saku dada
    rr(cx-bw*0.86,shoY+hgt*0.1,bw*1.72,hgt*0.038,7,'#d8e2ee',INK,3);
    rr(cx-bw*0.94,hipY-hgt*0.075,bw*1.88,hgt*0.038,7,'#d8e2ee',INK,3);
    g.strokeStyle=_shade(O.shirt,0.5); g.lineWidth=6; g.beginPath();
    g.moveTo(cx,shoY+hgt*0.01); g.lineTo(cx,hipY); g.stroke();
    rr(cx+bw*0.3,shoY+hgt*0.17,bw*0.42,hgt*0.06,8,_shade(O.shirt,1.25),INK,3);
    ell(cx-bw*0.5,shoY+hgt*0.045,13,13,'#ffd76a',INK,3); } // badge kilat dada
  if(O.style==='stormPartner'){ // jas hujan pink: placket kancing + sabuk + saku + kelim melebar
    poly([[cx-bw*0.98,hipY-hgt*0.06],[cx+bw*0.98,hipY-hgt*0.06],
      [cx+bw*1.14,hipY+hgt*0.16],[cx-bw*1.14,hipY+hgt*0.16]],_shade(O.shirt,0.92),_shade(O.shirt,0.55),5);
    g.strokeStyle=_shade(O.shirt,0.6); g.lineWidth=6; g.beginPath();
    g.moveTo(cx,shoY+hgt*0.01); g.lineTo(cx,hipY+hgt*0.14); g.stroke();
    for(let i=0;i<4;i++) ell(cx+bw*0.16,shoY+hgt*0.06+i*hgt*0.075,8,8,'#f6eedd',INK,2.5);
    rr(cx-bw*0.96,hipY-hgt*0.1,bw*1.92,hgt*0.042,8,'#b83a6e',INK,3);
    rr(cx-18,hipY-hgt*0.097,36,hgt*0.036,6,'#ffd76a',INK,3);
    rr(cx-bw*0.78,hipY-hgt*0.01,bw*0.44,hgt*0.07,8,_shade(O.shirt,0.85),INK,3);
    rr(cx+bw*0.34,hipY-hgt*0.01,bw*0.44,hgt*0.07,8,_shade(O.shirt,0.85),INK,3); }
  if(O.style==='hikerLead'||O.style==='hikerPartner'){ // jaket waterproof pendaki: resleting + tali ransel + saku dada
    g.strokeStyle=_shade(O.shirt,0.5); g.lineWidth=6; g.beginPath();
    g.moveTo(cx,shoY+hgt*0.01); g.lineTo(cx,hipY); g.stroke();
    for(const sgn of [-1,1]){ rr(cx+sgn*bw*0.52-bw*0.13,shoY+hgt*0.015,bw*0.26,hipY-shoY-hgt*0.03,9,O.pack,INK,3.5);
      ell(cx+sgn*bw*0.52,shoY+hgt*0.16,10,10,'#ffd76a',INK,2.5); } // tali ransel + gesper
    rr(cx-bw*0.96,hipY-hgt*0.055,bw*1.92,hgt*0.045,8,_shade(O.shirt,0.72),INK,3); // sabuk pinggang ransel
    rr(cx-19,hipY-hgt*0.052,38,hgt*0.04,6,'#2e3440',INK,3);
    if(O.style==='hikerPartner') rr(cx-bw*0.6,shoY-hgt*0.012,bw*1.2,hgt*0.07,17,'#f0e2c4',INK,4); // syal krem
  }
  if(O.style==='labTech'){ // scrubs teal: V-neck undershirt putih + badge ID + saku dada
    poly([[cx-bw*0.34,shoY+4],[cx+bw*0.34,shoY+4],[cx,shoY+hgt*0.13]],'#f6f2e8',INK,4);
    g.strokeStyle=_shade(O.shirt,0.55); g.lineWidth=7; g.beginPath();
    g.moveTo(cx-bw*0.4,shoY+2); g.lineTo(cx,shoY+hgt*0.145); g.lineTo(cx+bw*0.4,shoY+2); g.stroke();
    rr(cx+bw*0.34,shoY+hgt*0.17,bw*0.4,hgt*0.085,8,'#f6f2e8',INK,3.5); // badge ID
    ell(cx+bw*0.46,shoY+hgt*0.195,10,10,O.skin,INK,2.5);
    rr(cx+bw*0.58,shoY+hgt*0.185,bw*0.12,7,3,'#7fa8b8');
    rr(cx+bw*0.58,shoY+hgt*0.21,bw*0.12,7,3,'#b8ccd4');
    rr(cx-bw*0.78,hipY-hgt*0.12,bw*0.44,hgt*0.08,8,_shade(O.shirt,0.85),INK,3); // saku scrubs
    rr(cx-bw*0.98,hipY-hgt*0.03,bw*1.96,hgt*0.035,7,_shade(O.shirt,0.7),INK,3); }
  if(O.style==='socotraGuide'){ // selempang krem diagonal + lilit pinggang indigo bergaris + sabuk kulit
    poly([[cx-bw*0.82,shoY+hgt*0.02],[cx-bw*0.34,shoY],[cx+bw*0.84,hipY-hgt*0.03],[cx+bw*0.36,hipY+hgt*0.01]],
      '#f0e2c4',_shade('#f0e2c4',0.62),4);
    const wrap=[[cx-bw*0.98,hipY-hgt*0.02],[cx+bw*0.98,hipY-hgt*0.02],
      [cx+bw*1.06,hipY+hgt*0.2],[cx-bw*1.06,hipY+hgt*0.2]];
    poly(wrap,O.pants,_shade(O.pants,0.5),6);
    g.save(); g.beginPath(); wrap.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.closePath(); g.clip();
    for(let i=0;i<4;i++){ g.fillStyle=i%2?'#c85a2e':'#f2c230'; g.globalAlpha=0.85;
      g.fillRect(cx-bw*1.1,hipY+hgt*0.02+i*hgt*0.045,bw*2.2,7); }
    g.globalAlpha=1; g.restore();
    rr(cx-bw*1.0,hipY-hgt*0.05,bw*2.0,hgt*0.042,9,'#4a3424',INK,3.5); // sabuk kulit
    rr(cx-19,hipY-hgt*0.047,38,hgt*0.036,6,'#c8922e',INK,3); }
  if(O.style==='botanist'){ // kemeja lapangan olive: saku dada + binokular tergantung di dada
    rr(cx-bw*0.78,shoY+hgt*0.1,bw*0.42,hgt*0.07,8,_shade(O.shirt,0.85),INK,3);
    rr(cx+bw*0.36,shoY+hgt*0.1,bw*0.42,hgt*0.07,8,_shade(O.shirt,0.85),INK,3);
    g.strokeStyle='#3a2a1e'; g.lineWidth=9; g.beginPath(); // tali binokular V
    g.moveTo(cx-bw*0.4,shoY+hgt*0.01); g.lineTo(cx,shoY+hgt*0.17);
    g.lineTo(cx+bw*0.4,shoY+hgt*0.01); g.stroke();
    for(const sgn of [-1,1]){ // tabung binokular + lensa biru
      rr(cx+sgn*bw*0.3-bw*0.2,shoY+hgt*0.16,bw*0.4,hgt*0.11,12,'#2e3a42',INK,4);
      ell(cx+sgn*bw*0.3,shoY+hgt*0.245,bw*0.13,bw*0.13,'#54c8ff',INK,3.5);
      ell(cx+sgn*bw*0.3-bw*0.04,shoY+hgt*0.23,bw*0.045,bw*0.045,'#ffffff'); }
    rr(cx-bw*0.14,shoY+hgt*0.15,bw*0.28,hgt*0.035,7,'#2e3a42',INK,3); // jembatan binokular
    rr(cx-bw*0.96,hipY-hgt*0.04,bw*1.92,hgt*0.04,8,'#5a4630',INK,3); } // sabuk lapangan
  // toghu (elder Nyos): pita sulam kuning/merah/putih di kerah V + kelim + garis tengah
  if(O.style==='toghu'){ const bands=['#f2c230','#c23a2a','#f6eedd'];
    bands.forEach((col,i)=>{ g.strokeStyle=col; g.lineWidth=9-i*2; g.beginPath();
      g.moveTo(cx-bw*0.52,shoY+8+i*11); g.lineTo(cx,shoY+hgt*0.11+i*11); g.lineTo(cx+bw*0.52,shoY+8+i*11); g.stroke();
      g.beginPath(); g.moveTo(cx-bw*0.88,hipY-6-i*12); g.lineTo(cx+bw*0.88,hipY-6-i*12); g.stroke(); });
    g.strokeStyle='#f2c230'; g.lineWidth=7; g.beginPath();
    g.moveTo(cx,shoY+hgt*0.13); g.lineTo(cx,hipY-34); g.stroke(); }
  // shuka Maasai: kain merah kotak-kotak menyilang torso + lilit pinggang.
  // Garis kotak gelap/putih tipis di-clip ke torso dan ke trapesium lilit.
  if(O.style==='maasai'){
    const checks=(pts)=>{ g.save(); g.beginPath();
      pts.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1])); g.closePath(); g.clip();
      for(let i=-4;i<=4;i++){ g.strokeStyle=i%2?'rgba(38,16,20,0.55)':'rgba(246,238,221,0.5)';
        g.lineWidth=i%2?13:6; g.beginPath();
        g.moveTo(cx+i*bw*0.34,shoY-hgt*0.04); g.lineTo(cx+i*bw*0.34-bw*0.18,hipY+hgt*0.3); g.stroke();
        g.beginPath(); g.moveTo(cx-bw*1.3,shoY+hgt*0.02+i*hgt*0.052);
        g.lineTo(cx+bw*1.3,shoY+hgt*0.02+i*hgt*0.052); g.stroke(); }
      g.restore(); };
    checks(torso);
    // selempang diagonal shuka di atas kotak-kotak
    poly([[cx-bw*0.82,shoY+hgt*0.01],[cx-bw*0.3,shoY],[cx+bw*0.86,hipY-hgt*0.02],[cx+bw*0.34,hipY+hgt*0.02]],
      _shade(O.shirt,0.88),_shade(O.shirt,0.5),4);
    // lilit pinggang sampai lutut (di atas kaki indigo)
    const wrap=[[cx-bw*0.98,hipY-hgt*0.015],[cx+bw*0.98,hipY-hgt*0.015],
      [cx+bw*1.08,hipY+hgt*0.22],[cx-bw*1.08,hipY+hgt*0.22]];
    poly(wrap,O.shirt,_shade(O.shirt,0.5),6); checks(wrap);
    rr(cx-bw*1.0,hipY-hgt*0.045,bw*2.0,hgt*0.042,9,'#f6eedd',INK,3.5); // sabuk manik putih
    for(let i=0;i<9;i++) ell(cx-bw*0.8+i*bw*0.2,hipY-hgt*0.024,8,8,i%2?'#26356e':'#c23a2a'); }
  if(O.apron){ poly([[cx-bw*0.62,shoY+hgt*0.05],[cx+bw*0.62,shoY+hgt*0.05],[cx+bw*0.8,hipY+hgt*0.09],[cx-bw*0.8,hipY+hgt*0.09]],O.apron,'#beb098',5);
    poly([[cx+bw*0.3,shoY+hgt*0.05],[cx+bw*0.62,shoY+hgt*0.05],[cx+bw*0.8,hipY+hgt*0.09],[cx+bw*0.28,hipY+hgt*0.09]],'#eee6d4');
    rr(cx-bw*0.34,hipY-hgt*0.01,bw*0.68,hgt*0.075,12,'#f4ecd a'.replace(' ',''),'#beb098',4); }
  // lengan kapsul: pose per string
  const aw=hgt*0.072;
  const hand=(side,pose)=>{
    const sx=cx+side*bw*0.8, sy=shoY+18;
    switch(pose){
      // point/wave dipendekkan 24 Des: tangan lama di cx±bw*2,3 = x≈610
      // keluar canvas kartu 600px, tangan terpotong kartunya sendiri.
      case 'point': return [[sx,sy],[cx+side*bw*1.55,shoY+hgt*0.12],[cx+side*bw*1.92,shoY+hgt*0.2]];
      case 'up': return [[sx,sy],[cx+side*bw*1.5,shoY-hgt*0.1],[cx+side*bw*1.7,shoY-hgt*0.26]];
      case 'wave': return [[sx,sy],[cx+side*bw*1.5,shoY-hgt*0.08],[cx+side*(bw*1.6+Math.sin(wv)*22),shoY-hgt*0.24]];
      case 'cheek': return [[sx,sy],[cx+side*bw*1.5,shoY+hgt*0.14],[cx+side*r*0.98,headCy+r*0.5]];
      case 'belly': return [[sx,sy],[cx+side*bw*1.4,hipY-hgt*0.04],[cx+side*bw*0.55,hipY+hgt*0.02]];
      case 'hip': return [[sx,sy],[cx+side*bw*1.6,shoY+hgt*0.16],[cx+side*bw*0.95,hipY-hgt*0.06]];
      case 'cross': return [[sx,sy],[cx+side*bw*1.2,shoY+hgt*0.16],[cx-side*bw*0.5,shoY+hgt*0.14]];
      default: return [[sx,sy],[cx+side*bw*1.45,hipY-hgt*0.03],[cx+side*bw*1.25,hipY+hgt*0.09]];
    }};
  for(const [side,pose] of [[-1,L],[1,R]]){
    const [p0,p1,p2]=hand(side,pose);
    capsule(p0,p1,aw*1.25,O.shirt); capsule(p1,p2,aw,O.skin);
    if(O.style==='toghu'){ // pita sulam manset dekat pergelangan
      const mx=p1[0]+(p2[0]-p1[0])*0.55, my=p1[1]+(p2[1]-p1[1])*0.55;
      ['#f2c230','#c23a2a','#f6eedd'].forEach((col,i)=>{ g.strokeStyle=col; g.lineWidth=8-i*2;
        g.beginPath(); g.moveTo(mx-aw*0.55,my+i*9-8); g.lineTo(mx+aw*0.55,my+i*9-8); g.stroke(); }); }
    ell(p2[0],p2[1],aw*0.52,aw*0.52,O.skin,_shade(O.skin,0.7),3.5);
  }
  // leher + kepala besar
  rr(cx-r*0.3,shoY-r*0.42,r*0.6,r*0.42+12,18,_shade(O.skin,0.9));
  g.save(); g.translate(cx,headCy); g.rotate(headTilt*Math.PI/180); g.translate(-cx,-headCy);
  const hair=O.hair;
  if(O.style==='girl'){ ell(cx,headCy-r*0.26,r*1.06,r*0.82,hair);
    rr(cx-r*1.08,headCy-r*0.2,r*0.36,r*1.7,r*0.18,hair); rr(cx+r*0.72,headCy-r*0.2,r*0.36,r*1.7,r*0.18,hair); }
  if(O.style==='bun'||O.style==='bunGrey'){ ell(cx,headCy-r*1.12,r*0.34,r*0.3,hair);
    ell(cx,headCy-r*0.26,r*0.98,r*0.76,hair); }
  if(O.style==='cornrows'){ ell(cx,headCy-r*0.3,r*1.0,r*0.8,hair);
    ell(cx+r*0.82,headCy-r*0.72,r*0.3,r*0.34,hair); } // kepang terkumpul ke belakang
  const faceW=O.faceW||0.92;
  ell(cx,headCy,r*faceW,r*0.96,O.skin,INK,5);
  g.globalAlpha=0.28; ell(cx+r*0.6,headCy+r*0.1,r*0.3,r*0.62,O.skinSh); g.globalAlpha=1;
  if(O.style==='girl'){ poly([[cx-r*0.9,headCy-r*0.42],[cx-r*0.3,headCy-r*1.02],[cx+r*0.35,headCy-r*0.98],[cx+r*0.9,headCy-r*0.4],[cx+r*0.45,headCy-r*0.62],[cx,headCy-r*0.5],[cx-r*0.45,headCy-r*0.64]],hair);
    ell(cx+r*0.8,headCy-r*0.85,r*0.18,r*0.17,'#e85454'); }
  if(O.style==='bun'||O.style==='bunGrey'){ g.beginPath();g.ellipse(cx,headCy-r*0.28,r*0.9,r*0.58,0,Math.PI,0);
    g.strokeStyle=hair;g.lineWidth=r*0.3;g.stroke(); }
  if(O.style==='hat'||O.style==='cap'||O.style==='beard'){
    g.beginPath();g.ellipse(cx,headCy-r*0.48,r*0.92,r*0.52,0,Math.PI*1.03,Math.PI*1.97);
    g.strokeStyle=hair;g.lineWidth=r*0.24;g.stroke(); }
  if(O.style==='hat'){ ell(cx,headCy-r*0.4,r*1.5,r*0.22,'#deba6e',INK,5);
    poly([[cx-r*0.78,headCy-r*0.5],[cx-r*0.6,headCy-r*1.12],[cx+r*0.6,headCy-r*1.12],[cx+r*0.78,headCy-r*0.5]],'#e8c67a',INK,5);
    rr(cx-r*0.72,headCy-r*0.68,r*1.44,r*0.22,8,'#965430'); }
  if(O.style==='cap'){ g.beginPath();g.ellipse(cx,headCy-r*0.52,r*0.94,r*0.55,0,Math.PI,0);g.closePath();
    g.fillStyle=O.cap;g.fill();g.strokeStyle=INK;g.lineWidth=5;g.stroke();
    ell(cx+r*0.95,headCy-r*0.5,r*0.55,r*0.13,O.cap,INK,4); }
  if(O.style==='beard'){ g.beginPath();g.ellipse(cx,headCy+r*0.55,r*0.66,r*0.62,0,0,Math.PI);
    g.fillStyle=O.beard||'#4a3828';g.fill(); }
  if(O.style==='crop'){ g.beginPath();g.ellipse(cx,headCy-r*0.42,r*faceW*0.98,r*0.56,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle=hair;g.lineWidth=r*0.3;g.stroke(); }
  if(O.style==='cornrows'){ // baris kepang: busur-bosur dari dahi ke belakang
    g.strokeStyle=_shade(hair,2.4); g.lineWidth=r*0.055;
    for(let i=-3;i<=3;i++){ g.beginPath();
      g.moveTo(cx+i*r*0.24,headCy-r*0.52+Math.abs(i)*r*0.05);
      g.quadraticCurveTo(cx+i*r*0.3,headCy-r*1.02,cx+i*r*0.16+r*0.3,headCy-r*0.78); g.stroke(); }
    // ikat kepala indigo: pita tebal melintang + simpul + ekor kain samping
    g.beginPath();g.ellipse(cx,headCy-r*0.4,r*faceW*1.0,r*0.62,0,Math.PI*1.08,Math.PI*1.92);
    g.strokeStyle=O.headTie||'#26356e';g.lineWidth=r*0.3;g.stroke();
    g.beginPath();g.ellipse(cx,headCy-r*0.4,r*faceW*1.0,r*0.62,0,Math.PI*1.15,Math.PI*1.85);
    g.strokeStyle='#f2c230';g.lineWidth=r*0.05;g.stroke();
    ell(cx+r*0.88,headCy-r*0.66,r*0.2,r*0.17,O.headTie||'#26356e',INK,4);
    rr(cx+r*0.8,headCy-r*0.55,r*0.26,r*0.85,r*0.12,O.headTie||'#26356e',INK,4); }
  if(O.style==='toghu'){ // janggut abu + topi toghu berpita sulam
    g.beginPath();g.ellipse(cx,headCy+r*0.55,r*0.64,r*0.6,0,0,Math.PI);
    g.fillStyle=O.beard||'#7a7264';g.fill();
    g.beginPath();g.ellipse(cx,headCy-r*0.5,r*faceW*1.02,r*0.6,0,Math.PI,0);g.closePath();
    g.fillStyle=O.cap||'#1c1a22';g.fill();g.strokeStyle=INK;g.lineWidth=5;g.stroke();
    ['#f2c230','#c23a2a','#f6eedd'].forEach((col,i)=>{ g.beginPath();
      g.ellipse(cx,headCy-r*0.5,r*faceW*1.02,r*0.6,0,Math.PI*1.06,Math.PI*1.94);
      g.strokeStyle=col;g.lineWidth=r*0.07-i*r*0.015;g.stroke(); });
    ell(cx,headCy-r*1.08,r*0.13,r*0.11,'#f2c230',INK,3.5); }
  if(O.style==='fez'){ // janggut pendek + fez merah rumbai emas
    g.beginPath();g.ellipse(cx,headCy+r*0.58,r*0.6,r*0.55,0,0,Math.PI);
    g.fillStyle=O.beard||'#241610';g.fill();
    poly([[cx-r*0.62,headCy-r*0.52],[cx-r*0.5,headCy-r*1.18],[cx+r*0.5,headCy-r*1.18],[cx+r*0.62,headCy-r*0.52]],'#a8232e',INK,5);
    rr(cx-r*0.62,headCy-r*0.66,r*1.24,r*0.16,7,'#7e1822');
    ell(cx,headCy-r*1.2,r*0.14,r*0.1,'#f2c230',INK,3);
    g.strokeStyle='#f2c230';g.lineWidth=r*0.05;g.beginPath();
    g.moveTo(cx+r*0.1,headCy-r*1.16);g.quadraticCurveTo(cx+r*0.72,headCy-r*1.05,cx+r*0.7,headCy-r*0.62);g.stroke();
    ell(cx+r*0.7,headCy-r*0.55,r*0.1,r*0.16,'#f2c230',INK,3); }
  if(O.style==='scarf'){ // kerudung magenta melingkari wajah + ekor samping
    g.beginPath();g.ellipse(cx,headCy-r*0.12,r*1.08,r*1.12,0,Math.PI*0.95,Math.PI*2.05);
    g.strokeStyle=O.headTie||'#a8234e';g.lineWidth=r*0.42;g.stroke();
    g.beginPath();g.ellipse(cx,headCy-r*0.12,r*1.08,r*1.12,0,Math.PI*1.05,Math.PI*1.95);
    g.strokeStyle='#f2c230';g.lineWidth=r*0.06;g.stroke();
    rr(cx+r*0.78,headCy+r*0.1,r*0.34,r*1.15,r*0.16,O.headTie||'#a8234e',INK,4); }
  if(O.style==='field'){ // ponytail samping + topi lebar khaki + pita rust
    rr(cx+r*0.72,headCy-r*0.5,r*0.34,r*1.55,r*0.17,hair,INK,4);
    g.beginPath();g.ellipse(cx,headCy-r*0.5,r*0.94,r*0.55,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle=hair;g.lineWidth=r*0.22;g.stroke();
    ell(cx,headCy-r*0.52,r*1.52,r*0.2,'#d9c08a',INK,5);
    poly([[cx-r*0.8,headCy-r*0.62],[cx-r*0.62,headCy-r*1.22],[cx+r*0.62,headCy-r*1.22],[cx+r*0.8,headCy-r*0.62]],'#e3cb96',INK,5);
    rr(cx-r*0.74,headCy-r*0.82,r*1.48,r*0.2,8,'#b85a32'); }
  if(O.style==='guard'){ // janggut abu rapi + topi peaked navy badge emas + badge dada
    g.beginPath();g.ellipse(cx,headCy+r*0.55,r*0.62,r*0.58,0,0,Math.PI);
    g.fillStyle=O.beard||'#a89e92';g.fill();
    poly([[cx-r*0.84,headCy-r*0.5],[cx-r*0.72,headCy-r*1.14],[cx+r*0.72,headCy-r*1.14],[cx+r*0.84,headCy-r*0.5]],'#26356e',INK,5);
    ell(cx,headCy-r*0.46,r*1.02,r*0.17,'#141c30',INK,5); // visor hitam
    rr(cx-r*0.78,headCy-r*0.72,r*1.56,r*0.17,7,'#c8922e');
    ell(cx,headCy-r*0.92,r*0.17,r*0.17,'#ffd76a',INK,3.5);
    ell(cx,headCy-r*0.92,r*0.08,r*0.08,'#26356e'); }
  if(O.style==='bucket'){ // janggut abu + bucket hat olive
    g.beginPath();g.ellipse(cx,headCy+r*0.55,r*0.64,r*0.6,0,0,Math.PI);
    g.fillStyle=O.beard||'#8a8078';g.fill();
    poly([[cx-r*0.78,headCy-r*0.55],[cx-r*0.66,headCy-r*1.15],[cx+r*0.66,headCy-r*1.15],[cx+r*0.78,headCy-r*0.55]],'#6e7a52',INK,5);
    ell(cx,headCy-r*0.5,r*1.28,r*0.24,'#7d8a5e',INK,5);
    rr(cx-r*0.72,headCy-r*0.78,r*1.44,r*0.16,7,'#4e5a3a'); }
  if(O.style==='ranger'){ // kepang auburn samping + topi campaign cokelat
    for(let i=0;i<5;i++) ell(cx+r*0.88,headCy-r*0.1+i*r*0.34,r*0.2,r*0.19,hair,INK,3.5);
    g.beginPath();g.ellipse(cx,headCy-r*0.5,r*0.94,r*0.55,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle=hair;g.lineWidth=r*0.22;g.stroke();
    ell(cx,headCy-r*0.52,r*1.45,r*0.18,'#8a5f36',INK,5);
    poly([[cx-r*0.78,headCy-r*0.62],[cx-r*0.6,headCy-r*1.2],[cx+r*0.6,headCy-r*1.2],[cx+r*0.78,headCy-r*0.62]],'#9a6c3e',INK,5);
    rr(cx-r*0.72,headCy-r*0.82,r*1.44,r*0.2,8,'#4e3420');
    ell(cx,headCy-r*0.95,r*0.13,r*0.13,'#ffd76a',INK,3); }
  if(O.style==='astro'){ // rambut keriting keluar dari beanie teal + pompom
    for(const sgn of [-1,1]) for(let i=0;i<4;i++)
      ell(cx+sgn*r*0.88,headCy-r*0.28+i*r*0.3,r*0.24,r*0.22,hair,INK,3.5);
    g.beginPath();g.ellipse(cx,headCy-r*0.55,r*0.96,r*0.62,0,Math.PI*1.02,Math.PI*1.98);
    g.closePath(); g.fillStyle='#146b6e'; g.fill(); g.strokeStyle=INK; g.lineWidth=5; g.stroke();
    rr(cx-r*0.96,headCy-r*0.66,r*1.92,r*0.24,10,'#0e5457',INK,4);
    ell(cx,headCy-r*1.22,r*0.2,r*0.2,'#f2c230',INK,3.5);
    ell(cx,headCy-r*0.54,r*0.13,r*0.13,'#ffd76a',INK,3); }
  if(O.style==='jungle'){ // kepang hitam satu menyamping + topi rimba olive
    for(let i=0;i<6;i++) ell(cx+r*0.9+(i%2?r*0.07:-r*0.07),headCy-r*0.05+i*r*0.32,r*0.2,r*0.19,hair,INK,3.5);
    ell(cx+r*0.9,headCy+r*1.92,r*0.11,r*0.14,'#e86a1e',INK,3); // ikat kepang oranye
    g.beginPath();g.ellipse(cx,headCy-r*0.5,r*0.94,r*0.55,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle=hair;g.lineWidth=r*0.22;g.stroke();
    ell(cx,headCy-r*0.52,r*1.5,r*0.2,'#6e7a42',INK,5);
    poly([[cx-r*0.8,headCy-r*0.62],[cx-r*0.62,headCy-r*1.22],[cx+r*0.62,headCy-r*1.22],[cx+r*0.8,headCy-r*0.62]],'#7d8a4e',INK,5);
    rr(cx-r*0.74,headCy-r*0.82,r*1.48,r*0.2,8,'#e86a1e'); }
  if(O.style==='guide'){ // janggut pendek + cap merah pemandu lokal
    g.beginPath();g.ellipse(cx,headCy+r*0.58,r*0.58,r*0.52,0,0,Math.PI);
    g.fillStyle=O.beard||'#2a1c12';g.fill();
    g.beginPath();g.ellipse(cx,headCy-r*0.5,r*0.94,r*0.55,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle=hair;g.lineWidth=r*0.2;g.stroke();
    g.beginPath();g.ellipse(cx,headCy-r*0.52,r*0.94,r*0.55,0,Math.PI,0);g.closePath();
    g.fillStyle=O.cap;g.fill();g.strokeStyle=INK;g.lineWidth=5;g.stroke();
    ell(cx+r*0.95,headCy-r*0.5,r*0.55,r*0.13,O.cap,INK,4);
    ell(cx,headCy-r*0.86,r*0.12,r*0.12,'#f2c230',INK,3); }
  if(O.style==='locs'){ // locs terikat ke atas: gumpalan di puncak + untaian samping + anting emas
    for(let i=0;i<7;i++){ const a=i/6*Math.PI;
      ell(cx+Math.cos(a)*r*0.52,headCy-r*0.98-Math.sin(a)*r*0.3,r*0.24,r*0.24,hair,INK,3.5); }
    ell(cx,headCy-r*1.18,r*0.3,r*0.28,hair,INK,4);
    for(const sgn of [-1,1]) for(let i=0;i<4;i++)
      ell(cx+sgn*r*0.9,headCy-r*0.42+i*r*0.34,r*0.17,r*0.2,hair,INK,3.5);
    g.beginPath();g.ellipse(cx,headCy-r*0.5,r*faceW*0.98,r*0.56,0,Math.PI*1.04,Math.PI*1.96);
    g.strokeStyle=hair;g.lineWidth=r*0.26;g.stroke();
    for(const sgn of [-1,1]){ g.beginPath();g.ellipse(cx+sgn*r*0.94,headCy+r*0.42,r*0.11,r*0.16,0,0,7);
      g.strokeStyle='#f2c230';g.lineWidth=r*0.055;g.stroke(); } }
  if(O.style==='vet'){ // janggut + turban teal berlipat + simpul depan
    g.beginPath();g.ellipse(cx,headCy+r*0.58,r*0.6,r*0.55,0,0,Math.PI);
    g.fillStyle=O.beard||'#241610';g.fill();
    g.beginPath();g.ellipse(cx,headCy-r*0.62,r*faceW*1.08,r*0.72,0,Math.PI*0.98,Math.PI*2.02);
    g.closePath(); g.fillStyle='#146b6e'; g.fill(); g.strokeStyle=INK; g.lineWidth=5; g.stroke();
    for(let i=0;i<3;i++){ g.beginPath();
      g.ellipse(cx,headCy-r*0.62,r*faceW*(1.08-i*0.16),r*(0.72-i*0.15),0,Math.PI*1.08,Math.PI*1.92);
      g.strokeStyle=i%2?'#0e5457':'#1e8a8e'; g.lineWidth=r*0.09; g.stroke(); }
    ell(cx,headCy-r*1.3,r*0.2,r*0.17,'#146b6e',INK,4);
    ell(cx,headCy-r*0.92,r*0.11,r*0.11,'#f2c230',INK,3); }
  if(O.style==='maasai'){ // rambut sangat pendek + pita manik dahi + anting manik
    g.beginPath();g.ellipse(cx,headCy-r*0.44,r*faceW*0.99,r*0.57,0,Math.PI*1.03,Math.PI*1.97);
    g.strokeStyle=hair;g.lineWidth=r*0.26;g.stroke();
    const beadCols=['#f6eedd','#c23a2a','#26356e','#f6eedd'];
    for(let i=0;i<=12;i++){ const a=Math.PI*(1.08+0.84*i/12);
      ell(cx+Math.cos(a)*r*faceW*1.0,headCy-r*0.4+Math.sin(a)*r*0.6,r*0.055,r*0.055,beadCols[i%4],INK,2); }
    for(const sgn of [-1,1]) for(let i=0;i<4;i++) // untaian anting manik di sisi wajah
      ell(cx+sgn*r*0.97,headCy+r*0.18+i*r*0.17,r*0.062,r*0.062,beadCols[(i+(sgn>0?1:0))%4],INK,2); }
  if(O.style==='natronGuide'){ // rambut pendek sisi + bucket hat krem pita cokelat + tali dagu
    g.beginPath();g.ellipse(cx,headCy-r*0.46,r*faceW*0.98,r*0.56,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle=hair;g.lineWidth=r*0.22;g.stroke();
    poly([[cx-r*0.8,headCy-r*0.55],[cx-r*0.68,headCy-r*1.18],[cx+r*0.68,headCy-r*1.18],[cx+r*0.8,headCy-r*0.55]],
      O.cap,INK,5);
    ell(cx,headCy-r*0.5,r*1.34,r*0.25,'#f2e8d2',INK,5); // brim bucket melandai
    rr(cx-r*0.74,headCy-r*0.8,r*1.48,r*0.17,7,'#7a5230');
    for(const sgn of [-1,1]){ g.strokeStyle='#7a5230';g.lineWidth=r*0.04;g.beginPath();
      g.moveTo(cx+sgn*r*0.82,headCy-r*0.42);g.lineTo(cx+sgn*r*0.6,headCy+r*0.72);g.stroke(); } }
  if(O.style==='stormLead'){ // rambut streak perak di sisi + helm putih storm chaser
    for(const sgn of [-1,1]){ rr(cx+sgn*r*0.8-r*0.17,headCy-r*0.42,r*0.34,r*1.25,r*0.16,hair,INK,4);
      g.strokeStyle='#c8d2de'; g.lineWidth=r*0.07; g.beginPath();
      g.moveTo(cx+sgn*r*0.86,headCy-r*0.3); g.quadraticCurveTo(cx+sgn*r*0.78,headCy+r*0.3,cx+sgn*r*0.88,headCy+r*0.72); g.stroke(); }
    g.beginPath();g.ellipse(cx,headCy-r*0.42,r*1.02,r*0.72,0,Math.PI,0);g.closePath();
    g.fillStyle='#f6f0e2';g.fill();g.strokeStyle=INK;g.lineWidth=5;g.stroke(); // kubah helm
    g.beginPath();g.ellipse(cx,headCy-r*0.42,r*0.7,r*0.5,0,Math.PI*1.15,Math.PI*1.7);
    g.strokeStyle='#ffffff';g.lineWidth=r*0.12;g.stroke(); // highlight kubah
    ell(cx,headCy-r*0.4,r*1.24,r*0.17,'#e8dcc0',INK,5); // brim helm
    rr(cx-r*0.14,headCy-r*1.16,r*0.28,r*0.2,7,'#ffd76a',INK,3.5); // lampu helm
    for(const sgn of [-1,1]){ g.strokeStyle='#2e3440';g.lineWidth=r*0.045;g.beginPath();
      g.moveTo(cx+sgn*r*0.92,headCy-r*0.32);g.lineTo(cx+sgn*r*0.62,headCy+r*0.78);g.stroke(); } } // tali dagu
  if(O.style==='stormPartner'){ // bob hitam + hood jas hujan pink membingkai wajah
    g.beginPath();g.ellipse(cx,headCy-r*0.05,r*1.06,r*1.1,0,Math.PI*0.92,Math.PI*2.08);
    g.strokeStyle='#e85a92';g.lineWidth=r*0.34;g.stroke(); // hood pink
    g.beginPath();g.ellipse(cx,headCy-r*0.05,r*1.06,r*1.1,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle='#b83a6e';g.lineWidth=r*0.07;g.stroke(); // garis hood
    for(const sgn of [-1,1]) rr(cx+sgn*r*0.78-r*0.16,headCy-r*0.5,r*0.32,r*1.15,r*0.15,hair,INK,4); // bob sisi
    g.beginPath();g.ellipse(cx,headCy-r*0.42,r*faceW*0.98,r*0.58,0,Math.PI*1.04,Math.PI*1.96);
    g.strokeStyle=hair;g.lineWidth=r*0.34;g.stroke(); // poni bob
    ell(cx,headCy-r*1.14,r*0.13,r*0.11,'#ffd76a',INK,3.5); } // kancing hood
  if(O.style==='hikerLead'){ // kepang pirang samping + beanie mustard pompom
    for(let i=0;i<6;i++) ell(cx+r*0.9+(i%2?r*0.07:-r*0.07),headCy-r*0.05+i*r*0.32,r*0.2,r*0.19,hair,INK,3.5);
    ell(cx+r*0.9,headCy+r*1.92,r*0.11,r*0.14,'#146b6e',INK,3); // ikat kepang teal
    for(const sgn of [-1,1]) rr(cx+sgn*r*0.82-r*0.15,headCy-r*0.4,r*0.3,r*0.95,r*0.14,hair,INK,4); // rambut sisi
    g.beginPath();g.ellipse(cx,headCy-r*0.52,r*0.97,r*0.64,0,Math.PI*1.02,Math.PI*1.98);
    g.closePath(); g.fillStyle='#d9a02e'; g.fill(); g.strokeStyle=INK; g.lineWidth=5; g.stroke();
    rr(cx-r*0.97,headCy-r*0.64,r*1.94,r*0.25,10,'#b83a2a',INK,4); // lipatan beanie merah
    for(let i=-3;i<=3;i++){ g.strokeStyle='rgba(90,50,10,0.45)'; g.lineWidth=r*0.045; g.beginPath();
      g.moveTo(cx+i*r*0.26,headCy-r*1.08+Math.abs(i)*r*0.05); g.lineTo(cx+i*r*0.26,headCy-r*0.66); g.stroke(); }
    ell(cx,headCy-r*1.24,r*0.21,r*0.21,'#f0e2c4',INK,3.5); } // pompom krem
  if(O.style==='hikerPartner'){ // janggut pendek + flat cap cokelat tweed
    g.beginPath();g.ellipse(cx,headCy+r*0.58,r*0.6,r*0.55,0,0,Math.PI);
    g.fillStyle=O.beard||'#3a2a1c';g.fill();
    g.beginPath();g.ellipse(cx,headCy-r*0.46,r*faceW*0.98,r*0.56,0,Math.PI*1.02,Math.PI*1.98);
    g.strokeStyle=hair;g.lineWidth=r*0.2;g.stroke();
    poly([[cx-r*0.95,headCy-r*0.52],[cx-r*0.88,headCy-r*0.92],[cx-r*0.3,headCy-r*1.12],
      [cx+r*0.55,headCy-r*1.08],[cx+r*0.95,headCy-r*0.66],[cx+r*0.9,headCy-r*0.48]],'#6e5638',INK,5);
    ell(cx+r*0.72,headCy-r*0.46,r*0.52,r*0.13,'#5a4630',INK,4); // peak flat cap
    ell(cx,headCy-r*1.08,r*0.1,r*0.08,'#4a3826',INK,3); // kancing atas
    g.strokeStyle='rgba(40,26,14,0.5)'; g.lineWidth=r*0.04;
    for(let i=-2;i<=2;i++){ g.beginPath();
      g.moveTo(cx+i*r*0.34-r*0.1,headCy-r*1.02); g.lineTo(cx+i*r*0.34+r*0.06,headCy-r*0.56); g.stroke(); } }
  if(O.style==='labTech'){ // ponytail hitam tinggi ikat teal + poni belah samping
    g.strokeStyle=hair; g.lineWidth=r*0.34; g.lineCap='round'; g.beginPath();
    g.moveTo(cx+r*0.52,headCy-r*0.92);
    g.quadraticCurveTo(cx+r*1.14,headCy-r*0.55,cx+r*1.02,headCy+r*0.72); g.stroke();
    ell(cx+r*0.55,headCy-r*0.94,r*0.17,r*0.15,'#0e7a7e',INK,3.5); // ikat rambut teal
    g.beginPath();g.ellipse(cx,headCy-r*0.44,r*faceW*0.99,r*0.58,0,Math.PI*1.03,Math.PI*1.97);
    g.strokeStyle=hair;g.lineWidth=r*0.3;g.stroke();
    poly([[cx-r*0.86,headCy-r*0.5],[cx-r*0.2,headCy-r*0.98],[cx+r*0.5,headCy-r*0.9],[cx+r*0.2,headCy-r*0.52],[cx-r*0.3,headCy-r*0.6]],hair); }
  if(O.style==='socotraGuide'){ // janggut hitam + sorban krem berlipat + simpul samping
    g.beginPath();g.ellipse(cx,headCy+r*0.58,r*0.6,r*0.55,0,0,Math.PI);
    g.fillStyle=O.beard||'#241610';g.fill();
    g.beginPath();g.ellipse(cx,headCy-r*0.58,r*faceW*1.1,r*0.74,0,Math.PI*0.98,Math.PI*2.02);
    g.closePath(); g.fillStyle='#f0e2c4'; g.fill(); g.strokeStyle=INK; g.lineWidth=5; g.stroke();
    for(let i=0;i<3;i++){ g.beginPath(); // lipatan sorban melengkung
      g.ellipse(cx,headCy-r*0.58,r*faceW*(1.1-i*0.18),r*(0.74-i*0.16),0,Math.PI*1.06,Math.PI*1.94);
      g.strokeStyle=i%2?'#d8c49a':'#c8ae7e'; g.lineWidth=r*0.09; g.stroke(); }
    ell(cx+r*0.92,headCy-r*0.78,r*0.2,r*0.17,'#e8d8ae',INK,4); // simpul sorban
    rr(cx+r*0.84,headCy-r*0.66,r*0.24,r*0.8,r*0.11,'#f0e2c4',INK,4); } // ekor sorban samping
  if(O.style==='botanist'){ // rambut keriting hitam mengembang + bandana coral
    for(let i=0;i<9;i++){ const a=Math.PI*(1.02+0.96*i/8);
      ell(cx+Math.cos(a)*r*0.96,headCy-r*0.34+Math.sin(a)*r*0.72,r*0.27,r*0.27,hair,INK,3.5); }
    for(const sgn of [-1,1]) for(let i=0;i<3;i++)
      ell(cx+sgn*r*1.0,headCy-r*0.05+i*r*0.36,r*0.24,r*0.24,hair,INK,3.5);
    g.beginPath();g.ellipse(cx,headCy-r*0.42,r*faceW*1.02,r*0.6,0,Math.PI*1.06,Math.PI*1.94);
    g.strokeStyle='#e85a4a';g.lineWidth=r*0.2;g.stroke(); // bandana coral
    ell(cx-r*0.9,headCy-r*0.62,r*0.14,r*0.12,'#e85a4a',INK,3.5); } // simpul bandana
  // wajah ekspresif besar
  const lx=look*r*0.16, ey=headCy-r*0.02;
  for(const sgn of [-1,1]){
    const ex=cx+sgn*r*0.36+lx;
    if(blink>0.5){ g.strokeStyle=INK;g.lineWidth=r*0.06;g.beginPath();
      g.moveTo(ex-r*0.16,ey);g.lineTo(ex+r*0.16,ey);g.stroke(); }
    else { ell(ex,ey,r*0.17,r*(expr==='shock'?0.24:0.2),'#ffffff',INK,4);
      ell(ex+lx*0.5,ey+r*0.02,r*0.085,r*0.11,'#241a16');
      ell(ex+lx*0.5-r*0.03,ey-r*0.05,r*0.03,r*0.04,'#ffffff'); }
    g.strokeStyle=O.style==='toghu'?'#5a5348':hair;g.lineWidth=r*0.07;g.beginPath();
    const by=ey-r*0.34-(expr==='shock'?r*0.1:0);
    if(expr==='sad'||expr==='worried'){ // ujung dalam alis naik (sedih/khawatir)
      const lift=expr==='sad'?r*0.15:r*0.1;
      g.moveTo(ex-sgn*r*0.18,by-lift); g.quadraticCurveTo(ex,by-lift*0.5,ex+sgn*r*0.18,by+r*0.05); }
    else { g.moveTo(ex-r*0.18,by+(expr==='shock'?r*0.06:0));g.lineTo(ex+r*0.18,by); }
    g.stroke();
    g.globalAlpha=O.blush?0.3:0.45; ell(cx+sgn*r*0.58,headCy+r*0.3,r*0.16,r*0.11,O.blush||'#f49682'); g.globalAlpha=1;
  }
  if(O.glasses) for(const sgn of [-1,1]){ g.beginPath();g.ellipse(cx+sgn*r*0.36,ey,r*0.3,r*0.3,0,0,7);
    g.strokeStyle='#2a211c';g.lineWidth=7;g.stroke(); }
  const my=headCy+r*0.42;
  if(expr==='shock'){ ell(cx+lx,my+r*0.14,r*0.15,r*0.19,'#7a342c',INK,4);
    ell(cx+lx,my+r*0.24,r*0.09,r*0.07,'#e2786e'); }
  else if(expr==='grin'||expr==='talk'){ poly([[cx-r*0.28+lx,my],[cx+r*0.3+lx,my],[cx+r*0.16+lx,my+r*0.3],[cx-r*0.14+lx,my+r*0.3]],'#7a342c',INK,4);
    rr(cx-r*0.26+lx,my,r*0.54,r*0.12,6,'#ffffff'); }
  else if(expr==='neutral'){ g.strokeStyle=INK;g.lineWidth=r*0.06;g.beginPath();
    g.moveTo(cx-r*0.16+lx,my+r*0.1);g.quadraticCurveTo(cx+lx,my+r*0.2,cx+r*0.16+lx,my+r*0.1);g.stroke(); }
  else if(expr==='sad'){ g.strokeStyle=INK;g.lineWidth=r*0.065;g.beginPath();
    g.ellipse(cx+lx,my+r*0.34,r*0.24,r*0.24,0,Math.PI*1.18,Math.PI*1.82);g.stroke(); }
  else if(expr==='worried'){ g.strokeStyle=INK;g.lineWidth=r*0.06;g.beginPath();
    g.moveTo(cx-r*0.17+lx,my+r*0.16);g.quadraticCurveTo(cx-r*0.06+lx,my+r*0.08,cx+lx,my+r*0.16);
    g.quadraticCurveTo(cx+r*0.06+lx,my+r*0.24,cx+r*0.17+lx,my+r*0.14);g.stroke(); }
  else { g.strokeStyle=INK;g.lineWidth=r*0.07;g.beginPath();
    g.ellipse(cx+lx,my-r*0.08,r*0.3,r*0.3,0,Math.PI*0.15,Math.PI*0.85);g.stroke(); }
  if(O.style==='maasai'){ // kalung manik berlapis melingkari leher (di atas shuka, bawah dagu)
    const beadCols=['#f6eedd','#c23a2a','#26356e','#f2c230'];
    for(let row=0;row<3;row++){
      const rx2=r*(0.62+row*0.17), ry2=r*(0.4+row*0.14), cy2=headCy+r*0.66;
      const n=13+row*4;
      for(let i=0;i<n;i++){ const a=Math.PI*(0.08+0.84*i/(n-1));
        ell(cx+Math.cos(a)*rx2,cy2+Math.sin(a)*ry2,r*0.062,r*0.062,
          beadCols[(i+row)%4],INK,2); } } }
  g.restore(); g.restore();
};
