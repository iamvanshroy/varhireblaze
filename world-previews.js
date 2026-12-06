/* 2D live previews of the new VarHB World 3D games, starring mini Vansh, for the homepage game window. */
(function () {
  "use strict";
  var HG = window.HireGames; if (!HG || !HG.varBody) return;
  var W = HG.W, H = HG.H, O = "#ff6a00";
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function tag(c, txt) { c.font = "bold 15px Inter,system-ui,sans-serif"; var w = c.measureText(txt).width + 22; c.fillStyle = "#2bd46b"; rr(c, 16, 16, w, 28, 14); c.fill(); c.fillStyle = "#06210f"; c.fillText(txt, 27, 35); }
  function seeded(n) { var s = n; return function () { s = (s * 9301 + 49297) % 233280; return s / 233280; }; }

  function rush() {
    return { preview: function (c, t) {
      var nyc = Math.floor(t / 5) % 2 === 1, hz = 190;
      var g = c.createLinearGradient(0, 0, 0, hz); if (nyc) { g.addColorStop(0, "#0b0d14"); g.addColorStop(1, "#1a2030"); } else { g.addColorStop(0, "#ff9a5a"); g.addColorStop(1, "#ffd0a0"); }
      c.fillStyle = g; c.fillRect(0, 0, W, hz);
      var r = seeded(7); for (var i = 0; i < 16; i++) { var bw = 40 + r() * 50, bh = 40 + r() * 120, bx = i * 52 - 10; c.fillStyle = nyc ? "#141826" : ["#e8c9a0", "#c9d8b8", "#f0b8a0", "#b8c8e0"][i % 4]; c.fillRect(bx, hz - bh, bw, bh); c.fillStyle = nyc ? "rgba(255,210,120,.7)" : "rgba(40,30,30,.45)"; for (var wy = hz - bh + 8; wy < hz - 8; wy += 16) for (var wx = bx + 6; wx < bx + bw - 8; wx += 12) if (r() < 0.6) c.fillRect(wx, wy, 6, 8); }
      c.fillStyle = nyc ? "#22232a" : "#6d5a48"; c.fillRect(0, hz, W, H - hz);
      // tracks in perspective
      var vx = W / 2, spd = t * 9;
      [-1, 0, 1].forEach(function (l) { [-26, 26].forEach(function (d) { c.strokeStyle = "#a8aeb6"; c.lineWidth = 3; c.beginPath(); c.moveTo(vx + l * 18 + d * 0.15, hz); c.lineTo(vx + l * 230 + d * 2.2, H); c.stroke(); }); });
      for (var k = 0; k < 14; k++) { var p = ((k + spd) % 14) / 14, y = hz + (H - hz) * p * p, s = 0.1 + p * p * 0.9; c.fillStyle = nyc ? "#3a3a42" : "#4a3a2c"; [-1, 0, 1].forEach(function (l) { c.fillRect(vx + l * (18 + 212 * p * p) - 70 * s, y, 140 * s, 6 * s + 1); }); }
      // train in a side lane, coming closer
      var tp = (t * 0.35) % 1, ty = hz + (H - hz - 60) * tp * tp, ts = 0.15 + tp * tp * 0.85, lane = Math.floor(t / 2.86) % 2 ? -1 : 1, tx = vx + lane * (18 + 212 * tp * tp);
      c.fillStyle = nyc ? "#b8bcc4" : "#efe2c4"; c.fillRect(tx - 95 * ts, ty - 170 * ts, 190 * ts, 170 * ts);
      c.fillStyle = nyc ? "#7b4bd6" : "#7a1f2b"; c.fillRect(tx - 95 * ts, ty - 60 * ts, 190 * ts, 60 * ts);
      c.fillStyle = "#1b2230"; c.fillRect(tx - 80 * ts, ty - 150 * ts, 70 * ts, 55 * ts); c.fillRect(tx + 10 * ts, ty - 150 * ts, 70 * ts, 55 * ts);
      c.fillStyle = "#fff6c0"; c.beginPath(); c.arc(tx - 60 * ts, ty - 30 * ts, 9 * ts, 0, 7); c.arc(tx + 60 * ts, ty - 30 * ts, 9 * ts, 0, 7); c.fill();
      // Vansh running away from camera, hopping lanes
      var px = vx + Math.sin(t * 1.4) * 150, jump = Math.max(0, Math.sin(t * 3.1)) * 40;
      c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(px, H - 30, 34, 9, 0, 0, 7); c.fill();
      HG.varBody(c, px, H - 30 - jump, 1.15, "run", t, "happy");
      tag(c, "NEW · 3D · " + (nyc ? "NYC Subway" : "Mumbai Local"));
    } };
  }

  function grwm() {
    var outfits = ["#111114", O, "#1f3b73", "#2bd46b", "#7b4bd6", "#c62828"];
    return { preview: function (c, t) {
      c.fillStyle = "#2b2230"; c.fillRect(0, 0, W, H); c.fillStyle = "#5a3a26"; c.fillRect(0, 380, W, H - 380);
      for (var i = 0; i < 8; i++) { c.fillStyle = i % 2 ? "#63412b" : "#5a3a26"; c.fillRect(0, 380 + i * 16, W, 16); }
      // mirror
      c.fillStyle = "#d9b48f"; rr(c, 90, 90, 150, 290, 14); c.fill(); var mg = c.createLinearGradient(100, 100, 230, 370); mg.addColorStop(0, "#c8dbe8"); mg.addColorStop(1, "#7f97a8"); c.fillStyle = mg; rr(c, 102, 102, 126, 266, 8); c.fill();
      c.strokeStyle = "rgba(255,255,255,.5)"; c.lineWidth = 6; c.beginPath(); c.moveTo(130, 130); c.lineTo(170, 110); c.stroke();
      // neon GRWM
      c.save(); c.shadowColor = O; c.shadowBlur = 24; c.strokeStyle = "#ffb070"; c.lineWidth = 4; c.font = "bold 64px Inter,system-ui,sans-serif"; c.strokeText("GRWM", 520, 120); c.restore();
      // rug + Vansh posing, outfit swatch cycling
      var k = Math.floor(t / 1.2) % outfits.length;
      c.fillStyle = O; c.beginPath(); c.ellipse(430, 440, 140, 28, 0, 0, 7); c.fill();
      c.fillStyle = outfits[k]; c.globalAlpha = 0.35; c.beginPath(); c.arc(430, 300, 120 + Math.sin(t * 4) * 6, 0, 7); c.fill(); c.globalAlpha = 1;
      HG.varBody(c, 430, 440, 2.1, "wave", t, "happy");
      // swatches
      outfits.forEach(function (col, i) { c.fillStyle = col; c.beginPath(); c.arc(640 + (i % 3) * 44, 300 + Math.floor(i / 3) * 44, 16, 0, 7); c.fill(); if (i === k) { c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); } });
      for (var s = 0; s < 6; s++) { var a = t * 2 + s; c.fillStyle = "#ffd23f"; c.font = "22px sans-serif"; c.fillText("✨", 430 + Math.cos(a) * 170, 280 + Math.sin(a * 1.3) * 120); }
      tag(c, "NEW · 3D · Get Ready With Vansh");
    } };
  }

  function office() {
    return { preview: function (c, t) {
      c.fillStyle = "#0b0b0e"; c.fillRect(0, 0, W, H); c.fillStyle = "#121216"; c.fillRect(0, 330, W, H - 330);
      c.fillStyle = O; c.fillRect(0, 26, W, 4); c.fillRect(0, 326, W, 3);
      // window skyline
      c.fillStyle = "#151a36"; rr(c, 470, 70, 280, 170, 8); c.fill(); var r = seeded(3); for (var i = 0; i < 12; i++) { var bh = 40 + r() * 110; c.fillStyle = "#0a0a12"; c.fillRect(478 + i * 22, 236 - bh, 20, bh); c.fillStyle = "#ffcf7a"; for (var y = 240 - bh; y < 232; y += 12) if (r() < 0.5) c.fillRect(483 + i * 22, y, 4, 5); }
      // neon sign
      c.save(); c.shadowColor = O; c.shadowBlur = 20; c.fillStyle = "#ffb070"; c.font = "bold 40px Inter,system-ui,sans-serif"; c.fillText("HUSTLE", 70, 110); c.restore();
      // server rack + plant
      c.fillStyle = "#0d0d10"; c.fillRect(40, 180, 80, 190); for (var s = 0; s < 8; s++) { c.fillStyle = "#2a2a31"; c.fillRect(46, 190 + s * 22, 68, 14); c.fillStyle = (s + Math.floor(t * 4)) % 3 ? "#2bd46b" : O; c.fillRect(100, 195 + s * 22, 6, 4); }
      c.fillStyle = "#1b1b20"; c.fillRect(160, 330, 60, 60); for (var l = 0; l < 6; l++) { c.fillStyle = "#2f7a3a"; c.save(); c.translate(190, 330); c.rotate(-0.6 + l * 0.24); c.fillRect(-4, -90, 8, 90); c.restore(); }
      // Vansh at desk, typing
      HG.varBody(c, 400, 400, 1.6, "sit", t, "focus");
      c.fillStyle = "#1b1b20"; c.fillRect(250, 395, 300, 18); c.fillRect(270, 413, 12, 80); c.fillRect(518, 413, 12, 80);
      c.fillStyle = "#0d0d10"; c.fillRect(300, 300, 90, 60); c.fillRect(410, 300, 90, 60); c.fillStyle = "#2bd46b"; c.fillRect(306, 306, 78, 48); c.fillStyle = "#7b4bd6"; c.fillRect(416, 306, 78, 48);
      // coins floating
      for (var k = 0; k < 3; k++) { var p = (t * 0.6 + k / 3) % 1; c.globalAlpha = 1 - p; c.fillStyle = "#ffd23f"; c.font = "bold 22px Inter,system-ui,sans-serif"; c.fillText("+2 🪙", 560 + k * 40, 330 - p * 120); } c.globalAlpha = 1;
      tag(c, "NEW · 3D · Black Office");
    } };
  }

  function shop() {
    var wants = ["📱", "🎧", "⌚", "💻", "🎮", "🔋"];
    return { preview: function (c, t) {
      c.fillStyle = "#0c0b14"; c.fillRect(0, 0, W, H); c.fillStyle = "#26262c"; c.fillRect(0, 400, W, 100);
      // awning
      for (var i = 0; i < 12; i++) { c.fillStyle = i % 2 ? O : "#111114"; c.fillRect(150 + i * 42, 60, 42, 40); }
      c.fillStyle = "#0a0a0c"; c.fillRect(220, 110, 360, 54); c.save(); c.shadowColor = O; c.shadowBlur = 18; c.fillStyle = "#ffb070"; c.font = "bold 34px Inter,system-ui,sans-serif"; c.textAlign = "center"; c.fillText("VANSH TECH ⚡", 400, 150); c.restore();
      for (var b = 0; b < 10; b++) { c.fillStyle = "hsl(38,100%," + (60 + Math.sin(t * 3 + b) * 15) + "%)"; c.beginPath(); c.arc(170 + b * 51, 104 + Math.sin(b / 9 * Math.PI) * 8, 5, 0, 7); c.fill(); }
      // shelves
      c.fillStyle = "#141419"; c.fillRect(170, 170, 460, 160); c.fillStyle = "#2a2a31"; c.fillRect(180, 230, 440, 6); c.fillRect(180, 290, 440, 6);
      c.font = "28px sans-serif"; wants.forEach(function (w, i) { c.fillText(w, 200 + i * 70, 225); c.fillText(wants[(i + 2) % 6], 215 + i * 70, 285); });
      // Vansh behind counter
      HG.varBody(c, 330, 400, 1.5, "wave", t, "happy");
      c.fillStyle = "#1b1b22"; c.fillRect(160, 340, 480, 70); c.fillStyle = O; c.fillRect(160, 336, 480, 6);
      // customers with want bubbles
      for (var k = 0; k < 2; k++) { var x = 520 + k * 120 + Math.sin(t + k) * 4; c.fillStyle = ["#1f3b73", "#c62828"][k]; rr(c, x - 22, 360, 44, 70, 14); c.fill(); c.fillStyle = "#c18a62"; c.beginPath(); c.arc(x, 345, 20, 0, 7); c.fill();
        c.fillStyle = "#fff"; rr(c, x - 28, 280, 56, 44, 12); c.fill(); c.font = "26px sans-serif"; c.fillText(wants[(Math.floor(t / 1.5) + k * 3) % 6], x - 15, 312); c.fillStyle = "#2bd46b"; c.fillRect(x - 22, 318, 44 * (1 - ((t * 0.3 + k * 0.4) % 1)), 3); }
      var pp = (t * 0.8) % 1; c.globalAlpha = 1 - pp; c.fillStyle = "#2bd46b"; c.font = "bold 24px Inter,system-ui,sans-serif"; c.fillText("+₹120", 420, 300 - pp * 60); c.globalAlpha = 1;
      tag(c, "NEW · 3D · Tech Hustle");
    } };
  }

  HG.GAMES.w_rush = rush; HG.GAMES.w_grwm = grwm; HG.GAMES.w_office = office; HG.GAMES.w_shop = shop;
})();
