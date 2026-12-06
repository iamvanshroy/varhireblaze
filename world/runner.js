/* Local Rush: an original 3-lane runner. Dodge Mumbai locals, then ride on to the NYC subway. */
import { THREE, ls, ss, buildVansh, buildPerson, box, cyl, ball, at, mat, lights, swipeInput, canvasTex, Wallet, best, getBest, beep, disposeScene } from "./core.js";

const LANES = [-2.3, 0, 2.3];
const THEMES = {
  mumbai: { name: "Mumbai Local", sky: "#ffb27a", fog: "#ffc89a", ground: "#5a4a3c", hemi: "#ffd9b0", sun: "#ffe2bf", banner: "🛤️ Mumbai · Western Line" },
  nyc: { name: "NYC Subway", sky: "#0b0d14", fog: "#141824", ground: "#2a2a30", hemi: "#8aa4ff", sun: "#cfe0ff", banner: "🗽 New York · Uptown" },
};
const SWITCH_EVERY = 900;

function trainTex(theme) {
  return canvasTex(512, 128, (c, w, h) => {
    if (theme === "mumbai") {
      c.fillStyle = "#efe2c4"; c.fillRect(0, 0, w, h);
      c.fillStyle = "#7a1f2b"; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillRect(0, 0, w, h * 0.1);
      c.fillStyle = "#ffd23f"; c.fillRect(0, h * 0.6, w, 4);
      for (let x = 14; x < w; x += 64) {
        if ((x / 64 | 0) % 3 === 1) { c.fillStyle = "#2a1a14"; c.fillRect(x, h * 0.16, 40, h * 0.84); c.fillStyle = "#ffcf6a"; for (let k = 0; k < 2; k++) c.fillRect(x + 8 + k * 16, h * 0.34, 8, 28); }
        else { c.fillStyle = "#26303a"; c.fillRect(x, h * 0.2, 44, h * 0.3); c.strokeStyle = "#cfc5b0"; c.lineWidth = 2; for (let k = 1; k < 5; k++) { c.beginPath(); c.moveTo(x + k * 9, h * 0.2); c.lineTo(x + k * 9, h * 0.5); c.stroke(); } }
      }
    } else {
      const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#d7dbe2"); g.addColorStop(1, "#8f949e"); c.fillStyle = g; c.fillRect(0, 0, w, h);
      c.strokeStyle = "rgba(0,0,0,.12)"; for (let y = 6; y < h; y += 6) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
      c.fillStyle = "#7b4bd6"; c.fillRect(0, h * 0.58, w, 7);
      for (let x = 10; x < w; x += 64) {
        if ((x / 64 | 0) % 3 === 1) { c.fillStyle = "#5c616b"; c.fillRect(x, h * 0.14, 42, h * 0.86); c.fillStyle = "#1b2230"; c.fillRect(x + 6, h * 0.2, 12, 34); c.fillRect(x + 24, h * 0.2, 12, 34); }
        else { c.fillStyle = "#1b2230"; c.fillRect(x, h * 0.2, 46, h * 0.32); c.fillStyle = "rgba(255,240,200,.25)"; c.fillRect(x + 2, h * 0.22, 42, 6); }
      }
    }
  });
}
function frontTex(theme) {
  return canvasTex(128, 128, (c, w, h) => {
    c.fillStyle = theme === "mumbai" ? "#7a1f2b" : "#b9bec7"; c.fillRect(0, 0, w, h);
    if (theme === "mumbai") { c.fillStyle = "#efe2c4"; c.fillRect(0, 0, w, h * 0.55); }
    c.fillStyle = "#1b2230"; c.fillRect(14, 16, 44, 40); c.fillRect(70, 16, 44, 40);
    c.fillStyle = "#fff6c0"; c.beginPath(); c.arc(28, 96, 9, 0, 7); c.arc(100, 96, 9, 0, 7); c.fill();
    c.fillStyle = theme === "mumbai" ? "#ffd23f" : "#7b4bd6"; c.font = "bold 20px sans-serif"; c.textAlign = "center"; c.fillText(theme === "mumbai" ? "FAST" : "UP", 64, 80);
  });
}
function facadeTex(base) {
  return canvasTex(128, 256, (c, w, h) => {
    c.fillStyle = base; c.fillRect(0, 0, w, h);
    for (let y = 12; y < h - 10; y += 26) for (let x = 10; x < w - 10; x += 28) {
      c.fillStyle = Math.random() < 0.35 ? "#ffd98a" : "rgba(20,20,30,.55)"; c.fillRect(x, y, 16, 14);
      if (Math.random() < 0.3) { c.fillStyle = ["#c62828", "#2bd46b", "#1f3b73", "#d9b45a"][Math.random() * 4 | 0]; c.fillRect(x - 2, y + 15, 20, 3); }
    }
  });
}
function tileTex() {
  return canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = "#d9d5c8"; c.fillRect(0, 0, w, h);
    c.strokeStyle = "#a9a597"; c.lineWidth = 2;
    for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 16 % 2) * 16; x < w; x += 32) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } }
    c.fillStyle = "#3c6e47"; c.fillRect(0, h * 0.42, w, 16);
    c.fillStyle = "#f4f4f6"; c.font = "bold 13px sans-serif"; c.fillText("VB · 34 St", 16, h * 0.42 + 12);
  });
}
function gravelTex(dark) {
  const t = canvasTex(128, 128, (c, w, h) => { c.fillStyle = dark ? "#26262b" : "#5d4c3d"; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = Math.random() * 50 | 0; c.fillStyle = dark ? `rgb(${40 + v},${40 + v},${46 + v})` : `rgb(${90 + v},${74 + v},${60 + v})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 60); return t;
}
function signTex(text, bg, fg) {
  return canvasTex(256, 64, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = "bold 30px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(text, w / 2, h / 2 + 2); });
}

export function start(stage, ui) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 260);
  let theme = "mumbai";
  scene.background = new THREE.Color(THEMES.mumbai.sky); scene.fog = new THREE.Fog(THEMES.mumbai.fog, 40, 150);
  const sun = lights(scene, { sky: THEMES.mumbai.hemi, sun: THEMES.mumbai.sun, pos: [6, 14, 8], shadowSize: 14 });
  const hemi = scene.children.find(o => o.isHemisphereLight);

  const tex = { mumbai: { train: trainTex("mumbai"), front: frontTex("mumbai") }, nyc: { train: trainTex("nyc"), front: frontTex("nyc") } };
  const gravel = { mumbai: gravelTex(false), nyc: gravelTex(true) };
  const groundMat = new THREE.MeshStandardMaterial({ map: gravel.mumbai, roughness: 1 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(9, 300), groundMat); ground.rotation.x = -Math.PI / 2; ground.position.z = -120; ground.receiveShadow = true; scene.add(ground);
  const sideMat = new THREE.MeshStandardMaterial({ color: "#7a6a52", roughness: 1 });
  const sides = new THREE.Mesh(new THREE.PlaneGeometry(80, 300), sideMat); sides.rotation.x = -Math.PI / 2; sides.position.set(0, -0.02, -120); scene.add(sides);
  // rails
  const railM = mat("#9aa0a8", { metalness: 0.7, roughness: 0.35 });
  LANES.forEach(x => [-0.55, 0.55].forEach(dx => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 300), railM); r.position.set(x + dx, 0.08, -120); scene.add(r); }));
  const sleepers = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.08, 0.28), mat("#4a3a2c"), 3 * 70); sleepers.receiveShadow = true; scene.add(sleepers);
  const dummy = new THREE.Object3D();

  // Airbag Board: a glowing safety board that absorbs one crash
  const boardG = new THREE.Group();
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, 1.7), new THREE.MeshStandardMaterial({ color: "#111114", metalness: 0.6, roughness: 0.3 })); boardG.add(deck);
  const rim = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.05, 1.76), new THREE.MeshBasicMaterial({ color: "#d9b45a" })); rim.position.y = -0.04; boardG.add(rim);
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.02, 20), new THREE.MeshBasicMaterial({ color: "#f1d58e", transparent: true, opacity: 0.35 })); pad.position.y = -0.12; boardG.add(pad);
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(1.25, 18, 12), new THREE.MeshBasicMaterial({ color: "#e6c370", transparent: true, opacity: 0.12, depthWrite: false })); bubble.position.y = 1.1; boardG.add(bubble);
  const boardLight = new THREE.PointLight("#dcb862", 0, 5); boardLight.position.y = 0.2; boardG.add(boardLight);
  boardG.visible = false; scene.add(boardG);
  const BOARD_TIME = 12;
  function useBoard() {
    if (st.board > 0 || st.boards <= 0) { if (st.boards <= 0 && st.board <= 0) ui.toast("No Airbag Boards left · buy one for 100 🪙 on the game-over screen"); return; }
    st.boards--; if (st.boards < ls("vhb3d_boards", 0)) ss("vhb3d_boards", st.boards);
    st.board = BOARD_TIME; ui.banner("🛹 Airbag Board on!"); beep(523, 0.08, "triangle", 0.07); setTimeout(() => beep(784, 0.12, "triangle", 0.07), 80);
  }
  function hit() {
    if (st.inv > 0) return false;
    if (st.board > 0) { st.board = 0; st.inv = 1.3; ui.banner("💥 Airbag saved you!"); beep(220, 0.18, "sawtooth", 0.07); setTimeout(() => beep(660, 0.12, "triangle", 0.07), 120); return false; }
    crash(); return true;
  }

  // player
  let player = buildVansh(); scene.add(player); player.rotation.y = Math.PI;
  const st = { lane: 1, x: 0, y: 0, vy: 0, slide: 0, speed: 14, dist: 0, coins: 0, alive: false, nextRow: 30, laneFree: [0, 0, 0], lastTheme: 0, t: 0, board: 0, inv: 0, boards: 1 };

  const objs = []; // {mesh,z,lane,type,len,vz}
  const deco = []; // scenery {mesh,z,len}
  let decoNext = 0, poleNext = 0;

  function addObj(mesh, lane, type, len, z, extra = {}) { mesh.position.set(LANES[lane], 0, z); scene.add(mesh); objs.push(Object.assign({ mesh, lane, type, len, z, vz: 0 }, extra)); }

  function makeTrain(len, moving) {
    const g = new THREE.Group(), T = tex[theme];
    const side = new THREE.MeshStandardMaterial({ map: T.train, roughness: theme === "nyc" ? 0.35 : 0.7, metalness: theme === "nyc" ? 0.5 : 0.05 });
    side.map.wrapS = THREE.RepeatWrapping; const sm = side.clone(); sm.map = T.train.clone(); sm.map.needsUpdate = true; sm.map.wrapS = THREE.RepeatWrapping; sm.map.repeat.set(len / 8, 1);
    const front = new THREE.MeshStandardMaterial({ map: T.front, roughness: 0.5 });
    const roof = mat(theme === "mumbai" ? "#9b9488" : "#a8adb5", { metalness: 0.3 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.5, len), [sm, sm, roof, roof, front, front]); body.position.y = 1.55; body.castShadow = true; g.add(body);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, len, 10, 1, false, -Math.PI / 2, Math.PI), roof); top.rotation.x = Math.PI / 2; top.scale.set(1, 1, 0.25); top.position.y = 2.8; g.add(top);
    g.add(at(box(1.7, 0.35, len - 1, "#202024"), 0, 0.25, 0));
    if (theme === "mumbai") for (let z = -len / 2 + 3; z < len / 2 - 2; z += 6) g.add(at(box(0.08, 0.6, 0.08, "#333"), 0, 3.25, z));
    if (moving) { const hl = new THREE.PointLight("#fff2b0", 6, 14); hl.position.set(0, 1.2, len / 2 + 0.5); g.add(hl); }
    return g;
  }
  function makeBarrier() {
    const g = new THREE.Group();
    const t = canvasTex(128, 32, (c, w, h) => { for (let i = -2; i < 10; i++) { c.fillStyle = i % 2 ? "#111" : "#ffd23f"; c.beginPath(); c.moveTo(i * 16, h); c.lineTo(i * 16 + 16, 0); c.lineTo(i * 16 + 32, 0); c.lineTo(i * 16 + 16, h); c.fill(); } });
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 0.12), new THREE.MeshStandardMaterial({ map: t })); bar.position.y = 0.72; bar.castShadow = true; g.add(bar);
    g.add(at(box(0.1, 0.8, 0.1, "#ddd"), -0.85, 0.4, 0)); g.add(at(box(0.1, 0.8, 0.1, "#ddd"), 0.85, 0.4, 0));
    return g;
  }
  const SIGNS = { mumbai: [["CHAI ☕ ₹10", "#ffd23f", "#7a1f2b"], ["VADA PAV", "#d9b45a", "#fff"], ["NEXT: DADAR", "#1f3b73", "#fff"]], nyc: [["STAND CLEAR", "#111", "#ffd23f"], ["UPTOWN ▶", "#3c6e47", "#fff"], ["HIRING NOW", "#d9b45a", "#111"]] };
  function makeSign() {
    const g = new THREE.Group(), s = SIGNS[theme][Math.random() * 3 | 0];
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.9, 0.15), [mat("#222"), mat("#222"), mat("#222"), mat("#222"), new THREE.MeshStandardMaterial({ map: signTex(...s), emissive: "#ffffff", emissiveIntensity: 0.15, emissiveMap: null }), mat("#222")]);
    b.position.y = 1.75; b.castShadow = true; g.add(b);
    g.add(at(box(0.1, 2.3, 0.1, "#555"), -1.0, 1.15, 0)); g.add(at(box(0.1, 2.3, 0.1, "#555"), 1.0, 1.15, 0));
    return g;
  }
  const coinGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 14), coinMat = new THREE.MeshStandardMaterial({ color: "#ffc21a", metalness: 0.85, roughness: 0.25, emissive: "#6a3a00", emissiveIntensity: 0.4 });
  function makeCoin() { const m = new THREE.Mesh(coinGeo, coinMat); m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); g.userData.spin = m; return g; }

  function spawnRow(z) {
    const busy = st.laneFree.map(f => f > st.dist);
    const free = [0, 1, 2].filter(l => !busy[l]);
    const diff = Math.min(1, st.dist / 2500);
    let nTrains = Math.random() < 0.35 + diff * 0.35 ? (Math.random() < 0.35 + diff * 0.3 ? 2 : 1) : 0;
    nTrains = Math.min(nTrains, free.length - 1 + (busy.filter(Boolean).length ? 0 : 0));
    if (busy.filter(Boolean).length + nTrains > 2) nTrains = Math.max(0, 2 - busy.filter(Boolean).length);
    const pick = free.sort(() => Math.random() - 0.5);
    const trainLanes = pick.slice(0, nTrains);
    trainLanes.forEach(l => {
      const moving = Math.random() < 0.15 + diff * 0.3;
      const len = moving ? 12 + Math.random() * 6 : 14 + Math.random() * 14;
      addObj(makeTrain(len, moving), l, "train", len, z - len / 2, { vz: moving ? 9 + diff * 8 : 0 });
      st.laneFree[l] = st.dist + (z * -1) + len + (moving ? 70 : 6);
    });
    const rest = [0, 1, 2].filter(l => !trainLanes.includes(l) && !busy[l]);
    rest.forEach(l => {
      const r = Math.random();
      if (r < 0.22 + diff * 0.15) addObj(makeBarrier(), l, "barrier", 0.4, z);
      else if (r < 0.36 + diff * 0.15) addObj(makeSign(), l, "sign", 0.4, z);
      else if (r < 0.75) { const arc = Math.random() < 0.25; for (let i = 0; i < 6; i++) { const c = makeCoin(); const y = arc ? 1 + Math.sin(i / 5 * Math.PI) * 1.6 : 0.9; c.children[0].position.y = y; addObj(c, l, "coin", 0.5, z - i * 2.2, { cy: y }); } }
    });
    // coins on top of nothing? keep rewards in busy lanes' gaps
  }

  function spawnDeco(z) {
    if (theme === "mumbai") {
      for (const sx of [-1, 1]) {
        const r = Math.random();
        if (r < 0.65) {
          const h = 6 + Math.random() * 14, w = 5 + Math.random() * 4, cols = ["#e8c9a0", "#c9d8b8", "#f0b8a0", "#b8c8e0", "#e0d0f0", "#f4e0a0"];
          const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 7), new THREE.MeshStandardMaterial({ map: facadeTex(cols[Math.random() * cols.length | 0]), roughness: 0.9 }));
          m.position.set(sx * (10 + w / 2 + Math.random() * 4), h / 2, z); m.castShadow = true; scene.add(m); deco.push({ mesh: m, z, len: 7 });
          if (Math.random() < 0.5) { const tank = cyl(0.8, 0.8, 1.2, "#2a2a2a", 10); tank.position.set(m.position.x, h + 0.6, z); scene.add(tank); deco.push({ mesh: tank, z, len: 2 }); }
        } else {
          const tr = new THREE.Group(); tr.add(at(cyl(0.12, 0.18, 5, "#7a5a3a", 6), 0, 2.5, 0));
          for (let i = 0; i < 6; i++) { const lf = box(2.4, 0.06, 0.5, "#2f7a3a"); lf.position.y = 5; lf.rotation.set(0.35, i / 6 * Math.PI * 2, 0); lf.geometry.translate(1.1, 0, 0); tr.add(lf); }
          tr.position.set(sx * (6.5 + Math.random() * 3), 0, z); scene.add(tr); deco.push({ mesh: tr, z, len: 2 });
        }
      }
      if (Math.random() < 0.18) { // platform with commuters + chai stall
        const sx = Math.random() < 0.5 ? -1 : 1, pl = new THREE.Group();
        pl.add(at(box(3.2, 0.9, 20, "#b8a88f"), 0, 0.45, 0)); pl.add(at(box(0.3, 0.04, 20, "#ffd23f"), -sx * 1.45, 0.92, 0));
        const stall = new THREE.Group(); stall.add(at(box(1.6, 1.1, 1.2, "#7a1f2b"), 0, 1.45, 0)); stall.add(at(box(1.9, 0.12, 1.5, "#ffd23f"), 0, 2.3, 0)); stall.add(at(box(0.4, 0.3, 0.02, "#fff"), 0, 1.6, -sx * -0.61)); stall.position.set(0, 0, -4); pl.add(stall);
        for (let i = 0; i < 4; i++) { const p = buildPerson(Math.random() * 999 | 0); p.scale.setScalar(0.9); p.position.set((Math.random() - 0.5) * 1.6, 0.9, 2 + i * 3); p.rotation.y = sx * Math.PI / 2; pl.add(p); }
        const roof = box(3.6, 0.15, 20, "#5a5a60"); roof.position.y = 4.2; pl.add(roof); for (let z2 = -8; z2 <= 8; z2 += 8) pl.add(at(box(0.15, 3.3, 0.15, "#4a4a50"), 0, 2.55, z2));
        pl.position.set(sx * 5.4, 0, z); scene.add(pl); deco.push({ mesh: pl, z, len: 20 });
      }
    } else {
      const tt = tileTex();
      for (const sx of [-1, 1]) {
        const w = new THREE.Mesh(new THREE.BoxGeometry(0.4, 5.2, 12), new THREE.MeshStandardMaterial({ map: tt, roughness: 0.6 })); w.position.set(sx * 5.2, 2.6, z); w.receiveShadow = true; scene.add(w); deco.push({ mesh: w, z, len: 12 });
        const col = new THREE.Group(); col.add(at(box(0.35, 5.2, 0.35, "#2b4a8a"), 0, 2.6, 0)); col.add(at(box(0.6, 0.12, 0.6, "#2b4a8a"), 0, 5.1, 0)); col.position.set(sx * 3.9, 0, z); scene.add(col); deco.push({ mesh: col, z, len: 1 });
      }
      const ceil = box(10.8, 0.3, 12, "#1a1c22"); ceil.position.set(0, 5.3, z); ceil.castShadow = false; scene.add(ceil); deco.push({ mesh: ceil, z, len: 12 });
      const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 3), new THREE.MeshStandardMaterial({ color: "#fff", emissive: "#fff6d8", emissiveIntensity: 2 })); lamp.position.set(0, 5.1, z); scene.add(lamp); deco.push({ mesh: lamp, z, len: 3 });
      if (Math.random() < 0.25) { for (const sx of [-1, 1]) { const p = buildPerson(Math.random() * 999 | 0); p.position.set(sx * 4.6, 0, z + 2); p.rotation.y = -sx * Math.PI / 2; scene.add(p); deco.push({ mesh: p, z: z + 2, len: 1 }); } }
    }
  }
  function spawnPoles(z) {
    if (theme !== "mumbai") return;
    const g = new THREE.Group(); [-4.2, 4.2].forEach(x => g.add(at(box(0.25, 6.2, 0.25, "#6b6b6b"), x, 3.1, 0))); g.add(at(box(8.8, 0.18, 0.2, "#6b6b6b"), 0, 6.1, 0));
    LANES.forEach(x => g.add(at(box(0.04, 0.6, 0.04, "#333"), x, 5.75, 0)));
    g.position.z = z; scene.add(g); deco.push({ mesh: g, z, len: 1 });
  }
  // overhead wires (static, long)
  const wires = new THREE.Group(); LANES.forEach(x => wires.add(at(box(0.03, 0.03, 300, "#222"), x, 5.45, -120))); scene.add(wires);

  function setTheme(t) {
    theme = t; const T = THEMES[t];
    ui.banner(T.banner);
    groundMat.map = gravel[t]; groundMat.needsUpdate = true;
    sideMat.color.set(t === "mumbai" ? "#7a6a52" : "#1e1f24");
    wires.visible = t === "mumbai";
    beep(523, 0.12, "triangle", 0.06); setTimeout(() => beep(784, 0.18, "triangle", 0.06), 120);
  }
  const col = new THREE.Color(), fogc = new THREE.Color();

  function reset() {
    objs.splice(0).forEach(o => scene.remove(o.mesh)); deco.splice(0).forEach(o => scene.remove(o.mesh));
    Object.assign(st, { lane: 1, x: 0, y: 0, vy: 0, slide: 0, speed: 14, dist: 0, coins: 0, alive: true, nextRow: 40, laneFree: [0, 0, 0], lastTheme: 0, t: 0, board: 0, inv: 0, boards: 1 + ls("vhb3d_boards", 0) });
    decoNext = 0; poleNext = 0; theme = "mumbai"; setTheme("mumbai");
    scene.remove(player); player = buildVansh(); player.rotation.y = Math.PI; scene.add(player);
    for (let z = 0; z > -150; z -= 12) spawnDeco(z); for (let z = 0; z > -150; z -= 30) spawnPoles(z);
    decoNext = 150; poleNext = 150;
  }

  function crash() {
    st.alive = false; beep(140, 0.35, "sawtooth", 0.08);
    const earned = st.coins + Math.floor(st.dist / 100); Wallet.add(earned);
    const rec = best("runner", Math.floor(st.dist));
    ui.over({ title: rec ? "New best! 🏆" : "Missed your stop! 🚉", lines: [`Distance <b>${Math.floor(st.dist)} m</b>`, `Coins picked <b>${st.coins}</b>`, `Earned <b>+${earned} 🪙</b>`, `Best <b>${getBest("runner")} m</b>`, `<button class="btn btn-g" id="buyBoard" style="margin-top:6px">🛹 Buy Airbag Board · 100 🪙 <span class="dim">(own ${ls("vhb3d_boards", 0)})</span></button>`], again: () => { reset(); ui.hide(); } });
    const bb = document.getElementById("buyBoard"); if (bb) bb.onclick = () => { if (Wallet.spend(100)) { ss("vhb3d_boards", ls("vhb3d_boards", 0) + 1); bb.innerHTML = `🛹 Bought! · own ${ls("vhb3d_boards", 0)} · buy another (100 🪙)`; beep(880, 0.1, "triangle"); } else ui.toast("Need 100 🪙: keep running to earn more"); };
  }

  const offInput = swipeInput(stage.renderer.domElement, a => {
    if (!st.alive || stage.paused) return;
    if (a === "left" && st.lane > 0) { st.lane--; beep(440, 0.05); }
    else if (a === "right" && st.lane < 2) { st.lane++; beep(440, 0.05); }
    else if (a === "up" && st.y <= 0.001) { st.vy = 9.2; st.slide = 0; beep(660, 0.07); }
    else if (a === "double") useBoard();
    else if (a === "down") { if (st.y > 0.05) st.vy = -16; st.slide = 0.75; beep(300, 0.06); }
  });

  function update(dt) {
    st.t += dt;
    const anim = !st.alive ? "idle" : st.slide > 0 ? "slide" : st.y > 0.05 ? "jump" : "run";
    player.animate(dt, anim, st.alive ? st.speed / 14 : 1);
    if (st.alive) {
      st.speed = Math.min(34, 14 + st.dist / 160);
      const dz = st.speed * dt; st.dist += dz;
      // theme switching
      const want = Math.floor(st.dist / SWITCH_EVERY) % 2 === 0 ? "mumbai" : "nyc";
      if (want !== theme) setTheme(want);
      // player motion
      st.x += (LANES[st.lane] - st.x) * Math.min(1, dt * 14);
      st.vy -= 26 * dt; st.y = Math.max(0, st.y + st.vy * dt); if (st.y === 0) st.vy = 0;
      st.slide = Math.max(0, st.slide - dt);
      st.board = Math.max(0, st.board - dt); st.inv = Math.max(0, st.inv - dt);
      const lift = st.board > 0 ? 0.28 : 0;
      player.position.set(st.x, st.y + lift, 0);
      boardG.visible = st.board > 0; if (boardG.visible) { boardG.position.set(st.x, st.y + 0.14, 0); boardG.rotation.z = (LANES[st.lane] - st.x) * -0.12; boardLight.intensity = 3 + Math.sin(st.t * 12) * 1; bubble.material.opacity = st.board < 2.5 ? (Math.sin(st.t * 18) > 0 ? 0.18 : 0.04) : 0.12; }
      player.visible = st.inv > 0 ? Math.sin(st.t * 40) > 0 : true;
      // move world
      for (let i = objs.length - 1; i >= 0; i--) {
        const o = objs[i]; o.z += dz + o.vz * dt; o.mesh.position.z = o.z;
        if (o.type === "coin") o.mesh.userData.spin.rotation.z += dt * 5;
        if (o.z - o.len / 2 > 14) { scene.remove(o.mesh); objs.splice(i, 1); continue; }
        if (Math.abs(st.x - LANES[o.lane]) > 1.0) continue;
        const near = Math.abs(o.z) < o.len / 2 + 0.35;
        if (!near) continue;
        if (o.type === "coin") { if (Math.abs(st.y + 0.9 - o.cy) < 1.1) { st.coins++; beep(1046, 0.05, "square", 0.04); scene.remove(o.mesh); objs.splice(i, 1); } }
        else if (o.type === "train") { if (hit()) break; }
        else if (o.type === "barrier" && st.y < 0.7) { if (hit()) break; }
        else if (o.type === "sign" && st.slide <= 0) { if (hit()) break; }
      }
      for (let i = deco.length - 1; i >= 0; i--) { const d = deco[i]; d.z += dz; d.mesh.position.z = d.z; if (d.z - d.len / 2 > 20) { scene.remove(d.mesh); deco.splice(i, 1); } }
      st.nextRow -= dz; if (st.nextRow <= 0) { spawnRow(-150); st.nextRow = Math.max(14, st.speed * (0.9 + Math.random() * 0.5)); }
      decoNext -= dz; if (decoNext <= 150 - 12) { spawnDeco(-150); decoNext += 12; }
      poleNext -= dz; if (poleNext <= 150 - 30) { spawnPoles(-150); poleNext += 30; }
      gravel[theme].offset.y += dz / 5;
      ui.hud(`<span>🏃 <b>${Math.floor(st.dist)}</b> m</span><span>🪙 <b>${st.coins}</b></span><span>🛹 ${st.board > 0 ? "<b>" + Math.ceil(st.board) + "s</b>" : "×" + st.boards}</span><span class="dim">${THEMES[theme].name}</span>`);
    }
    // sleepers
    const off = (st.dist % 1.5);
    let n = 0; for (let l = 0; l < 3; l++) for (let k = 0; k < 70; k++) { dummy.position.set(LANES[l], 0.04, 8 - k * 1.5 + off); dummy.updateMatrix(); sleepers.setMatrixAt(n++, dummy.matrix); }
    sleepers.instanceMatrix.needsUpdate = true;
    // ease sky/fog toward theme
    const T = THEMES[theme]; col.set(T.sky); fogc.set(T.fog);
    scene.background.lerp(col, Math.min(1, dt * 1.5)); scene.fog.color.lerp(fogc, Math.min(1, dt * 1.5)); hemi.color.lerp(col.set(T.hemi), dt);
    sun.position.set(st.x + 6, 14, 8); sun.target.position.set(st.x, 0, -4);
    // camera
    const cx = st.x * 0.75;
    camera.position.x += (cx - camera.position.x) * Math.min(1, dt * 8); camera.position.y = 4.1 + st.y * 0.35; camera.position.z = 7.2;
    camera.lookAt(camera.position.x * 0.9, 1.1 + st.y * 0.3, -8);
  }

  camera.position.set(0, 4.1, 7.2);
  stage.set(scene, camera, update);
  reset(); st.alive = false;
  ui.intro({ title: "Local Rush 🚆", text: "Run the Mumbai local tracks, then ride on to the NYC subway. Swipe or use ← → to switch lanes, ↑ to jump barriers, ↓ to slide under signs. <b>Double-tap</b> (or press B) to ride your 🛹 <b>Airbag Board</b>: it saves you from one crash. You get 1 free board every run.", go: () => { reset(); } });

  return { dispose() { offInput(); disposeScene(scene); } };
}
