/* Black Office: build your own all-black dream office. Every item adds coins per minute, even while you're away (up to 2 hours). */
import { THREE, buildVansh, box, cyl, ball, at, mat, lights, orbit, canvasTex, Wallet, ls, ss, beep, disposeScene } from "./core.js";

const N = 8, S = 1.5, HALF = N * S / 2;
const O = "#ff6a00", K = "#0d0d10", K2 = "#1b1b20", K3 = "#2a2a31";

const ITEMS = {
  desk: { n: "Desk", p: 0, inc: 2, i: "🖥️", b() { const g = new THREE.Group(); g.add(at(box(1.3, 0.06, 0.7, K2), 0, 0.76, 0)); [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]].forEach(([x, z]) => g.add(at(box(0.05, 0.76, 0.05, K3), x, 0.38, z))); const mon = new THREE.Group(); mon.add(at(box(0.7, 0.42, 0.04, K), 0, 0.3, 0)); mon.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.36), new THREE.MeshBasicMaterial({ color: "#ff8a3c" })), 0, 0.3, 0.025)); mon.add(at(box(0.05, 0.2, 0.05, K3), 0, 0.05, -0.03)); mon.position.set(0, 0.79, -0.2); g.add(mon); g.add(at(box(0.45, 0.02, 0.15, "#333"), 0, 0.8, 0.12)); return g; } },
  chair: { n: "Gaming chair", p: 25, inc: 1, i: "🪑", b() { const g = new THREE.Group(); g.add(at(box(0.55, 0.1, 0.55, K), 0, 0.5, 0)); g.add(at(box(0.55, 0.8, 0.1, K), 0, 0.95, -0.25)); g.add(at(box(0.1, 0.7, 0.11, O), 0, 0.95, -0.25)); g.add(at(cyl(0.04, 0.04, 0.4, K3, 6), 0, 0.25, 0)); g.add(at(cyl(0.3, 0.3, 0.04, K3, 5), 0, 0.04, 0)); return g; } },
  plant: { n: "Snake plant", p: 15, inc: 0.5, i: "🪴", b() { const g = new THREE.Group(); g.add(at(cyl(0.22, 0.18, 0.45, K, 8), 0, 0.22, 0)); for (let i = 0; i < 7; i++) { const l = box(0.08, 0.9, 0.03, "#2f7a3a"); l.position.set(Math.cos(i * 0.9) * 0.08, 0.85, Math.sin(i * 0.9) * 0.08); l.rotation.set(Math.sin(i) * 0.25, i, Math.cos(i) * 0.25); g.add(l); } return g; } },
  lamp: { n: "Arc lamp", p: 20, inc: 0.5, i: "💡", b() { const g = new THREE.Group(); g.add(at(cyl(0.2, 0.22, 0.05, K, 10), 0, 0.03, 0)); g.add(at(box(0.04, 1.8, 0.04, K3), 0, 0.9, 0)); g.add(at(box(0.6, 0.04, 0.04, K3), 0.3, 1.8, 0)); const sh = at(cyl(0.08, 0.2, 0.2, K, 10), 0.6, 1.7, 0); g.add(sh); const l = new THREE.PointLight("#ffb070", 2.2, 4); l.position.set(0.6, 1.5, 0); g.add(l); return g; } },
  coffee: { n: "Coffee machine", p: 50, inc: 3, i: "☕", b() { const g = new THREE.Group(); g.add(at(box(0.9, 0.9, 0.5, K2), 0, 0.45, 0)); g.add(at(box(0.45, 0.55, 0.4, K), 0, 1.18, -0.02)); g.add(at(box(0.3, 0.06, 0.02, O), 0, 1.3, 0.19)); g.add(at(cyl(0.05, 0.05, 0.1, "#f4f4f6", 8), 0, 0.97, 0.12)); return g; } },
  sofa: { n: "Black sofa", p: 80, inc: 2, i: "🛋️", b() { const g = new THREE.Group(); g.add(at(box(1.3, 0.35, 0.7, K2), 0, 0.3, 0)); g.add(at(box(1.3, 0.6, 0.18, K2), 0, 0.6, -0.28)); g.add(at(box(0.16, 0.5, 0.7, K2), -0.65, 0.4, 0)); g.add(at(box(0.16, 0.5, 0.7, K2), 0.65, 0.4, 0)); g.add(at(box(0.35, 0.3, 0.12, O), 0.3, 0.6, -0.12)); return g; } },
  shelf: { n: "Bookshelf", p: 70, inc: 2, i: "📚", b() { const g = new THREE.Group(); g.add(at(box(1.1, 2.0, 0.35, K), 0, 1.0, 0)); const cs = [O, "#f4f4f6", "#4a4a55", "#ffd23f", "#2bd46b"]; for (let r = 0; r < 4; r++) { g.add(at(box(1.0, 0.03, 0.32, K3), 0, 0.2 + r * 0.48, 0.02)); for (let i = 0; i < 6; i++) g.add(at(box(0.1, 0.3 + (i % 2) * 0.06, 0.24, cs[(i + r) % 5]), -0.4 + i * 0.15, 0.37 + r * 0.48, 0.03)); } return g; } },
  white: { n: "Whiteboard", p: 60, inc: 2, i: "📋", b() { const g = new THREE.Group(); const t = canvasTex(256, 160, (c, w, h) => { c.fillStyle = "#f4f4f6"; c.fillRect(0, 0, w, h); c.strokeStyle = O; c.lineWidth = 4; c.beginPath(); c.moveTo(20, 130); c.lineTo(80, 90); c.lineTo(130, 110); c.lineTo(230, 30); c.stroke(); c.fillStyle = "#111"; c.font = "bold 20px sans-serif"; c.fillText("Q4 GOALS 🚀", 20, 30); }); g.add(at(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.85, 0.04), [mat(K), mat(K), mat(K), mat(K), new THREE.MeshBasicMaterial({ map: t }), mat(K)]), 0, 1.3, 0)); g.add(at(box(0.05, 1.0, 0.05, K3), -0.55, 0.5, 0)); g.add(at(box(0.05, 1.0, 0.05, K3), 0.55, 0.5, 0)); return g; } },
  neon: { n: "Neon sign", p: 90, inc: 3, i: "✨", b() { const g = new THREE.Group(); const t = canvasTex(512, 160, (c, w, h) => { c.shadowColor = O; c.shadowBlur = 24; c.strokeStyle = "#ffb070"; c.lineWidth = 7; c.font = "bold 84px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeText("HUSTLE", w / 2, h / 2); c.strokeText("HUSTLE", w / 2, h / 2); }); const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.45), new THREE.MeshBasicMaterial({ map: t, transparent: true, side: THREE.DoubleSide })); p.position.y = 1.6; g.add(p); g.add(at(box(1.4, 0.04, 0.1, K), 0, 1.36, 0)); g.add(at(box(0.04, 1.36, 0.04, K3), 0, 0.68, 0)); const l = new THREE.PointLight(O, 2.5, 3.5); l.position.y = 1.5; l.position.z = 0.3; g.add(l); return g; } },
  battle: { n: "Dual-monitor setup", p: 120, inc: 5, i: "🎮", b() { const g = ITEMS.desk.b(); g.children.filter(c => c.isGroup).forEach(m => m.visible = false); for (const s of [-1, 1]) { const mon = new THREE.Group(); mon.add(at(box(0.6, 0.38, 0.04, K), 0, 0.28, 0)); mon.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.33), new THREE.MeshBasicMaterial({ color: s < 0 ? "#2bd46b" : "#7b4bd6" })), 0, 0.28, 0.025)); mon.add(at(box(0.04, 0.2, 0.04, K3), 0, 0.05, -0.03)); mon.position.set(s * 0.32, 0.79, -0.18); mon.rotation.y = -s * 0.25; g.add(mon); } g.add(at(box(1.32, 0.02, 0.02, O), 0, 0.74, 0.35)); return g; } },
  pong: { n: "Ping-pong table", p: 150, inc: 4, i: "🏓", s: 2, b() { const g = new THREE.Group(); g.add(at(box(1.4, 0.05, 2.6, "#123f2b"), 0, 0.76, 0)); g.add(at(box(1.42, 0.12, 0.02, "#f4f4f6"), 0, 0.84, 0)); g.add(at(box(0.02, 0.01, 2.6, "#f4f4f6"), 0, 0.79, 0)); [[-0.6, -1.1], [0.6, -1.1], [-0.6, 1.1], [0.6, 1.1]].forEach(([x, z]) => g.add(at(box(0.06, 0.76, 0.06, K), x, 0.38, z))); return g; } },
  server: { n: "Server rack", p: 200, inc: 8, i: "🗄️", b() { const g = new THREE.Group(); g.add(at(box(0.7, 2.0, 0.8, K), 0, 1.0, 0)); for (let i = 0; i < 9; i++) { g.add(at(box(0.62, 0.15, 0.02, K3), 0, 0.25 + i * 0.19, 0.41)); g.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.01), new THREE.MeshBasicMaterial({ color: i % 3 ? "#2bd46b" : O })), 0.22, 0.25 + i * 0.19, 0.425)); } return g; } },
  trophy: { n: "Trophy wall", p: 300, inc: 10, i: "🏆", b() { const g = new THREE.Group(); g.add(at(box(1.3, 1.6, 0.3, K), 0, 0.8, 0)); for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) { const t = new THREE.Group(); t.add(at(cyl(0.05, 0.08, 0.06, "#ffd23f", 8, { metalness: 0.9, roughness: 0.2 }), 0, 0, 0)); t.add(at(cyl(0.02, 0.02, 0.1, "#ffd23f", 6, { metalness: 0.9, roughness: 0.2 }), 0, 0.08, 0)); t.add(at(cyl(0.1, 0.04, 0.14, "#ffd23f", 8, { metalness: 0.9, roughness: 0.2 }), 0, 0.2, 0)); t.position.set(-0.4 + i * 0.4, 0.2 + r * 0.5, 0.05); g.add(t); } return g; } },
};
const ORDER = ["desk", "chair", "plant", "lamp", "coffee", "sofa", "shelf", "white", "neon", "battle", "pong", "server", "trophy"];
const price = k => k === "desk" ? 40 : ITEMS[k].p;

