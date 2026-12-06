/* VarHB World: shared 3D engine, wallet, outfit and the low-poly Var character. */
import * as THREE from "three";
export { THREE };

/* ---------- storage + wallet (shared with the 2D games) ---------- */
export function ls(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }
export function ss(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
export const Wallet = {
  coins: () => ls("vhb_coins", 0),
  add(n) { n = Math.floor(n); if (n <= 0) return; ss("vhb_coins", Wallet.coins() + n); ss("vhb_coins_total", ls("vhb_coins_total", 0) + n); paintCoins(); },
  spend(n) { if (Wallet.coins() < n) return false; ss("vhb_coins", Wallet.coins() - n); paintCoins(); return true; },
};
export function paintCoins() { document.querySelectorAll("[data-coins]").forEach(el => el.textContent = Wallet.coins().toLocaleString("en-IN")); }
export function best(key, v) { const b = ls("vhb3d_best_" + key, 0); if (v > b) { ss("vhb3d_best_" + key, v); return true; } return false; }
export const getBest = key => ls("vhb3d_best_" + key, 0);

/* ---------- outfit ---------- */
export const OPTIONS = {
  hair: [["swept", "Swept"], ["spiky", "Spiky"], ["buzz", "Buzz cut"], ["curly", "Curly"], ["bun", "Man bun"]],
  top: [["tee", "T-shirt"], ["hoodie", "Hoodie"], ["shirt", "Formal shirt"], ["blazer", "Blazer"], ["jersey", "Jersey"]],
  bottom: [["jeans", "Jeans"], ["joggers", "Joggers"], ["chinos", "Chinos"], ["shorts", "Shorts"]],
  shoes: [["sneaker", "Sneakers"], ["formal", "Formal"], ["hightop", "High-tops"]],
  acc: [["shades", "Shades"], ["cap", "Cap"], ["headphones", "Headphones"], ["watch", "Watch"], ["chain", "Chain"], ["bag", "Backpack"]],
};
export const COLORS = ["#111114", "#f4f4f6", "#d9b45a", "#1f3b73", "#2bd46b", "#c62828", "#7b4bd6", "#d9b48f", "#4a4a55", "#ffd23f"];
export const DEFAULT_OUTFIT = { hair: "swept", top: "hoodie", topC: "#111114", bottom: "jeans", bottomC: "#1f3b73", shoes: "sneaker", shoesC: "#f4f4f6", acc: ["shades", "watch"] };
export function getOutfit() { return Object.assign({}, DEFAULT_OUTFIT, ls("vhb3d_outfit", {})); }
export function saveOutfit(o) { ss("vhb3d_outfit", o); }

/* ---------- materials ---------- */
const matCache = {};
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache[key]) matCache[key] = new THREE.MeshStandardMaterial(Object.assign({ color, flatShading: true, roughness: 0.75, metalness: 0.05 }, opts));
  return matCache[key];
}
export function box(w, h, d, color, opts) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof color === "string" ? mat(color, opts) : color); m.castShadow = true; m.receiveShadow = true; return m; }
export function cyl(rt, rb, h, color, seg = 10, opts) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(color, opts)); m.castShadow = true; return m; }
export function ball(r, color, detail = 1, opts) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, detail), mat(color, opts)); m.castShadow = true; return m; }
export function at(o, x, y, z) { o.position.set(x, y, z); return o; }

function shade(hex, f) { const c = new THREE.Color(hex); c.multiplyScalar(f); return "#" + c.getHexString(); }

/* ---------- the character ---------- */
const SKIN = "#f1dbc6", HAIR = "#5b3a24", LENS = "#08080a";

