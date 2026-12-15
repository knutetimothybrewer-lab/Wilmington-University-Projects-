/* WEEK 4 LECTURE: script-driven builds */
(function () {
  "use strict";
  var X = window.LKX, $ = function (id) { return document.getElementById(id); };
  var calm = function () { return document.body.classList.contains("lk-calm"); };

  /* 2. seats: 25 seats, 4 light up */
  var seats = $("seats");
  if (seats) {
    var ic = '<svg viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.5"/><path d="M3 22c0-5 4-8.5 9-8.5s9 3.5 9 8.5z"/></svg>';
    var lit = [3, 9, 16, 22];
    for (var i = 0; i < 25; i++) { var d = document.createElement("div"); d.className = "seat"; d.innerHTML = ic; seats.appendChild(d); }
    X.onStep("s-seats", function (st) {
      seats.querySelectorAll(".seat").forEach(function (s, k) { var on = st >= 1 && lit.indexOf(k) >= 0; s.style.transitionDelay = on ? (lit.indexOf(k) * .2) + "s" : "0s"; s.classList.toggle("on", on); });
    });
  }

  /* 3. race */
  X.onStep("s-race", function (st) {
    $("car1").style.transform = st >= 1 ? "translateX(1020px)" : "";
    $("finM").style.transform = st >= 2 ? "translateX(-420px)" : "";
    $("car2").style.transform = st >= 2 ? "translateX(590px)" : "";
    $("car3").style.transform = st >= 3 ? "translateX(1020px)" : "";
    for (var k = 1; k <= 3; k++) $("rn" + k).style.opacity = st >= k ? 1 : 0;
  });

  /* 6. quiet modification needle */
  X.onStep("s-quiet", function (st) {
    $("needle").style.left = st >= 1 ? "82%" : "15%";
    $("q-f").classList.toggle("hot", st >= 2); $("q-t").classList.toggle("hot", st >= 2);
    if (st >= 2) $("needle").style.left = "18%";
  });

  /* 7. tune-up */
  X.onStep("s-tune", function (st) {
    var t = $("tune");
    for (var k = 1; k <= 5; k++) t.classList.toggle("c" + k, st >= k);
    document.querySelectorAll("#s-tune .fx").forEach(function (f) { f.classList.toggle("on", st >= +f.dataset.k); });
    $("rl").textContent = st >= 5 ? "Reading level: about grade 6" : "Reading level: about grade 11";
  });

  /* 13. fuel mix: 24 chips, 5 about women; 10 stories out, 1 about a woman (illustrative) */
  var tank = $("tank");
  if (tank) {
    var h = "";
    for (var j = 0; j < 24; j++) h += '<i class="' + ([2, 9, 13, 18, 22].indexOf(j) >= 0 ? "cs" : "ch") + '"></i>';
    tank.insertAdjacentHTML("afterbegin", h);
    var outs = $("outs"), timers = [];
    X.onStep("s-fuel", function (st) {
      timers.forEach(clearTimeout); timers = []; outs.innerHTML = "";
      if (st < 1) return;
      for (var n = 0; n < 10; n++) (function (n) {
        timers.push(setTimeout(function () {
          var sp = document.createElement("span"), she = n === 6;
          sp.className = she ? "cs" : "ch"; sp.textContent = "Story " + (n + 1) + ": the engineer… " + (she ? "she" : "he");
          outs.appendChild(sp);
        }, calm() ? 0 : 150 * n));
      })(n);
    });
  }
})();
