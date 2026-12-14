/* Week 2 lecture: prompt mixer and the lost-in-the-middle chart */
(function () {
  "use strict";
  var X = window.LKX;
  /* 5. prompt mixer */
  var mix = [
    ["Write questions about photosynthesis.", ["Explain the light-dependent reactions of photosynthesis.", "What is the role of chlorophyll in the thylakoid membrane?", "Is photosynthesis important?"], "Level drifts to a textbook. Mixed types, no set length."],
    ["+ Example: “What do plants take in through their leaves?”", ["What do plants take in through their roots?", "What gas do leaves give off?", "What do plants need from the sun?"], "Copies the short, concrete style it was shown."],
    ["+ Constraints: exactly 5, under 15 words each, no yes/no", ["What does chlorophyll absorb during photosynthesis?", "Which gas enters a leaf through its stomata?", "… (5 total)"], "Right count and type. Words still too hard."],
    ["+ Audience: 3rd graders who just planted bean seeds", ["What do our bean leaves take in from the air?", "What do bean roots drink from the soil?", "What does our bean plant use sunlight for?"], "All three on: short, concrete, right level, tied to the class."]
  ];
  X.onStep("s-mix", function (st, dir, s) {
    var k = Math.min(st, 3), m = mix[k];
    s.querySelectorAll(".knob").forEach(function (n) { n.classList.toggle("on", st >= +n.dataset.k); });
    document.getElementById("mix-pr").textContent = st === 0 ? mix[0][0] : (st === 4 ? "All three together" : m[0]);
    var o = st === 4 ? mix[3] : st === 0 ? mix[0] : m;
    document.getElementById("mix-q").innerHTML = o[1].map(function (q) { return "<li>" + q + "</li>"; }).join("");
    document.getElementById("mix-v").textContent = o[2];
  });

  /* 9. lost in the middle */
  var svg = document.getElementById("litm-svg");
  if (svg) {
    var L = 90, R = 1060, T = 20, B = 520;
    var xs = [1, 5, 10, 15, 20], ys = [75.8, 57.2, 53.8, 55.4, 63.2];
    var px = function (p) { return L + (p - 1) / 19 * (R - L); }, py = function (v) { return B - (v - 40) / 55 * (B - T); };
    [40, 50, 60, 70, 80, 90].forEach(function (v) { X.el("line", { class: "gl", x1: L, x2: R, y1: py(v), y2: py(v) }, svg); var t = X.el("text", { x: L - 14, y: py(v) + 7, "text-anchor": "end" }, svg); t.textContent = v + "%"; });
    xs.forEach(function (p) { var t = X.el("text", { x: px(p), y: B + 36, "text-anchor": "middle" }, svg); t.textContent = ["1st", "5th", "10th", "15th", "20th"][xs.indexOf(p)]; });
    var cap = X.el("text", { x: (L + R) / 2, y: B + 70, "text-anchor": "middle" }, svg); cap.textContent = "Position of the document holding the answer (of 20)";
    X.el("line", { class: "ax", x1: L, x2: R, y1: B, y2: B }, svg);
    var closed = X.el("g", {}, svg), oracle = X.el("g", {}, svg);
    X.el("line", { class: "ref", x1: L, x2: R, y1: py(56.1), y2: py(56.1), stroke: "#e0d6c2" }, closed);
    var t1 = X.el("text", { x: R, y: py(56.1) + 34, "text-anchor": "end", style: "fill:#e0d6c2;font-weight:700" }, closed); t1.textContent = "No documents (closed book): 56.1%";
    X.el("line", { class: "ref", x1: L, x2: R, y1: py(88.3), y2: py(88.3), stroke: "#7fd1a8", "stroke-dasharray": "3 8" }, oracle);
    var t2 = X.el("text", { x: R, y: py(88.3) - 14, "text-anchor": "end", style: "fill:#7fd1a8;font-weight:700" }, oracle); t2.textContent = "Only the right document: 88.3%";
    var d = xs.map(function (p, i) { return (i ? "L" : "M") + px(p) + " " + py(ys[i]); }).join(" ");
    var curve = X.el("path", { class: "curve", d: d, pathLength: 1 }, svg);
    curve.style.strokeDasharray = 1;
    var pts = xs.map(function (p, i) { var g = X.el("g", { class: "pt" }, svg); X.el("circle", { cx: px(p), cy: py(ys[i]), r: 13 }, g); var t = X.el("text", { x: px(p) + (i ? 0 : 30), y: py(ys[i]) - 26, "text-anchor": i ? "middle" : "start" }, g); t.textContent = ys[i] + "%"; return g; });
    [closed, oracle].forEach(function (g) { g.style.transition = "opacity .6s"; });
    X.onStep("s-litm", function (st) {
      curve.style.transition = "stroke-dashoffset 1.8s cubic-bezier(.2,.75,.2,1)";
      curve.style.strokeDashoffset = 0;
      pts.forEach(function (g, i) { g.style.transition = "opacity .4s " + (i * .3) + "s"; g.style.opacity = 1; });
      closed.style.opacity = st >= 1 ? 1 : 0;
      oracle.style.opacity = st >= 2 ? 1 : 0;
    });
    document.addEventListener("lk:change", function (e) { if (e.detail.slide.id !== "s-litm") { curve.style.transition = "none"; curve.style.strokeDashoffset = 1; pts.forEach(function (g) { g.style.transition = "none"; g.style.opacity = 0; }); } });
  }
})();