export function buildVansh(outfit = getOutfit()) {
  const o = Object.assign({}, DEFAULT_OUTFIT, outfit);
  const root = new THREE.Group(), body = new THREE.Group(); root.add(body);
  const P = {};
  const top = o.topC, bot = o.bottomC, sh = o.shoesC;

  // legs (pivot at hip)
  function leg(side) {
    const g = new THREE.Group(); g.position.set(0.13 * side, 0.92, 0);
    const shortL = o.bottom === "shorts";
    const thigh = at(box(0.2, 0.46, 0.22, bot), 0, -0.23, 0); g.add(thigh);
    const knee = new THREE.Group(); knee.position.set(0, -0.46, 0); g.add(knee);
    const shin = at(box(0.18, 0.42, 0.2, shortL ? SKIN : (o.bottom === "joggers" ? bot : shade(bot, 0.92))), 0, -0.21, 0); knee.add(shin);
    if (o.bottom === "joggers") knee.add(at(box(0.19, 0.06, 0.21, shade(bot, 0.7)), 0, -0.4, 0));
    if (o.bottom === "jeans" || o.bottom === "chinos") thigh.add(at(box(0.205, 0.02, 0.225, shade(bot, 0.75)), 0, 0.12, 0));
    let shoe;
    if (o.shoes === "formal") shoe = at(box(0.2, 0.1, 0.34, shade(sh, 0.6), { roughness: 0.3 }), 0, -0.47, 0.05);
    else if (o.shoes === "hightop") { shoe = at(box(0.22, 0.17, 0.34, sh), 0, -0.44, 0.05); shoe.add(at(box(0.23, 0.04, 0.35, "#d9b45a"), 0, -0.06, 0)); }
    else { shoe = at(box(0.22, 0.12, 0.36, sh), 0, -0.46, 0.06); shoe.add(at(box(0.23, 0.035, 0.37, "#e9e9ee"), 0, -0.05, 0)); shoe.add(at(box(0.05, 0.05, 0.12, "#d9b45a"), 0.11 * side, 0.01, -0.02)); }
    knee.add(shoe);
    body.add(g); return { hip: g, knee };
  }
  P.legL = leg(-1); P.legR = leg(1);

  // torso
  const torso = new THREE.Group(); torso.position.y = 0.92; body.add(torso); P.torso = torso;
  const hips = at(box(0.46, 0.16, 0.26, shade(bot, 0.9)), 0, 0.06, 0); torso.add(hips);
  if (o.bottom !== "joggers") torso.add(at(box(0.47, 0.05, 0.27, "#1a1410"), 0, 0.14, 0));
  const chest = at(box(0.5, 0.6, 0.28, top), 0, 0.44, 0); torso.add(chest);
  chest.add(at(box(0.38, 0.12, 0.24, top), 0, 0.33, 0)); // shoulders taper
  if (o.top === "hoodie") {
    chest.add(at(box(0.3, 0.16, 0.02, shade(top, 1.25)), 0, -0.12, 0.15)); // pocket
    chest.add(at(box(0.44, 0.14, 0.2, shade(top, 0.85)), 0, 0.36, -0.12)); // hood
    chest.add(at(box(0.02, 0.18, 0.02, "#d9b45a"), -0.06, 0.12, 0.15)); chest.add(at(box(0.02, 0.18, 0.02, "#d9b45a"), 0.06, 0.12, 0.15));
  } else if (o.top === "shirt") {
    chest.add(at(box(0.04, 0.58, 0.01, shade(top, 0.85)), 0, 0, 0.145));
    chest.add(at(box(0.16, 0.06, 0.04, shade(top, 1.1)), -0.06, 0.29, 0.13)); chest.add(at(box(0.16, 0.06, 0.04, shade(top, 1.1)), 0.06, 0.29, 0.13));
    chest.add(at(box(0.07, 0.36, 0.015, "#c62828"), 0, 0.08, 0.15)); // tie
  } else if (o.top === "blazer") {
    chest.add(at(box(0.16, 0.5, 0.01, "#f4f4f6"), 0, 0.03, 0.145));
    chest.add(at(box(0.08, 0.42, 0.03, shade(top, 0.8)), -0.1, 0.06, 0.145)); chest.add(at(box(0.08, 0.42, 0.03, shade(top, 0.8)), 0.1, 0.06, 0.145));
    chest.add(at(box(0.04, 0.04, 0.02, "#ffd23f"), 0, -0.18, 0.155));
  } else if (o.top === "jersey") {
    chest.add(at(box(0.51, 0.08, 0.29, "#d9b45a"), 0, 0.12, 0));
    const n = at(box(0.14, 0.18, 0.01, "#ffffff"), 0, -0.08, -0.145); chest.add(n);
  } else {
    chest.add(at(box(0.16, 0.16, 0.01, "#d9b45a"), 0.1, 0.12, 0.145)); // tee logo patch
  }
  const neck = at(box(0.12, 0.1, 0.12, SKIN), 0, 0.8, 0); torso.add(neck);
  if (o.acc.includes("chain")) torso.add(at(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.012, 6, 16), mat("#ffd23f", { metalness: 0.8, roughness: 0.25 })), 0, 0.68, 0.13));
  if (o.acc.includes("bag")) { const b = at(box(0.36, 0.44, 0.16, "#d9b45a"), 0, 0.46, -0.22); b.add(at(box(0.3, 0.14, 0.04, shade("#d9b45a", 0.7)), 0, -0.08, -0.09)); torso.add(b); }

  // arms (pivot at shoulders)
  function arm(side) {
    const g = new THREE.Group(); g.position.set(0.32 * side, 0.7, 0); torso.add(g);
    const sleeveLong = o.top !== "tee" && o.top !== "jersey";
    g.add(at(box(0.14, 0.32, 0.15, top), 0, -0.15, 0));
    const el = new THREE.Group(); el.position.y = -0.3; g.add(el);
    el.add(at(box(0.13, 0.28, 0.14, sleeveLong ? top : SKIN), 0, -0.13, 0));
    if (sleeveLong && o.top === "shirt") el.add(at(box(0.135, 0.05, 0.145, "#f4f4f6"), 0, -0.25, 0));
    const hand = at(ball(0.075, SKIN, 0), 0, -0.32, 0); el.add(hand);
    if (side === -1 && o.acc.includes("watch")) el.add(at(box(0.145, 0.05, 0.155, "#111114", { metalness: 0.6, roughness: 0.3 }), 0, -0.23, 0));
    return { sh: g, el, hand };
  }
  P.armL = arm(-1); P.armR = arm(1);

  // head
  const head = new THREE.Group(); head.position.y = 0.98; torso.add(head); P.head = head;
  const skull = new THREE.Mesh(new THREE.IcosahedronGeometry(0.21, 1), mat(SKIN)); skull.scale.set(0.95, 1.12, 1); skull.position.y = 0.12; skull.castShadow = true; head.add(skull);
  head.add(at(box(0.3, 0.12, 0.26, SKIN), 0, -0.01, 0.02)); // jaw
  head.add(at(box(0.18, 0.06, 0.1, shade(SKIN, 0.88)), 0, -0.04, 0.12)); // stubble shade
  head.add(at(box(0.12, 0.018, 0.02, "#6b4a30"), 0, 0.02, 0.215)); // mustache
  head.add(at(box(0.05, 0.08, 0.06, shade(SKIN, 0.95)), 0, 0.07, 0.21)); // nose
  head.add(at(ball(0.045, SKIN, 0), -0.205, 0.1, 0)); head.add(at(ball(0.045, SKIN, 0), 0.205, 0.1, 0));
  if (o.acc.includes("shades")) {
    const g = new THREE.Group(); g.position.set(0, 0.14, 0.2);
    const lm = mat(LENS, { roughness: 0.15, metalness: 0.4 });
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.03), lm), -0.075, 0, 0.01));
    g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 0.03), lm), 0.075, 0, 0.01));
    g.add(at(box(0.32, 0.02, 0.02, "#050506"), 0, 0.04, 0.01));
    g.add(at(box(0.02, 0.02, 0.22, "#050506"), -0.17, 0.03, -0.1)); g.add(at(box(0.02, 0.02, 0.22, "#050506"), 0.17, 0.03, -0.1));
    head.add(g);
  } else {
    head.add(at(box(0.05, 0.03, 0.02, "#111"), -0.07, 0.14, 0.2)); head.add(at(box(0.05, 0.03, 0.02, "#111"), 0.07, 0.14, 0.2));
    head.add(at(box(0.07, 0.015, 0.02, HAIR), -0.07, 0.185, 0.2)); head.add(at(box(0.07, 0.015, 0.02, HAIR), 0.07, 0.185, 0.2));
  }
  // hair
  const hairG = new THREE.Group(); hairG.position.y = 0.12; head.add(hairG);
  const hm = mat(HAIR, { roughness: 0.9 });
  const hb = (w, h, d, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), hm); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); m.castShadow = true; hairG.add(m); return m; };
  if (!o.acc.includes("cap")) {
    if (o.hair === "swept") { hb(0.42, 0.12, 0.42, 0, 0.17, -0.02); hb(0.36, 0.1, 0.2, 0.04, 0.24, 0.1, -0.5, 0, -0.25); hb(0.2, 0.08, 0.12, 0.12, 0.2, 0.19, -0.3, 0.3, -0.3); hb(0.04, 0.16, 0.36, -0.2, 0.06, -0.02); hb(0.04, 0.16, 0.36, 0.2, 0.06, -0.02); hb(0.4, 0.22, 0.06, 0, 0.06, -0.21); }
    else if (o.hair === "spiky") { hb(0.42, 0.1, 0.42, 0, 0.16, 0); for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const s = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 4), hm); s.position.set(Math.cos(a) * 0.12, 0.27, Math.sin(a) * 0.12); s.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); hairG.add(s); } }
    else if (o.hair === "buzz") { const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.215, 1), hm); s.scale.set(0.97, 0.75, 1.02); s.position.y = 0.1; hairG.add(s); }
    else if (o.hair === "curly") { for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.1 + (i % 3) * 0.05; const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 0), hm); s.position.set(Math.cos(a) * r, 0.2 + (i % 2) * 0.05, Math.sin(a) * r - 0.02); hairG.add(s); } hb(0.04, 0.14, 0.34, -0.2, 0.06, -0.02); hb(0.04, 0.14, 0.34, 0.2, 0.06, -0.02); }
    else if (o.hair === "bun") { hb(0.42, 0.1, 0.42, 0, 0.17, -0.02); const s = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09, 1), hm); s.position.set(0, 0.28, -0.12); hairG.add(s); hb(0.4, 0.2, 0.06, 0, 0.06, -0.21); }
  } else {
    const cm = mat("#d9b45a"); const c = new THREE.Mesh(new THREE.SphereGeometry(0.225, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), cm); c.position.y = 0.1; c.castShadow = true; hairG.add(c);
    const brim = at(box(0.26, 0.025, 0.18, "#111114"), 0, 0.1, 0.25); hairG.add(brim); hb(0.04, 0.12, 0.3, -0.2, 0.02, -0.04); hb(0.04, 0.12, 0.3, 0.2, 0.02, -0.04);
  }
  if (o.acc.includes("headphones")) {
    const hp = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.025, 6, 16, Math.PI), mat("#111114")); hp.position.y = 0.12; hp.rotation.z = 0; head.add(hp);
    head.add(at(box(0.07, 0.14, 0.12, "#d9b45a"), -0.235, 0.1, 0)); head.add(at(box(0.07, 0.14, 0.12, "#d9b45a"), 0.235, 0.1, 0));
  }

  root.userData = { P, mode: "idle", t: 0 };
  root.animate = (dt, mode = "idle", speed = 1) => animate(root, dt, mode, speed);
  return root;
}

