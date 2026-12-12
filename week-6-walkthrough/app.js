/* ===== Week 6 interactive stops: The Skyline Job ===== */
(function(){
  "use strict";
  var D = window.W6, Wk = window.Walk, F = window.Figures;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var calm = Wk.calm;

  /* ---------- title: the tower rises floor by floor while the crane works ---------- */
  var tower = $("#tower"), site = $("#site");
  if(tower){
    var floors = 0, maxF = 11;
    var grow = function(){
      if(floors >= maxF){ tower.innerHTML = ""; floors = 0; }
      var f = document.createElement("div"); f.className = "fl"; tower.appendChild(f); floors++;
      setTimeout(grow, calm() ? 400 : 1100);
    };
    if(calm()){ for(var i=0;i<8;i++) grow(); } else grow();
    if(F){
      F.make({look:0, parent:site, pose:"walk carry", left:"6%"});
      F.make({look:1, parent:site, pose:"work", left:"20%"});
      F.make({look:2, parent:site, pose:"point", left:"30%", flip:true});
      F.make({look:3, parent:site, pose:"wave", left:"84%", flip:true});
      var w = $(".site .fg.walk"), dir = 1;
      if(w && w.animate && !calm()){
        (function pace(){ var a = w.animate([{left: dir>0 ? "4%" : "16%"}, {left: dir>0 ? "16%" : "4%"}], {duration:2600, fill:"forwards"}); F.pose(w, dir>0 ? "walk carry" : "walk", dir<0); a.onfinish = function(){ dir = -dir; setTimeout(pace, 600); }; })();
      }
    }
  }

  /* ---------- 1. framing demo ---------- */
  var wall = $("#wall"), framer = $("#framer"), tried = {}, busy = 0, builder = null;
  function frame(way){
    var run = ++busy;
    wall.innerHTML = ""; wall.classList.remove("top");
    $$(".nail", framer).forEach(function(n){ n.parentNode.removeChild(n); });
    if(builder && builder.parentNode) builder.parentNode.removeChild(builder);
    builder = null;
    if(F && way !== "tool"){ builder = F.make({look: way==="hand" ? 2 : 0, parent:framer, pose:"work", left:"8%"}); }
    var n = 10, gap = way==="hand" ? 700 : 140;
    if(calm()) gap = 0;
    for(var i=0;i<n;i++){
      (function(i){
        setTimeout(function(){
          if(run !== busy) return;
          var s = document.createElement("i"); s.className = "stud"; s.style.left = (i*32) + "px";
          if(way==="tool"){
            s.style.setProperty("--r", (Math.random()*50-25).toFixed(0) + "deg"); s.style.left = (Math.random()*290) + "px"; s.style.height = (60 + Math.random()*70) + "px";
            for(var k=0;k<4;k++){ var nl = document.createElement("i"); nl.className = "nail"; nl.style.left = "50%"; nl.style.top = "40%";
              nl.style.setProperty("--dx", (Math.random()*600-300).toFixed(0) + "px"); nl.style.setProperty("--dy", (Math.random()*160-80).toFixed(0) + "px"); nl.style.setProperty("--rot", (Math.random()*360).toFixed(0) + "deg"); framer.appendChild(nl); }
          }
          wall.appendChild(s);
          if(i===n-1){ if(way!=="tool") wall.classList.add("top"); if(builder) F.pose(builder, "cheer"); }
        }, i*gap);
      })(i);
    }
  }
  $$("[data-way]").forEach(function(b){
    b.addEventListener("click", function(){
      var k = b.dataset.way;
      $$("[data-way]").forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
      frame(k);
      $("#frame-note").innerHTML = '<p style="margin:0">' + D.frame[k] + '</p>';
      tried[k] = 1;
      if(tried.tool && tried.hand && tried.both){ $("#crutch").hidden = false; Wk.flag("frame"); }
    });
  });
  if(Wk.done("tool")) $("#crutch").hidden = false;

  /* ---------- 2. red-tag the AI answer ---------- */
  var tagged = {}, need = Object.keys(D.claims).filter(function(k){ return D.claims[k][0]; }).length;
  $$(".claim").forEach(function(c){
    c.addEventListener("click", function(){
      var k = c.dataset.c, d = D.claims[k];
      c.classList.add(d[0] ? "tagged" : "passed");
      if(d[0]) tagged[k] = 1; else { c.classList.remove("shake"); void c.offsetWidth; c.classList.add("shake"); }
      var n = Object.keys(tagged).length;
      $("#tag-msg").innerHTML = '<p style="margin:0">' + d[1] + '</p>';
      $("#tag-score").textContent = n + " of " + need + " problems red-tagged." + (n===need ? " Inspection complete. Teach students to check claims like these before they build on them." : "");
      if(n===need) Wk.flag("redtag");
    });
  });
  if(Wk.done("verify")) $$(".claim").forEach(function(c){ c.classList.add(D.claims[c.dataset.c][0] ? "tagged" : "passed"); });

  /* ---------- 4. blueprints ---------- */
  var seen = {};
  $$("#bps .flip").forEach(function(f, i){
    f.addEventListener("click", function(){ seen[i] = 1; if(Object.keys(seen).length===2){ $("#mcq-bp").hidden = false; Wk.flag("bps"); } });
  });
  if(Wk.done("blueprints")) $("#mcq-bp").hidden = false;

  /* ---------- 5. mini tower rises with each correct piece ---------- */
  var mt = $("#mini-tower");
  function setTower(n, all){
    if(!mt) return;
    $$(".fl", mt).forEach(function(f){ mt.removeChild(f); });
    for(var i=0;i<n;i++){ var f = document.createElement("div"); f.className = "fl"; f.style.animationDelay = (i*0.12) + "s"; mt.appendChild(f); }
    if(n && n===all){ var s = document.createElement("div"); s.className = "fl spire"; s.style.animationDelay = (n*0.12) + "s"; mt.appendChild(s); }
  }
  document.addEventListener("deck:sort", function(e){ if(e.detail.el.id === "sort-redesign") setTower(e.detail.ok, e.detail.all); });
  if(Wk.done("redesign")) setTower(7, 7);
})();
