/* GRWM: get ready with Vansh. Dress him up, save the look (it's used in every VarHB World game), or race the clock to match the look the day needs. */
import { THREE, buildVansh, box, cyl, ball, at, mat, lights, orbit, canvasTex, Wallet, OPTIONS, COLORS, getOutfit, saveOutfit, beep, disposeScene } from "./core.js";

const LOOKS = [
  { name: "Campus placement interview", need: { top: "shirt", bottom: "chinos", shoes: "formal" }, ban: ["cap", "headphones"] },
  { name: "Startup pitch day", need: { top: "blazer", bottom: "jeans", shoes: "sneaker" }, ban: ["cap"] },
  { name: "Gym before work", need: { top: "tee", bottom: "joggers", shoes: "sneaker" }, req: ["headphones"] },
  { name: "Weekend cricket", need: { top: "jersey", bottom: "shorts", shoes: "sneaker" }, req: ["cap"] },
  { name: "Work from home video call", need: { top: "shirt", bottom: "shorts" }, req: ["headphones"] },
  { name: "Late-night coding sprint", need: { top: "hoodie", bottom: "joggers" }, req: ["headphones"] },
  { name: "Client meeting in Lower Parel", need: { top: "blazer", bottom: "chinos", shoes: "formal" }, req: ["watch"], ban: ["cap"] },
];
const NICE = k => { for (const cat in OPTIONS) for (const [id, n] of OPTIONS[cat]) if (id === k) return n; return k; };