function animate(root, dt, mode, speed) {
  const u = root.userData, P = u.P; u.t += dt * speed; const t = u.t;
  const body = root.children[0];
  const set = (a, b) => b;
  let lh = 0, rh = 0, lk = 0, rk = 0, la = 0, ra = 0, le = 0, re = 0, bob = 0, lean = 0, hy = 0;
  if (mode === "run") {
    const s = Math.sin(t * 11), c = Math.cos(t * 11);
    lh = s * 0.9; rh = -s * 0.9; lk = Math.max(0, -c) * 1.3 + 0.2; rk = Math.max(0, c) * 1.3 + 0.2;
    la = -s * 0.9; ra = s * 0.9; le = -1.1; re = -1.1; bob = Math.abs(Math.sin(t * 11)) * 0.07; lean = 0.18;
  } else if (mode === "jump") { lh = -0.6; rh = 0.3; lk = 1.2; rk = 0.4; la = -2.4; ra = -2.4; le = -0.3; re = -0.3; lean = 0.05; }
  else if (mode === "slide") { lh = -1.4; rh = -1.4; lk = 0.2; rk = 0.2; la = 0.6; ra = 0.6; lean = -0.9; bob = -0.45; }
  else if (mode === "walk") { const s = Math.sin(t * 6); lh = s * 0.45; rh = -s * 0.45; lk = Math.max(0, -Math.cos(t * 6)) * 0.5; rk = Math.max(0, Math.cos(t * 6)) * 0.5; la = -s * 0.4; ra = s * 0.4; le = -0.3; re = -0.3; bob = Math.abs(s) * 0.03; }
  else if (mode === "type") { la = -1.1; ra = -1.1; le = -0.5 + Math.sin(t * 18) * 0.12; re = -0.5 + Math.cos(t * 17) * 0.12; hy = Math.sin(t * 0.7) * 0.15; lh = -1.5; rh = -1.5; lk = 1.5; rk = 1.5; bob = -0.42; }
  else if (mode === "wave") { ra = -2.8; re = Math.sin(t * 8) * 0.5 - 0.3; la = 0.1; bob = Math.sin(t * 2) * 0.01; hy = Math.sin(t * 1.3) * 0.2; }
  else if (mode === "pose") { la = 0.25; ra = -0.25; le = -0.15; re = -0.15; hy = Math.sin(t * 0.8) * 0.25; bob = Math.sin(t * 2) * 0.012; }
  else { la = 0.08; ra = -0.08; le = -0.1; re = -0.1; bob = Math.sin(t * 2) * 0.012; hy = Math.sin(t * 0.6) * 0.18; }
  const k = Math.min(1, dt * 14);
  const L = (o, prop, v) => { o.rotation[prop] += (v - o.rotation[prop]) * k; };
  L(P.legL.hip, "x", -lh); L(P.legR.hip, "x", -rh); L(P.legL.knee, "x", lk); L(P.legR.knee, "x", rk);
  L(P.armL.sh, "x", la); L(P.armR.sh, "x", ra); L(P.armL.el, "x", le); L(P.armR.el, "x", re);
  if (mode === "wave") L(P.armR.sh, "z", 0.5); else L(P.armR.sh, "z", 0);
  L(P.torso, "x", lean); L(P.head, "y", hy);
  body.position.y += (bob - body.position.y) * k;
}

