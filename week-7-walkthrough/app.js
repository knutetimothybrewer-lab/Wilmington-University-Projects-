/* ===== Go for Launch: the pad camera, the flight checks and the launch ===== */
(function(){
  "use strict";
  var D = window.W7, M = window.Mission, C = window.WALK;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var scene = $(".w7scene"), view = $("#cam-view"), NS = "http://www.w3.org/2000/svg";
  var LCLS = ["count", "sparking", "ignite", "liftoff", "ascent", "high", "sep", "meco", "orbit", "settled"];
  var launchIdx = M.slides.indexOf($("#launch-card").closest(".slide"));

  /* ---------- the pad camera ---------- */
  function unstill(){ requestAnimationFrame(function(){ requestAnimationFrame(function(){ if(!M.calm()) scene.classList.remove("still"); }); }); }
  function setStage(n, instant){
    if(instant || M.calm()) scene.classList.add("still");
    for(var i=1;i<=10;i++) scene.classList.toggle("st"+i, i<=n);
    scene.style.setProperty("--dawn", D.dawn[n]);
    if(instant) unstill();
  }
  function setOrbit(on){
    scene.classList.add("still");
    LCLS.forEach(function(c){ scene.classList.toggle(c, on); });
    unstill();
  }
  var loopEl = $("#loop"), loopBox = $(".loopbox");
  function loop(t){ loopEl.textContent = t; loopBox.classList.remove("pop"); void loopBox.offsetWidth; loopBox.classList.add("pop"); }

  var clockB = $("#mclock b"), clockS = $("#mclock small"), clockBox = $("#mclock"), lawn = $(".clock-t", scene);
  function two(n){ return ("0"+n).slice(-2); }
  function setClock(txt, sub, tick){
    clockB.textContent = txt; lawn.textContent = txt; if(sub!==undefined) clockS.textContent = sub;
    if(tick){ clockBox.classList.remove("tick"); void clockBox.offsetWidth; clockBox.classList.add("tick"); }
  }
  function restClock(tick){
    var n = M.count(), left = M.total - n;
    clockBox.classList.toggle("goall", left===0);
    if(M.gateOpen("launch")) setClock("ON ORBIT", "Mission WU-7 complete", tick);
    else if(left===0) setClock("T-00:00:10", "Go for launch", tick);
    else setClock("T-00:" + two(left) + ":00", "Holding · " + left + (left===1 ? " check" : " checks") + " to go", tick);
    var h = $("#board-n"); if(h) h.textContent = n + " / " + M.total + " GO";
  }

  var launched = M.gateOpen("launch");
  setStage(M.count(), true);
  if(launched) setOrbit(true);
  restClock(false);
  loopEl.textContent = launched ? "Wildcat is on orbit. Mission WU-7 is a success." : (M.count()===M.total ? D.loop.ready : (M.count() ? "Welcome back, Flight Director. " + (M.total - M.count()) + " to go." : D.loop.start));

  document.addEventListener("mission:stamp", function(e){
    var n = e.detail.n;
    setStage(n, false);
    scene.classList.add("fresh" + n); setTimeout(function(){ scene.classList.remove("fresh" + n); }, 22000);
    loop(D.loop[e.detail.id] || "GO.");
    restClock(true);
    if(n===M.total){ setTimeout(function(){ if(!L.on && !M.gateOpen("launch")) loop(D.loop.ready); }, 5200); M.confetti(); }
  });
  document.addEventListener("mission:calm", function(e){
    if(e.detail.on) scene.classList.add("still"); else scene.classList.remove("still");
  });
  if(M.calm()) scene.classList.add("still");

  /* ---------- the tour: what each part of the mission stands for ---------- */
  var ring = document.createElementNS(NS, "g"); ring.setAttribute("class", "tourring"); ring.style.display = "none";
  ring.innerHTML = '<circle r="46"/><circle class="r2" r="46"/>';
  scene.appendChild(ring);
  var tabs = $(".tour-tabs"), panel = $("#tour-panel"), seenTour = {};
  D.tour.forEach(function(t, i){
    var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "tab"); b.setAttribute("aria-selected", "false"); b.setAttribute("aria-controls", "tour-panel"); b.textContent = t[0];
    b.addEventListener("click", function(){
      $$("button", tabs).forEach(function(x){ x.setAttribute("aria-selected", x===b ? "true" : "false"); });
      seenTour[i] = 1; b.classList.add("seen");
      panel.innerHTML = "<h3>" + M.esc(t[0]) + "</h3><p>" + t[1] + "</p>";
      ring.style.display = ""; ring.setAttribute("transform", "translate(" + t[2] + "," + t[3] + ")");
      var k = Object.keys(seenTour).length;
      $("#tour-score").textContent = k===D.tour.length ? "All six found. You know your vehicle, Flight Director. Press Next to start the first flight check." : k + " of " + D.tour.length + " found on the pad camera.";
    });
    tabs.appendChild(b);
  });

  /* ---------- 1. preflight inspection ---------- */
  var gen = $("#gen-draft"), script = $("#script"), notes = {}, need = Object.keys(D.lines).filter(function(k){ return D.lines[k][0]; }).length;
  function tagLine(l){
    var d = D.lines[l.dataset.l];
    l.classList.add(d[0] ? "noted" : "fine");
    if(!$(".tagx", l)){ var t = document.createElement("span"); t.className = "tagx"; t.textContent = d[0] ? "NO-GO" : "GO"; l.appendChild(t); }
  }
  function showScript(instant){
    script.hidden = false; $("#note-msg").hidden = false;
    $$(".line", script).forEach(function(l, i){ l.style.animationDelay = instant || M.calm() ? "0s" : (i*0.55) + "s"; if(instant) l.style.animation = "none"; });
    gen.textContent = "Draft generated"; gen.disabled = true;
  }
  gen.addEventListener("click", function(){ showScript(false); });
  $$(".line", script).forEach(function(l){
    l.addEventListener("click", function(){
      var d = D.lines[l.dataset.l];
      tagLine(l);
      if(d[0]) notes[l.dataset.l] = 1; else { l.classList.remove("shake"); void l.offsetWidth; l.classList.add("shake"); }
      var n = Object.keys(notes).length;
      $("#note-msg").innerHTML = '<p style="margin:0">' + d[1] + '</p>';
      $("#note-score").textContent = n + " of " + need + " NO-GO lines found." + (n===need ? " That's the job: AI drafted, you inspected and ordered the fixes." : "");
      if(n===need) M.flag("notes");
    });
  });
  if(M.done("draft")){ showScript(true); $$(".line", script).forEach(tagLine); $("#note-msg").innerHTML = '<p style="margin:0">Inspection complete: three lines were NO-GO and you ordered the fixes.</p>'; }

  /* ---------- 2. payload bay ---------- */
  var bay = $("#bay"), cells = $(".cells", bay);
  for(var c=0;c<8;c++) cells.appendChild(document.createElement("i"));
  function fillBay(n){
    $$("i", cells).forEach(function(el, i){ el.classList.toggle("on", i<n); });
    $("#bay-n").textContent = n + " / 8"; bay.classList.toggle("full", n>=8);
    bay.setAttribute("aria-label", "Payload bay: " + n + " of 8 items loaded");
  }
  document.addEventListener("deck:sort", function(e){
    if(e.detail.el.id!=="sort-pack") return;
    fillBay($$('.bin[data-bin="in"] .chip.right', e.detail.el).length);
  });
  if(M.done("pack")) fillBay(8);

  /* ---------- 6. message home ---------- */
  var seen = {};
  $$("#adv .flip").forEach(function(f, i){
    f.addEventListener("click", function(){ seen[i] = 1; if(Object.keys(seen).length===4){ $("#mcq-letter").hidden = false; M.flag("adv"); } });
  });
  if(M.done("speech")) $("#mcq-letter").hidden = false;

  /* ---------- 9. the review board reports ---------- */
  function showReviews(){
    var box = $("#reviews"); if(!box || !box.hidden) return;
    box.hidden = false;
    box.innerHTML = D.reviews.map(function(r, i){ return '<div class="review" style="animation-delay:' + (i*0.35) + 's"><span class="gotag">GO</span><b>' + M.esc(r[0]) + '</b><p>"' + M.esc(r[1]) + '"</p></div>'; }).join("");
  }
  document.addEventListener("deck:sort", function(e){ if(e.detail.el.id==="sort-rubric" && e.detail.ok===e.detail.all) showReviews(); });
  if(M.done("critics")) showReviews();

  /* ---------- 10. the final poll ---------- */
  var poll = $("#poll");
  poll.innerHTML = [1,2,3,4,5,6].map(function(n){ return '<span><i></i>STN ' + n + '</span>'; }).join("");
  function paintPoll(saved){
    var n = 0; $$("span", poll).forEach(function(s, i){ var on = !!saved[i] || M.done("quiz"); s.classList.toggle("on", on); if(on) n++; });
    poll.setAttribute("aria-label", "Stations reporting GO: " + n + " of 6");
  }
  document.addEventListener("mission:quiz", function(e){ paintPoll(e.detail.saved); });
  paintPoll(M.store.get("quiz:quiz", {}));

  /* ---------- certificate patch ---------- */
  var pc = document.createElement("canvas"); pc.width = pc.height = 224;
  $(".cert-patch").appendChild(pc);
  function paintPatch(){ var x = pc.getContext("2d"); x.clearRect(0, 0, 224, 224); M.drawPatch(x, 112, 112, 108); }
  paintPatch();
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(paintPatch);

  /* ---------- live smoke and fire for the launch (drawn on a canvas over the scene) ---------- */
  var fx = (function(){
    var cv = $("#fx"), ctx = cv.getContext("2d"), parts = [], raf = 0, on = false, last = 0, worldY = null, w = 0, h = 0;
    var mode = {steam:false, trail:false};
    function sprite(c0, c1){ var s = document.createElement("canvas"); s.width = s.height = 128; var c = s.getContext("2d"), g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, c0); g.addColorStop(.55, c1); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return s; }
    var puff = sprite("rgba(255,255,255,.95)", "rgba(236,240,246,.6)"), warm = sprite("rgba(255,250,224,.95)", "rgba(255,205,120,.42)");
    function size(){ var r = view.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); w = r.width; h = r.height; cv.width = Math.round(w*d); cv.height = Math.round(h*d); ctx.setTransform(d, 0, 0, d, 0, 0); }
    function pos(sel){ var e = $(sel, scene).getBoundingClientRect(), v = view.getBoundingClientRect(); return [e.left + e.width/2 - v.left, e.top + e.height/2 - v.top]; }
    function frame(t){
      if(!on) return;
      var dt = Math.min(.05, (t - last)/1000 || .016); last = t;
      var m = scene.getScreenCTM(), k = m ? m.a : 1, wp = pos(".mlp");
      var dy = worldY===null ? 0 : wp[1] - worldY; worldY = wp[1];
      var i, p, R = Math.random;
      if(mode.steam && parts.length < 700) for(i=0;i<5;i++){ var sd = R()<.5 ? -1 : 1; parts.push({x:wp[0] + sd*R()*70*k, y:wp[1] + (20 + R()*40)*k, vx:sd*(70 + R()*300)*k, vy:-(8 + R()*70)*k, r:(12 + R()*10)*k, gr:(34 + R()*60)*k, t:0, life:3 + R()*2.6, a:.6}); }
      if(mode.trail && parts.length < 760) [".noz.nl", ".noz.nr"].forEach(function(sel){ var q = pos(sel); for(var j=0;j<3;j++) parts.push({x:q[0] + (R()-.5)*12*k, y:q[1] + R()*40*k, vx:(R()-.5)*50*k, vy:(150 + R()*190)*k, r:(11 + R()*6)*k, gr:(40 + R()*50)*k, t:0, life:2.4 + R()*1.8, a:.7, warm:1}); });
      ctx.clearRect(0, 0, w, h);
      for(i=parts.length-1;i>=0;i--){
        p = parts[i]; p.t += dt;
        if(p.t > p.life || p.y - p.r > h + 60){ parts.splice(i, 1); continue; }
        p.x += p.vx*dt; p.y += p.vy*dt + dy; p.vx *= (1 - 1.1*dt); p.vy *= (1 - 1.7*dt); p.r += p.gr*dt;
        ctx.globalAlpha = Math.max(0, p.a * Math.pow(1 - p.t/p.life, 1.25) * Math.min(1, p.t*7));
        ctx.drawImage(p.warm && p.t < .45 ? warm : puff, p.x - p.r, p.y - p.r, p.r*2, p.r*2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }
    return {
      start:function(){ size(); parts = []; worldY = null; on = true; last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); },
      stop:function(){ on = false; mode.steam = mode.trail = false; cancelAnimationFrame(raf); parts = []; ctx.clearRect(0, 0, w, h); },
      mode:mode, resize:function(){ if(on) size(); }
    };
  })();
  window.addEventListener("resize", fx.resize);

  /* ---------- the launch ---------- */
  var card = $("#launch-card"), orbitCard = $("#orbit-card"), capbar = $("#capbar"), capline = $("#capline"), countnum = $("#countnum"), skip = $("#launch-skip");
  var L = {on:false, timers:[], tick:0, t0:0};
  function at(sec, fn){ L.timers.push(setTimeout(fn, sec*1000)); }
  function clearTimers(){ L.timers.forEach(clearTimeout); L.timers = []; clearInterval(L.tick); }
  function cap(t){ capline.textContent = t; }
  function showNum(txt, word){ countnum.textContent = txt; countnum.classList.toggle("word", !!word); countnum.classList.remove("beat"); void countnum.offsetWidth; countnum.classList.add("beat"); }
  function orbitWords(){ var nm = M.name(); $("#orbit-name").textContent = nm ? "Flight Director " + nm : "Flight Director"; }
  function finish(quiet){
    clearTimers(); L.on = false; fx.stop();
    document.body.classList.remove("launching");
    setOrbit(true);
    skip.hidden = true; capbar.hidden = true; countnum.textContent = ""; card.hidden = true;
    orbitWords(); orbitCard.hidden = false;
    var first = !M.gateOpen("launch");
    M.openGate("launch"); launched = true;
    restClock(true);
    loop("Wildcat is on orbit. Mission WU-7 is a success.");
    if(first && !quiet) M.confetti();
    if(!quiet){ var b = $("#orbit-next"); if(b) b.focus({preventScroll:true}); }
  }
  function startLaunch(){
    if(L.on) return;
    if(M.calm()){ finish(false); cap(""); return; }
    L.on = true; L.t0 = Date.now();
    document.body.classList.add("launching");
    card.hidden = true; orbitCard.hidden = true; skip.hidden = false; capbar.hidden = false;
    scene.classList.remove("still");
    fx.start();
    D.launch.forEach(function(step){
      at(step[0], function(){
        if(step[1]) scene.classList.add(step[1]);
        var line = step[2];
        if(step[1]==="orbit" && M.name()) line = line.replace("Flight Director.", "Flight Director " + M.name() + ".");
        cap(line);
        if(step[1]==="ignite") fx.mode.steam = true;
        if(step[1]==="liftoff"){ fx.mode.trail = true; showNum("LIFTOFF", true); }
        if(step[1]==="ascent") at(1.6, function(){ fx.mode.steam = false; });
        if(step[1]==="sep") fx.mode.trail = false;
      });
    });
    for(var s=0;s<10;s++) (function(s){ at(s, function(){ showNum(String(10 - s)); }); })(s);
    at(13, function(){ countnum.textContent = ""; });
    L.tick = setInterval(function(){
      var el = (Date.now() - L.t0)/1000, d = Math.floor(Math.abs(el - 10));
      setClock((el < 10 ? "T-" : "T+") + "00:" + two(Math.floor(d/60)) + ":" + two(el < 10 ? Math.ceil(10 - el) % 60 : d % 60), el < 10 ? "Final count" : "Mission elapsed time");
    }, 200);
    at(D.launchEnd, function(){ scene.classList.add("settled"); finish(false); });
  }
  $("#launch-btn").addEventListener("click", startLaunch);
  skip.addEventListener("click", function(){ finish(false); });
  $("#orbit-next").addEventListener("click", function(){ M.next(); });
  $("#launch-again").addEventListener("click", function(){
    orbitCard.hidden = true;
    setOrbit(false); setStage(M.total, true);
    setTimeout(startLaunch, 500);
  });
  function paintLaunchPage(){
    if(L.on) return;
    var ready = M.count()===M.total;
    card.hidden = launched || !ready; orbitCard.hidden = !launched;
    if(launched) orbitWords();
  }
  document.addEventListener("deck:slide", function(e){
    if(L.on && e.detail.index!==launchIdx) finish(true);
    ring.style.display = "none";
    $$("button", tabs).forEach(function(x){ x.setAttribute("aria-selected", "false"); });
    if(e.detail.index===launchIdx) paintLaunchPage();
  });
  document.addEventListener("mission:name", orbitWords);
  paintLaunchPage();
})();
