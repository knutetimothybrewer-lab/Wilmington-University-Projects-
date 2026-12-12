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

  /* ---------- title: presser, curler, and a line of lifters walking through the scanner ---------- */
  var stage = $("#gym-stage"), tArch = $("#title-arch"), titleTimer = null;
  if(stage && F){
    var big = F.make({look:0, parent:stage, pose:"carry", left:"6%", buff:true}); big.classList.add("big", "press");
    F.make({look:2, parent:stage, pose:"work", left:"30%", buff:true});
    F.make({look:4, parent:stage, pose:"wave", left:"44%", flip:true});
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
    h += '<line class="ln" x1="'+X(1)+'" y1="'+Y(d[0])+'" x2="'+X(12)+'" y2="'+Y(aim(12))+'" stroke="#b6f000" stroke-width="3" stroke-dasharray="8 6" style="stroke-dasharray:8 6;animation:none"/>';
    h += '<text x="'+X(12)+'" y="'+(Y(aim(12))+22)+'" fill="#b6f000" font-size="12" text-anchor="end">Aim line to the goal: 90 by week 30</text>';
    h += '<polyline class="ln" points="'+d.map(function(v,i){ return X(i+1)+','+Y(v); }).join(" ")+'" fill="none" stroke="#ff5fa8" stroke-width="4" stroke-linejoin="round"/>';
    d.forEach(function(v,i){ h += '<circle class="pt" cx="'+X(i+1)+'" cy="'+Y(v)+'" r="6" fill="#16181d" stroke="#ff5fa8" stroke-width="3" style="animation-delay:'+(i*0.2)+'s"><title>Week '+(i+1)+': '+v+'</title></circle>'; });
    h += '<text x="'+(X(10)+10)+'" y="'+(Y(60)+4)+'" fill="#fff" font-size="12">60</text><text x="'+(X(1)+10)+'" y="'+(Y(42)+18)+'" fill="#fff" font-size="12">42</text>';
    h += '<text x="56" y="18" fill="#fff" font-size="13" font-weight="700">Sam (fictional) · synthetic data</text>';
    svg.innerHTML = h;
  }
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title === "The stat board") drawChart(); });
  drawChart();
})();