/* ---------- a simple non-player person (customers, commuters) ---------- */
export function buildPerson(seed = 1) {
  const r = n => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280 * n; };
  const skins = ["#9a6a48", "#c18a62", "#6e4a33", "#e0b48f", "#8a5a3a", "#f1dbc6"], tops = ["#c62828", "#1f3b73", "#2bd46b", "#7b4bd6", "#ffd23f", "#f4f4f6", "#d9b45a", "#4a4a55"];
  const o = { hair: ["swept", "spiky", "buzz", "curly", "bun"][Math.floor(r(5))], top: ["tee", "shirt", "hoodie", "tee"][Math.floor(r(4))], topC: tops[Math.floor(r(tops.length))],
    bottom: ["jeans", "chinos", "joggers"][Math.floor(r(3))], bottomC: ["#1f3b73", "#4a4a55", "#d9b48f", "#111114"][Math.floor(r(4))], shoes: "sneaker", shoesC: ["#f4f4f6", "#111114"][Math.floor(r(2))], acc: r(1) < 0.3 ? ["bag"] : [] };
  const g = buildVansh(o);
  const skin = skins[Math.floor(r(skins.length))];
  g.traverse(m => { if (m.isMesh && m.material && m.material.color && m.material.color.getHexString() === new THREE.Color(SKIN).getHexString()) m.material = mat(skin); });
  return g;
}

