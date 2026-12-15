/* WEEK 7 LECTURE: drives the live launch pad camera.
   One scene (from the Week 7 module) follows the whole lecture: the pad wakes up, dawn arrives
   slide by slide, and the last click of the last slide launches. */
(function () {
  "use strict";
  var deck = document.getElementById("deck");
  var cam = deck.querySelector(".padcam");
  var scene = cam && cam.querySelector(".w7scene");
  if (!scene) return;
  var clockEl = document.getElementById("pc-clock"), lawn = scene.querySelector(".clock-t");
  var cap = document.getElementById("pc-cap"), count = document.getElementById("pc-count");
  scene.classList.add("css-smoke");

  /* per slide: camera shape, countdown stage (0 to 10), how far dawn has come (0 to 1).
     build: the stage also rises by one with each build on that slide. */
  var PLAN = [
    { cam: "full",  st: 0,  dawn: 0,   build: 1 },
    { cam: "pip",   st: 1,  dawn: .04 },
    { cam: "right", st: 1,  dawn: .08, build: 6 },
    { cam: "pip",   st: 7,  dawn: .15 },
    { cam: "pip",   st: 7,  dawn: .21 },
    { cam: "pip",   st: 7,  dawn: .27 },
    { cam: "pip",   st: 7,  dawn: .33 },
    { cam: "pip",   st: 7,  dawn: .40 },
    { cam: "pip",   st: 7,  dawn: .47 },
    { cam: "pip",   st: 8,  dawn: .55 },
    { cam: "pip",   st: 8,  dawn: .62 },
    { cam: "pip",   st: 8,  dawn: .69 },
    { cam: "pip",   st: 9,  dawn: .77 },
    { cam: "pip",   st: 10, dawn: .88 },
    { cam: "pip",   st: 10, dawn: 1 }
  ];
  /* the launch: [seconds after the click, scene classes to add, caption] */
  var LAUNCH = [
    [0,    "count sparking", "All stations are go"],
    [2,    "ignite",         "Main engine start"],
    [5,    "liftoff",        "Liftoff"],
    [7.5,  "ascent",         "The lesson has cleared the tower"],
    [13.5, "high",           "AI gave the lift"],
    [16,   "sep",            "Booster separation"],
    [20.5, "meco",           "Main engine cutoff"],
    [23,   "orbit",          "Orbit. You are flying it."]
  ];
  var LCLS = ["count", "sparking", "ignite", "liftoff", "ascent", "high", "sep", "meco", "orbit", "settled"];
  var timers = [], tick = null, launching = false, last = -1, freshT = null;

  function calm() { return document.body.classList.contains("lk-calm"); }
  function hold() {
    scene.classList.add("still");
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (!calm()) scene.classList.remove("still"); }); });
  }
  function setStage(n) { for (var i = 1; i <= 10; i++) scene.classList.toggle("st" + i, i <= n); }
  function setClock(t) { clockEl.textContent = t; if (lawn) lawn.textContent = t; if (count) count.textContent = t; }
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function stopLaunch() {
    timers.forEach(clearTimeout); timers = []; clearInterval(tick); tick = null;
    if (launching) { hold(); LCLS.forEach(function (c) { scene.classList.remove(c); }); launching = false; }
    deck.removeAttribute("data-fin"); cap.textContent = "";
  }
  function startLaunch() {
    if (launching) return;
    launching = true;
    deck.dataset.cam = "launch";
    if (calm()) {
      scene.classList.add("still");
      LCLS.forEach(function (c) { if (c !== "count" && c !== "sparking") scene.classList.add(c); });
      setClock("T+00:08:30"); deck.dataset.fin = "1";
      return;
    }
    scene.classList.remove("still");
    var t0 = Date.now();
    LAUNCH.forEach(function (s) {
      timers.push(setTimeout(function () {
        s[1].split(" ").forEach(function (c) { scene.classList.add(c); });
        cap.textContent = s[2];
      }, s[0] * 1000));
    });
    timers.push(setTimeout(function () { scene.classList.add("settled"); deck.dataset.fin = "1"; }, 31000));
    function tk() {
      var s = Math.floor((Date.now() - t0) / 1000) - 5;
      setClock((s < 0 ? "T-" : "T+") + "00:00:" + two(Math.min(59, Math.abs(s))));
    }
    tk(); tick = setInterval(tk, 250);
  }

  document.addEventListener("lk:change", function (e) {
    var d = e.detail, i = d.index, p = PLAN[Math.min(i, PLAN.length - 1)];
    var isLast = i === d.total - 1;
    var fire = isLast && d.steps > 0 && d.step === d.steps;
    var jump = last < 0 || Math.abs(i - last) > 1;
    if (fire) {
      if (jump) { hold(); setStage(10); scene.style.setProperty("--dawn", 1); }
      last = i; startLaunch(); return;
    }
    stopLaunch();
    if (jump || calm()) hold();
    var st = p.st + (p.build ? Math.min(d.step, p.build) : 0);
    setStage(st);
    scene.style.setProperty("--dawn", p.dawn);
    deck.dataset.cam = p.cam;
    deck.dataset.lit = i === 0 && d.step >= 1 ? "1" : "0";
    setClock("T-00:" + (isLast ? "00:10" : two(d.total - 1 - i) + ":00"));
    /* the crew van drives up once, when Week 3 comes online on slide 3 */
    if (i === 2 && d.step === 3 && d.dir > 0 && !jump && !calm()) {
      scene.classList.add("fresh4"); clearTimeout(freshT);
      freshT = setTimeout(function () { scene.classList.remove("fresh4"); }, 22000);
    } else if (i !== 2 || d.step < 3) { clearTimeout(freshT); scene.classList.remove("fresh4"); }
    last = i;
  });
})();