export function start(stage, ui) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#060608");
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 200);
  lights(scene, { sky: "#c9c9e0", ground: "#3a3a44", sun: "#ffffff", intensity: 2.8, pos: [6, 12, 8], shadowSize: 10 });
  scene.add(new THREE.AmbientLight("#ffffff", 0.9));
  for (const [x, z] of [[-3, -3], [3, -3], [-3, 3], [3, 3]]) { const l = new THREE.PointLight("#ffe2c4", 6, 9); l.position.set(x, 3.2, z); scene.add(l); }

  // room
  const fT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = "#121216"; c.fillRect(0, 0, w, h); c.strokeStyle = "#1e1e24"; c.lineWidth = 3; c.strokeRect(1, 1, w - 2, h - 2); });
  fT.wrapS = fT.wrapT = THREE.RepeatWrapping; fT.repeat.set(N, N);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(N * S, N * S), new THREE.MeshStandardMaterial({ map: fT, roughness: 0.35, metalness: 0.3 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wm = mat("#0b0b0e", { roughness: 0.9 });
  const wb = new THREE.Mesh(new THREE.BoxGeometry(N * S + 0.4, 3.6, 0.2), wm); wb.position.set(0, 1.8, -HALF - 0.1); scene.add(wb);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.6, N * S + 0.4), wm); wl.position.set(-HALF - 0.1, 1.8, 0); scene.add(wl);
  const strip = new THREE.MeshBasicMaterial({ color: O });
  [[0, 3.5, -HALF + 0.01, N * S, 0.04, 0.02], [-HALF + 0.01, 3.5, 0, 0.02, 0.04, N * S], [0, 0.05, -HALF + 0.01, N * S, 0.03, 0.02], [-HALF + 0.01, 0.05, 0, 0.02, 0.03, N * S]].forEach(([x, y, z, w, h, d]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), strip); m.position.set(x, y, z); scene.add(m); });
  const glow = new THREE.PointLight(O, 10, 14); glow.position.set(-HALF + 1, 3, -HALF + 1); scene.add(glow);
  // window with Mumbai skyline at night on back wall
  const sky = canvasTex(512, 200, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#0b1030"); g.addColorStop(1, "#3a1a40"); c.fillStyle = g; c.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 22) { const bh = 40 + Math.random() * 120; c.fillStyle = "#0a0a12"; c.fillRect(x, h - bh, 20, bh); for (let y = h - bh + 6; y < h; y += 10) for (let k = 0; k < 3; k++) if (Math.random() < 0.4) { c.fillStyle = "#ffcf7a"; c.fillRect(x + 3 + k * 6, y, 3, 4); } } });
  const win = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.9), new THREE.MeshBasicMaterial({ map: sky })); win.position.set(1.2, 2.1, -HALF + 0.02); scene.add(win);
  const frame = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.1, 0.05), mat(K3)); frame.position.set(1.2, 2.1, -HALF - 0.005); scene.add(frame);
  // grid highlight
  const hl = new THREE.Mesh(new THREE.PlaneGeometry(S * 0.96, S * 0.96), new THREE.MeshBasicMaterial({ color: O, transparent: true, opacity: 0.35 })); hl.rotation.x = -Math.PI / 2; hl.position.y = 0.012; hl.visible = false; scene.add(hl);

  // state
  let layout = ls("vhb3d_office", null);
  if (!layout || !layout.items || !layout.items.length) layout = { items: [{ k: "desk", x: 3, z: 1, r: 0 }, { k: "chair", x: 3, z: 2, r: 2 }], at: Date.now(), acc: 0 };
  const meshes = [];
  function tileXZ(x, z) { return [-HALF + S / 2 + x * S, -HALF + S / 2 + z * S]; }
  function occupied(x, z, except) { return layout.items.some(it => it !== except && it.x === x && it.z === z); }
  function draw() {
    meshes.splice(0).forEach(m => scene.remove(m));
    layout.items.forEach(it => { const m = ITEMS[it.k].b(); const [wx, wz] = tileXZ(it.x, it.z); m.position.set(wx, 0, wz); m.rotation.y = it.r * Math.PI / 2; m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); m.userData.it = it; scene.add(m); meshes.push(m); });
  }
  const save = () => { layout.at = Date.now(); ss("vhb3d_office", layout); };
  const rate = () => layout.items.reduce((s, it) => s + ITEMS[it.k].inc, 0); // coins per minute
  // offline earnings (max 2h)
  const away = Math.min(2 * 3600e3, Date.now() - (layout.at || Date.now()));
  const offline = Math.floor(rate() * away / 60000);
  draw(); save();
  if (offline > 0) { Wallet.add(offline); setTimeout(() => ui.toast(`Your office earned <b>+${offline} 🪙</b> while you were away`), 600); }

  // Vansh
  const vansh = buildVansh(); scene.add(vansh);
  let goal = null, wait = 0, typing = false;
  function pickGoal() {
    const desks = layout.items.filter(i => i.k === "desk" || i.k === "battle");
    if (desks.length && Math.random() < 0.55) { const d = desks[Math.random() * desks.length | 0]; const [x, z] = tileXZ(d.x, d.z); const r = d.r * Math.PI / 2; goal = { x: x + Math.sin(r) * 0.75, z: z + Math.cos(r) * 0.75, face: r + Math.PI, type: true }; }
    else { const it = layout.items[Math.random() * layout.items.length | 0]; const [x, z] = tileXZ(it.x, it.z); goal = { x: x + (Math.random() - 0.5) * 1.2, z: z + 1.0, face: Math.PI, type: false }; }
    goal.x = Math.max(-HALF + 0.4, Math.min(HALF - 0.4, goal.x)); goal.z = Math.max(-HALF + 0.4, Math.min(HALF - 0.4, goal.z));
  }
  vansh.position.set(0, 0, 2); pickGoal();

  // camera + picking
  const target = new THREE.Vector3(0, 0.6, 0);
  const orb = orbit(stage.renderer.domElement, camera, target, { dist: 16, yaw: 0.75, pitch: 0.85, min: 7, max: 24, minPitch: 0.35, maxPitch: 1.35 });
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let hover = null, sel = null, mode = "place";
  function tileAt(e) {
    const r = stage.renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera); const h = ray.intersectObject(floor)[0]; if (!h) return null;
    const x = Math.floor((h.point.x + HALF) / S), z = Math.floor((h.point.z + HALF) / S); return x >= 0 && z >= 0 && x < N && z < N ? { x, z } : null;
  }
  const el = stage.renderer.domElement;
  const mv = e => { hover = tileAt(e); if (hover) { const [x, z] = tileXZ(hover.x, hover.z); hl.position.x = x; hl.position.z = z; hl.visible = true; hl.material.color.set(mode === "sell" ? "#e5484d" : occupied(hover.x, hover.z) ? "#7a7a85" : O); } else hl.visible = false; };
  const up = e => {
    if (orb.moved > 8) return; const t = tileAt(e); if (!t) return;
    const it = layout.items.find(i => i.x === t.x && i.z === t.z);
    if (mode === "sell") { if (!it) return; if (layout.items.length <= 1) { ui.toast("Keep at least one item"); return; } layout.items.splice(layout.items.indexOf(it), 1); const back = Math.floor(price(it.k) / 2); Wallet.add(back); beep(330, 0.1); ui.toast(`Sold ${ITEMS[it.k].n} · +${back} 🪙`); draw(); save(); dock(); return; }
    if (it) { it.r = (it.r + 1) % 4; beep(500, 0.05); draw(); save(); return; } // tap an item to rotate
    if (!sel) { ui.toast("Pick something from the shop first"); return; }
    if (!Wallet.spend(price(sel))) { beep(160, 0.2, "sawtooth"); ui.toast("Not enough coins: play Local Rush or Tech Hustle to earn more"); return; }
    layout.items.push({ k: sel, x: t.x, z: t.z, r: 0 }); beep(880, 0.08, "triangle"); draw(); save(); dock();
  };
  el.addEventListener("pointermove", mv); el.addEventListener("pointerup", up);

  function dock() {
    ui.dock(`<div class="row"><button class="tab${mode === "place" ? " on" : ""}" data-m="place">🛒 Buy & place</button><button class="tab${mode === "sell" ? " on" : ""}" data-m="sell">💸 Sell (50%)</button><span class="dim">Income: <b>${rate().toFixed(1)} 🪙/min</b></span></div>
      <div class="opts">${ORDER.map(k => `<button class="item${sel === k ? " on" : ""}" data-k="${k}"><span>${ITEMS[k].i}</span><b>${ITEMS[k].n}</b><small>${price(k)} 🪙 · +${ITEMS[k].inc}/min</small></button>`).join("")}</div>
      <div class="dim" style="font-size:12px">Tap a tile to place · tap an item to rotate it · drag to look around</div>`, e => {
      const b = e.target.closest("button"); if (!b) return;
      if (b.dataset.m) { mode = b.dataset.m; dock(); return; }
      if (b.dataset.k) { sel = b.dataset.k; mode = "place"; beep(600, 0.04); dock(); }
    });
  }
  dock();

  let earnT = 0;
  function update(dt) {
    // income
    layout.acc = (layout.acc || 0) + rate() * dt / 60; earnT += dt;
    if (layout.acc >= 1) { const n = Math.floor(layout.acc); layout.acc -= n; Wallet.add(n); }
    if (earnT > 5) { earnT = 0; save(); }
    // Vansh AI
    if (goal) {
      const dx = goal.x - vansh.position.x, dz = goal.z - vansh.position.z, d = Math.hypot(dx, dz);
      if (d > 0.08 && wait <= 0) { const sp = 1.6 * dt; vansh.position.x += dx / d * Math.min(sp, d); vansh.position.z += dz / d * Math.min(sp, d); vansh.rotation.y = Math.atan2(dx, dz); vansh.animate(dt, "walk"); typing = false; }
      else { if (wait <= 0) { wait = goal.type ? 6 + Math.random() * 5 : 2 + Math.random() * 2; vansh.rotation.y = goal.face; typing = goal.type; } wait -= dt; vansh.animate(dt, typing ? "type" : "idle"); if (wait <= 0) pickGoal(); }
    }
    ui.hud(`<span>🏢 Black Office</span><span>📈 <b>${rate().toFixed(1)}</b>/min</span><span>🧱 ${layout.items.length} items</span>`);
  }
  stage.set(scene, camera, update);
  return { dispose() { save(); orb.dispose(); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", up); ui.dock(""); disposeScene(scene); } };
}
