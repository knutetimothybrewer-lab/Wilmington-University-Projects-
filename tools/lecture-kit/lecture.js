/* =========================================================
   LECTURE KIT engine (no dependencies)
   Markup: <main id="deck"><section class="slide" data-title="..."> ... <aside class="notes">...</aside></section></main>
   Builds: add class "f" (plus f-fade, f-left, f-zoom, f-pop, f-grow, f-draw ...). Order = DOM order,
           or set data-f="2" to group builds. data-dim="n" dims an element at step n, data-out="n" hides it.
           A slide can declare data-steps="n" for script-driven steps; it gets data-step="k" on every change.
   Events: each slide receives "lk:step" {step, dir}; document receives "lk:change" {index, step, total, slide}.
   ========================================================= */
(function () {
  "use strict";
  var deck = document.getElementById("deck");
  if (!deck) return;
  var slides = Array.prototype.slice.call(deck.querySelectorAll(":scope > .slide"));
  var params = new URLSearchParams(location.search);
  var SPEAKER = params.has("speaker");
  var W = 1920, H = 1080;
  var idx = 0, step = 0, chan = null, quiet = false;
  var $ = function (id) { return document.getElementById(id); };

  /* ---------- build lists ---------- */
  slides.forEach(function (sl, i) {
    var n = 0;
    sl.querySelectorAll(".f").forEach(function (el) {
      if (el.dataset.f) { el._f = +el.dataset.f; n = Math.max(n, el._f); }
      else { n += 1; el._f = n; }
    });
    sl.querySelectorAll("[data-dim],[data-out]").forEach(function (el) {
      n = Math.max(n, +(el.dataset.dim || 0), +(el.dataset.out || 0));
    });
    sl._steps = Math.max(n, +(sl.dataset.steps || 0));
    sl._notes = sl.querySelector(".notes");
    if (!sl.id) sl.id = "s" + (i + 1);
    sl.setAttribute("aria-roledescription", "slide");
    sl.setAttribute("aria-label", (i + 1) + " of " + slides.length + ": " + (sl.dataset.title || ""));
  });

  /* ---------- core ---------- */
  function apply(dir) {
    slides.forEach(function (sl, i) {
      sl.classList.toggle("lk-on", i === idx);
      sl.classList.toggle("lk-past", i < idx);
      sl.setAttribute("aria-hidden", i === idx ? "false" : "true");
      if ("inert" in sl) sl.inert = i !== idx;
    });
    var sl = slides[idx];
    sl.dataset.step = step;
    sl.querySelectorAll(".f").forEach(function (el) { el.classList.toggle("lk-show", el._f <= step); });
    sl.querySelectorAll("[data-dim]").forEach(function (el) { el.classList.toggle("lk-dim", step >= +el.dataset.dim); });
    sl.querySelectorAll("[data-out]").forEach(function (el) { el.classList.toggle("lk-out", step >= +el.dataset.out); });
    sl.dispatchEvent(new CustomEvent("lk:step", { detail: { step: step, dir: dir } }));
    document.dispatchEvent(new CustomEvent("lk:change", { detail: { index: idx, step: step, total: slides.length, steps: sl._steps, slide: sl, dir: dir } }));
    var bar = $("lk-bar");
    if (bar) bar.style.width = (slides.length > 1 ? (idx + (sl._steps ? step / (sl._steps + 1) : 0)) / (slides.length - 1) * 100 : 100) + "%";
    if (!SPEAKER) {
      var h = "#" + (idx + 1) + (step ? "." + step : "");
      if (location.hash !== h) history.replaceState(null, "", h);
      document.title = (sl.dataset.title ? sl.dataset.title + " · " : "") + baseTitle;
    }
    renderNotes();
    if (chan && !quiet) chan.postMessage({ type: "go", i: idx, s: step });
  }
  var baseTitle = document.title;

  function go(i, s, dir) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    var max = slides[i]._steps;
    s = s === "end" ? max : Math.max(0, Math.min(max, s || 0));
    var d = dir || (i > idx || (i === idx && s > step) ? 1 : -1);
    idx = i; step = s;
    apply(d);
  }
  function next() {
    startTimer();
    if (step < slides[idx]._steps) go(idx, step + 1, 1);
    else if (idx < slides.length - 1) go(idx + 1, 0, 1);
  }
  function prev() {
    if (step > 0) go(idx, step - 1, -1);
    else if (idx > 0) go(idx - 1, "end", -1);
  }

  /* ---------- scale ---------- */
  function fit() {
    if (SPEAKER) {
      var fr = document.querySelector(".lk-sp-frame");
      if (fr) deck.style.transform = "scale(" + fr.clientWidth / W + ")";
      return;
    }
    var s = Math.min(window.innerWidth / W, window.innerHeight / H);
    deck.style.transform = "scale(" + s + ")";
  }
  window.addEventListener("resize", fit);

  /* ---------- notes ---------- */
  function notesHTML(i) {
    var n = slides[i] && slides[i]._notes;
    return n ? n.innerHTML : "<p><em>No notes for this slide.</em></p>";
  }
  function renderNotes() {
    var sl = slides[idx];
    if ($("lk-notes-body")) {
      $("lk-notes-body").innerHTML = notesHTML(idx);
      $("lk-notes-title").textContent = (idx + 1) + ". " + (sl.dataset.title || "");
      $("lk-notes-meta").textContent = sl._steps ? "Build " + step + " of " + sl._steps : "";
    }
    if (SPEAKER) renderSpeaker();
  }
  function toggle(id, force) {
    var el = $(id); if (!el) return;
    var show = force === undefined ? el.hidden : force;
    el.hidden = !show;
    return show;
  }

  /* ---------- overview ---------- */
  function buildOverview() {
    var ol = $("lk-ov-list"); if (!ol) return;
    ol.innerHTML = "";
    slides.forEach(function (sl, i) {
      var li = document.createElement("li"), b = document.createElement("button");
      b.type = "button";
      b.innerHTML = "<b>" + (i + 1) + "</b><span></span>";
      b.querySelector("span").textContent = sl.dataset.title || "Slide " + (i + 1);
      if (i === idx) b.className = "cur";
      b.addEventListener("click", function () { toggle("lk-overview", false); go(i, 0); });
      li.appendChild(b); ol.appendChild(li);
    });
  }

  /* ---------- toast ---------- */
  var toastT;
  function toast(msg) {
    var t = $("lk-toast"); if (!t) return;
    t.textContent = msg; t.classList.add("on");
    clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove("on"); }, 1800);
  }

  /* ---------- timer ---------- */
  var t0 = 0, tAcc = 0, running = false;
  function startTimer() { if (!running) { running = true; t0 = Date.now(); } }
  function elapsed() { return tAcc + (running ? Date.now() - t0 : 0); }
  function fmt(ms) { var s = Math.floor(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }

  /* ---------- speaker view ---------- */
  function openSpeaker() {
    var u = location.pathname + "?speaker#" + (idx + 1) + (step ? "." + step : "");
    var w = window.open(u, "lk-speaker", "width=1280,height=800");
    if (!w) toast("Allow pop-ups to open the speaker view");
  }
  function setupSpeaker() {
    document.body.classList.add("lk-speaker");
    var sp = document.createElement("div");
    sp.className = "lk-sp";
    sp.innerHTML =
      '<div class="lk-sp-top"><span class="tm" id="sp-tm">0:00</span>' +
      '<button type="button" id="sp-start">Start / pause timer</button><button type="button" id="sp-reset">Reset</button>' +
      '<button type="button" id="sp-prev">&larr; Back</button><button type="button" id="sp-next">Next &rarr;</button>' +
      '<button type="button" id="sp-smaller">A&minus;</button><button type="button" id="sp-bigger">A+</button>' +
      '<span class="clk" id="sp-clk"></span></div>' +
      '<div class="lk-sp-left"><div class="lk-sp-frame"></div>' +
      '<div class="lk-sp-meta"><span><b id="sp-title"></b></span><span class="lk-sp-steps" id="sp-steps"></span><span id="sp-count"></span></div>' +
      '<div class="lk-sp-next"><small>Next slide</small><span id="sp-next-title"></span></div></div>' +
      '<div class="lk-sp-notes"><h3>Speaker notes</h3><div id="sp-notes"></div></div>';
    document.body.insertBefore(sp, document.body.firstChild);
    sp.querySelector(".lk-sp-frame").appendChild(deck);
    $("sp-start").onclick = function () { if (running) { tAcc = elapsed(); running = false; } else startTimer(); };
    $("sp-reset").onclick = function () { tAcc = 0; running = false; $("sp-tm").textContent = "0:00"; };
    $("sp-prev").onclick = prev; $("sp-next").onclick = next;
    var fs = 22;
    $("sp-bigger").onclick = function () { fs = Math.min(40, fs + 2); sp.style.setProperty("--lk-sp-fs", fs + "px"); };
    $("sp-smaller").onclick = function () { fs = Math.max(14, fs - 2); sp.style.setProperty("--lk-sp-fs", fs + "px"); };
    setInterval(function () {
      $("sp-tm").textContent = fmt(elapsed());
      $("sp-clk").textContent = new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    }, 500);
    document.title = "Speaker view · " + baseTitle;
  }
  function renderSpeaker() {
    if (!$("sp-notes")) return;
    var sl = slides[idx], nx = slides[idx + 1];
    $("sp-title").textContent = (idx + 1) + ". " + (sl.dataset.title || "");
    $("sp-count").textContent = (idx + 1) + " / " + slides.length;
    $("sp-notes").innerHTML = notesHTML(idx);
    $("sp-next-title").textContent = step < sl._steps ? "More builds on this slide (" + (sl._steps - step) + " left)" : (nx ? (idx + 2) + ". " + (nx.dataset.title || "") : "End of the lecture");
    var dots = "";
    for (var k = 1; k <= sl._steps; k++) dots += '<i class="' + (k <= step ? "on" : "") + '"></i>';
    $("sp-steps").innerHTML = dots;
  }

  /* ---------- sync between audience and speaker windows ---------- */
  if ("BroadcastChannel" in window) {
    chan = new BroadcastChannel("lk:" + location.pathname);
    chan.onmessage = function (e) {
      var m = e.data || {};
      if (m.type === "go" && (m.i !== idx || m.s !== step)) { quiet = true; go(m.i, m.s); quiet = false; startTimer(); }
      if (m.type === "hello" && !SPEAKER) chan.postMessage({ type: "go", i: idx, s: step });
      if (m.type === "black" && !SPEAKER) $("lk-black").classList.toggle("on");
    };
  }

  /* ---------- input ---------- */
  var numBuf = "";
  document.addEventListener("keydown", function (e) {
    if (e.target.closest && e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (/^[0-9]$/.test(k)) { numBuf += k; toast("Go to slide " + numBuf); return; }
    if (k === "Enter" && numBuf) { go(+numBuf - 1, 0); numBuf = ""; e.preventDefault(); return; }
    numBuf = "";
    if (k === "Escape") { toggle("lk-overview", false); toggle("lk-help", false); $("lk-black") && $("lk-black").classList.remove("on"); return; }
    if (e.shiftKey && (k === "ArrowRight" || k === "ArrowDown")) { go(idx + 1, 0, 1); e.preventDefault(); return; }
    if (e.shiftKey && (k === "ArrowLeft" || k === "ArrowUp")) { go(idx - 1, 0, -1); e.preventDefault(); return; }
    switch (k) {
      case "ArrowRight": case "ArrowDown": case "PageDown": case " ": case "Enter": next(); break;
      case "ArrowLeft": case "ArrowUp": case "PageUp": case "Backspace": prev(); break;
      case "Home": go(0, 0, -1); break;
      case "End": go(slides.length - 1, "end", 1); break;
      case "f": case "F": fullscreen(); break;
      case "n": case "N": if (!SPEAKER) toggle("lk-notes"); break;
      case "s": case "S": if (!SPEAKER) openSpeaker(); break;
      case "o": case "O": if (toggle("lk-overview")) { buildOverview(); var c = document.querySelector(".lk-overview .cur"); c && c.focus(); } break;
      case "b": case "B": case ".":
        if (SPEAKER) { chan && chan.postMessage({ type: "black" }); toast("Black screen toggled on the audience window"); }
        else $("lk-black").classList.toggle("on");
        break;
      case "m": case "M": document.body.classList.toggle("lk-calm"); toast(document.body.classList.contains("lk-calm") ? "Calm motion on" : "Calm motion off"); break;
      case "?": case "h": case "H": toggle("lk-help"); break;
      default: return;
    }
    e.preventDefault();
  });
  function fullscreen() {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen && document.documentElement.requestFullscreen().catch(function () {});
    else document.exitFullscreen && document.exitFullscreen();
  }
  function syncFs() {
    var on = !!document.fullscreenElement;
    document.body.classList.toggle("lk-fs", on);
    var l = $("lk-fs-lbl"); if (l) l.textContent = on ? "Exit full screen" : "Full screen";
    setTimeout(fit, 60);
  }
  document.addEventListener("fullscreenchange", syncFs);
  if ($("lk-fs")) $("lk-fs").addEventListener("click", function (e) { e.currentTarget.blur(); fullscreen(); });
  if ($("lk-sp")) $("lk-sp").addEventListener("click", function (e) { e.currentTarget.blur(); openSpeaker(); });
  if ($("lk-hp")) $("lk-hp").addEventListener("click", function (e) { e.currentTarget.blur(); toggle("lk-help"); });
  deck.addEventListener("click", function (e) {
    if (e.target.closest("a,button,input,select,textarea,label,[data-noclick]")) return;
    next();
  });
  var tx = null;
  deck.addEventListener("touchstart", function (e) { tx = e.touches[0].clientX; }, { passive: true });
  deck.addEventListener("touchend", function (e) {
    if (tx === null) return;
    var dx = e.changedTouches[0].clientX - tx; tx = null;
    if (Math.abs(dx) > 50) { dx < 0 ? next() : prev(); }
  });
  var idleT;
  function wake() { document.body.classList.remove("lk-idle"); clearTimeout(idleT); if (!SPEAKER) idleT = setTimeout(function () { document.body.classList.add("lk-idle"); }, 2200); }
  document.addEventListener("mousemove", wake);
  window.addEventListener("hashchange", function () { var p = parseHash(); if (p) go(p[0], p[1]); });
  function parseHash() {
    var m = /^#(\d+)(?:\.(\d+))?$/.exec(location.hash);
    return m ? [+m[1] - 1, +(m[2] || 0)] : null;
  }

  /* ---------- start ---------- */
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) document.body.classList.add("lk-calm");
  if (SPEAKER) setupSpeaker();
  var p = parseHash();
  if (p) { idx = Math.max(0, Math.min(slides.length - 1, p[0])); step = Math.min(slides[idx]._steps, p[1]); }
  apply(1);
  fit();
  wake();
  if (SPEAKER && chan) chan.postMessage({ type: "hello" });
  if (!SPEAKER && !sessionStorage.getItem("lk-helped")) { sessionStorage.setItem("lk-helped", "1"); setTimeout(function () { toast("Press ? for presenter keys · S for speaker view"); }, 900); }

  window.LK = { go: go, next: next, prev: prev, slides: slides, toast: toast,
    get index() { return idx; }, get step() { return step; } };
})();