export function start(stage, ui) {
  const scene = new THREE.Scene(); scene.background = new THREE.Color("#17121a");
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  lights(scene, { sky: "#ffe6cc", ground: "#2a1a22", sun: "#fff3e0", intensity: 2.4, pos: [4, 8, 6], shadowSize: 6 });
  const fill = new THREE.PointLight("#ff8a3c", 10, 12); fill.position.set(-3, 3, 2); scene.add(fill);

  // bedroom
  const floorT = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#5a3a26" : "#63412b"; c.fillRect(0, i * 32, w, 32); c.fillStyle = "rgba(0,0,0,.15)"; c.fillRect(((i * 97) % 200), i * 32, 2, 32); } });
  floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshStandardMaterial({ map: floorT, roughness: 0.8 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const wallM = mat("#2b2230"); const back = at(box(12, 6, 0.2, "#2b2230"), 0, 3, -4); back.material = wallM; scene.add(back);
  const left = at(box(0.2, 6, 12, "#2b2230"), -5, 3, 0); scene.add(left);
  // neon "GRWM" sign
  const neon = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.8), new THREE.MeshBasicMaterial({ map: canvasTex(512, 170, (c, w, h) => { c.shadowColor = "#ff6a00"; c.shadowBlur = 30; c.strokeStyle = "#ffb070"; c.lineWidth = 8; c.font = "bold 120px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.strokeText("GRWM", w / 2, h / 2); c.strokeText("GRWM", w / 2, h / 2); }), transparent: true })); neon.position.set(1.8, 4.1, -3.88); scene.add(neon);
  // mirror
  const mirror = new THREE.Group(); mirror.add(at(box(1.5, 3.2, 0.12, "#d9b48f"), 0, 1.7, 0)); const glass = at(box(1.3, 3.0, 0.02, "#9fb6c8", { metalness: 0.9, roughness: 0.08 }), 0, 1.7, 0.07); mirror.add(glass); mirror.position.set(-3.2, 0, -3.8); scene.add(mirror);
  // bed + wardrobe + plant
  const bed = new THREE.Group(); bed.add(at(box(2.4, 0.5, 3.4, "#3b2a1e"), 0, 0.25, 0)); bed.add(at(box(2.3, 0.3, 3.2, "#f4f4f6"), 0, 0.62, 0)); bed.add(at(box(2.3, 0.12, 1.8, "#ff6a00"), 0, 0.8, 0.6)); bed.add(at(box(0.8, 0.22, 0.5, "#f4f4f6"), -0.5, 0.86, -1.2)); bed.add(at(box(0.8, 0.22, 0.5, "#f4f4f6"), 0.5, 0.86, -1.2)); bed.add(at(box(2.4, 1.4, 0.15, "#3b2a1e"), 0, 0.9, -1.7));
  bed.position.set(3.4, 0, -1.8); scene.add(bed);
  const ward = new THREE.Group(); ward.add(at(box(1.4, 3.4, 0.9, "#1b1b22"), 0, 1.7, 0)); ward.add(at(box(0.04, 3.2, 0.02, "#000"), 0, 1.7, 0.46)); ward.add(at(box(0.06, 0.4, 0.06, "#ffd23f"), -0.12, 1.8, 0.48)); ward.add(at(box(0.06, 0.4, 0.06, "#ffd23f"), 0.12, 1.8, 0.48)); ward.position.set(-4.3, 0, -1.2); ward.rotation.y = Math.PI / 2; scene.add(ward);
  const plant = new THREE.Group(); plant.add(at(cyl(0.25, 0.2, 0.5, "#c9724a", 8), 0, 0.25, 0)); for (let i = 0; i < 6; i++) { const l = ball(0.28, "#2f7a3a", 0); l.position.set(Math.cos(i) * 0.2, 0.75 + (i % 3) * 0.18, Math.sin(i) * 0.2); plant.add(l); } plant.position.set(1.4, 0, -3.3); scene.add(plant);
  // rug + pedestal
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), mat("#ff6a00", { roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.y = 0.01; rug.receiveShadow = true; scene.add(rug);
  const ped = at(cyl(0.9, 0.95, 0.14, "#111114", 24), 0, 0.07, 0); ped.receiveShadow = true; scene.add(ped);

  let outfit = getOutfit(), vansh = null;
  function rebuild() { const ry = vansh ? vansh.rotation.y : 0.3; if (vansh) scene.remove(vansh); vansh = buildVansh(outfit); vansh.position.y = 0.14; vansh.rotation.y = ry; scene.add(vansh); }
  rebuild();

  const target = new THREE.Vector3(0, 1.15, 0);
  const orb = orbit(stage.renderer.domElement, camera, target, { dist: 5.2, yaw: 0.25, pitch: 0.18, min: 2.6, max: 8, minPitch: -0.05, maxPitch: 0.9 });

  // ---------- UI: closet panel ----------
  let cat = "top", challenge = null;
  const CATS = [["hair", "💇 Hair"], ["top", "👕 Top"], ["bottom", "👖 Bottom"], ["shoes", "👟 Shoes"], ["acc", "🕶️ Extras"]];
  function panel() {
    const opts = OPTIONS[cat].map(([id, n]) => {
      const on = cat === "acc" ? outfit.acc.includes(id) : outfit[cat] === id;
      return `<button class="chip${on ? " on" : ""}" data-opt="${id}">${n}</button>`;
    }).join("");
    const colorKey = { top: "topC", bottom: "bottomC", shoes: "shoesC" }[cat];
    const cols = colorKey ? `<div class="sw">${COLORS.map(c => `<button class="dot${outfit[colorKey] === c ? " on" : ""}" data-col="${c}" style="background:${c}" aria-label="colour ${c}"></button>`).join("")}</div>` : "";
    const ch = challenge ? `<div class="chal"><b>⏱ ${Math.ceil(challenge.left)}s</b> · ${challenge.look.name}<br><span class="dim">${needText(challenge.look)}</span></div>` : "";
    ui.dock(`${ch}<div class="tabs">${CATS.map(([k, n]) => `<button class="tab${k === cat ? " on" : ""}" data-cat="${k}">${n}</button>`).join("")}</div>
      <div class="opts">${opts}</div>${cols}
      <div class="row">${challenge ? `<button class="btn btn-o" data-act="check">✅ I'm ready!</button><button class="btn btn-g" data-act="quit">Stop</button>` : `<button class="btn btn-o" data-act="save">💾 Save look</button><button class="btn btn-g" data-act="chal">⏱ Ready by 9:00 challenge</button><button class="btn btn-g" data-act="rand">🎲</button>`}</div>`, onDock);
  }
  function needText(l) {
    const parts = Object.entries(l.need).map(([k, v]) => NICE(v));
    (l.req || []).forEach(r => parts.push("+ " + NICE(r))); (l.ban || []).forEach(b => parts.push("no " + NICE(b).toLowerCase()));
    return parts.join(" · ");
  }
  function onDock(e) {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.cat) { cat = b.dataset.cat; beep(520, 0.04); panel(); return; }
    if (b.dataset.opt) {
      const id = b.dataset.opt;
      if (cat === "acc") { const a = new Set(outfit.acc); a.has(id) ? a.delete(id) : a.add(id); outfit.acc = [...a]; }
      else outfit[cat] = id;
      beep(700, 0.05); rebuild(); vansh.userData.flash = 0.35; panel(); return;
    }
    if (b.dataset.col) { const k = { top: "topC", bottom: "bottomC", shoes: "shoesC" }[cat]; outfit[k] = b.dataset.col; beep(820, 0.04); rebuild(); panel(); return; }
    const act = b.dataset.act;
    if (act === "save") { saveOutfit(outfit); beep(880, 0.1, "triangle"); ui.toast("Look saved ✨ You'll wear it in every VarHB World game"); }
    if (act === "rand") { for (const c of ["hair", "top", "bottom", "shoes"]) outfit[c] = OPTIONS[c][Math.random() * OPTIONS[c].length | 0][0]; outfit.topC = COLORS[Math.random() * COLORS.length | 0]; outfit.bottomC = COLORS[Math.random() * COLORS.length | 0]; outfit.acc = OPTIONS.acc.filter(() => Math.random() < 0.3).map(a => a[0]); rebuild(); panel(); }
    if (act === "chal") { challenge = { look: LOOKS[Math.random() * LOOKS.length | 0], left: 30, streak: 0 }; beep(600, 0.1); panel(); }
    if (act === "quit") { challenge = null; panel(); }
    if (act === "check") check();
  }
  function matches(l) {
    for (const [k, v] of Object.entries(l.need)) if (outfit[k] !== v) return false;
    for (const r of l.req || []) if (!outfit.acc.includes(r)) return false;
    for (const b of l.ban || []) if (outfit.acc.includes(b)) return false;
    return true;
  }
  function check() {
    if (matches(challenge.look)) {
      const pay = 15 + Math.ceil(challenge.left); Wallet.add(pay); challenge.streak++;
      beep(784, 0.1, "triangle"); setTimeout(() => beep(1046, 0.15, "triangle"), 110);
      ui.toast(`Ready in time! +${pay} 🪙 · streak ${challenge.streak}`); vansh.userData.wave = 1.6;
      challenge.look = LOOKS[(LOOKS.indexOf(challenge.look) + 1 + (Math.random() * (LOOKS.length - 1) | 0)) % LOOKS.length]; challenge.left = Math.max(12, 30 - challenge.streak * 3); panel();
    } else { beep(200, 0.15, "sawtooth"); ui.toast("Not quite: check the list 👀"); }
  }
  panel();

  let tick = 0;
  function update(dt) {
    if (!orb.drag) vansh.rotation.y += dt * 0.35;
    const w = vansh.userData.wave || 0; vansh.userData.wave = Math.max(0, w - dt);
    vansh.animate(dt, w > 0 ? "wave" : "pose");
    const f = vansh.userData.flash || 0; vansh.userData.flash = Math.max(0, f - dt); vansh.scale.setScalar(1 + Math.sin(f / 0.35 * Math.PI) * 0.05);
    if (challenge) {
      challenge.left -= dt; tick += dt;
      if (tick > 1) { tick = 0; panel(); }
      if (challenge.left <= 0) { const s = challenge.streak; challenge = null; beep(150, 0.3, "sawtooth"); ui.toast(`Late for ${s ? "the next one" : "work"}! Streak: ${s} 😅`); panel(); }
    }
    ui.hud(`<span>👔 GRWM</span><span class="dim">drag to turn · pinch to zoom</span>`);
  }
  stage.set(scene, camera, update);
  return { dispose() { orb.dispose(); ui.dock(""); disposeScene(scene); } };
}
