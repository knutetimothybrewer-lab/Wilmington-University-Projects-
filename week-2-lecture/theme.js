/* Week 2 lecture, "The Game Plan": stadium, Coach Wildcat, play diagrams, the huddle and the lost-in-the-middle chart */
(function () {
  "use strict";
  var X = window.LKX, GP = window.GP;
  GP.defs();
  /* 1 and 15: Wildcat Stadium and the coach */
  document.getElementById("lec-scene").innerHTML = GP.stadium({ id: "ls1", boardX: 400, boardY: 54 });
  document.getElementById("lec-scene-2").innerHTML = GP.stadium({ id: "ls2", players: false, board: false });
  GP.mount(document.getElementById("lec-cat-1"), { pose: GP.POSES.hold, prop: "clipboard" });
  GP.mount(document.getElementById("lec-cat-15"), { pose: GP.POSES.td, prop: "football", viewBox: "-190 -362 380 372" });

  /* 3. two play diagrams (an analogy: a vague call leaves every player guessing) */
  var OL = [[150,140,"o"],[175,140,"o"],[200,140,"o"],[225,140,"o"],[250,140,"o"],[200,166,"q"],[60,140,"o"],[340,140,"o"],[236,184,"o"],[282,140,"o"]];
  var DEF = [[160,112,"x"],[200,110,"x"],[240,112,"x"],[96,84,"x"],[304,84,"x"],[200,56,"x"],[130,40,"x"]];
  document.getElementById("lec-play-a").innerHTML = GP.playSvg({ id: "lpa", w: 400, h: 210, players: OL.concat(DEF),
    routes: [{ d: "M60 132 Q24 104 66 100 Q112 96 84 168", color: "#ffd9d2" }, { d: "M340 132 Q372 96 322 96 Q284 96 312 172", color: "#ffd9d2" }, { d: "M236 184 Q206 150 168 186", color: "#ffd9d2" },
      { d: "M200 166 Q246 196 176 198", color: "#ffd9d2" }, { d: "M282 132 Q300 160 336 158", color: "#ffd9d2" }, { d: "M175 132 Q192 110 216 124", color: "#ffd9d2" }, { d: "M225 132 Q208 106 184 120", color: "#ffd9d2" }],
    labels: [[200, 32, "BROKEN PLAY", "res2", null, 24, "#ffe66b"]] });
  document.getElementById("lec-play-b").innerHTML = GP.playSvg({ id: "lpb", w: 400, h: 210, players: OL.concat(DEF),
    routes: [{ d: "M60 132 V74 L118 30" }, { d: "M340 132 V86 H278" }, { d: "M282 132 V104 L322 74" }, { d: "M236 184 Q274 180 304 152" }, { d: "M200 166 V190" }, { d: "M200 190 Q140 86 118 34", color: "#fff", w: 3 }],
    labels: [[264, 32, "TOUCHDOWN!", "res2", null, 24, "#ffe66b"]] });

  /* 5. the huddle (prompt mixer) */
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
    xs.forEach(function (p) { X.el("line", { x1: px(p), x2: px(p), y1: T, y2: B, stroke: "#fff", "stroke-width": 2, opacity: .28 }, svg); var t = X.el("text", { x: px(p), y: B + 36, "text-anchor": "middle" }, svg); t.textContent = ["1st", "5th", "10th", "15th", "20th"][xs.indexOf(p)]; });
    var cap = X.el("text", { x: (L + R) / 2, y: B + 70, "text-anchor": "middle" }, svg); cap.textContent = "Position of the document holding the answer (of 20)";
    X.el("line", { class: "ax", x1: L, x2: R, y1: B, y2: B }, svg);
    var closed = X.el("g", {}, svg), oracle = X.el("g", {}, svg);
    X.el("line", { class: "ref", x1: L, x2: R, y1: py(56.1), y2: py(56.1), stroke: "#f4f7f2" }, closed);
    var t1 = X.el("text", { x: R, y: py(56.1) + 34, "text-anchor": "end", style: "fill:#f4f7f2;font-weight:700" }, closed); t1.textContent = "No documents (closed book): 56.1%";
    X.el("line", { class: "ref", x1: L, x2: R, y1: py(88.3), y2: py(88.3), stroke: "#8ff0b0", "stroke-dasharray": "3 8" }, oracle);
    var t2 = X.el("text", { x: R, y: py(88.3) - 14, "text-anchor": "end", style: "fill:#8ff0b0;font-weight:700" }, oracle); t2.textContent = "Only the right document: 88.3%";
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