/* ---------- renderer + loop ---------- */
export function makeStage(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const stage = { renderer, scene: null, camera: null, update: null, running: false, paused: false };
  function size() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false); if (stage.camera) { stage.camera.aspect = w / h; stage.camera.updateProjectionMatrix(); }
  }
  stage.resize = size; window.addEventListener("resize", size);
  let last = performance.now();
  function loop(now) {
    requestAnimationFrame(loop);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    if (!stage.scene || !stage.camera || document.hidden) return;
    if (stage.update && !stage.paused) stage.update(dt);
    renderer.render(stage.scene, stage.camera);
  }
  requestAnimationFrame(loop);
  stage.set = (scene, camera, update) => { stage.scene = scene; stage.camera = camera; stage.update = update; size(); };
  return stage;
}

export function lights(scene, { sky = "#9ec9ff", ground = "#3a2a1a", sun = "#fff1dc", intensity = 2.2, pos = [8, 14, 6], shadowSize = 18 } = {}) {
  scene.add(new THREE.HemisphereLight(sky, ground, 0.9));
  const d = new THREE.DirectionalLight(sun, intensity); d.position.set(...pos); d.castShadow = true;
  d.shadow.mapSize.set(1024, 1024); const s = shadowSize; Object.assign(d.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 1, far: 80 }); d.shadow.bias = -0.0005;
  scene.add(d); scene.add(d.target); return d;
}

