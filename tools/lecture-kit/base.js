/* LECTURE KIT · base helpers for the weekly lecture decks (runs before lecture.js)
   window.LK_RAIL = { stations: [["Label", slideIndex], ...], marker: "<g>...</g>" }  (marker drawn around x=0, y=0..40)
   LKX.onStep(id, fn(step, dir, slide)), LKX.tween(ms, fn(t), done), LKX.el(tag, attrs, parent) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var deck = document.getElementById("deck");
  var slides = Array.prototype.slice.call(deck.querySelectorAll(":scope > .slide"));
  function el(tag, attrs, parent) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }
  function onStep(id, fn) {
    var s = document.getElementById(id);
    if (s) s.addEventListener("lk:step", function (e) { fn(e.detail.step, e.detail.dir, s); });
  }
  function tween(ms, fn, done) {
    if (document.body.classList.contains("lk-calm")) { fn(1); if (done) done(); return; }
    var t0 = performance.now();
    (function f(now) {
      var t = Math.min(1, (now - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      fn(e);
      if (t < 1) requestAnimationFrame(f); else if (done) done();
    })(t0);
  }
  window.LKX = { el: el, onStep: onStep, tween: tween };

  /* count-up numbers: <b data-count="45000" data-dec="0">0</b> counts when its slide or build appears */
  function runCounts(scope) {
    scope.querySelectorAll("[data-count]").forEach(function (n) {
      var f = n.closest(".f");
      if (f && !f.classList.contains("lk-show")) { n.textContent = fmt(0, n); n._done = false; return; }
      if (n._done) return;
      n._done = true;
      var to = +n.dataset.count;
      tween(1300, function (t) { n.textContent = fmt(to * t, n); });
    });
  }
  function fmt(v, n) {
    var d = +(n.dataset.dec || 0);
    return (n.dataset.pre || "") + v.toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }) + (n.dataset.suf || "");
  }

  /* progress rail */
  var cfg = window.LK_RAIL || {};
  var N = slides.length, X0 = 70, X1 = 1850;
  var xOf = function (i) { return X0 + (X1 - X0) * (N > 1 ? i / (N - 1) : 0); };
  var rail = document.createElement("div");
  rail.className = "rail"; rail.setAttribute("aria-hidden", "true");
  var svg = '<svg viewBox="0 0 1920 56"><line class="trk" x1="' + X0 + '" y1="43" x2="' + X1 + '" y2="43"/><line class="trk done" id="rail-done" x1="' + X0 + '" y1="43" x2="' + X0 + '" y2="43"/>';
  (cfg.stations || []).forEach(function (st, k, all) {
    if (st[1] >= N) return;
    var sx = xOf(st[1]);
    svg += '<g class="stn" data-i="' + st[1] + '"><circle cx="' + sx + '" cy="43" r="7"/><text x="' + sx + '" y="16" text-anchor="' + (k === 0 ? "start" : k === all.length - 1 ? "end" : "middle") + '">' + st[0] + "</text></g>";
  });
  svg += '<g class="mk" id="rail-mk">' + (cfg.marker || '<circle cx="0" cy="43" r="11" fill="var(--rail-done,var(--acc))"/>') + "</g></svg>";
  rail.innerHTML = svg;
  deck.appendChild(rail);
  document.body.classList.add("lk-nobar");
  document.addEventListener("lk:change", function (e) {
    var d = e.detail;
    deck.dataset.tone = d.slide.classList.contains("alt") ? "dark" : "light";
    document.getElementById("rail-mk").style.transform = "translateX(" + xOf(d.index) + "px)";
    document.getElementById("rail-done").setAttribute("x2", xOf(d.index));
    rail.querySelectorAll(".stn").forEach(function (g) { g.classList.toggle("done", +g.dataset.i <= d.index); });
    requestAnimationFrame(function () { runCounts(d.slide); });
  });
})();
