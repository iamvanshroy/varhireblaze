/* Tech Hustle: run Var's gadget stall. Read what each customer wants, sell fast, restock smart and grow the business day by day. */
import { THREE, buildVansh, buildPerson, box, cyl, ball, at, mat, lights, canvasTex, Wallet, ls, ss, best, beep, disposeScene } from "./core.js";

const PRODUCTS = {
  phone: { n: "Phone", i: "📱", p: 120, c: 70 }, buds: { n: "Earbuds", i: "🎧", p: 45, c: 22 }, charger: { n: "Fast charger", i: "🔌", p: 20, c: 8 },
  watch: { n: "Smartwatch", i: "⌚", p: 80, c: 45 }, laptop: { n: "Laptop", i: "💻", p: 300, c: 190 }, pad: { n: "Controller", i: "🎮", p: 60, c: 32 }, bank: { n: "Power bank", i: "🔋", p: 35, c: 16 },
};
const KEYS = Object.keys(PRODUCTS);
const DAY = 100;

function productMesh(k) {
  const g = new THREE.Group(), K = "#111114";
  if (k === "phone") { g.add(at(box(0.16, 0.3, 0.02, K), 0, 0.15, 0)); g.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.26), new THREE.MeshBasicMaterial({ color: "#3a7bff" })), 0, 0.15, 0.011)); }
  if (k === "buds") { g.add(at(box(0.16, 0.1, 0.1, "#f4f4f6"), 0, 0.05, 0)); }
  if (k === "charger") { g.add(at(box(0.1, 0.1, 0.08, "#f4f4f6"), 0, 0.05, 0)); g.add(at(box(0.02, 0.05, 0.01, "#888"), -0.02, 0.12, 0)); g.add(at(box(0.02, 0.05, 0.01, "#888"), 0.02, 0.12, 0)); }
  if (k === "watch") { g.add(at(box(0.09, 0.11, 0.03, K), 0, 0.1, 0)); g.add(at(box(0.05, 0.22, 0.02, "#d9b45a"), 0, 0.1, -0.02)); }
  if (k === "laptop") { g.add(at(box(0.4, 0.02, 0.28, "#9aa0a8", { metalness: 0.6, roughness: 0.3 }), 0, 0.01, 0)); const s = at(box(0.4, 0.26, 0.015, "#9aa0a8", { metalness: 0.6, roughness: 0.3 }), 0, 0.14, -0.14); s.rotation.x = -0.25; g.add(s); }
  if (k === "pad") { g.add(at(box(0.24, 0.06, 0.12, K), 0, 0.04, 0)); g.add(at(ball(0.05, K, 0), -0.1, 0.04, 0.03)); g.add(at(ball(0.05, K, 0), 0.1, 0.04, 0.03)); g.add(at(box(0.03, 0.01, 0.03, "#d9b45a"), 0.06, 0.08, 0)); }
  if (k === "bank") { g.add(at(box(0.1, 0.18, 0.04, "#2bd46b"), 0, 0.09, 0)); }
  return g;
}

