/* Week 1 lecture: scene builders and per-slide step behaviour (runs before the lecture-kit engine) */
(function () {
  "use strict";
  var NS = "http://www.w3.org/2000/svg";
  var $ = function (s, r) { return (r || document).querySelector(s); };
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
  function calm() { return document.body.classList.contains("lk-calm"); }
  function tween(ms, fn, done) {
    if (calm()) { fn(1); done && done(); return; }
    var t0 = performance.now();
    (function f(now) {
      var t = Math.min(1, (now - t0) / ms), e = t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      fn(e);
      if (t < 1) requestAnimationFrame(f); else if (done) done();
    })(t0);
  }

  /* ---------- stars ---------- */
  ["sky", "sky2"].forEach(function (id) {
    var sky = document.getElementById(id); if (!sky) return;
    var seed = id === "sky" ? 7 : 19;
    function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    for (var i = 0; i < 140; i++) {
      var s = document.createElement("i");
      s.className = "st";
      var z = rnd() < .15 ? 4 : rnd() < .5 ? 2.5 : 1.6;
      s.style.cssText = "left:" + (rnd() * 100) + "%;top:" + (rnd() * 62) + "%;width:" + z + "px;height:" + z + "px;animation-delay:" + (rnd() * 3.4).toFixed(2) + "s;opacity:" + (.4 + rnd() * .6).toFixed(2);
      sky.appendChild(s);
    }
  });

  /* ---------- progress rail ---------- */
  var deck = document.getElementById("deck");
  var slides = Array.prototype.slice.call(deck.querySelectorAll(":scope > .slide"));
  var rail = document.createElement("div");
  rail.className = "rail"; rail.setAttribute("aria-hidden", "true");
  var X0 = 60, X1 = 1860, N = slides.length;
  var xOf = function (i) { return X0 + (X1 - X0) * (N > 1 ? i / (N - 1) : 0); };
  var svg = '<svg viewBox="0 0 1920 56"><g class="ties">';
  for (var x = X0; x <= X1; x += 22) svg += '<line x1="' + x + '" y1="36" x2="' + x + '" y2="50"/>';
  svg += '</g><line class="steel" x1="' + X0 + '" y1="40" x2="' + X1 + '" y2="40"/><line class="steel" x1="' + X0 + '" y1="46" x2="' + X1 + '" y2="46"/>';
  // stations at the first slide of each station
  var stations = [["Start", 0], ["Rules to LLMs", 2], ["Inside", 4], ["Behind the screen", 10], ["Choosing", 12], ["Last stop", 14]];
  stations.forEach(function (st, k) {
    if (st[1] >= N) return;
    var sx = xOf(st[1]);
    svg += '<g class="stn" data-i="' + st[1] + '"><circle cx="' + sx + '" cy="43" r="7"/><text x="' + sx + '" y="14" text-anchor="' + (k === 0 ? "start" : k === stations.length - 1 ? "end" : "middle") + '">' + st[0] + "</text></g>";
  });
  svg += '<g class="loco" id="rail-loco"><g transform="translate(-22,10)"><rect x="0" y="14" width="44" height="16" rx="4" fill="#e9b23a"/><rect x="4" y="6" width="16" height="12" rx="2" fill="#e9b23a"/><rect x="30" y="8" width="6" height="8" fill="#e9b23a"/><circle cx="10" cy="31" r="4" fill="currentColor"/><circle cx="34" cy="31" r="4" fill="currentColor"/></g></g></svg>';
  rail.innerHTML = svg;
  deck.appendChild(rail);
  document.body.classList.add("lk-nobar");

  document.addEventListener("lk:change", function (e) {
    var d = e.detail;
    deck.dataset.tone = d.slide.dataset.tone || "light";
    $("#rail-loco").style.transform = "translateX(" + xOf(d.index) + "px)";
    rail.querySelectorAll(".stn").forEach(function (g) { g.classList.toggle("done", +g.dataset.i <= d.index); });
  });

  /* ---------- 2. route train ---------- */
  var routePts = [[220, 560], [220, 560], [820, 800], [1420, 560], [1720, 800]];
  var routeTrain = document.getElementById("route-train");
  var routeSlide = routeTrain && routeTrain.closest(".slide");
  if (routeSlide) routeSlide.addEventListener("lk:step", function (e) {
    var p = routePts[Math.min(e.detail.step, 4)];
    routeTrain.style.transform = "translate(" + p[0] + "px," + (p[1] - 70) + "px)";
    routeTrain.style.opacity = e.detail.step ? 1 : 0;
  });

  /* ---------- 3. timeline ties + loco ---------- */
  var ties = document.getElementById("tl-ties");
  if (ties) for (var tx = 104; tx < 1820; tx += 26) el("line", { x1: tx, y1: 594, x2: tx, y2: 622 }, ties);
  var tlLoco = document.getElementById("tl-loco");
  if (tlLoco) tlLoco.closest(".slide").addEventListener("lk:step", function (e) {
    var xs = [110, 840, 1480, 1600, 1790, 1790];
    tlLoco.style.transform = "translate(" + xs[Math.min(e.detail.step, 5)] + "px,600px)";
  });

  /* ---------- 4. board clock ---------- */
  var bc = document.getElementById("board-clock");
  if (bc) setInterval(function () { var d = new Date(); bc.textContent = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }, 1000);

  /* ---------- 5. machine learning ---------- */
  (function () {
    var svgEl = document.getElementById("ml-svg"); if (!svgEl) return;
    var data = [[5, 60], [10, 56], [15, 65], [20, 62], [25, 74], [30, 76], [35, 74], [40, 84], [50, 87], [55, 96]];
    var X = function (m) { return 80 + m / 60 * 800; }, Y = function (s) { return 490 - (s - 40) / 60 * 470; };
    var grid = document.getElementById("ml-grid");
    [50, 60, 70, 80, 90, 100].forEach(function (s) { el("line", { x1: 80, y1: Y(s), x2: 880, y2: Y(s) }, grid); var t = el("text", { x: 68, y: Y(s) + 7, "text-anchor": "end" }, grid); t.textContent = s; });
    [0, 10, 20, 30, 40, 50, 60].forEach(function (m) { var t = el("text", { x: X(m), y: 518, "text-anchor": "middle" }, grid); t.textContent = m; });
    var dots = document.getElementById("ml-dots"), errs = document.getElementById("ml-errs");
    var dotEls = data.map(function (p, i) {
      var c = el("circle", { class: "dot", cx: X(p[0]), cy: Y(p[1]), r: 13 }, dots);
      c.style.transition = "opacity .4s " + (i * 60) + "ms, transform .5s " + (i * 60) + "ms";
      c.style.transformBox = "fill-box"; c.style.transformOrigin = "center";
      return c;
    });
    var errEls = data.map(function (p) { return el("line", { class: "err", x1: X(p[0]), x2: X(p[0]), y1: Y(p[1]), y2: Y(p[1]) }, errs); });
    // least squares fit
    var n = data.length, sx = 0, sy = 0, sxy = 0, sxx = 0;
    data.forEach(function (p) { sx += p[0]; sy += p[1]; sxy += p[0] * p[1]; sxx += p[0] * p[0]; });
    var m1 = (n * sxy - sx * sy) / (n * sxx - sx * sx), b1 = (sy - m1 * sx) / n;
    var bad = { m: -0.2, b: 85 }, fit = { m: m1, b: b1 }, cur = { m: bad.m, b: bad.b };
    var line = document.getElementById("ml-line"), eq = document.getElementById("ml-eq"), er = document.getElementById("ml-err");
    function draw(p, showErr) {
      line.setAttribute("y1", Y(p.b)); line.setAttribute("y2", Y(p.b + p.m * 60));
      var tot = 0;
      data.forEach(function (d, i) {
        var pred = p.b + p.m * d[0]; tot += Math.abs(pred - d[1]);
        errEls[i].setAttribute("y2", Y(pred)); errEls[i].style.opacity = showErr ? 1 : 0;
      });
      eq.innerHTML = "score = <b>" + p.b.toFixed(0) + "</b> " + (p.m < 0 ? "&minus;" : "+") + " <b>" + Math.abs(p.m).toFixed(2) + "</b> &times; minutes";
      er.textContent = "average error: " + (tot / n).toFixed(1) + " points";
    }
    onStep("s-ml", function (step, dir) {
      dotEls.forEach(function (c) { c.style.opacity = step >= 1 ? 1 : 0; c.style.transform = step >= 1 ? "none" : "scale(0)"; });
      line.style.opacity = step >= 2 ? 1 : 0;
      line.setAttribute("stroke", step >= 3 ? "var(--teal)" : "var(--red)");
      $(".ml-read", svgEl.parentNode).style.opacity = step >= 2 ? 1 : 0;
      if (step >= 3 && dir > 0 && step === 3) {
        var from = { m: cur.m, b: cur.b };
        tween(2200, function (t) { cur = { m: from.m + (fit.m - from.m) * t, b: from.b + (fit.b - from.b) * t }; draw(cur, true); });
      } else {
        cur = step >= 3 ? { m: fit.m, b: fit.b } : { m: bad.m, b: bad.b };
        draw(cur, step >= 2);
      }
    });
  })();

  /* ---------- 6. model size ---------- */
  (function () {
    var box = document.getElementById("sz"); if (!box) return;
    var models = [["AlexNet", 2012, 6.0e7, "60M", "#4f8df0"], ["Transformer", 2017, 6.5e7, "65M", "#2fb3a8"], ["BERT-Large", 2018, 3.4e8, "340M", "#2fb3a8"], ["GPT-2", 2019, 1.5e9, "1.5B", "#ef6a55"], ["GPT-3", 2020, 1.75e11, "175B", "#ef6a55"], ["PaLM", 2022, 5.4e11, "540B", "#ef6a55"], ["Today's frontier", "2023 →", null, "?", ""]];
    var H = 560, LMIN = 7, LMAX = 12; // 10M .. 1T
    var lines = [[1e7, "10 million"], [1e8, "100 million"], [1e9, "1 billion"], [1e10, "10 billion"], [1e11, "100 billion"], [1e12, "1 trillion"]];
    var glEls = lines.map(function (l) { var g = document.createElement("div"); g.className = "gl"; g.innerHTML = "<span>" + l[1] + "</span>"; box.appendChild(g); return g; });
    var bars = document.createElement("div"); bars.className = "bars"; box.appendChild(bars);
    var barEls = models.map(function (m) {
      var w = document.createElement("div"); w.className = "bw";
      w.innerHTML = '<div class="bar' + (m[2] ? "" : " ghost") + '" style="background:' + m[4] + '"><span class="v">' + m[3] + '</span>' + (m[2] ? "" : '<span class="ghost-note">Sizes no longer published</span>') + '</div><div class="nm">' + m[0] + "<small>" + m[1] + "</small></div>";
      bars.appendChild(w); return w;
    });
    function render(step) {
      var log = step >= 1;
      barEls.forEach(function (w, i) {
        var m = models[i], b = w.querySelector(".bar"), h;
        if (!m[2]) { h = log ? H * 0.92 : 0; w.style.opacity = step >= 2 ? 1 : 0; w.style.transition = "opacity .8s"; }
        else h = log ? H * (Math.log10(m[2]) - LMIN) / (LMAX - LMIN) : H * m[2] / 6e11;
        b.style.height = Math.max(3, h) + "px";
        b.querySelector(".v").style.opacity = (log || m[2] > 1e10) ? 1 : 0;
      });
      glEls.forEach(function (g, i) {
        var v = lines[i][0];
        var y = log ? H - H * (Math.log10(v) - LMIN) / (LMAX - LMIN) : H - H * v / 6e11;
        g.style.top = y + "px";
        g.style.opacity = log ? 1 : (v >= 1e11 ? 1 : 0);
      });
      document.getElementById("sz-lin").classList.toggle("on", !log);
      document.getElementById("sz-log").classList.toggle("on", log);
    }
    onStep("s-size", render);
  })();

  /* ---------- 7. paper highlights + attention ---------- */
  (function () {
    var s = document.getElementById("s-att"); if (!s) return;
    var marks = s.querySelectorAll(".paper mark");
    var words = ["The", "student", "put", "the", "book", "on", "the", "desk", "because", "it", "was", "heavy."];
    var toks = document.getElementById("att-toks"), arcs = document.getElementById("att-arcs"), wts = document.getElementById("att-wts");
    var tokEls = words.map(function (w, i) { var t = document.createElement("span"); t.className = "tk" + (i === 9 ? " q" : ""); t.textContent = w; toks.appendChild(t); return t; });
    var W = { heavy: { 4: .58, 7: .14, 1: .12, 11: .16 }, wobbly: { 4: .12, 7: .61, 1: .09, 11: .18 } };
    var rows = [["book", 4], ["desk", 7], ["student", 1], ["heavy", 11]];
    var rowEls = rows.map(function (r) { var d = document.createElement("div"); d.className = "wt"; d.innerHTML = "<span>" + r[0] + '</span><span class="tr"><i></i></span><span class="pc">0%</span>'; wts.appendChild(d); return d; });
    var arcEls = {};
    function layoutArcs(which) {
      var box = arcs.getBoundingClientRect(), it = tokEls[9].getBoundingClientRect();
      var sc = box.width / arcs.parentNode.offsetWidth || 1;
      var ox = (it.left + it.width / 2 - box.left) / sc, oy = (it.top - box.top) / sc;
      [1, 4, 7, 11].forEach(function (i) {
        var r = tokEls[i].getBoundingClientRect();
        var tx = (r.left + r.width / 2 - box.left) / sc, ty = (r.top - box.top) / sc;
        var h = 60 + Math.abs(tx - ox) * .32;
        var p = arcEls[i] || (arcEls[i] = el("path", {}, arcs));
        p.setAttribute("d", "M" + ox + " " + oy + " C " + ox + " " + (oy - h) + ", " + tx + " " + (ty - h) + ", " + tx + " " + ty);
        var w = which ? W[which][i] : 0;
        p.style.strokeWidth = (2 + w * 30) + "px"; p.style.opacity = which ? .35 + w : 0;
      });
    }
    function setWord(which, step) {
      tokEls[11].textContent = which === "wobbly" ? "wobbly." : "heavy.";
      rowEls[3].querySelector("span").textContent = which === "wobbly" ? "wobbly" : "heavy";
      tokEls.forEach(function (t, i) { t.classList.toggle("hot", !!which && i === (which === "wobbly" ? 7 : 4)); });
      rowEls.forEach(function (r, k) {
        var w = which ? W[which][rows[k][1]] : 0;
        r.querySelector("i").style.width = (w * 100) + "%";
        r.querySelector(".pc").textContent = Math.round(w * 100) + "%";
      });
      requestAnimationFrame(function () { layoutArcs(which); });
    }
    s.addEventListener("lk:step", function (e) {
      var st = e.detail.step;
      marks.forEach(function (m) { m.classList.toggle("on", st >= +m.dataset.m); });
      setTimeout(function () { setWord(st >= 5 ? "wobbly" : st >= 4 ? "heavy" : null, st); }, st === 4 && e.detail.dir > 0 ? 450 : 0);
    });
  })();

  /* ---------- 8. next token ---------- */
  (function () {
    var s = document.getElementById("s-nt"); if (!s) return;
    var words = [["After", 6385], [" lunch", 16163], [",", 11], [" the", 279], [" students", 4236], [" opened", 9107], [" their", 872]];
    var sent = document.getElementById("nt-sent");
    var seed = 3; function rnd() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }
    var cols = ["#4f8df0", "#ef6a55", "#e9b23a", "#2fb3a8", "#9a6ad6"];
    var wEls = words.map(function (w, i) {
      var d = document.createElement("div"); d.className = "w";
      var v = '<span class="vec">';
      for (var k = 0; k < 8; k++) v += '<i style="height:' + (6 + rnd() * 28).toFixed(0) + "px;background:" + cols[(i + k) % 5] + '"></i>';
      v += "</span>";
      d.innerHTML = '<span class="chip">' + w[0].trim() + '</span><span class="id">#' + w[1] + "</span>" + v;
      d.style.transitionDelay = (i * 70) + "ms";
      sent.appendChild(d); return d;
    });
    var blank = document.createElement("div"); blank.className = "nt-blank"; blank.innerHTML = "&nbsp;?&nbsp;"; sent.appendChild(blank);
    var probs = { "0.3": [79, 15, 6, 0.4, 0.3, 0.1], "1.0": [43, 26, 19, 7, 4, 1], "2.0": [31, 24, 20, 12, 9, 5] };
    var names = ["books", "laptops", "notebooks", "lunchboxes", "eyes", "umbrellas"];
    var box = document.getElementById("nt-probs");
    var prEls = names.map(function (n) { var d = document.createElement("div"); d.className = "pr"; d.innerHTML = "<span>" + n + '</span><span class="tr"><i></i></span><span class="pc"></span>'; box.appendChild(d); return d; });
    var caps = { "0.3": "Almost always the top word", "1.0": "The usual setting", "2.0": "Long shots get picked more" };
    function setT(t) {
      prEls.forEach(function (d, i) {
        var p = probs[t][i];
        d.querySelector("i").style.width = (p / 80 * 100) + "%";
        d.querySelector(".pc").textContent = p < 1 ? "<1%" : p + "%";
      });
      document.getElementById("nt-t").textContent = t;
      document.getElementById("nt-tcap").textContent = caps[t];
      document.getElementById("nt-needle").style.transform = "rotate(" + ({ "0.3": -62, "1.0": 0, "2.0": 64 })[t] + "deg)";
      blank.textContent = t === "2.0" ? "lunchboxes" : "books";
      blank.style.color = t === "2.0" ? "#ef6a55" : "";
    }
    s.addEventListener("lk:step", function (e) {
      var st = e.detail.step;
      wEls.forEach(function (w) { w.classList.toggle("vecs", st >= 2); });
      document.querySelectorAll("#nt-legend span").forEach(function (l) { l.classList.toggle("on", st >= +l.dataset.k); });
      blank.style.opacity = st >= 3 ? 1 : .5;
      if (st < 3) { blank.innerHTML = "&nbsp;?&nbsp;"; blank.style.color = ""; prEls.forEach(function (d) { d.querySelector("i").style.width = 0; }); return; }
      setT(st === 3 ? "1.0" : st === 4 ? "0.3" : "2.0");
    });
  })();

  /* ---------- 9. context window bars ---------- */
  onStep("s-cw", function (step) {
    document.querySelectorAll("#s-cw .cw .tr i").forEach(function (i, k) { i.style.width = step >= 3 + k ? i.dataset.w + "%" : 0; });
  });

  /* ---------- 11. round trip ---------- */
  (function () {
    var s = document.getElementById("s-trip"); if (!s) return;
    var pos = [[330, 520], [330, 520], [630, 470], [970, 520], [1270, 520], [1515, 510], [220, 700]];
    var caps = [
      "A teacher types a request on a classroom laptop.",
      "<b>You press Send.</b> The app packages your prompt.",
      "<b>Across the internet.</b> Encrypted, over Wi-Fi and fiber-optic cable.",
      "<b>The front door.</b> A load balancer picks a server with room.",
      "<b>Into tokens.</b> Text is split into tokens and turned into vectors.",
      "<b>GPUs do inference,</b> one token at a time. The expensive part.",
      "<b>Back to you.</b> Tokens stream back as they're made, word by word."
    ];
    var pkt = document.getElementById("pkt");
    s.addEventListener("lk:step", function (e) {
      var st = e.detail.step, p = pos[st];
      pkt.style.transform = "translate(" + p[0] + "px," + p[1] + "px)";
      pkt.style.opacity = st ? 1 : 0;
      for (var k = 1; k <= 6; k++) { var n = document.getElementById("n" + k); n && n.classList.toggle("on", k === st); }
      for (var w = 1; w <= 5; w++) document.getElementById("w" + w).classList.toggle("lit", (w === st - 1 && w < 5) || (w === 5 && st === 6));
      document.getElementById("trip-n").innerHTML = st ? st : "&#10148;";
      document.getElementById("trip-cap").innerHTML = caps[st];
    });
  })();

  /* ---------- 12. bottles ---------- */
  var bt = document.getElementById("bottles");
  if (bt) for (var b = 0; b < 23; b++) bt.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 22 44"><rect x="7" y="1" width="8" height="6" rx="1" fill="#1d2350"/><path d="M6 8h10l3 6v26a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V14z" fill="#9cbcf2" stroke="#2c6bd6" stroke-width="1.5"/></svg>');
})();
