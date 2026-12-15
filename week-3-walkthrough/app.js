/* ===== Week 3 walkthrough: activities, bricks, certificate ===== */
(function(){
  "use strict";
  var W = window.W3, K = window.DeckKit, ID = window.DECK.id;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var esc = K.esc;
  var store = {
    get:function(k, d){ try{ var v = localStorage.getItem(ID+":"+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } },
    set:function(k, v){ try{ localStorage.setItem(ID+":"+k, JSON.stringify(v)); }catch(e){} }
  };
  var calm = function(){ return document.body.classList.contains("calm"); };
  var COLORS = ["b-red","b-blue","b-yellow","b-green","b-orange"];

  /* number the stops */
  var stopN = 0;
  $$(".kicker").forEach(function(k){ if(/^Stop X/.test(k.textContent)){ stopN++; k.textContent = k.textContent.replace("Stop X", "Stop " + stopN); } });

  /* ---------- bricks on the plate ---------- */
  var done = store.get("done", {});
  function stamp(id){
    if(done[id]) return;
    done[id] = Date.now(); store.set("done", done);
    renderStamps(true);
    if(window.Brickies){ var left = W.stamps.filter(function(s){ return !done[s[0]]; }).length; window.Brickies.cheer(left ? "Brick added!" : "Plate complete!"); }
  }
  function renderStamps(fresh){
    var n = 0;
    $("#passport").innerHTML = W.stamps.map(function(s, i){
      if(!s[2]){ var bd = document.querySelector('[data-badge="'+s[0]+'"]'); s[2] = bd ? $$(".slide").indexOf(bd.closest(".slide")) + 1 : 1; }
      var d = !!done[s[0]]; if(d) n++;
      return '<button class="stamp'+(d?' done c'+(i%4):'')+'" data-goto-slide="'+s[2]+'"><span class="dot">'+(d?'✓':(i+1))+'</span><span>'+esc(s[1])+'<span class="sr-only">'+(d?' (done)':' (not done yet)')+'</span></span></button>';
    }).join("");
    $$("[data-badge]").forEach(function(b){ b.classList.toggle("show", !!done[b.dataset.badge]); });
    var t = $(".deck-title small"); if(t) t.textContent = "Week 3 walkthrough · " + n + " of " + W.stamps.length + " bricks";
    renderTower(n, fresh);
    renderCert(fresh);
  }
  var tower = document.createElement("div"); tower.className = "tower"; tower.setAttribute("role", "img"); document.body.appendChild(tower);
  var towerCols = ["#d7261e","#1565c0","#f5c000","#2e8b3e","#f07d16"], towerShown = -1;
  function renderTower(n, fresh){
    tower.setAttribute("aria-label", "Progress tower: " + n + " of " + W.stamps.length + " bricks");
    var h = '<span class="base"></span>';
    for(var i=0;i<W.stamps.length;i++){
      var on = i < n;
      h += '<span class="slot' + (on ? ' on brick' : '') + (on && fresh && i===n-1 ? ' new' : '') + '"' + (on ? ' style="--c:' + towerCols[i%5] + '"' : '') + '></span>';
    }
    h += '<span class="count">' + n + '/' + W.stamps.length + '</span>';
    tower.innerHTML = h;
    if(window.Brickies){ var f = window.Brickies.make({look:2, parent:tower, pose: n>=W.stamps.length ? "cheer" : (fresh ? "cheer" : "wave")}); tower.insertBefore(f, tower.querySelector(".count")); if(fresh && n<W.stamps.length) setTimeout(function(){ window.Brickies.pose(f, "wave"); }, 1600); }
    towerShown = n;
  }
  document.addEventListener("click", function(e){ var b = e.target.closest("[data-goto-slide]"); if(b) K.go(+b.dataset.gotoSlide - 1); });

  /* ---------- name + title ---------- */
  var nameIn = $("#stu-name"), fixIn = $("#cert-fix");
  nameIn.value = store.get("name", "");
  function setName(v){ v = v.trim().slice(0,60); store.set("name", v); if(nameIn.value.trim()!==v) nameIn.value = v; if(fixIn.value.trim()!==v) fixIn.value = v; renderCert(); }
  nameIn.addEventListener("input", function(){ setName(nameIn.value); });
  fixIn.addEventListener("input", function(){ setName(fixIn.value); });
  $("#start-btn").addEventListener("click", function(){
    if(!nameIn.value.trim()){ nameIn.focus(); nameIn.setAttribute("aria-invalid","true"); nameIn.placeholder = "Please type your name first"; return; }
    nameIn.removeAttribute("aria-invalid"); K.next();
  });
  // brick-built 3D title logo: every stud cell flies in from somewhere off to the side
  (function(){
    var wall = $("#yard-wall"); if(!wall) return;
    var G = {
      T:["#####","..#..","..#..","..#..","..#.."], H:["#...#","#...#","#####","#...#","#...#"], E:["#####","#....","####.","#....","#####"],
      B:["####.","#...#","####.","#...#","####."], U:["#...#","#...#","#...#","#...#",".###."], I:["###",".#.",".#.",".#.","###"],
      L:["#...","#...","#...","#...","####"], D:["####.","#...#","#...#","#...#","####."], Y:["#...#",".#.#.","..#..","..#..","..#.."],
      A:[".###.","#...#","#####","#...#","#...#"], R:["####.","#...#","####.","#..#.","#...#"]
    };
    var d = 0;
    function word(txt, cls){
      return '<div class="word ' + cls + '">' + txt.split("").map(function(ch){
        if(ch === " ") return '<div class="sp"></div>';
        var g = G[ch], cols = g[0].length, h = '<div class="ltr" style="grid-template-columns:repeat(' + cols + ',var(--c))">';
        g.forEach(function(row){ row.split("").forEach(function(px){
          if(px === "#"){ var a = Math.random()*Math.PI*2, r = 260 + Math.random()*300;
            h += '<i class="cell" style="--fx:' + Math.round(Math.cos(a)*r) + 'px;--fy:' + Math.round(Math.sin(a)*r - 120) + 'px;--fr:' + Math.round(Math.random()*720-360) + 'deg;animation-delay:' + (0.2 + (d++)*0.006).toFixed(3) + 's"></i>'; }
          else h += '<i></i>';
        }); });
        return h + '</div>';
      }).join("") + '</div>';
    }
    wall.insertAdjacentHTML("afterbegin", '<div class="logo">' + word("THE BUILD", "l1") + word("YARD", "l2") + '</div>');
  })();

  // loose bricks drifting and tumbling across the yellow wall
  (function(){
    if(calm()) return;
    var cols = [["#e3221b","#a3120c"],["#f4f5f2","#9aa1ab"],["#1565c0","#0b3f80"],["#2e8b3e","#1c5e28"],["#f07d16","#a8510a"],["#ffb300","#c77f00"]];
    function brick(c, w, h){
      var s = '<svg width="' + w + '" height="' + (h + 8) + '" viewBox="0 0 ' + w + ' ' + (h + 8) + '"><rect x="0" y="8" width="' + w + '" height="' + h + '" rx="4" fill="' + c[0] + '"/><rect x="0" y="' + (h + 2) + '" width="' + w + '" height="6" rx="3" fill="' + c[1] + '" opacity=".6"/>';
      for(var x = 10; x < w - 4; x += 20) s += '<rect x="' + (x - 6) + '" y="1" width="12" height="9" rx="3" fill="' + c[0] + '"/><rect x="' + (x - 6) + '" y="1" width="12" height="3" rx="1.5" fill="#fff" opacity=".35"/>';
      return s + '</svg>';
    }
    var box = document.createElement("div"); box.className = "flyers"; box.setAttribute("aria-hidden", "true");
    var h = "";
    for(var k = 0; k < 9; k++){
      var c = cols[k % cols.length], w = [40, 60, 80][k % 3], up = k % 2;
      h += '<div class="fb" style="--x0:' + (-120) + 'px;--y0:' + (8 + k*11) + 'vh;--x1:110vw;--y1:' + (up ? -10 : 18) + 'vh;--d:' + (22 + k*3) + 's;--dl:' + (-k*4.5) + 's;--sd:' + (8 + k) + 's">' + brick(c, w, 20) + '</div>';
    }
    box.innerHTML = h; document.body.insertBefore(box, document.body.firstChild);
  })();

  /* ---------- brick rain helper ---------- */
  function rain(zone, n){
    var r = $(".rain", zone); if(!r || calm()) return 0;
    var h = "";
    for(var i=0;i<n;i++){
      var row = Math.floor(i/6), col = i%6;
      h += '<span class="brick '+COLORS[(i*7)%5]+'" style="left:'+(4+col*16)+'%;width:14%;bottom:'+(10+row*28)+'px;animation-delay:'+(i*0.03).toFixed(2)+'s"></span>';
    }
    clearTimeout(r._t1); clearTimeout(r._t2);
    r.classList.remove("clear"); r.innerHTML = h;
    r._t1 = setTimeout(function(){ r.classList.add("clear"); }, 650);
    r._t2 = setTimeout(function(){ r.innerHTML = ""; }, 1100);
    return 1;
  }

  /* ---------- generic wiring ---------- */
  var sortMap = { "sort-compare":"compare", "sort-slides":"slidesort", "sort-ws":"workspace" };
  document.addEventListener("deck:sort", function(e){ var id = sortMap[e.detail.el.id]; if(id && e.detail.ok===e.detail.all) stamp(id); });
  var ordOk = {};
  document.addEventListener("deck:order", function(e){
    var el = e.detail.el, ok = e.detail.ok===e.detail.all;
    if(el.id==="ord-polish" && ok) stamp("polish");
    if(el.id==="ord-brief"){ ordOk.brief = ok; checkBrief(); }
  });
  var quiz = store.get("quiz", {right:{}}), qs = $$("#quiz .mcq");
  document.addEventListener("deck:mcq", function(e){
    var q = e.detail.q;
    if(q.id==="mcq-crews" && q.dataset.done==="1") stamp("crews");
    if(q.id==="mcq-dev" && q.dataset.done==="1") stamp("devices");
    if(q.id==="mcq-rubric") checkBrief();
    if(q.hasAttribute("data-quiz")) quizUpdate(q);
  });
  function checkBrief(){ if(ordOk.brief && $("#mcq-rubric").dataset.done==="1") stamp("brief"); }

  /* ---------- 1. kits ---------- */
  var kitSeen = {}, kitFig = window.Brickies ? window.Brickies.make({look:3, parent:$("#kit-zone"), pose:"wave", flip:true}) : null;
  if(kitFig){ kitFig.style.left = "auto"; kitFig.style.right = "12px"; kitFig.style.bottom = "6px"; }
  $$(".kit").forEach(function(b){
    b.addEventListener("click", function(){
      var k = W.kits[b.dataset.kit]; kitSeen[b.dataset.kit] = 1;
      $$(".kit").forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
      b.classList.add("seen");
      var anim = rain($("#kit-zone"), 18);
      if(kitFig){ window.Brickies.pose(kitFig, "hammer", true); clearTimeout(kitFig._t); kitFig._t = setTimeout(function(){ window.Brickies.pose(kitFig, "cheer", true); }, 700); }
      var n = Object.keys(kitSeen).length;
      $("#kit-out").innerHTML = '<div class="'+(anim?'reveal':'')+'"><h3 style="margin:0 0 8px">'+esc(k[0])+'</h3><div class="grid g2" style="align-items:start">'+k[1]+
        '<div><p style="margin:0 0 6px"><b>AI is good at:</b> '+esc(k[2])+'</p><p style="margin:0 0 6px"><b>You must check:</b> '+esc(k[3])+'</p><p class="small" style="margin:0">'+(n>=4 ? "All four kits opened." : n + " of 4 kits opened.")+'</p></div></div></div>';
      if(n>=4) stamp("kits");
    });
  });

  /* ---------- 2. crews ---------- */
  function hat(col){ return '<svg width="34" height="28" viewBox="0 0 34 28" aria-hidden="true"><path d="M3 22 Q3 6 17 5 Q31 6 31 22 Z" fill="'+col+'"/><rect x="0" y="21" width="34" height="5" rx="2" fill="'+col+'"/><rect x="15" y="3" width="4" height="12" rx="2" fill="rgba(255,255,255,.5)"/></svg>'; }
  function layout(kind){
    var out = [];
    if(kind==="tower") for(var i=0;i<6;i++) out.push([48, 28, i]);
    if(kind==="wall") for(var j=0;j<6;j++) out.push([28 + (j%3)*24, 22, Math.floor(j/3)]);
    if(kind==="stairs"){ var s = [[28,0],[52,0],[76,0],[52,1],[76,1],[76,2]]; s.forEach(function(p){ out.push([p[0], 22, p[1]]); }); }
    return out;
  }
  $("#crews").innerHTML = W.crews.map(function(c, i){
    return '<div class="crew"><div class="hat">'+hat(c[2])+'<span>'+esc(c[0])+'</span></div><div class="site" data-i="'+i+'"></div><div class="cout" aria-live="polite"><span class="small">Waiting for the brief…</span></div></div>';
  }).join("");
  $$("#crews .crew .site").forEach(function(site, i){ if(window.Brickies) window.Brickies.make({look:i, parent:site, pose:"wave"}); });
  $("#crew-go").addEventListener("click", function(){
    $$("#crews .crew").forEach(function(el, i){
      var c = W.crews[i], site = $(".site", el), d = 0;
      $$(".brick", site).forEach(function(b){ site.removeChild(b); });
      var fig = $(".bk", site); if(fig && window.Brickies){ window.Brickies.pose(fig, "hammer"); setTimeout(function(){ window.Brickies.pose(fig, "cheer"); }, calm() ? 0 : 1100 + i*150); }
      site.insertAdjacentHTML("beforeend", layout(c[3]).map(function(p){ return '<span class="brick '+c[1]+'" style="left:'+p[0]+'%;width:'+p[1]+'%;bottom:'+(p[2]*19)+'px;animation-delay:'+((d++)*0.12 + i*0.15).toFixed(2)+'s"></span>'; }).join(""));
      var o = $(".cout", el); o.innerHTML = '<span class="small">Building…</span>';
      setTimeout(function(){ o.innerHTML = c[4]; }, calm() ? 0 : 900 + i*150);
    });
    setTimeout(function(){ $("#mcq-crews").hidden = false; }, calm() ? 0 : 1300);
  });

  /* ---------- 3. blueprint ---------- */
  var bp = { grade:false, key:false, page:false }, bpTried = store.get("bpTried", {});
  function bpRender(changed){
    var g7 = bp.grade;
    $("#bp-text").innerHTML = "BRIEF: Make a worksheet on area and perimeter for <b>" + (g7 ? "Grade 7" : "Grade 4") + "</b> students." +
      (bp.key ? " <b>Include an answer key.</b>" : "") + (bp.page ? " <b>It must fit on one printed page.</b>" : "");
    var probs = g7 ? ["Find the area of a 12.5 m by 8 m rectangle.", "A room is an L-shape: 10 ft by 6 ft plus 4 ft by 3 ft. Find its area.", "A square has an area of 81 sq cm. Find its perimeter.", "Find the perimeter of a 7.2 cm by 3.4 cm rectangle.", "A 15 m by 9 m pool has a 1 m path around it. Find the path's area.", "Write an expression for the perimeter of a rectangle with sides x and 2x."]
                   : ["Find the area: 5 cm by 3 cm.", "Find the perimeter: 5 cm by 3 cm.", "Find the area: 6 m by 2 m.", "Find the perimeter of a square with 4 in sides.", "Count the squares to find the area of the shaded shape.", "A rug is 4 ft by 2 ft. What is its area?"];
    var keys = g7 ? ["100 sq m", "72 sq ft", "36 cm", "21.2 cm", "52 sq m", "6x"] : ["15 sq cm", "16 cm", "12 sq m", "16 in", "8 squares", "8 sq ft"];
    var n = bp.page ? 4 : 6;
    var out = $("#bp-out");
    out.innerHTML = '<h4>' + (g7 ? "Area and Perimeter · Grade 7" : "Area and Perimeter · Grade 4") + '</h4><ol' + (bp.page ? ' style="font-size:.82rem"' : '') + '>' +
      probs.slice(0, n).map(function(p){ return "<li>" + esc(p) + "</li>"; }).join("") + (bp.page ? "" : "<li>…and 4 more</li>") + "</ol>" +
      (bp.key ? '<div class="key"><b>Answer key:</b> ' + keys.slice(0, n).map(function(k, i){ return (i+1) + ") " + esc(k); }).join(" · ") + "</div>" : "") +
      '<p class="pages" style="margin:8px 0 0">' + (bp.page ? "1 page" : (bp.key ? "3 pages" : "2 pages")) + "</p>";
    out.classList.remove("rebuild"); void out.offsetWidth; if(changed && !calm()) out.classList.add("rebuild");
    var t = Object.keys(bpTried).length;
    $("#bp-note").innerHTML = (changed && bp[changed] ? "<p style='margin:0 0 6px'>" + W.bp.note[changed] + "</p>" : "<p style='margin:0 0 6px'>Change one line and watch the crew rebuild.</p>") +
      "<p class='small' style='margin:0'>" + (t>=3 ? "All three changes tried. A small change to the brief reshapes the whole build." : t + " of 3 changes tried.") + "</p>";
  }
  $$("[data-bp]").forEach(function(b){
    b.addEventListener("click", function(){
      var k = b.dataset.bp; bp[k] = !bp[k]; b.setAttribute("aria-pressed", bp[k] ? "true" : "false");
      if(bp[k]){ bpTried[k] = 1; store.set("bpTried", bpTried); }
      bpRender(k);
      if(Object.keys(bpTried).length>=3) stamp("blueprint");
    });
  });
  bpRender();

  /* ---------- 5. answer key ---------- */
  var keyFound = {}, keyMiss = 0, wrongCount = W.key.filter(function(k){ return !k[2]; }).length;
  $("#keycheck").innerHTML = W.key.map(function(k, i){
    return '<div class="keyrow" data-i="'+i+'"><span><b>'+(i+1)+'.</b> '+esc(k[0])+'</span><button aria-label="Flag answer '+(i+1)+': '+esc(k[1])+' as wrong">'+esc(k[1])+'</button><p class="note" aria-live="polite"></p></div>';
  }).join("");
  $$("#keycheck .keyrow").forEach(function(row){
    var i = +row.dataset.i, k = W.key[i];
    $("button", row).addEventListener("click", function(){
      if(!k[2]){
        keyFound[i] = 1; row.classList.add("flagged");
        $(".note", row).innerHTML = "<b>Good catch.</b> " + esc(k[3]);
        var n = Object.keys(keyFound).length;
        $("#key-score").textContent = n>=wrongCount ? "Both errors found. Imagine 30 students learning from that key." : n + " of " + wrongCount + " errors found.";
        if(n>=wrongCount) stamp("key");
      } else {
        keyMiss++; row.classList.add("okd");
        $(".note", row).innerHTML = "<b>This one checks out:</b> " + esc(k[3]);
        $("#key-score").textContent = keyMiss>=2 ? W.keyClues[1] : W.keyClues[0];
        row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake");
      }
    });
  });

  /* ---------- 7. export ---------- */
  var hotFound = {}, hotNeed = Object.keys(W.hots).filter(function(k){ return W.hots[k][0]; }).length;
  $$("#export .hot").forEach(function(b){
    b.addEventListener("click", function(){
      var h = W.hots[b.dataset.hot];
      if(h[0]){ hotFound[b.dataset.hot] = 1; b.classList.add("found"); }
      else b.classList.add("fine");
      $("#export-msg").innerHTML = "<p style='margin:0'>" + h[1] + "</p>";
      var n = Object.keys(hotFound).length;
      $("#export-score").textContent = n>=hotNeed ? "All four found. Opening the file is the only way to catch these." : n + " of " + hotNeed + " problems found.";
      if(n>=hotNeed) stamp("export");
    });
  });

  /* ---------- 8. devices ---------- */
  var devSeen = {laptop:1}, frame = $("#devframe");
  function devShow(k){
    var d = W.devs[k];
    $$("[data-dev]").forEach(function(b){ b.setAttribute("aria-pressed", b.dataset.dev===k ? "true" : "false"); });
    frame.style.width = d[0] + "px"; frame.style.height = d[1] + "px"; frame.dataset.dev = k;
    $$(".issue", frame).forEach(function(x){ x.remove(); });
    d[3].forEach(function(s, i){ var e = document.createElement("span"); e.className = "issue"; e.textContent = s[0]; e.style.left = s[1] + "%"; e.style.top = s[2] + "%"; e.style.animationDelay = (0.5 + i*0.1) + "s"; frame.appendChild(e); });
    devSeen[k] = 1;
    var n = Object.keys(devSeen).length;
    $("#dev-note").innerHTML = "<p style='margin:0 0 6px'>" + d[2] + "</p><p class='small' style='margin:0'>" + (n>=4 ? "All four devices tested. Now fix it." : n + " of 4 devices tried.") + "</p>";
    if(n>=4) $("#mcq-dev").hidden = false;
  }
  $$("[data-dev]").forEach(function(b){ b.addEventListener("click", function(){ devShow(b.dataset.dev); }); });
  devShow("laptop");

  /* ---------- 12. quiz ---------- */
  function quizUpdate(q){
    var i = qs.indexOf(q);
    if(q.dataset.done==="1") quiz.right[i] = 1;
    store.set("quiz", quiz);
    var r = Object.keys(quiz.right).length;
    $("#quiz-score").textContent = r>=qs.length ? "All six reviewed. You're ready for the lab!" : r + " of " + qs.length + " questions finished.";
    if(r>=qs.length) stamp("quiz");
  }

  /* ---------- certificate ---------- */
  function code(){
    var s = (store.get("name","")||"").toLowerCase().replace(/\s+/g," ").trim() + "|" + (store.get("finished","")||"");
    var h = 5381; for(var i=0;i<s.length;i++) h = ((h<<5) + h + s.charCodeAt(i)) >>> 0;
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    for(var j=0;j<8;j++){ out += a[h % a.length]; h = Math.floor(h / a.length) ^ (j*7919); h >>>= 0; }
    return "W3-" + out.slice(0,4) + "-" + out.slice(4);
  }
  function countLine(){
    var n = W.stamps.filter(function(s){ return done[s[0]]; }).length;
    return n + " of " + W.stamps.length + " bricks completed";
  }
  function renderCert(fresh){
    var all = W.stamps.every(function(s){ return done[s[0]]; });
    $("#cert-locked").hidden = all; $("#cert-open").hidden = !all;
    if(!all){
      $("#missing").innerHTML = W.stamps.filter(function(s){ return !done[s[0]]; }).map(function(s){ return '<li><button class="btn ghost" data-goto-slide="'+s[2]+'">'+esc(s[1])+' &rarr;</button></li>'; }).join("");
      return;
    }
    if(!store.get("finished","")){
      var d = new Date();
      store.set("finished", d.toLocaleDateString(undefined, {year:"numeric", month:"long", day:"numeric"}) + " at " + d.toLocaleTimeString(undefined, {hour:"numeric", minute:"2-digit"}));
      if(fresh) confetti();
    }
    if(window.Brickies && !$(".cert-crew")){
      var cc = document.createElement("div"); cc.className = "cert-crew"; cc.setAttribute("aria-hidden","true"); $("#cert").parentNode.insertBefore(cc, $("#cert"));
      [["12%",0,"cheer"],["40%",2,"cheer carry"],["70%",4,"cheer"]].forEach(function(f){ window.Brickies.make({look:f[1], parent:cc, pose:f[2], left:f[0]}); });
    }
    var nm = store.get("name","");
    $("#cert-name").textContent = nm || "Add your name below";
    $("#cert-date").textContent = store.get("finished","");
    $("#cert-code").textContent = code();
    $("#cert-count").textContent = countLine();
    if(!fixIn.value) fixIn.value = nm;
  }
  function confetti(){
    if(calm()) return;
    var c = document.createElement("div"); c.className = "confetti"; c.setAttribute("aria-hidden","true");
    var cols = ["#d7261e","#1565c0","#f5c000","#2e8b3e","#f07d16"], h = "";
    for(var i=0;i<70;i++) h += '<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%5]+';animation-delay:'+(Math.random()*1.2)+'s;animation-duration:'+(2+Math.random()*1.6)+'s"></i>';
    c.innerHTML = h; document.body.appendChild(c); setTimeout(function(){ c.remove(); }, 5000);
  }
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title==="Your Master Builder certificate") renderCert(false); });

  function drawCertificate(){
    var W2 = 1600, H2 = 1100, c = document.createElement("canvas"); c.width = W2; c.height = H2;
    var x = c.getContext("2d"), INK = "#1d1f24", cols = ["#d7261e","#1565c0","#f5c000","#2e8b3e","#f07d16"];
    var disp = '"Fredoka", "Trebuchet MS", "Segoe UI", sans-serif', sans = '"Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif';
    x.fillStyle = "#f2f5f8"; x.fillRect(0, 0, W2, H2);
    function brick(bx, by, bw, bh, col){
      x.fillStyle = col; x.beginPath(); x.roundRect ? x.roundRect(bx, by, bw, bh, 8) : x.rect(bx, by, bw, bh); x.fill();
      x.fillStyle = "rgba(0,0,0,.2)"; x.fillRect(bx, by + bh - 10, bw, 10);
      var studs = Math.max(2, Math.round(bw / 46));
      for(var s=0;s<studs;s++){ var cx = bx + (s + .5) * bw / studs; x.fillStyle = col; x.beginPath(); x.ellipse(cx, by, 14, 8, 0, Math.PI, 0); x.fill(); x.fillStyle = "rgba(255,255,255,.25)"; x.fillRect(cx - 10, by - 6, 6, 3); }
    }
    // brick border, top and bottom
    for(var i=0;i<12;i++){ brick(40 + i*128, 60, 120, 44, cols[i%5]); brick(40 + i*128, H2-100, 120, 44, cols[(i+2)%5]); }
    // card
    x.fillStyle = "#fff"; x.strokeStyle = INK; x.lineWidth = 5; x.beginPath(); x.roundRect ? x.roundRect(110, 150, W2-220, H2-300, 26) : x.rect(110, 150, W2-220, H2-300); x.fill(); x.stroke();
    function line(t, y, font, color, maxW){ x.font = font; x.fillStyle = color || INK; x.textAlign = "center";
      var words = String(t).split(" "), cur = "", lines = [];
      words.forEach(function(w){ var test = cur ? cur + " " + w : w; if(x.measureText(test).width > (maxW || W2-360) && cur){ lines.push(cur); cur = w; } else cur = test; });
      lines.push(cur); lines.forEach(function(l, i){ x.fillText(l, W2/2, y + i*Math.round(parseInt(font.match(/(\d+)px/)[1], 10)*1.3)); });
      return lines.length; }
    line("WILMINGTON UNIVERSITY · AI LITERACY FOR EDUCATORS", 225, "bold 28px " + sans, "#1565c0");
    line("Master Builder", 325, "700 92px " + disp, "#d7261e");
    line("This certifies that", 395, "32px " + sans);
    var nm = store.get("name", "") || "Name not entered";
    line(nm, 490, "700 78px " + disp);
    x.fillStyle = "rgba(29,31,36,.25)"; x.fillRect(W2/2-420, 520, 840, 4);
    line("completed The Build Yard, the Week 3 walkthrough: building classroom materials with AI, comparing models on the same brief, and checking every build before it reaches students.", 585, "30px " + sans, INK, W2-420);
    line(countLine() + " · " + store.get("finished", ""), 735, "bold 32px " + sans);
    var code2 = code();
    x.font = "bold 46px ui-monospace, Menlo, Consolas, monospace"; var cw = x.measureText(code2).width + 60;
    x.fillStyle = INK; x.beginPath(); x.roundRect ? x.roundRect(W2/2 - cw/2, 775, cw, 76, 10) : x.rect(W2/2 - cw/2, 775, cw, 76); x.fill();
    x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(code2, W2/2, 830);
    line("Completion code", 892, "26px " + sans, "#5a616c");
    return c;
  }
  $("#cert-dl").addEventListener("click", function(){
    var msg = $("#cert-dl-msg");
    if(!store.get("name", "")){ msg.textContent = "Add your name in the box below first."; fixIn.focus(); return; }
    var fname = "Week3-certificate-" + (store.get("name","").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student") + ".png";
    var c = drawCertificate();
    function fallback(){ var w = window.open(); if(w){ w.document.write('<title>Week 3 certificate</title><p style="font-family:sans-serif">Right-click or long-press the image and choose Save image.</p><img style="max-width:100%" src="' + c.toDataURL("image/png") + '">'); msg.textContent = "Opened in a new tab: save the image from there."; } else msg.textContent = "Your browser blocked the download. Take a screenshot instead."; }
    try{
      c.toBlob(function(blob){
        if(!blob){ fallback(); return; }
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname;
        document.body.appendChild(a); a.click();
        setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
        msg.textContent = "Saved as " + fname + ". Check your Downloads folder, then upload it in Canvas.";
      }, "image/png");
    }catch(e){ fallback(); }
  });

  $("#restart-all").addEventListener("click", function(){
    var b = this;
    if(b.dataset.armed){ ["done","name","quiz","finished","bpTried"].forEach(function(k){ try{ localStorage.removeItem(ID+":"+k); }catch(e){} }); location.hash = "#s1"; location.reload(); }
    else { b.dataset.armed = "1"; b.textContent = "Press again to erase your progress and start over"; setTimeout(function(){ delete b.dataset.armed; b.textContent = "Start the walkthrough over (clears this browser's progress)"; }, 5000); }
  });

  renderStamps(false);
})();
