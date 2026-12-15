/* ===== Week 2 Digital Learning Module, "The Game Plan": activities, the drive chart, game ball certificate ===== */
(function(){
  "use strict";
  var W = window.W2, K = window.DeckKit, ID = window.DECK.id, GP = window.GP;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var esc = K.esc;
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  var store = {
    get:function(k, d){ try{ var v = localStorage.getItem(ID+":"+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } },
    set:function(k, v){ try{ localStorage.setItem(ID+":"+k, JSON.stringify(v)); }catch(e){} }
  };
  var calm = function(){ return document.body.classList.contains("calm"); };
  var UNIT = "plays", TOTAL = W.stamps.length;
  GP.defs();

  /* number the plays in order */
  var stopN = 0;
  $$(".kicker").forEach(function(k){ if(/^Play X/.test(k.textContent)){ stopN++; k.textContent = k.textContent.replace("Play X", "Play " + stopN); } });

  /* ---------- Coach Wildcat on every page ---------- */
  $("#scene-title").innerHTML = GP.stadium({ id: "st1", boardX: 395, boardY: 44 });
  var cats = {};
  cats.title = GP.mount($("#cat-title"), { pose: GP.POSES.hold, prop: "clipboard", say: W.tips.title, label: "Coach Wildcat, the Wilmington University Wildcat in a green WU sweater and a coach's headset, holding a clipboard" });
  var peekProps = { clarity:"football", mixer:"sheet", keys:"clipboard", craftsort:"clipboard", desk:"pointer", test:"whistle", middle:"sheet", habits:"flag", rails:"clipboard", factcheck:"magnifier", confab:"magnifier", reduce:"flag", routine:"clipboard", quiz:"football" };
  $$(".slide").forEach(function(s){
    var badge = $("[data-badge]", s), sheet = $(".sheet", s), key = badge ? badge.dataset.badge : (s.dataset.title === "Your drive chart" ? "drive" : null);
    if(!sheet || !key || !W.tips[key]) return;
    var d = document.createElement("div"); d.className = "gp-cat peek";
    sheet.insertBefore(d, sheet.firstChild); sheet.classList.add("has-peek");
    cats[key] = GP.mount(d, { bust: true, pose: GP.POSES.hold, prop: peekProps[key] || "clipboard", say: W.tips[key] });
  });

  /* ---------- plays finished (kept under the same keys as before, so saved progress carries over) ---------- */
  var done = store.get("done", {});
  function nDone(){ return W.stamps.filter(function(s){ return done[s[0]]; }).length; }
  function countLine(){ return nDone() + " of " + TOTAL + " " + UNIT + " completed"; }
  function stamp(id){
    if(done[id]) return;
    done[id] = Date.now(); store.set("done", done);
    renderStamps(true);
    var n = nDone(), nm = (W.stamps.filter(function(s){ return s[0]===id; })[0] || [0, ""])[1];
    toast(n >= TOTAL ? "TOUCHDOWN!" : "FIRST DOWN!", n >= TOTAL ? "All " + TOTAL + " plays finished. Your game ball certificate is unlocked." : nm + " · " + n + " of " + TOTAL + " plays · ball on " + spot(n), n >= TOTAL);
    if(cats[id]) cats[id].cheer(1600);
  }
  function spot(n){
    var y = Math.round(100*n/TOTAL);
    return y >= 100 ? "the goal line" : y === 50 ? "midfield" : y < 50 ? "your own " + Math.max(1, y) : "the opponent's " + (100-y);
  }
  var toastEl = null, toastT = null;
  function toast(big, small, td){
    if(!toastEl){ toastEl = document.createElement("div"); toastEl.className = "fd-toast"; toastEl.setAttribute("role", "status"); document.body.appendChild(toastEl); }
    toastEl.className = "fd-toast" + (td ? " td" : "");
    toastEl.innerHTML = '<span class="fd-ref" aria-hidden="true">' + GP.ballSvg(46) + '</span><span><b>' + esc(big) + '</b><small>' + esc(small) + '</small></span>';
    void toastEl.offsetWidth; toastEl.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(function(){ toastEl.classList.remove("show"); }, td ? 6000 : 3600);
  }

  /* ---------- the drive chart ---------- */
  var FX0 = 100, FW = 1000;
  function xOf(k){ return FX0 + FW*k/TOTAL; }
  function buildDrive(){
    var o = '<svg viewBox="0 0 1200 260" aria-hidden="true"><defs><linearGradient id="dr-ez" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84f"/><stop offset="1" stop-color="#e0a800"/></linearGradient></defs>';
    o += '<rect x="0" y="0" width="1200" height="260" rx="14" fill="#178443"/>';
    for(var i=0;i<10;i++) if(i%2===0) o += '<rect x="'+(FX0+i*100)+'" y="0" width="100" height="260" fill="#fff" opacity=".07"/>';
    o += '<rect x="0" y="0" width="100" height="260" fill="#0b5a2b"/><rect x="1100" y="0" width="100" height="260" fill="url(#dr-ez)"/>';
    o += '<text transform="translate(60 130) rotate(-90)" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="34" letter-spacing="6" fill="#fff" opacity=".85">KICKOFF</text>';
    o += '<text transform="translate(1162 130) rotate(90)" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="34" letter-spacing="6" fill="#0b3d22">WILDCATS</text>';
    var nums = [10,20,30,40,50,40,30,20,10];
    for(var y=0;y<=20;y++){
      var x = FX0 + y*50;
      o += '<path d="M'+x+' 0 V260" stroke="#fff" stroke-width="'+(y===0||y===20?5:y%2?1.5:3)+'" opacity="'+(y%2?.5:.9)+'"/>';
      if(y%2===0 && y>0 && y<20){ o += '<text x="'+x+'" y="38" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="26" fill="#fff" opacity=".85" transform="rotate(180 '+x+' 29)">'+nums[y/2-1]+'</text><text x="'+x+'" y="244" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="26" fill="#fff" opacity=".85">'+nums[y/2-1]+'</text>'; }
    }
    for(var h=1;h<100;h++){ if(h%5) o += '<path d="M'+(FX0+h*10)+' 84 v8 M'+(FX0+h*10)+' 168 v8" stroke="#fff" stroke-width="1.5" opacity=".7"/>'; }
    /* goalpost seen from above */
    o += '<g transform="translate(1188 130)" stroke="#fff3b0" stroke-width="5" stroke-linecap="round"><path d="M0 -34 V34"/><path d="M0 -34 h-12 M0 34 h-12"/></g>';
    o += '<path id="dr-trail" d="M'+FX0+' 130 H'+FX0+'" stroke="#ffd400" stroke-width="8" stroke-linecap="round" opacity=".9"/>';
    o += '<path id="dr-los" d="M0 0 V260" stroke="#3aa0ff" stroke-width="5" opacity=".95"/><path id="dr-fd" d="M0 0 V260" stroke="#ffd400" stroke-width="5" opacity=".95"/>';
    W.stamps.forEach(function(s, i){
      o += '<g class="dr-mk" data-k="'+(i+1)+'" transform="translate('+xOf(i+1)+' 130)"><circle r="17" fill="#0b3d22" stroke="#fff" stroke-width="3"/><text y="6.5" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="18" fill="#fff">'+(i+1)+'</text></g>';
    });
    o += '<g id="dr-ball" transform="translate('+FX0+' 130)"><g class="dr-bob"><ellipse cx="0" cy="22" rx="20" ry="5" fill="#000" opacity=".3"/><g transform="translate(0 -16) rotate(-20)"><ellipse rx="25" ry="15" fill="#8a4b1d" stroke="#1d1a16" stroke-width="3"/><path d="M-17 -10 Q-12 0 -17 10 M17 -10 Q12 0 17 10" fill="none" stroke="#fff" stroke-width="3"/><path d="M-8 -2 H8 M-5 -6 V2 M0 -6 V2 M5 -6 V2" stroke="#fff" stroke-width="2"/></g></g></g>';
    o += '<text id="dr-td" x="600" y="100" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="52" letter-spacing="8" fill="#ffd400" stroke="#0b3d22" stroke-width="8" paint-order="stroke" opacity="0">TOUCHDOWN!</text>';
    $("#drive").innerHTML = o + '</svg>';
  }
  function paintDrive(){
    var n = nDone(), x = xOf(n);
    $("#dr-ball").style.transform = "translate(" + x + "px,130px)";
    $("#dr-trail").setAttribute("d", "M" + FX0 + " 130 H" + x);
    $("#dr-los").setAttribute("transform", "translate(" + x + " 0)");
    $("#dr-fd").setAttribute("transform", "translate(" + xOf(Math.min(TOTAL, n+1)) + " 0)");
    $("#dr-fd").style.opacity = n >= TOTAL ? 0 : .95; $("#dr-los").style.opacity = n >= TOTAL ? 0 : .95;
    $("#dr-td").style.opacity = n >= TOTAL ? 1 : 0;
    $$(".dr-mk").forEach(function(g){
      var d = !!done[W.stamps[+g.dataset.k-1][0]];
      g.classList.toggle("done", d);
      $("circle", g).setAttribute("fill", d ? "#ffd400" : "#0b3d22");
      $("text", g).setAttribute("fill", d ? "#0b3d22" : "#fff");
      $("text", g).textContent = d ? "✓" : g.dataset.k;
    });
    var next = W.stamps.filter(function(s){ return !done[s[0]]; })[0];
    $("#drive-call").innerHTML = n >= TOTAL ? "<b>Touchdown!</b> All " + TOTAL + " plays finished. Your game ball certificate is unlocked on the last pages."
      : "<b>" + n + " of " + TOTAL + " plays finished.</b> Ball on " + spot(n) + ". Next play: <b>" + esc(next[1]) + "</b>.";
  }
  function renderStamps(fresh){
    var n = 0;
    $("#passport").innerHTML = W.stamps.map(function(s, i){
      if(!s[2]){ var bd = document.querySelector('[data-badge="'+s[0]+'"]'); s[2] = bd ? $$(".slide").indexOf(bd.closest(".slide")) + 1 : 1; }
      var d = !!done[s[0]]; if(d) n++;
      return '<button class="stamp'+(d?' done':'')+'" data-goto-slide="'+s[2]+'"><span class="dot">'+(d?'✓':(i+1))+'</span><span>'+esc(s[1])+'<span class="sr-only">'+(d?' (finished)':' (not finished yet)')+'</span></span></button>';
    }).join("");
    $$("[data-badge]").forEach(function(b){ b.classList.toggle("show", !!done[b.dataset.badge]); });
    var t = $(".deck-title small"); if(t) t.textContent = "Week 2 Digital Learning Module · " + n + " of " + TOTAL + " " + UNIT;
    paintDrive();
    renderCert(fresh);
  }
  document.addEventListener("click", function(e){ var b = e.target.closest("[data-goto-slide]"); if(b) K.go(+b.dataset.gotoSlide - 1); });
  buildDrive();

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

  /* ---------- typing helper ---------- */
  function typeInto(el, text, speed, cb){
    if(el._tw) clearTimeout(el._tw);
    if(calm()){ el.textContent = text; if(cb) cb(); return; }
    var i = 0; speed = speed || 12;
    (function step(){
      i = Math.min(text.length, i + 3);
      el.innerHTML = esc(text.slice(0, i)) + '<span class="cur"></span>';
      if(i < text.length) el._tw = setTimeout(step, speed);
      else { el.innerHTML = esc(text); if(cb) cb(); }
    })();
  }

  /* ---------- generic activity -> play wiring ---------- */
  var sortMap = { "sort-craft":"craftsort", "sort-habits":"habits" };
  document.addEventListener("deck:sort", function(e){ var id = sortMap[e.detail.el.id]; if(id && e.detail.ok===e.detail.all) stamp(id); });
  var ordMap = { "ord-clarity":"clarity", "ord-verify":"routine" };
  document.addEventListener("deck:order", function(e){ var id = ordMap[e.detail.el.id]; if(id && e.detail.ok===e.detail.all) stamp(id); });

  /* ---------- 1. same topic: two play diagrams ---------- */
  var OL = [[150,140,"o"],[175,140,"o"],[200,140,"o"],[225,140,"o"],[250,140,"o"],[200,166,"q"],[60,140,"o"],[340,140,"o"],[236,184,"o"],[282,140,"o"]];
  var DEF = [[160,112,"x"],[200,110,"x"],[240,112,"x"],[96,84,"x"],[304,84,"x"],[200,56,"x"],[130,40,"x"]];
  $("#play-a").innerHTML = GP.playSvg({ id:"pa", w:400, h:210, label:"Play diagram: after the vague call, every player runs a different way and the play breaks down", players: OL.concat(DEF),
    routes: [
      { who:6, d:"M60 132 Q24 104 66 100 Q112 96 84 168", color:"#ffd9d2" }, { who:7, d:"M340 132 Q372 96 322 96 Q284 96 312 172", color:"#ffd9d2" },
      { who:8, d:"M236 184 Q206 150 168 186", color:"#ffd9d2" }, { who:5, d:"M200 166 Q246 196 176 198", color:"#ffd9d2" },
      { who:9, d:"M282 132 Q300 160 336 158", color:"#ffd9d2" }, { who:1, d:"M175 132 Q192 110 216 124", color:"#ffd9d2" }, { who:3, d:"M225 132 Q208 106 184 120", color:"#ffd9d2" }
    ],
    labels: [[46,92,"?","q"],[352,88,"?","q"],[150,196,"?","q"],[330,146,"?","q"],[200,30,"BROKEN PLAY","res",null,22,"#ffe66b"]] });
  $("#play-b").innerHTML = GP.playSvg({ id:"pb", w:400, h:210, label:"Play diagram: after the clear call, every player runs an assigned route and the pass is caught", players: OL.concat(DEF),
    routes: [
      { who:6, d:"M60 132 V74 L118 30" }, { who:7, d:"M340 132 V86 H278" }, { who:9, d:"M282 132 V104 L322 74" },
      { who:8, d:"M236 184 Q274 180 304 152" }, { who:5, d:"M200 166 V190" },
      { d:"M200 190 Q140 86 118 34", color:"#fff", w:3, cls:"pass" }
    ],
    labels: [[258,30,"TOUCHDOWN!","res",null,22,"#ffe66b"]] });
  $("#tw-run").addEventListener("click", function(){
    var a = $("#play-a svg"), b = $("#play-b svg");
    [a, b].forEach(function(s){ s.classList.remove("ran"); GP.resetPlay(s); });
    GP.runPlay(a, { stagger:90, dur:1300, done:function(){ a.classList.add("ran"); } });
    GP.runPlay(b, { stagger:160, dur:1000, done:function(){ b.classList.add("ran"); } });
    typeInto($("#tw-a"), W.twA, 14); typeInto($("#tw-b"), W.twB, 14);
  });

  /* ---------- 2. the huddle (prompt mixer) ---------- */
  var mixOn = {ex:0, con:0, aud:0}, mixTried = store.get("mixTried", {});
  var GUESS = [["Style","ex"],["How many","con"],["Length","con"],["Question type","con"],["Reading level","aud"],["Tie to your class","aud"]];
  var HELM = '<svg viewBox="0 0 32 26" aria-hidden="true"><path d="M3 16 Q3 3 16 3 Q28 3 29 14 L29 17 H18 V22 H7 Q3 22 3 16 Z" fill="currentColor" stroke="#1d1a16" stroke-width="2"/><path d="M18 17 H30 M22 17 V23 H30" fill="none" stroke="#1d1a16" stroke-width="2" stroke-linecap="round"/></svg>';
  function mixRender(){
    var p = W.mix.base, keyS = "";
    ["ex","con","aud"].forEach(function(k){ if(mixOn[k]) p += W.mix.add[k]; keyS += mixOn[k] ? "1" : "0"; });
    $("#mix-prompt").textContent = p;
    typeInto($("#mix-out"), W.mix.out[keyS], 8);
    var g = GUESS.filter(function(x){ return !mixOn[x[1]]; }).length;
    $("#mix-guess").innerHTML = GUESS.map(function(x){ var told = !!mixOn[x[1]]; return '<span class="gchip'+(told?' told':'')+'">'+HELM+'<span>'+esc(x[0])+'<small>'+(told?'you told it':'guessing')+'</small></span></span>'; }).join("") +
      '<p class="small" style="margin:6px 0 0;flex-basis:100%">' + (g ? "The model is guessing at <b>" + g + " of 6</b> things." : "<b>Nothing left to guess.</b> Every sticker is green.") + '</p>';
    var notes = ["ex","con","aud"].filter(function(k){ return mixOn[k]; }).map(function(k){ return "<p style='margin:0 0 6px'>" + W.mix.note[k] + "</p>"; });
    var n = Object.keys(mixTried).length;
    $("#mix-note").innerHTML = "<p class='coach-tag'>Coach's note</p>" + (notes.length ? notes.join("") : "<p style='margin:0 0 6px'>With no adjustments, the model guesses at level, length, and style. Here it wrote for high school biology.</p>") +
      "<p class='small' style='margin:0'>" + (n>=3 ? "You've tried all three." : n + " of 3 adjustments tried.") + "</p>";
  }
  $$("[data-mix]").forEach(function(b){
    b.addEventListener("click", function(){
      var k = b.dataset.mix; mixOn[k] = mixOn[k] ? 0 : 1; b.setAttribute("aria-pressed", mixOn[k] ? "true" : "false");
      if(mixOn[k]){ mixTried[k] = 1; store.set("mixTried", mixTried); }
      mixRender();
      if(Object.keys(mixTried).length>=3) stamp("mixer");
    });
  });
  mixRender();

  /* ---------- 3. CRAFT jerseys ---------- */
  var keySeen = {};
  $$(".key").forEach(function(b){
    b.addEventListener("click", function(){
      var k = W.keys[+b.dataset.k]; keySeen[b.dataset.k] = 1;
      $$(".key").forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
      b.classList.add("seen");
      var c = $("#key-card");
      c.innerHTML = "<h3><span>" + esc(k[0]) + "</span> is for " + esc(k[1]) + "</h3><p class='onfield'>" + esc(k[4]) + "</p><p>" + esc(k[2]) + "</p><p class='tw-label'>Example</p><div class='tw' style='min-height:0'></div><p class='small' style='margin:8px 0 0'>" + Object.keys(keySeen).length + " of 5 players sent in.</p>";
      typeInto($(".tw", c), k[3], 18);
      if(Object.keys(keySeen).length>=5) stamp("keys");
    });
  });

  /* ---------- 5. chalk talk ---------- */
  var deskPick = {};
  var FLAG = '<svg class="pflag" viewBox="0 0 26 22" aria-hidden="true"><path d="M3 20 Q8 2 22 3 Q16 9 23 15 Q12 13 8 21 Z" fill="#ffd400" stroke="#1d1a16" stroke-width="2" stroke-linejoin="round"/></svg>';
  $("#desk").innerHTML = W.desk.map(function(row, r){
    return '<div class="desk-row"><div class="let" aria-hidden="true">'+row[0]+'</div><div><div class="desk-opts" role="group" aria-label="'+esc(W.keys[r][1])+' choices">' +
      row[1].map(function(o, i){ return '<button data-r="'+r+'" data-i="'+i+'">'+esc(o[0])+'</button>'; }).join("") +
      '</div><p class="editor-note" aria-live="polite"></p></div></div>';
  }).join("");
  $("#desk-board").innerHTML = GP.playSvg({ id:"pd", chalk:true, w:400, h:230, label:"Chalkboard play diagram: one route is drawn for each strong CRAFT line you pick",
    players: [[80,176,"o","C"],[140,176,"o","R"],[200,176,"o","A"],[260,176,"o","F"],[320,176,"o","T"],[110,128,"x"],[232,132,"x"],[292,100,"x"],[168,50,"x"]],
    routes: [ { who:0, d:"M80 164 V96 L44 58", color:"#fff4a8" }, { who:1, d:"M140 164 V116 L178 78", color:"#fff4a8" }, { who:2, d:"M200 164 V44", color:"#fff4a8" }, { who:3, d:"M260 164 V112 L226 70", color:"#fff4a8" }, { who:4, d:"M320 164 V96 L356 58", color:"#fff4a8" } ],
    labels: [[200,24,"PLAY: FRACTION REVIEW","ttl",null,15],[200,216,"0 of 5 routes drawn","cnt",null,14],[300,40,"READY TO RUN!","res",null,18,"#ffe66b"]] });
  var deskSvg = $("#desk-board svg");
  function deskRoute(r, on){
    var p = $('.gp-route[data-i="'+r+'"]', deskSvg), pl = $('.gp-pl[data-i="'+r+'"]', deskSvg);
    if(on){ if(p.dataset.on !== "1"){ p.dataset.on = "1"; GP.runPlay(deskSvg, { only:[r], dur:900 }); } }
    else { p.dataset.on = "0"; p.style.strokeDashoffset = "1"; p.style.opacity = "0"; if(pl && pl._home) pl.setAttribute("transform", pl._home); }
    var n = Object.keys(deskPick).length;
    $(".gp-lab.cnt", deskSvg).textContent = n + " of 5 routes drawn";
    deskSvg.classList.toggle("ran", n === W.desk.length);
  }
  function deskOut(){
    $("#desk-out").innerHTML = W.desk.map(function(row, r){ return deskPick[r]!==undefined ? '<span class="got">' + esc(row[1][deskPick[r]][0]) + '</span>' : '<span class="gap">[' + esc(W.keys[r][1]) + ']</span>'; }).join(" ");
  }
  $$("#desk button").forEach(function(b){
    b.addEventListener("click", function(){
      var r = +b.dataset.r, i = +b.dataset.i, o = W.desk[r][1][i], note = b.closest(".desk-row").querySelector(".editor-note");
      if(o[1]){
        $$("button", b.parentNode).forEach(function(x){ x.classList.remove("picked"); });
        b.classList.add("picked"); b.classList.remove("struck"); deskPick[r] = i;
        note.className = "editor-note good"; note.innerHTML = "<b>Coach:</b> Strong. That's in the game plan.";
        deskRoute(r, true);
      } else {
        b.classList.add("struck"); b.classList.remove("picked");
        if(deskPick[r]===i) delete deskPick[r];
        note.className = "editor-note"; note.innerHTML = FLAG + "<b>Flag:</b> " + esc(o[2]) + " Try another line.";
        if(deskPick[r]===undefined) deskRoute(r, false);
      }
      deskOut();
      if(Object.keys(deskPick).length===W.desk.length) stamp("desk");
    });
  });
  deskOut();

  /* ---------- MCQ-driven plays ---------- */
  var quiz = store.get("quiz", {right:{}}), qs = $$("#quiz .mcq"), tests = $$("[data-test]");
  document.addEventListener("deck:mcq", function(e){
    var q = e.detail.q;
    if(q.hasAttribute("data-test")){ if(tests.every(function(t){ return t.dataset.done==="1"; })) stamp("test"); }
    if(q.id==="mcq-mid" && q.dataset.done==="1") stamp("middle");
    if(q.id==="mcq-reduce") checkReduce();
    if(q.hasAttribute("data-quiz")) quizUpdate(q);
  });

  /* ---------- 7. lost in the middle ---------- */
  var stack = $("#stack"), midTried = {};
  (function(){ var h = ""; for(var i=0;i<20;i++) h += '<div class="pg"><i></i></div>'; stack.innerHTML = h; })();
  var CX = 50, CY = 20, CWm = 390, CHm = 180;
  var chart = $("#mid-chart");
  (function(){
    svgEl("rect", {x:CX, y:CY, width:CWm, height:CHm, fill:"#178443", rx:6}, chart);
    for(var s=0;s<5;s++) if(s%2===0) svgEl("rect", {x:CX+s*CWm/5, y:CY, width:CWm/5, height:CHm, fill:"#fff", opacity:.07}, chart);
    for(var l=1;l<5;l++) svgEl("line", {x1:CX+l*CWm/5, y1:CY, x2:CX+l*CWm/5, y2:CY+CHm, stroke:"#fff", "stroke-width":1.5, opacity:.6}, chart);
    [0,50,100].forEach(function(v){ var y = CY + CHm - v/100*CHm; svgEl("text", {x:CX-8, y:y+4, "text-anchor":"end", "font-size":12, fill:"#16241b"}, chart).textContent = v + "%"; svgEl("line", {x1:CX, y1:y, x2:CX+CWm, y2:y, stroke:"#fff", "stroke-width":1, opacity:.35, "stroke-dasharray":"4 5"}, chart); });
    var pts = []; for(var p=1;p<=20;p++) pts.push((CX + (p-1)/19*CWm) + "," + (CY + CHm - W.mid(p)/100*CHm));
    var path = svgEl("polyline", {points:pts.join(" "), fill:"none", stroke:"#ffd400", "stroke-width":4, "stroke-linejoin":"round", "stroke-linecap":"round"}, chart);
    path.style.strokeDasharray = 1000; path.style.strokeDashoffset = 1000; path.style.transition = "stroke-dashoffset 1.6s ease";
    chart._path = path;
    svgEl("text", {x:CX, y:CY+CHm+20, "font-size":12, fill:"#16241b"}, chart).textContent = "Start";
    svgEl("text", {x:CX+CWm/2, y:CY+CHm+20, "font-size":12, fill:"#16241b", "text-anchor":"middle"}, chart).textContent = "Middle";
    svgEl("text", {x:CX+CWm, y:CY+CHm+20, "font-size":12, fill:"#16241b", "text-anchor":"end"}, chart).textContent = "End";
    svgEl("text", {x:CX+CWm/2, y:CY+CHm+40, "font-size":12, fill:"#4a574e", "text-anchor":"middle"}, chart).textContent = "Where the key fact sits in the input (illustrative)";
    var g = svgEl("g", {}, chart); chart._dot = g;
    svgEl("ellipse", {rx:14, ry:9, fill:"#8a4b1d", stroke:"#fff", "stroke-width":2.5}, g);
    svgEl("path", {d:"M-6 0 H6 M-3 -3 V3 M0 -3 V3 M3 -3 V3", stroke:"#fff", "stroke-width":1.4, fill:"none"}, g);
    chart._lab = svgEl("text", {"font-size":13, "font-weight":700, fill:"#fff", stroke:"#0b3d22", "stroke-width":3, "paint-order":"stroke", "text-anchor":"middle"}, chart);
  })();
  function midDraw(){
    var p = +$("#mid-pos").value, v = W.mid(p);
    $("#mid-pos-v").textContent = p + (p===1?"st":p===2?"nd":p===3?"rd":"th") + " of 20";
    $$(".pg", stack).forEach(function(g, i){
      var w = stack.clientWidth || 400, step = (w - 130) / 19;
      g.style.left = (i*step) + "px"; g.style.top = (i%2 ? 14 : 4) + "px";
      g.classList.toggle("key-pg", i===p-1);
    });
    var x = CX + (p-1)/19*CWm, y = CY + CHm - v/100*CHm;
    chart._dot.setAttribute("transform", "translate(" + x + " " + y + ")");
    chart._lab.setAttribute("x", Math.min(Math.max(x, CX+34), CX+CWm-34)); chart._lab.setAttribute("y", y-18); chart._lab.textContent = v + "% used";
    midTried[p<=4 ? "start" : p>=17 ? "end" : "mid"] = 1;
    var n = Object.keys(midTried).length;
    $("#mid-msg").innerHTML = (p>=7 && p<=14 ? "<b>Buried in the middle:</b> the model is most likely to miss it here. " : p<=4 ? "<b>At the start:</b> the model is likely to use it. " : p>=17 ? "<b>At the end:</b> also well remembered. " : "") +
      (n>=3 ? "You've tried the start, middle, and end. Answer the question below." : "Try the start, the middle, and the end (" + n + " of 3).");
    if(n>=3) $("#mcq-mid").hidden = false;
  }
  $("#mid-pos").addEventListener("input", midDraw);
  document.addEventListener("deck:slide", function(e){
    if(e.detail.slide.dataset.title==="A thick playbook: lost in the middle"){ midDraw(); setTimeout(function(){ chart._path.style.strokeDashoffset = 0; }, 60); }
  });
  window.addEventListener("resize", function(){ midDraw(); });
  midTried = {}; // the first draw shouldn't count until the student moves it (entering the slide records "start", which is where it begins)

  /* ---------- 9. guardrails: where does each pass land? ---------- */
  var railOn = [0,0,0], railTried = {};
  (function(){
    var o = '<svg viewBox="0 0 400 226" role="img" aria-label="A field seen from above. Passes that land in bounds are claims the reading supports. A pass out of bounds is a claim the reading never made."><defs><pattern id="gf-oob" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#5b2a22"/><rect width="5" height="10" fill="#6d342a"/></pattern></defs>';
    o += '<rect width="400" height="226" rx="10" fill="url(#gf-oob)"/>';
    o += '<rect x="14" y="56" width="372" height="170" fill="#178443"/>';
    for(var i=0;i<4;i++) if(i%2===0) o += '<rect x="14" y="'+(56+i*42.5)+'" width="372" height="42.5" fill="#fff" opacity=".07"/>';
    o += '<g stroke="#fff" stroke-width="1.5" opacity=".6"><path d="M14 98.5 H386 M14 141 H386 M14 183.5 H386"/></g>';
    o += '<rect x="14" y="56" width="372" height="172" fill="none" stroke="#fff" stroke-width="4"/>';
    o += '<text x="22" y="24" font-family="Anton,Impact,sans-serif" font-size="15" letter-spacing="2" fill="#ffd9d2">OUT OF BOUNDS</text><text x="22" y="42" font-size="11.5" fill="#ffd9d2">not in your reading</text>';
    o += '<text x="26" y="196" font-family="Anton,Impact,sans-serif" font-size="14" letter-spacing="1.5" fill="#fff" opacity=".92">IN BOUNDS</text><text x="26" y="212" font-size="11.5" fill="#fff" opacity=".92">in your reading</text>';
    o += '<path id="gf-p1" d="M200 196 Q150 112 112 100" fill="none" stroke="#ffd400" stroke-width="3" stroke-dasharray="7 6" opacity="0"/>';
    o += '<path id="gf-p2" d="M204 196 Q292 110 316 26" fill="none" stroke="#ff9d8f" stroke-width="3" stroke-dasharray="7 6" opacity="0"/>';
    o += '<g transform="translate(92 112)"><circle r="13" fill="#0b5a2b" stroke="#fff" stroke-width="3"/><text y="4" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">¶1</text></g>';
    o += '<text x="92" y="140" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">3,000 miles</text>';
    o += '<g id="gf-c1" opacity="0" transform="translate(140 84)"><rect x="-17" y="-11" width="34" height="18" rx="4" fill="#fff"/><text y="3" text-anchor="middle" font-size="11" font-weight="700" fill="#0b5a2b">[¶1]</text></g>';
    o += '<g id="gf-ok" opacity="0" transform="translate(60 100)"><circle r="11" fill="#fff"/><path d="M-5 0 l4 4 l7 -8" fill="none" stroke="#178443" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></g>';
    o += '<g id="gf-bad" opacity="0" transform="translate(318 24)"><path d="M-2 14 Q4 -6 18 -5 Q12 1 19 7 Q8 5 4 15 Z" fill="#ffd400" stroke="#1d1a16" stroke-width="2"/><text x="-10" y="-2" text-anchor="end" font-size="11.5" font-weight="700" fill="#fff">a made-up reason</text><text x="-10" y="12" text-anchor="end" font-size="11.5" font-weight="700" fill="#fff">for 2023</text></g>';
    o += '<g id="gf-c3" opacity="0" transform="translate(356 44)"><rect x="-21" y="-11" width="42" height="18" rx="4" fill="#fff"/><text y="3" text-anchor="middle" font-size="11" font-weight="700" fill="#b3261e">[¶3]?</text></g>';
    o += '<g id="gf-to" opacity="0" transform="translate(272 168)"><path d="M-62 -18 H62 Q70 -18 70 -10 V10 Q70 18 62 18 H-40 L-58 30 L-52 18 H-62 Q-70 18 -70 10 V-10 Q-70 -18 -62 -18 Z" fill="#fff" stroke="#1d1a16" stroke-width="2.5"/><text y="-2" text-anchor="middle" font-size="11" font-weight="700" fill="#16241b">Time out: "The reading</text><text y="11" text-anchor="middle" font-size="11" font-weight="700" fill="#16241b">doesn\'t say why."</text></g>';
    o += '<g transform="translate(200 200)"><circle r="14" fill="#f2b705" stroke="#fff" stroke-width="3"/><text y="4.5" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="13" fill="#1d1a16">AI</text></g>';
    o += '<g id="gf-ball" transform="translate(200 186)"><ellipse rx="9" ry="5.5" fill="#8a4b1d" stroke="#1d1a16" stroke-width="1.5"/><path d="M-4 0 H4" stroke="#fff" stroke-width="1.4"/></g>';
    $("#ground-field").innerHTML = o + '</svg>';
  })();
  var gfRun = 0;
  function fly(pathEl, ms, cb){
    var ball = $("#gf-ball"), len = pathEl.getTotalLength(), run = gfRun;
    pathEl.style.opacity = 1;
    if(calm()){ var e = pathEl.getPointAtLength(len); ball.setAttribute("transform", "translate(" + e.x + " " + e.y + ")"); cb(); return; }
    var t0 = performance.now();
    (function st(now){
      if(run !== gfRun) return;
      var t = Math.min(1, (now-t0)/ms), p = pathEl.getPointAtLength(len*t);
      ball.setAttribute("transform", "translate(" + p.x.toFixed(1) + " " + p.y.toFixed(1) + ") rotate(" + (t*540).toFixed(0) + ")");
      if(t < 1) requestAnimationFrame(st); else cb();
    })(t0);
  }
  function groundPlay(key, good){
    gfRun++; var run = gfRun, cite = key[1] === "1";
    ["gf-p1","gf-p2","gf-c1","gf-ok","gf-bad","gf-c3","gf-to"].forEach(function(i){ $("#"+i).style.opacity = 0; });
    $("#gf-ball").setAttribute("transform", "translate(200 186)");
    fly($("#gf-p1"), 650, function(){
      if(run !== gfRun) return;
      $("#gf-ok").style.opacity = 1; if(cite) $("#gf-c1").style.opacity = 1;
      setTimeout(function(){
        if(run !== gfRun) return;
        if(good){ $("#gf-ball").setAttribute("transform", "translate(200 186)"); $("#gf-to").style.opacity = 1; }
        else { $("#gf-ball").setAttribute("transform", "translate(204 186)"); fly($("#gf-p2"), 750, function(){ if(run !== gfRun) return; $("#gf-bad").style.opacity = 1; if(cite) $("#gf-c3").style.opacity = 1; }); }
      }, calm() ? 0 : 380);
    });
    $("#ground-cap").innerHTML = "<b>Pass 1</b> (how far): caught in bounds" + (cite ? ", with a citation you can check" : "") + ". <b>Pass 2</b> (why numbers dropped): " +
      (good ? "no throw. The model calls time out and says the reading doesn't cover it." : "thrown out of bounds. The reading never says this" + (cite ? ", and the citation points to a paragraph that doesn't support it." : "."));
  }
  function railRender(){
    var key = railOn.join(""), r = W.rails[key];
    var out = $("#rail-out");
    typeInto(out, r[0], 10, function(){
      out.insertAdjacentHTML("beforeend", '<span class="flag ' + r[1] + '">' + (r[1]==="good" ? "Better" : "Problem") + '</span>');
    });
    $("#rail-note").innerHTML = "<b>Coach:</b> " + esc(r[2]);
    groundPlay(key, r[1] === "good");
    railTried[key] = 1;
    var each = [0,1,2].every(function(g){ return Object.keys(railTried).some(function(k){ return k[g]==="1"; }); });
    if(each && railTried["111"]) stamp("rails");
  }
  $$(".rail").forEach(function(b){
    b.addEventListener("click", function(){
      var g = +b.dataset.g; railOn[g] = railOn[g] ? 0 : 1; b.setAttribute("aria-pressed", railOn[g] ? "true" : "false");
      railRender();
    });
  });
  $("#rail-out").textContent = W.rails["000"][0];
  $("#rail-note").innerHTML = "<b>Coach:</b> No guardrails yet. " + esc(W.rails["000"][2]);
  $("#ground-cap").textContent = "Switch on a guardrail to run the play.";
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title==="Grounding: the game plan" && !Object.keys(railTried).length) groundPlay("000", false); });

  /* ---------- 10. film room ---------- */
  var claimOk = store.get("claims", {});
  $("#claims").innerHTML = W.claims.map(function(c, i){
    return '<div class="claimrow" data-c="'+i+'"><p class="ctext"><b>Clip '+(i+1)+':</b> '+esc(c[0])+' <span class="cite">[¶'+c[1]+']</span></p>' +
      '<div class="cbtns" role="group" aria-label="Your call on claim '+(i+1)+'"><button data-s="v">VERIFIED</button><button data-s="c">CORRECTION</button><button data-s="n">NOT IN SOURCE</button></div><p class="cfb" aria-live="polite"></p></div>';
  }).join("");
  function solveClaim(row, i, anim){
    var c = W.claims[i];
    row.classList.add("solved");
    row.querySelector(".cfb").innerHTML = "<b>Good call.</b> " + esc(c[3]);
    var s = document.createElement("span"); s.className = "rubber " + c[2]; s.textContent = W.stampNames[c[2]];
    if(!anim) s.style.animation = "none";
    row.appendChild(s);
  }
  $$("#claims .claimrow").forEach(function(row){
    var i = +row.dataset.c, c = W.claims[i], miss = 0;
    if(claimOk[i]) solveClaim(row, i, false);
    row.addEventListener("mouseenter", function(){ lit(c[1]); });
    row.addEventListener("focusin", function(){ lit(c[1]); });
    $$("button", row).forEach(function(b){
      b.addEventListener("click", function(){
        lit(c[1]);
        if(b.dataset.s===c[2]){
          claimOk[i] = 1; store.set("claims", claimOk); solveClaim(row, i, true);
          if(Object.keys(claimOk).length===W.claims.length) stamp("factcheck");
        } else {
          miss++;
          row.querySelector(".cfb").innerHTML = FLAG + "<b>Not quite.</b> " + (miss>=2 ? "<b>Hint:</b> " + esc(c[5]) : "<b>Clue:</b> " + esc(c[4])) + " Make a different call.";
          row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake");
        }
      });
    });
  });
  function lit(p){ $$("#reading p[data-p]").forEach(function(x){ x.classList.toggle("lit", +x.dataset.p===p); }); }

  /* ---------- 11. five fakes ---------- */
  var cfSeen = {};
  $$("#confab-cards .flip").forEach(function(f){
    f.addEventListener("click", function(){
      cfSeen[f.dataset.c] = 1; var n = Object.keys(cfSeen).length;
      $("#confab-score").textContent = n>=5 ? "All five scouted. Watch for each kind when you check AI answers." : n + " of 5 cards flipped.";
      if(n>=5) stamp("confab");
    });
  });

  /* ---------- 12. reduce, not replace ---------- */
  var gMax = false, ORDER = [];
  (function(){ var a = [], s = 97; for(var i=0;i<100;i++) a.push(i); for(var j=99;j>0;j--){ s = (s*16807) % 2147483647; var k = s % (j+1), t = a[j]; a[j] = a[k]; a[k] = t; } ORDER = a;
    var h = ""; for(var q=0;q<100;q++) h += '<i data-q="'+q+'"></i>'; $("#g-grid").innerHTML = h; })();
  function gDraw(){
    var n = +$("#g-n").value; $("#g-n-v").textContent = n;
    if(n===3) gMax = true;
    var labels = ["No guardrails", "1 guardrail", "2 guardrails", "3 guardrails"];
    $("#g-bars").innerHTML = W.reduce.map(function(v, i){
      return '<div class="hbar"' + (i===n ? ' style="font-weight:700"' : ' style="opacity:' + (i<=n ? .6 : .3) + '"') + '><span>' + labels[i] + '</span><span class="tr"><i style="width:' + (i<=n ? v*3 : 0) + '%"></i></span><span>' + (i<=n ? v + "%" : "") + '</span></div>';
    }).join("") + '<p class="small" style="margin:6px 0 8px">' + (n===3 ? "<b>Still not zero.</b> About 1 in 25 claims remains unsupported. Checking catches those." : "Unsupported claims in the answer (illustrative).") + "</p>";
    var flagged = {}; ORDER.slice(0, W.reduce[n]).forEach(function(q){ flagged[q] = 1; });
    $$("#g-grid i").forEach(function(c){ c.classList.toggle("fl", !!flagged[c.dataset.q]); });
    checkReduce();
  }
  function checkReduce(){ if(gMax && $("#mcq-reduce").dataset.done==="1") stamp("reduce"); }
  $("#g-n").addEventListener("input", gDraw);
  gDraw();

  /* ---------- 14. quick review ---------- */
  function quizUpdate(q){
    var i = qs.indexOf(q);
    if(q.dataset.done==="1") quiz.right[i] = 1;
    store.set("quiz", quiz);
    var r = Object.keys(quiz.right).length;
    $("#quiz-score").textContent = r>=qs.length ? "All six reviewed. You're ready for the assignment!" : r + " of " + qs.length + " questions finished.";
    if(r>=qs.length) stamp("quiz");
  }

  /* ---------- game ball certificate ---------- */
  function code(){
    var s = (store.get("name","")||"").toLowerCase().replace(/\s+/g," ").trim() + "|" + (store.get("finished","")||"");
    var h = 5381; for(var i=0;i<s.length;i++) h = ((h<<5) + h + s.charCodeAt(i)) >>> 0;
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    for(var j=0;j<8;j++){ out += a[h % a.length]; h = Math.floor(h / a.length) ^ (j*7919); h >>>= 0; }
    return "W2-" + out.slice(0,4) + "-" + out.slice(4);
  }
  var certBuilt = false;
  function renderCert(fresh){
    var all = W.stamps.every(function(s){ return done[s[0]]; });
    $("#cert-locked").hidden = all; $("#cert-open").hidden = !all;
    if(!all){
      $("#missing").innerHTML = W.stamps.filter(function(s){ return !done[s[0]]; }).map(function(s){ return '<li><button class="btn ghost" data-goto-slide="'+s[2]+'">'+esc(s[1])+' &rarr;</button></li>'; }).join("");
      return;
    }
    if(!certBuilt){
      certBuilt = true;
      $("#cert-scene").innerHTML = GP.stadium({ id: "st2", players: false, board: false });
      cats.cert = GP.mount($("#cert-cat"), { viewBox: "-160 -362 320 372", pose: GP.POSES.td, prop: "football", say: ["That's how you call a game. Now download your certificate and turn it in.", "Plan it, call it clearly, check the film. Every week."] });
    }
    if(!store.get("finished","")){
      var d = new Date();
      store.set("finished", d.toLocaleDateString(undefined, {year:"numeric", month:"long", day:"numeric"}) + " at " + d.toLocaleTimeString(undefined, {hour:"numeric", minute:"2-digit"}));
      if(fresh) confetti();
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
    var h = "", cols = ["#ffd400","#0e6b34","#ffffff","#17964a","#f2b705"];
    for(var i=0;i<90;i++) h += '<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%cols.length]+';transform:rotate('+(Math.random()*90-45)+'deg);animation-delay:'+(Math.random()*1.2)+'s;animation-duration:'+(2+Math.random()*1.6)+'s"></i>';
    c.innerHTML = h; document.body.appendChild(c); setTimeout(function(){ c.remove(); }, 5000);
  }
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title==="Your game ball") renderCert(false); });

  /* the PNG: drawn on a canvas so it downloads as one image with the name, date, count and code */
  function drawCertificate(cat){
    var W2 = 1600, H2 = 1100, c = document.createElement("canvas"); c.width = W2; c.height = H2;
    var x = c.getContext("2d"), INK = "#16241b", GREEN = "#0b5a2b", GOLD = "#f2b705";
    var disp = 'Anton, Impact, "Arial Narrow", sans-serif', sans = '"Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif';
    /* turf border */
    x.fillStyle = "#178443"; x.fillRect(0, 0, W2, H2);
    for(var s=0;s<16;s++){ if(s%2===0){ x.fillStyle = "rgba(255,255,255,.08)"; x.fillRect(s*100, 0, 100, H2); } }
    x.strokeStyle = "rgba(255,255,255,.75)"; x.lineWidth = 3;
    for(var l=1;l<16;l++){ x.beginPath(); x.moveTo(l*100, 0); x.lineTo(l*100, H2); x.stroke(); }
    /* paper */
    x.fillStyle = "#fffdf4"; x.fillRect(50, 50, W2-100, H2-100);
    x.strokeStyle = GOLD; x.lineWidth = 10; x.strokeRect(50, 50, W2-100, H2-100);
    x.strokeStyle = GREEN; x.lineWidth = 3; x.strokeRect(68, 68, W2-136, H2-136);
    /* header band */
    var g = x.createLinearGradient(0, 80, 0, 330); g.addColorStop(0, "#04150e"); g.addColorStop(1, "#0f5a36");
    x.fillStyle = g; x.fillRect(80, 80, W2-160, 250);
    x.fillStyle = GOLD; x.fillRect(80, 330, W2-160, 8);
    /* stadium lights in the header */
    [[190,120],[1410,120]].forEach(function(p){
      var rg = x.createRadialGradient(p[0], p[1], 4, p[0], p[1], 150); rg.addColorStop(0, "rgba(255,251,224,.95)"); rg.addColorStop(.2, "rgba(255,243,176,.45)"); rg.addColorStop(1, "rgba(255,243,176,0)");
      x.fillStyle = rg; x.beginPath(); x.arc(p[0], p[1], 150, 0, Math.PI*2); x.fill();
      x.fillStyle = "#1b2620"; x.fillRect(p[0]-52, p[1]-22, 104, 44);
      x.fillStyle = "#fffbe0"; for(var r=0;r<2;r++) for(var q=0;q<5;q++){ x.beginPath(); x.arc(p[0]-40+q*20, p[1]-10+r*20, 6.5, 0, Math.PI*2); x.fill(); }
    });
    function line(t, y, font, color, maxW, cx){ x.font = font; x.fillStyle = color || INK; x.textAlign = "center"; cx = cx || W2/2;
      var words = String(t).split(" "), cur = "", lines = [];
      words.forEach(function(w){ var test = cur ? cur + " " + w : w; if(x.measureText(test).width > (maxW || W2-260) && cur){ lines.push(cur); cur = w; } else cur = test; });
      lines.push(cur); lines.forEach(function(ln, i){ x.fillText(ln, cx, y + i*Math.round(parseInt(font.match(/(\d+)px/)[1], 10)*1.3)); });
      return lines.length; }
    x.font = "bold 24px " + sans; x.fillStyle = "#fff"; x.textAlign = "center";
    x.fillText("WILMINGTON UNIVERSITY   ·   AI LITERACY FOR EDUCATORS", W2/2, 128);
    x.save(); x.shadowColor = "rgba(0,0,0,.6)"; x.shadowOffsetY = 6; x.shadowBlur = 0;
    line("THE GAME PLAN", 252, "118px " + disp, "#ffd400"); x.restore();
    line("GAME BALL CERTIFICATE  ·  WEEK 2", 306, "34px " + disp, "#fff");
    /* body: Wildcat on the left, text on the right */
    var cx = cat ? 990 : W2/2, mw = cat ? 980 : W2-360;
    if(cat) x.drawImage(cat, 96, 372, 460, 560);
    line("Touchdown! The game ball goes to", 412, "bold 34px " + sans, GREEN, mw, cx);
    var nm = store.get("name", "") || "Name not entered";
    var fs = 92; x.font = fs + "px " + disp; while(x.measureText(nm).width > mw && fs > 44){ fs -= 4; x.font = fs + "px " + disp; }
    line(nm, 520, fs + "px " + disp, INK, mw + 40, cx);
    x.fillStyle = GOLD; x.fillRect(cx - 260, 548, 520, 6);
    line("This coach finished every play of the Week 2 Digital Learning Module: CRAFT prompts, examples and constraints, context windows, grounding with three guardrails, and reviewing the film to catch confabulations before they reached students.", 610, "30px " + sans, INK, mw, cx);
    line(countLine(), 818, "bold 38px " + sans, GREEN, mw, cx);
    var code2 = code();
    x.font = "bold 46px ui-monospace, Menlo, Consolas, monospace"; var cw = x.measureText(code2).width + 60;
    x.fillStyle = INK; x.fillRect(cx - cw/2, 850, cw, 80);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(code2, cx, 907);
    line("Completion code   ·   " + (store.get("finished","") || ""), 972, "26px " + sans, "#4a574e", mw, cx);
    /* football */
    x.save(); x.translate(W2-190, H2-180); x.rotate(-0.35);
    x.fillStyle = "#8a4b1d"; x.strokeStyle = "#1d1a16"; x.lineWidth = 6; x.beginPath(); x.ellipse(0, 0, 84, 50, 0, 0, Math.PI*2); x.fill(); x.stroke();
    x.strokeStyle = "#fff"; x.lineWidth = 7; x.lineCap = "round";
    x.beginPath(); x.moveTo(-54, -34); x.quadraticCurveTo(-40, 0, -54, 34); x.moveTo(54, -34); x.quadraticCurveTo(40, 0, 54, 34); x.stroke();
    x.lineWidth = 5; x.beginPath(); x.moveTo(-26, -6); x.lineTo(26, -6); [-18,-6,6,18].forEach(function(q){ x.moveTo(q, -18); x.lineTo(q, 6); }); x.stroke();
    x.restore();
    return c;
  }
  function catImage(cb){
    var done2 = false, img = new Image();
    function fin(v){ if(done2) return; done2 = true; cb(v); }
    img.onload = function(){ fin(img); }; img.onerror = function(){ fin(null); };
    try{ img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(GP.catSvg({ armR: GP.POSES.td.armR, armL: [78,96], prop: "football", coach: true }, 380, 462, true)); }catch(e){ fin(null); }
    setTimeout(function(){ fin(null); }, 1500);
  }
  $("#cert-dl").addEventListener("click", function(){
    var msg = $("#cert-dl-msg");
    if(!store.get("name", "")){ msg.textContent = "Add your name in the box below first."; fixIn.focus(); return; }
    var fname = "Week2-game-ball-certificate-" + (store.get("name","").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student") + ".png";
    msg.textContent = "Preparing your certificate…";
    var fonts = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('118px Anton'), document.fonts.load('bold 30px "Atkinson Hyperlegible"')]).catch(function(){}) : Promise.resolve();
    fonts.then(function(){ catImage(function(cat){
      var c = drawCertificate(cat);
      try{ c.toDataURL("image/png"); }catch(e){ c = drawCertificate(null); }  /* a browser that won't export the drawn mascot still gets the certificate */
      function fallback(){ var w = window.open(); if(w){ w.document.write('<title>Week 2 game ball certificate</title><p style="font-family:sans-serif">Right-click or long-press the image and choose Save image.</p><img style="max-width:100%" src="' + c.toDataURL("image/png") + '">'); msg.textContent = "Opened in a new tab: save the image from there."; } else msg.textContent = "Your browser blocked the download. Take a screenshot instead."; }
      try{
        c.toBlob(function(blob){
          if(!blob){ fallback(); return; }
          var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname;
          document.body.appendChild(a); a.click();
          setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          msg.textContent = "Saved as " + fname + ". Check your Downloads folder, then upload it in Canvas.";
        }, "image/png");
      }catch(e){ fallback(); }
    }); });
  });

  $("#restart-all").addEventListener("click", function(){
    var b = this;
    if(b.dataset.armed){ ["done","name","quiz","finished","claims","mixTried"].forEach(function(k){ try{ localStorage.removeItem(ID+":"+k); }catch(e){} }); location.hash = "#s1"; location.reload(); }
    else { b.dataset.armed = "1"; b.textContent = "Press again to erase your progress and start over"; setTimeout(function(){ delete b.dataset.armed; b.textContent = "Start the module over (clears this browser's progress)"; }, 5000); }
  });

  renderStamps(false);
})();
