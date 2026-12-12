/* ===== Week 5 interactive stops: The Swole Academy ===== */
(function(){
  "use strict";
  var D = window.W5, Wk = window.Walk, F = window.Figures;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var calm = Wk.calm;
  var activeSlide = function(){ return $(".slide.active"); };

  /* ---------- the detector arch (shared by the title and Stop 4) ---------- */
  function scan(arch, score, done){
    var disp = $(".disp b", arch);
    arch.classList.remove("alarm", "clear");
    if(calm()){ disp.textContent = score + "%"; arch.classList.add(score >= 50 ? "alarm" : "clear"); if(done) done(); return; }
    arch.classList.remove("scanning"); void arch.offsetWidth; arch.classList.add("scanning");
    var t0 = performance.now(), dur = 1900;
    (function tick(t){
      var k = Math.min(1, (t - t0) / dur), v = Math.round((k < .8 ? Math.random()*100 : score));
      disp.textContent = (k >= 1 ? score : v) + "%";
      if(k < 1) requestAnimationFrame(tick);
      else { arch.classList.remove("scanning"); arch.classList.add(score >= 50 ? "alarm" : "clear"); if(done) done(); }
    })(t0);
  }


  /* ---------- sunlit warehouse backdrop: windows, light beams, trusses, rig, plates, chalk dust ---------- */
  (function(){
    var plates = function(x, cols){ var h = ''; cols.forEach(function(c, i){ h += '<rect x="'+(x+i*4)+'" y="'+(842-i*20)+'" width="'+(120-i*8)+'" height="18" rx="7" fill="'+c+'" stroke="rgba(0,0,0,.35)" stroke-width="2"/>'; }); return h; };
    var kb = function(x, c){ return '<path d="M'+(x-12)+' 826 Q'+(x-12)+' 806 '+x+' 806 Q'+(x+12)+' 806 '+(x+12)+' 826" fill="none" stroke="'+c+'" stroke-width="8"/><circle cx="'+x+'" cy="846" r="22" fill="'+c+'"/>'; };
    var win = function(x){ var h = '<rect x="'+x+'" y="60" width="220" height="330" rx="10" fill="url(#sky)" stroke="#4a4038" stroke-width="10"/>';
      for(var i = 1; i < 4; i++) h += '<line x1="'+(x+i*55)+'" y1="60" x2="'+(x+i*55)+'" y2="390" stroke="#4a4038" stroke-width="6"/>';
      for(var j = 1; j < 5; j++) h += '<line x1="'+x+'" y1="'+(60+j*66)+'" x2="'+(x+220)+'" y2="'+(60+j*66)+'" stroke="#4a4038" stroke-width="6"/>';
      return h; };
    var truss = ''; for(var t = 0; t < 1600; t += 80) truss += '<path d="M'+t+' 30 L'+(t+40)+' 6 L'+(t+80)+' 30" fill="none" stroke="#3d3f45" stroke-width="5"/>';
    var bricks = ''; for(var r = 0; r < 24; r++) bricks += '<line x1="0" x2="1600" y1="'+(r*34)+'" y2="'+(r*34)+'" stroke="rgba(120,60,20,.13)" stroke-width="2"/>';
    var svg = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'
      + '<defs><linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f1cf98"/><stop offset="1" stop-color="#d79a5c"/></linearGradient>'
      + '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff7d6"/><stop offset="1" stop-color="#ffe2a0"/></linearGradient>'
      + '<linearGradient id="ray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6cf" stop-opacity=".75"/><stop offset="1" stop-color="#fff6cf" stop-opacity="0"/></linearGradient></defs>'
      + '<rect width="1600" height="900" fill="url(#wall)"/>' + bricks
      + win(150) + win(690) + win(1230)
      + '<g class="beam-ray"><polygon points="150,390 370,390 760,900 420,900" fill="url(#ray)"/><polygon points="690,390 910,390 1300,900 960,900" fill="url(#ray)"/><polygon points="1230,390 1450,390 1600,700 1600,900 1500,900" fill="url(#ray)"/></g>'
      + '<rect x="0" y="0" width="1600" height="36" fill="#2f3136"/>' + truss + '<rect x="0" y="30" width="1600" height="10" fill="#2f3136"/>'
      + '<rect x="40" y="200" width="22" height="600" fill="#c8372a"/><rect x="330" y="200" width="22" height="600" fill="#c8372a"/><rect x="30" y="190" width="332" height="22" rx="4" fill="#a82c22"/>'
      + '<g class="ring"><line x1="140" y1="212" x2="140" y2="420" stroke="#e8dcc4" stroke-width="5"/><circle cx="140" cy="440" r="20" fill="none" stroke="#2b2d33" stroke-width="7"/></g>'
      + '<g class="ring" style="animation-delay:-1.4s"><line x1="220" y1="212" x2="220" y2="420" stroke="#e8dcc4" stroke-width="5"/><circle cx="220" cy="440" r="20" fill="none" stroke="#2b2d33" stroke-width="7"/></g>'
      + '<g class="rope"><rect x="1490" y="40" width="12" height="640" rx="6" fill="#b48d55"/><path d="M1490 60 L1502 80 M1490 120 L1502 140 M1490 180 L1502 200 M1490 240 L1502 260 M1490 300 L1502 320 M1490 360 L1502 380 M1490 420 L1502 440 M1490 480 L1502 500 M1490 540 L1502 560 M1490 600 L1502 620" stroke="#8a6a3a" stroke-width="3"/></g>'
      + '<rect x="0" y="790" width="1600" height="110" fill="#3a3330"/><path d="M0 790 H1600" stroke="#57504a" stroke-width="5"/>'
      + plates(70, ["#3a9a4a","#e6b422","#2f6fd6","#c8372a"]) + plates(1340, ["#c8372a","#2f6fd6","#e6b422","#3a9a4a","#c8372a"])
      + kb(420, "#2b2d33") + kb(480, "#c8372a") + kb(1180, "#2f6fd6") + kb(1240, "#2b2d33")
      + '<rect x="250" y="770" width="120" height="90" rx="4" fill="#b98a55" stroke="#6b4a2a" stroke-width="4"/><rect x="1060" y="790" width="100" height="70" rx="4" fill="#b98a55" stroke="#6b4a2a" stroke-width="4"/>'
      + '</svg>';
    var w = document.createElement("div"); w.className = "warehouse"; w.setAttribute("aria-hidden", "true"); w.innerHTML = svg;
    for(var d = 0; d < 18; d++){
      var p = document.createElement("span"); p.className = "dust";
      p.style.left = (Math.random()*100)+"%"; p.style.top = (30 + Math.random()*65)+"%";
      p.style.setProperty("--d", (6 + Math.random()*8)+"s"); p.style.setProperty("--dl", (-Math.random()*10)+"s"); p.style.setProperty("--dx", (Math.random()*80-40)+"px");
      w.appendChild(p);
    }
    document.body.insertBefore(w, document.body.firstChild);
  })();

  /* ---------- title: presser, curler, and a line of lifters walking through the scanner ---------- */
  var stage = $("#gym-stage"), tArch = $("#title-arch"), titleTimer = null;
  if(stage && F){
    // cheering crowd behind the platform
    var crowd = document.createElement("div"); crowd.className = "crowd"; stage.insertBefore(crowd, stage.firstChild);
    for(var ci = 0; ci < 11; ci++){
      var cf = F.make({look:ci, parent:crowd, pose:ci % 3 ? "cheer" : "wave", left:(ci*9)+"%", buff:ci % 2 === 0, flip:ci > 5});
      cf.style.animationDelay = (ci*0.13)+"s";
    }
    var big = F.make({look:0, parent:stage, pose:"carry", left:"2%", buff:true, beard:true}); big.classList.add("big", "press");
    // box jumper on a plyo box
    var box = document.createElement("div"); box.className = "plyo"; box.style.left = "21%"; stage.appendChild(box);
    var jumper = F.make({look:1, parent:stage, pose:"cheer", left:"calc(21% - 4px)", buff:true}); jumper.classList.add("jumper"); jumper.style.bottom = "58px";
    // rope climber
    var rope = document.createElement("div"); rope.className = "ropeline"; rope.style.left = "37%"; stage.appendChild(rope);
    var climber = F.make({look:4, parent:stage, pose:"think", left:"calc(37% - 44px)", buff:true}); climber.classList.add("climber");
    // kettlebell swinger
    var kbf = F.make({look:2, parent:stage, pose:"work", left:"45%", buff:true, flip:true});
    kbf.insertAdjacentHTML("beforeend", '<svg class="kbell" viewBox="0 0 40 44" aria-hidden="true"><path d="M12 14 Q12 3 20 3 Q28 3 28 14" fill="none" stroke="#2b2d33" stroke-width="5"/><circle cx="20" cy="27" r="15" fill="#2b2d33"/><circle cx="15" cy="22" r="4" fill="rgba(255,255,255,.25)"/></svg>');
    function chalkBurst(parent, x, y){
      if(calm()) return;
      for(var i = 0; i < 9; i++){
        var c = document.createElement("span"); c.className = "chalk";
        c.style.left = x+"px"; c.style.top = y+"px";
        c.style.setProperty("--dx", (Math.random()*90-45)+"px"); c.style.setProperty("--dy", (-Math.random()*60-10)+"px");
        c.style.animationDelay = (i*0.03)+"s";
        parent.appendChild(c);
        setTimeout((function(n){ return function(){ if(n.parentNode) n.parentNode.removeChild(n); }; })(c), 1400);
      }
    }
    setInterval(function(){
      if(!activeSlide() || !activeSlide().classList.contains("gymtitle")) return;
      chalkBurst(stage, big.offsetLeft + big.offsetWidth/2, stage.clientHeight - 30);
      setTimeout(function(){ chalkBurst(stage, jumper.offsetLeft + jumper.offsetWidth/2, stage.clientHeight - 64); }, 650);
    }, 1600);
    var walkers = 0;
    var parade = function(){
      if(!activeSlide() || !activeSlide().classList.contains("gymtitle") || calm()){ titleTimer = setTimeout(parade, 1500); return; }
      var W = stage.clientWidth, archX = tArch.offsetLeft + tArch.offsetWidth/2 - 48;
      var w = F.make({look:(walkers++)+1, parent:stage, pose:"walk", buff:true}); w.style.zIndex = 3;
      var a = w.animate([{left:(W*0.52)+"px"}, {left:archX+"px"}], {duration:1800, fill:"forwards"});
      a.onfinish = function(){
        F.pose(w, "idle");
        var sc = [97, 3, 88, 12, 76][walkers % 5];
        scan(tArch, sc, function(){
          F.pose(w, sc >= 50 ? "think" : "cheer");
          if(sc >= 50) F.say(stage, w, ["I'm natural, bro!", "It's just protein!", "Run it again!"][walkers % 3], 1800);
          setTimeout(function(){
            F.pose(w, "walk");
            var b = w.animate([{left:archX+"px"}, {left:(W+40)+"px"}], {duration:1500, fill:"forwards"});
            b.onfinish = function(){ if(w.parentNode) w.parentNode.removeChild(w); titleTimer = setTimeout(parade, 400); };
          }, 1700);
        });
      };
    };
    titleTimer = setTimeout(parade, 1200);
  }

  /* ---------- 1. grading: highlight the evidence as each row is checked ---------- */
  document.addEventListener("deck:mcq", function(e){
    var q = e.detail.q, m = {"mcq-g1":"m1", "mcq-g2":"m2", "mcq-g3":"m3"}[q.id];
    if(m && q.dataset.done==="1"){ var mk = $(".essay ." + m); if(mk) mk.classList.add("on"); }
  });
  if(Wk.done("grade")) $$(".essay mark").forEach(function(m){ m.classList.add("on"); });

  /* ---------- 3. study buddy ---------- */
  var tries = 0;
  $$(".set").forEach(function(b){ b.addEventListener("click", function(){ b.setAttribute("aria-pressed", b.getAttribute("aria-pressed")==="true" ? "false" : "true"); }); });
  function playChat(instant){
    var chat = $("#chat"); chat.hidden = false; chat.innerHTML = "";
    D.buddy.chat.forEach(function(m, i){
      var add = function(){ var d = document.createElement("div"); d.className = "bubble " + m[0]; d.innerHTML = m[1]; chat.appendChild(d); if(i===D.buddy.chat.length-1) $("#mcq-buddy").hidden = false; };
      if(instant || calm()) add(); else setTimeout(add, i*900);
    });
  }
  var bc = $("#buddy-check");
  if(bc){
    bc.addEventListener("click", function(){
      var on = $$(".set").filter(function(b){ return b.getAttribute("aria-pressed")==="true"; }).map(function(b){ return b.dataset.set; }).sort();
      var ok = on.join() === D.buddy.good.slice().sort().join();
      var msg = $("#buddy-msg");
      if(ok){ msg.innerHTML = '<p style="margin:0"><b>Strong partner!</b> Approved materials, one question at a time, and hints before answers. Watch it work:</p>'; playChat(false); Wk.flag("buddy"); }
      else { tries++; msg.innerHTML = '<p style="margin:0">' + (tries > 1 ? D.buddy.hint : D.buddy.clue) + '</p>'; msg.classList.remove("shake"); void msg.offsetWidth; msg.classList.add("shake"); }
    });
    if(Wk.done("buddy")){ $$(".set").forEach(function(b){ b.setAttribute("aria-pressed", D.buddy.good.indexOf(b.dataset.set) >= 0 ? "true" : "false"); }); playChat(true); }
  }

  /* ---------- 4. the Juice-O-Meter ---------- */
  var bay = $("#scan-bay"), sArch = $("#scan-arch"), next = $("#scan-next"), truthBtn = $("#scan-truth"), sMsg = $("#scan-msg");
  var li = -1, cur = null, busy = false;
  function finishScan(){ $("#scan-after").hidden = false; next.disabled = true; next.textContent = "All four lifters checked"; truthBtn.disabled = true; }
  if(bay){
    next.addEventListener("click", function(){
      if(busy || li >= D.lifters.length - 1) return;
      busy = true; next.disabled = true; li++;
      var L = D.lifters[li], W = bay.clientWidth, cx = sArch.offsetLeft + sArch.offsetWidth/2 - 42;
      var old = cur;
      if(old){ F.pose(old.fig, "walk"); var o = old; o.fig.animate([{left:o.fig.style.left}, {left:(W+60)+"px"}], {duration:calm()?1:1300, fill:"forwards"}).onfinish = function(){ [o.fig, o.tag, o.prop].forEach(function(n){ if(n && n.parentNode) n.parentNode.removeChild(n); }); }; }
      var fig = F.make({look:L.look, parent:bay, pose:"walk", buff:true});
      var tag = document.createElement("div"); tag.className = "tag"; tag.textContent = L.name; tag.style.left = "-200px"; bay.appendChild(tag);
      cur = {fig:fig, tag:tag};
      sMsg.innerHTML = '<p style="margin:0"><b>' + L.name + '</b> steps into the scanner…</p>';
      $(".disp b", sArch).textContent = "--%"; sArch.classList.remove("alarm", "clear");
      var a = fig.animate([{left:"-90px"}, {left:cx+"px"}], {duration:calm()?1:1800, fill:"forwards"});
      a.onfinish = function(){
        fig.style.left = cx + "px"; F.pose(fig, "idle"); tag.style.left = Math.min(cx + 128, W - 150) + "px";
        scan(sArch, L.score, function(){
          var flagged = L.score >= 50;
          F.pose(fig, flagged ? "think" : "cheer");
          sMsg.innerHTML = '<p style="margin:0"><b>' + L.name + ': ' + L.score + '% ' + (flagged ? 'FLAGGED for Super Juice or foam plates!' : 'All clear.') + '</b> The scanner sounds sure. Is it right? Check the real evidence.</p>';
          truthBtn.disabled = false; busy = false;
        });
      };
    });
    truthBtn.addEventListener("click", function(){
      if(!cur || truthBtn.disabled) return;
      var L = D.lifters[li];
      var p = document.createElement("div"); p.className = "prop squish"; p.textContent = L.prop; p.style.left = (cur.fig.offsetLeft - 46) + "px"; bay.appendChild(p); cur.prop = p;
      F.pose(cur.fig, L.score >= 50 && li !== 3 ? "cheer" : "think");
      if(F) F.sparks(bay, cur.fig.offsetLeft + 40, 90);
      sMsg.innerHTML = '<div class="truth"><span class="big" aria-hidden="true">' + L.prop + '</span><p style="margin:0"><b>' + L.verdict + '</b> ' + L.text + '</p></div>';
      truthBtn.disabled = true;
      if(li >= D.lifters.length - 1){ Wk.flag("scan"); finishScan(); }
      else { next.disabled = false; next.textContent = "Scan the next lifter"; }
    });
    if(Wk.done("detect")){ finishScan(); sMsg.innerHTML = '<p style="margin:0">You scanned all four lifters: one honest lifter flagged, one cheater missed, one honest lifter flagged by a biased scanner, and one cheater confirmed by evidence, not the score.</p>'; }
  }

  /* ---------- 7. foam plates ---------- */
  var foamFound = {}, foamNeed = Object.keys(D.foam).filter(function(k){ return D.foam[k][0]; }).length;
  $$(".qi").forEach(function(q){
    q.addEventListener("click", function(){
      var k = q.dataset.qi, f = D.foam[k];
      q.classList.add(f[0] ? "foam" : "real");
      if(f[0]) foamFound[k] = 1;
      var n = Object.keys(foamFound).length;
      $("#foam-msg").innerHTML = '<p style="margin:0">' + f[1] + '</p>';
      $("#foam-score").textContent = n + " of " + foamNeed + " foam plates found." + (n===foamNeed ? " Rack inspected!" : "");
      if(n===foamNeed) Wk.flag("foam");
    });
  });
  if(Wk.done("check")) $$(".qi").forEach(function(q){ q.classList.add(D.foam[q.dataset.qi][0] ? "foam" : "real"); });

  /* ---------- 8. stat board chart (synthetic data) ---------- */
  function drawChart(){
    var svg = $("#chart"); if(!svg) return;
    var X = function(w){ return 56 + (w-1)*(560/11); }, Y = function(v){ return 36 + (100-v)*(188/70); };
    var d = D.wcpm, aim = function(w){ return d[0] + (D.goal - d[0])*(w-1)/(D.goalWeek-1); };
    var h = "";
    [40,60,80,100].forEach(function(v){ h += '<line x1="56" x2="620" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="rgba(255,255,255,.12)"/><text x="46" y="'+(Y(v)+4)+'" fill="#c9ced6" font-size="12" text-anchor="end">'+v+'</text>'; });
    for(var w=1; w<=12; w++) h += '<text x="'+X(w)+'" y="246" fill="#c9ced6" font-size="11" text-anchor="middle">'+w+'</text>';
    h += '<text x="338" y="260" fill="#c9ced6" font-size="11" text-anchor="middle">Week</text>';
    h += '<text x="14" y="128" fill="#c9ced6" font-size="11" text-anchor="middle" transform="rotate(-90 14 128)">Words correct per minute</text>';
    h += '<line class="ln" x1="'+X(1)+'" y1="'+Y(d[0])+'" x2="'+X(12)+'" y2="'+Y(aim(12))+'" stroke="#f5c330" stroke-width="3" stroke-dasharray="8 6" style="stroke-dasharray:8 6;animation:none"/>';
    h += '<text x="'+X(12)+'" y="'+(Y(aim(12))+22)+'" fill="#f5c330" font-size="12" text-anchor="end">Aim line to the goal: 90 by week 30</text>';
    h += '<polyline class="ln" points="'+d.map(function(v,i){ return X(i+1)+','+Y(v); }).join(" ")+'" fill="none" stroke="#4fd1c5" stroke-width="4" stroke-linejoin="round"/>';
    d.forEach(function(v,i){ h += '<circle class="pt" cx="'+X(i+1)+'" cy="'+Y(v)+'" r="6" fill="#16181d" stroke="#4fd1c5" stroke-width="3" style="animation-delay:'+(i*0.2)+'s"><title>Week '+(i+1)+': '+v+'</title></circle>'; });
    h += '<text x="'+(X(10)+10)+'" y="'+(Y(60)+4)+'" fill="#fff" font-size="12">60</text><text x="'+(X(1)+10)+'" y="'+(Y(42)+18)+'" fill="#fff" font-size="12">42</text>';
    h += '<text x="56" y="18" fill="#fff" font-size="13" font-weight="700">Sam (fictional) · synthetic data</text>';
    svg.innerHTML = h;
  }
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title === "The stat board") drawChart(); });
  drawChart();
})();
