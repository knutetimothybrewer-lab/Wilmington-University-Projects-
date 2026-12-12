/* ===== Week 6 interactive stops: The Skyline Job ===== */
(function(){
  "use strict";
  var D = window.W6, Wk = window.Walk, F = window.Figures;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var calm = Wk.calm;


  /* ---------- heavy equipment (original designs, no brands): the machines help, the crew directs ---------- */
  var Y = "#f2b705", YD = "#b98700", DK = "#2b2b2b";
  function tracks(x, y, w){ var h = '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="22" rx="11" fill="'+DK+'"/>'; for(var i = 0; i < 4; i++) h += '<g class="whl"><circle cx="'+(x+12+i*(w-24)/3)+'" cy="'+(y+11)+'" r="7" fill="#555"/><circle cx="'+(x+12+i*(w-24)/3)+'" cy="'+(y+11)+'" r="2.5" fill="#999"/></g>'; return h; }
  function tire(cx, cy, r){ return '<g class="whl"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="'+DK+'"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.5)+'" fill="'+Y+'"/><rect x="'+(cx-1.5)+'" y="'+(cy-r*.5)+'" width="3" height="'+r+'" fill="'+YD+'"/></g>'; }
  function cab(x, y, w, h){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="3" fill="'+Y+'" stroke="'+YD+'" stroke-width="2"/><rect x="'+(x+5)+'" y="'+(y+5)+'" width="'+(w-10)+'" height="'+(h*.55)+'" rx="2" fill="#bfe0f0" stroke="'+DK+'" stroke-width="1.5"/><circle cx="'+(x+w/2)+'" cy="'+(y+h*.36)+'" r="5" fill="#c68642"/><path d="M'+(x+w/2-6)+' '+(y+h*.3)+' a6 5 0 0 1 12 0 z" fill="#fff"/><rect x="'+(x+w/2-3)+'" y="'+(y-6)+'" width="6" height="6" rx="1" class="beacon" fill="#ff8c00"/>'; }
  var MACH = {
    dozer: function(){ return '<svg viewBox="0 0 200 110" aria-hidden="true">' + tracks(20, 84, 130) + '<rect x="24" y="56" width="120" height="30" rx="4" fill="'+Y+'" stroke="'+YD+'" stroke-width="2"/><rect x="40" y="38" width="8" height="20" fill="'+DK+'"/>' + cab(70, 22, 50, 36) + '<path d="M144 66 L166 60 M144 80 L166 74" stroke="'+DK+'" stroke-width="5"/><path d="M164 40 Q180 70 164 104 L176 104 Q190 70 176 40 Z" fill="'+YD+'" stroke="'+DK+'" stroke-width="2"/><path class="dirt" d="M182 104 Q196 82 206 104 Z" fill="#8a6d4e"/></svg>'; },
    loader: function(){ return '<svg viewBox="0 0 200 120" aria-hidden="true"><rect x="22" y="62" width="110" height="30" rx="5" fill="'+Y+'" stroke="'+YD+'" stroke-width="2"/><rect x="30" y="42" width="7" height="22" fill="'+DK+'"/>' + cab(70, 20, 48, 44) + '<g class="lift" style="transform-origin:120px 70px"><path d="M118 70 L170 82" stroke="'+YD+'" stroke-width="8" stroke-linecap="round"/><path d="M162 66 L192 66 L196 98 L164 98 Z" fill="'+Y+'" stroke="'+DK+'" stroke-width="2"/></g>' + tire(48, 96, 20) + tire(118, 96, 20) + '</svg>'; },
    excavator: function(){ return '<svg viewBox="0 0 220 130" aria-hidden="true">' + tracks(20, 104, 120) + '<rect x="40" y="96" width="80" height="10" fill="'+DK+'"/><rect x="24" y="70" width="112" height="28" rx="4" fill="'+Y+'" stroke="'+YD+'" stroke-width="2"/><rect x="22" y="66" width="30" height="32" rx="3" fill="#7a7a7a"/>' + cab(92, 36, 40, 36) + '<g class="boom" style="transform-origin:120px 80px"><path d="M120 80 L170 26" stroke="'+Y+'" stroke-width="12" stroke-linecap="round"/><g class="stick" style="transform-origin:170px 26px"><path d="M170 26 L196 84" stroke="'+YD+'" stroke-width="9" stroke-linecap="round"/><path d="M188 82 L214 84 L206 104 Q192 104 188 92 Z" fill="'+DK+'"/></g></g></svg>'; },
    dump: function(){ return '<svg viewBox="0 0 220 120" aria-hidden="true"><rect x="10" y="80" width="190" height="10" fill="'+DK+'"/><g class="bed" style="transform-origin:16px 80px"><path d="M10 34 L140 34 L136 80 L16 80 Z" fill="'+Y+'" stroke="'+YD+'" stroke-width="2"/><path d="M14 34 Q60 18 120 34 Z" fill="#8a6d4e"/><path d="M30 44 L30 74 M60 44 L60 74 M90 44 L90 74 M118 44 L118 74" stroke="'+YD+'" stroke-width="2"/></g>' + cab(146, 30, 44, 50) + '<rect x="188" y="58" width="16" height="22" rx="3" fill="'+Y+'" stroke="'+YD+'" stroke-width="2"/>' + tire(38, 96, 16) + tire(78, 96, 16) + tire(176, 96, 16) + '</svg>'; }
  };
  function machine(parent, kind, o){
    o = o || {};
    var m = document.createElement("div"); m.className = "mach " + kind + (o.flip ? " fx" : "") + (o.cls ? " " + o.cls : ""); m.setAttribute("aria-hidden", "true");
    m.innerHTML = MACH[kind](); if(o.left) m.style.left = o.left; parent.appendChild(m);
    if(o.say && !calm()){ setTimeout(function(){ var b = document.createElement("span"); b.className = "msay"; b.textContent = o.say; m.appendChild(b); setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 3600); }, o.delay || 2400); }
    return m;
  }
  var MACH_LINES = ["Where do you want it, boss?", "Waiting on the crew's signal.", "I lift it. You decide where it goes.", "Need a spotter back here!", "Fast, strong, and no blueprint. Help!"];
  var KINDS = ["loader", "dozer", "dump", "excavator"];
  function laneMachine(slide){
    var lane = slide && slide.querySelector(".fg-lane"); if(!lane || lane.querySelector(".mach")) return;
    var W = lane.clientWidth || 800, idx = $$(".slide").indexOf(slide), mirror = idx % 2 === 1, mw = W < 600 ? 110 : 150;
    var k = KINDS[idx % KINDS.length];
    var m = machine(lane, k, {left:(mirror ? 0 : Math.min(W - mw, Math.round(W*0.84))) + "px", flip:mirror, cls:k === "dozer" ? "push moving" : "", say:MACH_LINES[idx % MACH_LINES.length], delay:3000});
  }
  document.addEventListener("deck:slide", function(e){ var s = e.detail.slide; setTimeout(function(){ laneMachine(s); }, 160); });
  window.addEventListener("resize", function(){ setTimeout(function(){ laneMachine($(".slide.active")); }, 200); });
  setTimeout(function(){ laneMachine($(".slide.active")); }, 300);

  /* ---------- the job site behind every slide ---------- */
  (function(){
    function lattice(x, y, w, h, col, vert){
      var s = '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="none" stroke="'+col+'" stroke-width="4"/>', p = '';
      if(vert){ for(var yy = y; yy < y+h; yy += w){ p += 'M'+x+' '+yy+' L'+(x+w)+' '+Math.min(y+h, yy+w)+' M'+(x+w)+' '+yy+' L'+x+' '+Math.min(y+h, yy+w)+' '; } }
      else { for(var xx = x; xx < x+w; xx += h){ p += 'M'+xx+' '+y+' L'+Math.min(x+w, xx+h)+' '+(y+h)+' M'+xx+' '+(y+h)+' L'+Math.min(x+w, xx+h)+' '+y+' '; } }
      return s + '<path d="'+p+'" stroke="'+col+'" stroke-width="2.4" fill="none"/>';
    }
    function crane(mx, top, base, jl, jr, col, tcls, hcls, tx){
      var h = lattice(mx, top, 30, base-top, col, true) + lattice(mx-jl, top, jl+jr, 22, col, false);
      h += '<path d="M'+(mx+15)+' '+(top-70)+' L'+(mx-jl+20)+' '+top+' M'+(mx+15)+' '+(top-70)+' L'+(mx+jr-10)+' '+top+'" stroke="#555" stroke-width="2"/>' + lattice(mx, top-70, 30, 70, col, true);
      h += '<rect x="'+(mx-jl+6)+'" y="'+(top+22)+'" width="50" height="40" fill="#8f8f8f" stroke="#666" stroke-width="2"/><rect x="'+(mx-4)+'" y="'+(top+22)+'" width="38" height="28" fill="#f4f1ea" stroke="#555" stroke-width="2"/>';
      h += '<g class="'+tcls+'"><rect x="'+(tx-10)+'" y="'+(top+20)+'" width="22" height="8" fill="#333"/><clipPath id="c'+hcls+'"><rect x="-4000" y="'+(top+28)+'" width="9000" height="2000"/></clipPath><g clip-path="url(#c'+hcls+')"><g class="'+hcls+'"><line x1="'+tx+'" y1="'+(top-260+28)+'" x2="'+tx+'" y2="'+(top+70)+'" stroke="#333" stroke-width="2"/><rect x="'+(tx-40)+'" y="'+(top+70)+'" width="80" height="12" fill="#c96a1a" stroke="#7a3b00" stroke-width="2"/><rect x="'+(tx-40)+'" y="'+(top+82)+'" width="80" height="12" fill="#c96a1a" stroke="#7a3b00" stroke-width="2"/></g></g></g>';
      return h;
    }
    var bldg = '', col = '#bdb6aa';
    [300, 420, 540, 660].forEach(function(y){ bldg += '<rect x="60" y="'+y+'" width="460" height="18" fill="#d3cdc2" stroke="#9d968a" stroke-width="2"/>'; });
    [80, 200, 330, 470].forEach(function(x){ bldg += '<rect x="'+x+'" y="300" width="22" height="420" fill="'+col+'"/>'; });
    bldg += '<rect x="250" y="180" width="40" height="540" fill="#c7c0b4"/>';
    for(var sx = 520; sx <= 640; sx += 40) bldg += '<line x1="'+sx+'" y1="250" x2="'+sx+'" y2="720" stroke="#c0392b" stroke-width="4"/>';
    for(var sy = 270; sy <= 700; sy += 60) bldg += '<line x1="520" y1="'+sy+'" x2="640" y2="'+sy+'" stroke="#c0392b" stroke-width="4"/><line x1="520" y1="'+sy+'" x2="560" y2="'+(sy+60)+'" stroke="#e07b39" stroke-width="2.5"/>';
    var frame = '<rect x="1060" y="610" width="440" height="10" fill="#c9a46b"/><rect x="1060" y="716" width="440" height="10" fill="#c9a46b"/>';
    for(var fx = 1064; fx <= 1494; fx += 20) frame += '<rect x="'+fx+'" y="620" width="6" height="96" fill="#d9b77e"/>';
    frame += '<path d="M1060 610 L1280 530 L1500 610" stroke="#c9a46b" stroke-width="8" fill="none"/>';
    for(var tx2 = 1100; tx2 < 1480; tx2 += 40) frame += '<line x1="'+tx2+'" y1="610" x2="1280" y2="534" stroke="#d9b77e" stroke-width="3"/>';
    var skyline = '';
    [[620,600,40,120],[670,570,30,150],[880,590,50,130],[960,620,36,100],[1560,580,40,140]].forEach(function(b){ skyline += '<rect x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="'+b[3]+'" fill="#a9b0b8" opacity=".75"/>'; });
    var pylon = '<path d="M820 720 L860 420 L900 720 M832 620 L888 620 M842 540 L878 540 M820 720 L888 620 L842 540 L878 540 L832 620 L900 720 M800 470 L920 470 M812 520 L908 520" stroke="#8d949c" stroke-width="3" fill="none"/>';
    var gravel = ''; for(var g = 0; g < 70; g++) gravel += '<circle cx="'+((g*233)%1600)+'" cy="'+(740 + (g*61)%150)+'" r="'+(2 + g%4)+'" fill="'+(g%2 ? '#6e5e4c' : '#a39079')+'"/>';
    var svg = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>'
      + '<linearGradient id="jsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ea7b1"/><stop offset=".45" stop-color="#cfd0cc"/><stop offset=".75" stop-color="#f3d7a0"/><stop offset="1" stop-color="#f7c77a"/></linearGradient>'
      + '<linearGradient id="jdirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d7b66"/><stop offset="1" stop-color="#6b5b4a"/></linearGradient>'
      + '<filter id="jblur"><feGaussianBlur stdDeviation="22"/></filter></defs>'
      + '<rect width="1600" height="900" fill="url(#jsky)"/>'
      + '<g class="clouds" opacity=".55"><ellipse cx="300" cy="120" rx="260" ry="60" fill="#8f98a3" filter="url(#jblur)"/><ellipse cx="900" cy="80" rx="320" ry="70" fill="#9aa2ac" filter="url(#jblur)"/><ellipse cx="1450" cy="160" rx="260" ry="60" fill="#8f98a3" filter="url(#jblur)"/></g>'
      + '<ellipse cx="1150" cy="600" rx="300" ry="160" fill="#ffe2a6" opacity=".8" filter="url(#jblur)"/>'
      + skyline + pylon + bldg + frame
      + crane(700, 130, 730, 230, 640, "#ef7d00", "trolley1", "hoist1", 820)
      + crane(1420, 260, 730, 380, 180, "#f2b705", "trolley2", "hoist2", 1560)
      + '<rect x="0" y="720" width="1600" height="180" fill="url(#jdirt)"/>' + gravel
      + '<path d="M0 722 H1600" stroke="#5c4d3d" stroke-width="4"/>'
      + '</svg>';
    var j = document.createElement("div"); j.className = "jobsite"; j.setAttribute("aria-hidden", "true"); j.innerHTML = svg;
    document.body.insertBefore(j, document.body.firstChild);
    var r = machine(j, "dump", {cls:"roller moving"}); r.style.bottom = "3%";
  })();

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
      machine(site, "excavator", {left:"0%", cls:"hide-m"});
      F.make({look:0, parent:site, pose:"walk carry", left:"16%"}).classList.add("hide-m");
      machine(site, "dump", {left:"24%", say:"Load's here. Where do you want it?", delay:2600});
      F.make({look:2, parent:site, pose:"point", left:"62%", flip:true, beard:true});
      F.make({look:1, parent:site, pose:"work", left:"35%"}).classList.add("hide-m");
      machine(site, "dozer", {left:"67%", flip:true, cls:"push moving hide-m"});
      F.make({look:3, parent:site, pose:"wave", left:"88%", flip:true});
      machine(site, "loader", {left:"86%", cls:"hide-m"}).style.zIndex = 1;
      var w = $(".site .fg.walk"), dir = 1;
      if(w && w.animate && !calm()){
        (function pace(){ var a = w.animate([{left: dir>0 ? "14%" : "22%"}, {left: dir>0 ? "22%" : "14%"}], {duration:2000, fill:"forwards"}); F.pose(w, dir>0 ? "walk carry" : "walk", dir<0); a.onfinish = function(){ dir = -dir; setTimeout(pace, 600); }; })();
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