/* ---------- input: keys + swipe + drag ---------- */
export function swipeInput(el, on) {
  const keys = e => {
    const k = e.key;
    if (["ArrowLeft", "a", "A"].includes(k)) on("left"); else if (["ArrowRight", "d", "D"].includes(k)) on("right");
    else if (["ArrowUp", "w", "W", " "].includes(k)) on("up"); else if (["ArrowDown", "s", "S"].includes(k)) on("down"); else if (["b", "B", "Shift", "Enter"].includes(k)) on("double");
    else return; e.preventDefault();
  };
  let sx = 0, sy = 0, st = 0, active = false, lastTap = 0;
  const down = e => { active = true; sx = e.clientX; sy = e.clientY; st = performance.now(); };
  const up = e => { if (!active) return; active = false; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) { const now = performance.now(); if (now - lastTap < 320) { lastTap = 0; on("double"); } else { lastTap = now; on("tap"); } return; } if (Math.abs(dx) > Math.abs(dy)) on(dx > 0 ? "right" : "left"); else on(dy > 0 ? "down" : "up"); };
  window.addEventListener("keydown", keys); el.addEventListener("pointerdown", down); window.addEventListener("pointerup", up);
  return () => { window.removeEventListener("keydown", keys); el.removeEventListener("pointerdown", down); window.removeEventListener("pointerup", up); };
}

export function orbit(el, camera, target, { dist = 9, yaw = 0.6, pitch = 0.55, min = 4, max = 18, minPitch = 0.15, maxPitch = 1.3 } = {}) {
  const s = { dist, yaw, pitch, drag: false, moved: 0 }; let px = 0, py = 0; const pts = new Map(); let pinch0 = 0, dist0 = dist;
  const apply = () => { camera.position.set(target.x + Math.sin(s.yaw) * Math.cos(s.pitch) * s.dist, target.y + Math.sin(s.pitch) * s.dist, target.z + Math.cos(s.yaw) * Math.cos(s.pitch) * s.dist); camera.lookAt(target); };
  const down = e => { pts.set(e.pointerId, [e.clientX, e.clientY]); s.drag = true; s.moved = 0; px = e.clientX; py = e.clientY; if (pts.size === 2) { const a = [...pts.values()]; pinch0 = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); dist0 = s.dist; } };
  const move = e => { if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const a = [...pts.values()]; const d = Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); s.dist = Math.min(max, Math.max(min, dist0 * pinch0 / d)); apply(); return; }
    if (!s.drag) return; const dx = e.clientX - px, dy = e.clientY - py; px = e.clientX; py = e.clientY; s.moved += Math.abs(dx) + Math.abs(dy);
    if (s.moved > 6) { s.yaw -= dx * 0.008; s.pitch = Math.min(maxPitch, Math.max(minPitch, s.pitch + dy * 0.006)); apply(); } };
  const up = e => { pts.delete(e.pointerId); if (!pts.size) s.drag = false; };
  const wheel = e => { e.preventDefault(); s.dist = Math.min(max, Math.max(min, s.dist * (1 + Math.sign(e.deltaY) * 0.1))); apply(); };
  el.addEventListener("pointerdown", down); window.addEventListener("pointermove", move); window.addEventListener("pointerup", up); el.addEventListener("wheel", wheel, { passive: false });
  apply();
  s.apply = apply; s.dispose = () => { el.removeEventListener("pointerdown", down); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); el.removeEventListener("wheel", wheel); };
  return s;
}

/* ---------- canvas textures ---------- */
export function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function disposeScene(scene) {
  scene.traverse(o => {
    try { if (o.geometry) o.geometry.dispose(); } catch (e) {}
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    ms.forEach(m => { try { if (m.map && m.map.dispose) m.map.dispose(); } catch (e) {} });
  });
}

/* ---------- tiny sound fx (no files) ---------- */
let AC = null;
export function beep(f = 660, d = 0.08, type = "square", v = 0.05) {
  if (ls("vhb3d_mute", false)) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {}
}
