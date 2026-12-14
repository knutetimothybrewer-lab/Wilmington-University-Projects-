/* WEEK 5 LECTURE: Sam's progress-monitoring chart (synthetic data) */
(function () {
  "use strict";
  var X = window.LKX, svg = document.getElementById("sam-svg");
  if (!svg) return;
  var L = 90, R = 1090, T = 30, B = 500, W0 = 0, W1 = 30, V0 = 30, V1 = 100;
  var px = function (w) { return L + (w - W0) / (W1 - W0) * (R - L); }, py = function (v) { return B - (v - V0) / (V1 - V0) * (B - T); };
  var data = [42, 45, 44, 49, 51, 50, 55, 57, 56, 60];
  [30, 40, 50, 60, 70, 80, 90, 100].forEach(function (v) {
    X.el("line", { class: "gl", x1: L, x2: R, y1: py(v), y2: py(v) }, svg);
    X.el("text", { x: L - 14, y: py(v) + 7, "text-anchor": "end" }, svg).textContent = v;
  });
  [1, 5, 10, 15, 20, 25, 30].forEach(function (w) { X.el("text", { x: px(w), y: B + 34, "text-anchor": "middle" }, svg).textContent = w; });
  X.el("text", { x: (L + R) / 2, y: B + 68, "text-anchor": "middle" }, svg).textContent = "Week";
  var yl = X.el("text", { x: 20, y: (T + B) / 2, "text-anchor": "middle", transform: "rotate(-90 20 " + (T + B) / 2 + ")" }, svg); yl.textContent = "Words correct per minute";
  X.el("line", { class: "ax", x1: L, x2: R, y1: B, y2: B }, svg);
  /* least-squares trend */
  var n = data.length, sx = 0, sy = 0, sxy = 0, sxx = 0;
  data.forEach(function (v, i) { var w = i + 1; sx += w; sy += v; sxy += w * v; sxx += w * w; });
  var b = (n * sxy - sx * sy) / (n * sxx - sx * sx), a = (sy - b * sx) / n;
  var trend = X.el("g", {}, svg), aim = X.el("g", {}, svg);
  X.el("line", { class: "tr", x1: px(1), y1: py(a + b), x2: px(30), y2: py(a + 30 * b) }, trend);
  X.el("text", { class: "lab", x: px(30) - 6, y: py(a + 30 * b) - 18, "text-anchor": "end", style: "fill:#ff8a7a" }, trend).textContent = "Trend ~" + b.toFixed(1) + "/week";
  X.el("line", { class: "aim", x1: px(1), y1: py(42), x2: px(30), y2: py(90) }, aim);
  X.el("circle", { cx: px(30), cy: py(90), r: 14, fill: "#f5c330" }, aim);
  X.el("text", { class: "goal", x: px(30) - 24, y: py(90) + 46, "text-anchor": "end" }, aim).textContent = "IEP goal: 90 by week 30";
  X.el("text", { class: "lab", x: px(15), y: py(66) - 36, "text-anchor": "middle", style: "fill:#f5c330" }, aim).textContent = "Aim line ~1.7/week";
  var d = data.map(function (v, i) { return (i ? "L" : "M") + px(i + 1) + " " + py(v); }).join(" ");
  var line = X.el("path", { class: "data", d: d, pathLength: 1 }, svg);
  line.style.strokeDasharray = 1;
  var pts = data.map(function (v, i) { return X.el("circle", { class: "pt", cx: px(i + 1), cy: py(v), r: 9 }, svg); });
  var lab = X.el("g", {}, svg);
  X.el("text", { class: "lab", x: px(1), y: py(42) + 40, "text-anchor": "middle", style: "fill:#12a19a" }, lab).textContent = "42";
  X.el("text", { class: "lab", x: px(10), y: py(60) - 22, "text-anchor": "middle", style: "fill:#12a19a" }, lab).textContent = "60";
  [trend, aim, lab].forEach(function (g) { g.style.transition = "opacity .7s"; g.style.opacity = 0; });
  X.onStep("s-sam", function (st) {
    line.style.transition = "stroke-dashoffset 1.8s cubic-bezier(.2,.75,.2,1)"; line.style.strokeDashoffset = 0;
    pts.forEach(function (p, i) { p.style.transition = "opacity .3s " + (i * .15) + "s"; p.style.opacity = 1; });
    lab.style.opacity = st >= 1 ? 1 : 0; trend.style.opacity = st >= 2 ? 1 : 0; aim.style.opacity = st >= 3 ? 1 : 0;
  });
  document.addEventListener("lk:change", function (e) { if (e.detail.slide.id !== "s-sam") { line.style.transition = "none"; line.style.strokeDashoffset = 1; pts.forEach(function (p) { p.style.transition = "none"; p.style.opacity = 0; }); } });
})();
/* 3. scores: one row per click */
(function () {
  var X = window.LKX;
  X.onStep("s-score", function (st) {
    var r1 = document.getElementById("r1"), r2 = document.getElementById("r2"), r3 = document.getElementById("r3");
    r1.classList.toggle("keep", st >= 1); document.getElementById("m1").classList.toggle("ok", st >= 1);
    r2.classList.toggle("over", st >= 2); document.getElementById("m2").classList.toggle("ok", st >= 2); document.getElementById("m3").classList.toggle("hot", st >= 2);
    r3.classList.toggle("keep", st >= 3); document.getElementById("m4").classList.toggle("ok", st >= 3);
  });
})();