export function start(stage, ui) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#0c0b14"); scene.fog = new THREE.Fog("#0c0b14", 14, 34);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  lights(scene, { sky: "#7f8cff", ground: "#1a1208", sun: "#ffd9a8", intensity: 1.3, pos: [-4, 10, 8], shadowSize: 10 });
  // street
  const road = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#26262c"; c.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * 0.05})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  road.wrapS = road.wrapT = THREE.RepeatWrapping; road.repeat.set(6, 6);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: road, roughness: 0.95 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // stall
  const stall = new THREE.Group(); scene.add(stall);
  stall.add(at(box(4.4, 1.05, 0.9, "#1b1b22"), 0, 0.52, 1.0)); stall.add(at(box(4.5, 0.06, 1.0, "#d9b45a"), 0, 1.07, 1.0));
  stall.add(at(box(4.8, 3.6, 0.2, "#141419"), 0, 1.8, -1.6));
  for (const x of [-2.3, 2.3]) stall.add(at(box(0.15, 3.4, 0.15, "#2a2a31"), x, 1.7, 1.35));
  const awnT = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#d9b45a" : "#111114"; c.fillRect(i * 32, 0, 32, h); } });
  const awn = new THREE.Mesh(new THREE.BoxGeometry(5, 0.1, 3.4), [mat("#111"), mat("#111"), new THREE.MeshStandardMaterial({ map: awnT }), mat("#111"), mat("#111"), mat("#111")]); awn.position.set(0, 3.45, -0.1); awn.rotation.x = 0.12; scene.add(awn);
  const signT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = "#0a0a0c"; c.fillRect(0, 0, w, h); c.shadowColor = "#d9b45a"; c.shadowBlur = 20; c.fillStyle = "#f5dfa6"; c.font = "bold 60px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VAR TECH ⚡", w / 2, h / 2); });
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.9), new THREE.MeshBasicMaterial({ map: signT })); sign.position.set(0, 3.0, -1.48); scene.add(sign);
  const shelfY = [1.1, 1.75, 2.4];
  shelfY.forEach(y => stall.add(at(box(4.2, 0.05, 0.5, "#2a2a31"), 0, y, -1.3)));
  KEYS.forEach((k, i) => { for (let j = 0; j < 2; j++) { const m = productMesh(k); m.position.set(-1.8 + (i % 4) * 1.1 + j * 0.4, shelfY[(i / 4 | 0) + (j ? 1 : 0)] + 0.03, -1.25); m.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(m); } });
  KEYS.slice(0, 4).forEach((k, i) => { const m = productMesh(k); m.position.set(-1.6 + i * 1.05, 1.1, 0.95); m.rotation.y = 0.3; scene.add(m); });
  const bulbs = []; for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: "#ffd98a" })); b.position.set(-2.2 + i * 0.55, 3.25 - Math.sin(i / 8 * Math.PI) * 0.15, 1.5); scene.add(b); bulbs.push(b); }
  const warm = new THREE.PointLight("#ffb46a", 14, 9); warm.position.set(0, 3, 1.5); scene.add(warm);
  // neighbouring stalls + buildings
  for (const sx of [-1, 1]) {
    const b = new THREE.Group(); b.add(at(box(4, 3, 3, "#191920"), 0, 1.5, 0)); b.add(at(box(4.2, 0.1, 3.4, sx < 0 ? "#2bd46b" : "#7b4bd6"), 0, 3.0, 0.2));
    const t = canvasTex(256, 64, (c, w, h) => { c.fillStyle = "#000"; c.fillRect(0, 0, w, h); c.fillStyle = sx < 0 ? "#2bd46b" : "#b593ff"; c.font = "bold 34px sans-serif"; c.textAlign = "center"; c.fillText(sx < 0 ? "MOBILE COVERS" : "REPAIR 24x7", w / 2, 44); });
    b.add(at(new THREE.Mesh(new THREE.PlaneGeometry(3, 0.7), new THREE.MeshBasicMaterial({ map: t })), 0, 2.5, 1.52)); b.position.set(sx * 6.5, 0, -0.5); scene.add(b);
    for (let i = 0; i < 3; i++) { const h = 6 + Math.random() * 8; const m = at(box(5, h, 4, "#121218"), sx * (5 + i * 5), h / 2, -7 - i); scene.add(m); }
  }

  // Var behind the counter
  const vansh = buildVansh(); vansh.position.set(0, 0, 0.1); scene.add(vansh);

  camera.position.set(0, 3.2, 8.2); camera.lookAt(0, 1.4, 0);

  // ---------- business state ----------
  const save0 = ls("vhb3d_shop", null);
  const S = save0 || { day: 1, cash: 300, stock: { phone: 3, buds: 5, charger: 8, watch: 3, laptop: 1, pad: 3, bank: 5 }, rep: 50 };
  let dayT = 0, cust = [], spawnT = 1, served = 0, lost = 0, dayCash = 0, open = false, serveCool = 0;
  const layer = ui.layer(); layer.innerHTML = "";
  const v = new THREE.Vector3();

  function spawn() {
    const p = buildPerson(Math.random() * 9999 | 0);
    const lvl = Math.min(S.day, 8);
    const pool = KEYS.filter(k => k !== "laptop" || Math.random() < 0.25 + lvl * 0.05);
    const want = pool[Math.random() * pool.length | 0];
    p.position.set(-9, 0, 3.2); scene.add(p);
    const bub = document.createElement("div"); bub.className = "bubble"; bub.innerHTML = `${PRODUCTS[want].i}<i></i>`; layer.appendChild(bub);
    cust.push({ p, want, patience: Math.max(7, 16 - lvl) + S.rep / 25, max: 0, state: "in", bub, x: -9 });
    cust[cust.length - 1].max = cust[cust.length - 1].patience;
  }
  function slotX(i) { return i === 0 ? 0 : -1.4 - i * 1.15; }

  let lastSell = 0;
  function sell(k) {
    const now = performance.now(); if (now - lastSell < 250) return; lastSell = now;
    const c = cust.filter(c => c.state !== "out")[0]; if (!c || c.state !== "wait" || !open) return;
    if (S.stock[k] <= 0) { beep(160, 0.15, "sawtooth"); ui.toast(`Out of ${PRODUCTS[k].n}! Restock it`); return; }
    if (k !== c.want) { c.patience -= 3; beep(200, 0.12, "sawtooth"); ui.toast(`They wanted ${PRODUCTS[c.want].i} not ${PRODUCTS[k].i}`); return; }
    S.stock[k]--; const tip = c.patience / c.max > 0.6 ? Math.round(PRODUCTS[k].p * 0.15) : 0; const earned = PRODUCTS[k].p + tip;
    S.cash += earned; dayCash += earned; served++; S.rep = Math.min(100, S.rep + 1);
    c.state = "out"; c.bub.innerHTML = `+₹${earned}${tip ? " 💖" : ""}`; c.bub.classList.add("paid");
    vansh.userData.wave = 0.8; beep(988, 0.07, "square", 0.05); setTimeout(() => beep(1318, 0.09, "square", 0.05), 70); dock();
  }
  function restock(k) {
    const cost = PRODUCTS[k].c * 3; if (S.cash < cost) { beep(160, 0.15, "sawtooth"); ui.toast("Not enough cash"); return; }
    S.cash -= cost; S.stock[k] += 3; beep(600, 0.06); dock(); ss("vhb3d_shop", S);
  }
  function dock() {
    ui.dock(`<div class="row"><span>💰 <b>₹${S.cash.toLocaleString("en-IN")}</b></span><span class="dim">Day ${S.day} · ⭐ ${S.rep}</span><span class="dim">Sell: tap what the customer wants · ＋3 restocks</span></div>
      <div class="opts prod">${KEYS.map(k => `<div class="pcard${S.stock[k] ? "" : " out"}"><button class="sell" data-s="${k}"><span>${PRODUCTS[k].i}</span><b>${PRODUCTS[k].n}</b><small>₹${PRODUCTS[k].p} · ${S.stock[k]} left</small></button><button class="rs" data-r="${k}">＋3 · ₹${PRODUCTS[k].c * 3}</button></div>`).join("")}</div>`, e => {
      const b = e.target.closest("button"); if (!b) return; if (b.dataset.s) sell(b.dataset.s); if (b.dataset.r) restock(b.dataset.r);
    });
  }
  function startDay() { open = true; dayT = 0; served = 0; lost = 0; dayCash = 0; spawnT = 0.5; dock(); ui.hide(); }
  function endDay() {
    open = false; cust.forEach(c => { c.state = "out"; });
    const coins = Math.floor(dayCash / 10); Wallet.add(coins); best("shop", S.cash);
    S.day++; ss("vhb3d_shop", S);
    ui.over({ title: `Day ${S.day - 1} closed 🌙`, lines: [`Customers served <b>${served}</b>`, `Walked away <b>${lost}</b>`, `Sales today <b>₹${dayCash.toLocaleString("en-IN")}</b>`, `Bank <b>₹${S.cash.toLocaleString("en-IN")}</b>`, `Earned <b>+${coins} 🪙</b>`], againText: `Open day ${S.day} ▶`, again: startDay });
  }

  function update(dt) {
    const w = vansh.userData.wave || 0; vansh.userData.wave = Math.max(0, w - dt);
    vansh.animate(dt, w > 0 ? "wave" : "idle");
    bulbs.forEach((b, i) => b.material.color.setHSL(0.11, 1, 0.6 + Math.sin(performance.now() / 300 + i) * 0.15));
    if (open) {
      dayT += dt; spawnT -= dt;
      if (spawnT <= 0 && cust.filter(c => c.state !== "out").length < 5 && dayT < DAY - 6) { spawn(); spawnT = Math.max(1.6, 5 - S.day * 0.35) * (0.7 + Math.random() * 0.6); }
      if (dayT >= DAY && !cust.some(c => c.state !== "out")) endDay();
    }
    const queue = cust.filter(c => c.state !== "out");
    for (let i = cust.length - 1; i >= 0; i--) {
      const c = cust[i];
      let tx, tz = 3.2;
      if (c.state === "out") { tx = 10; } else { const qi = queue.indexOf(c); tx = slotX(qi); tz = qi === 0 ? 2.15 : 3.2; }
      const dx = tx - c.p.position.x, dz = tz - c.p.position.z, d = Math.hypot(dx, dz);
      if (d > 0.05) { const sp = (c.state === "out" ? 2.6 : 2.2) * dt; c.p.position.x += dx / d * Math.min(sp, d); c.p.position.z += dz / d * Math.min(sp, d); c.p.rotation.y = Math.atan2(dx, dz); c.p.animate(dt, "walk"); }
      else { c.p.rotation.y += (Math.PI - c.p.rotation.y) * Math.min(1, dt * 6); c.p.animate(dt, "idle"); if (c.state === "in" && queue.indexOf(c) === 0) c.state = "wait"; }
      if (c.state !== "out") {
        c.patience -= dt * (queue.indexOf(c) === 0 ? 1 : 0.5);
        if (c.patience <= 0) { c.state = "out"; lost++; S.rep = Math.max(0, S.rep - 3); c.bub.innerHTML = "😤"; c.bub.classList.add("angry"); beep(180, 0.2, "sawtooth"); }
        const f = Math.max(0, c.patience / c.max); c.bub.querySelector("i") && (c.bub.querySelector("i").style.width = f * 100 + "%");
        c.bub.classList.toggle("first", queue.indexOf(c) === 0);
      }
      // bubble position
      v.set(c.p.position.x, 2.35, c.p.position.z).project(camera);
      const r = stage.renderer.domElement.getBoundingClientRect();
      c.bub.style.transform = `translate(${(v.x + 1) / 2 * r.width}px,${(1 - v.y) / 2 * r.height}px) translate(-50%,-100%)`;
      if (c.state === "out" && c.p.position.x > 9.5) { scene.remove(c.p); c.bub.remove(); cust.splice(i, 1); }
    }
    const left = Math.max(0, DAY - dayT);
    ui.hud(`<span>⚡ Tech Hustle</span><span>🕒 <b>${open ? Math.ceil(left) + "s" : "closed"}</b></span><span>💰 ₹${S.cash.toLocaleString("en-IN")}</span>`);
  }
  stage.set(scene, camera, update);
  dock();
  ui.intro({ title: "Tech Hustle ⚡", text: `Day ${S.day} at Var Tech. Customers show what they want in a bubble: tap that gadget to sell it before their patience runs out. Fast sales earn tips. Restock with your cash. Every ₹10 in sales = 1 🪙.`, goText: `Open shop ▶`, go: startDay });
  return { dispose() { ss("vhb3d_shop", S); layer.innerHTML = ""; ui.dock(""); disposeScene(scene); } };
}
