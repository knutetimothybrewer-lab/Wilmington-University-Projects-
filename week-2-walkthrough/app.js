/* ===== Week 2 walkthrough: activities, stamps, front-page certificate ===== */
(function(){
  "use strict";
  var W = window.W2, K = window.DeckKit, ID = window.DECK.id;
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

  /* number the stops in order */
  var stopN = 0;
  $$(".kicker").forEach(function(k){ if(/^Stop X/.test(k.textContent)){ stopN++; k.textContent = k.textContent.replace("Stop X", "Stop " + stopN); } });

  /* ---------- stamps ---------- */
  var done = store.get("done", {});
  function stamp(id){
    if(done[id]) return;
    done[id] = Date.now(); store.set("done", done);
    renderStamps(true);
  }
  function renderStamps(fresh){
    var n = 0;
    $("#passport").innerHTML = W.stamps.map(function(s, i){
      if(!s[2]){ var bd = document.querySelector('[data-badge="'+s[0]+'"]'); s[2] = bd ? $$(".slide").indexOf(bd.closest(".slide")) + 1 : 1; }
      var d = !!done[s[0]]; if(d) n++;
      return '<button class="stamp'+(d?' done':'')+'" data-goto-slide="'+s[2]+'"><span class="dot">'+(d?'✓':(i+1))+'</span><span>'+esc(s[1])+'<span class="sr-only">'+(d?' (done)':' (not done yet)')+'</span></span></button>';
    }).join("");
    $$("[data-badge]").forEach(function(b){ b.classList.toggle("show", !!done[b.dataset.badge]); });
    var t = $(".deck-title small"); if(t) t.textContent = "Week 2 walkthrough · " + n + " of " + W.stamps.length + " stamps";
    renderCert(fresh);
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
  (function(){ var r = $("#press-roll"), h = ""; for(var i=0;i<12;i++) h += '<i style="left:'+(i*8.6)+'%;animation-duration:'+(0.8+(i%3)*0.2)+'s"></i>'; r.innerHTML = h; })();

  /* ---------- typewriter helper ---------- */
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

  /* ---------- generic activity -> stamp wiring ---------- */
  var sortMap = { "sort-craft":"craftsort", "sort-habits":"habits" };
  document.addEventListener("deck:sort", function(e){ var id = sortMap[e.detail.el.id]; if(id && e.detail.ok===e.detail.all) stamp(id); });
  var ordMap = { "ord-clarity":"clarity", "ord-verify":"routine" };
  document.addEventListener("deck:order", function(e){ var id = ordMap[e.detail.el.id]; if(id && e.detail.ok===e.detail.all) stamp(id); });

  /* ---------- 1. same topic ---------- */
  $("#tw-run").addEventListener("click", function(){ typeInto($("#tw-a"), W.twA, 14); typeInto($("#tw-b"), W.twB, 14); });

  /* ---------- 2. prompt mixer ---------- */
  var mixOn = {ex:0, con:0, aud:0}, mixTried = store.get("mixTried", {});
  function mixRender(last){
    var p = W.mix.base, keyS = "";
    ["ex","con","aud"].forEach(function(k){ if(mixOn[k]) p += W.mix.add[k]; keyS += mixOn[k] ? "1" : "0"; });
    $("#mix-prompt").textContent = p;
    typeInto($("#mix-out"), W.mix.out[keyS], 8);
    var notes = ["ex","con","aud"].filter(function(k){ return mixOn[k]; }).map(function(k){ return "<p style='margin:0 0 6px'>" + W.mix.note[k] + "</p>"; });
    var n = Object.keys(mixTried).length;
    $("#mix-note").innerHTML = (notes.length ? notes.join("") : "<p style='margin:0 0 6px'>With no additions, the model guesses at level, length, and style. Here it wrote for high school biology.</p>") +
      "<p class='small' style='margin:0'>" + (n>=3 ? "You've tried all three." : n + " of 3 additions tried.") + "</p>";
  }
  $$("[data-mix]").forEach(function(b){
    b.addEventListener("click", function(){
      var k = b.dataset.mix; mixOn[k] = mixOn[k] ? 0 : 1; b.setAttribute("aria-pressed", mixOn[k] ? "true" : "false");
      if(mixOn[k]){ mixTried[k] = 1; store.set("mixTried", mixTried); }
      mixRender(k);
      if(Object.keys(mixTried).length>=3) stamp("mixer");
    });
  });
  mixRender();

  /* ---------- 3. CRAFT keys ---------- */
  var keySeen = {};
  $$(".key").forEach(function(b){
    b.addEventListener("click", function(){
      var k = W.keys[+b.dataset.k]; keySeen[b.dataset.k] = 1;
      $$(".key").forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
      b.classList.add("seen");
      var c = $("#key-card");
      c.innerHTML = "<h3><span>" + esc(k[0]) + "</span> is for " + esc(k[1]) + "</h3><p>" + esc(k[2]) + "</p><p class='tw-label'>Example</p><div class='tw' style='min-height:0'></div><p class='small' style='margin:8px 0 0'>" + Object.keys(keySeen).length + " of 5 keys pressed.</p>";
      typeInto($(".tw", c), k[3], 18);
      if(Object.keys(keySeen).length>=5) stamp("keys");
    });
  });

  /* ---------- 5. copy desk ---------- */
  var deskPick = {};
  $("#desk").innerHTML = W.desk.map(function(row, r){
    return '<div class="desk-row"><div class="let" aria-hidden="true">'+row[0]+'</div><div><div class="desk-opts" role="group" aria-label="'+esc(W.keys[r][1])+' choices">' +
      row[1].map(function(o, i){ return '<button data-r="'+r+'" data-i="'+i+'">'+esc(o[0])+'</button>'; }).join("") +
      '</div><p class="editor-note" aria-live="polite"></p></div></div>';
  }).join("");
  function deskOut(){
    var t = W.desk.map(function(row, r){ return deskPick[r]!==undefined ? row[1][deskPick[r]][0] : "[" + W.keys[r][1] + "]"; }).join(" ");
    $("#desk-out").textContent = t;
  }
  $$("#desk button").forEach(function(b){
    b.addEventListener("click", function(){
      var r = +b.dataset.r, i = +b.dataset.i, o = W.desk[r][1][i], note = b.closest(".desk-row").querySelector(".editor-note");
      if(o[1]){
        $$("button", b.parentNode).forEach(function(x){ x.classList.remove("picked"); });
        b.classList.add("picked"); b.classList.remove("struck"); deskPick[r] = i;
        note.style.color = "var(--ok)"; note.textContent = "Editor: Strong. Keep it.";
      } else {
        b.classList.add("struck"); b.classList.remove("picked");
        if(deskPick[r]===i) delete deskPick[r];
        note.style.color = ""; note.textContent = "Editor: " + o[2] + " Try another line.";
      }
      deskOut();
      if(Object.keys(deskPick).length===W.desk.length) stamp("desk");
    });
  });
  deskOut();

  /* ---------- MCQ-driven stamps ---------- */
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
  (function(){ var h = ""; for(var i=0;i<20;i++) h += '<div class="pg"></div>'; stack.innerHTML = h; })();
  var CX = 50, CY = 20, CWm = 390, CHm = 180;
  var chart = $("#mid-chart");
  (function(){
    svgEl("line", {x1:CX, y1:CY+CHm, x2:CX+CWm, y2:CY+CHm, stroke:"#161412", "stroke-width":1.5}, chart);
    svgEl("line", {x1:CX, y1:CY, x2:CX, y2:CY+CHm, stroke:"#161412", "stroke-width":1.5}, chart);
    [0,50,100].forEach(function(v){ var y = CY + CHm - v/100*CHm; svgEl("text", {x:CX-8, y:y+4, "text-anchor":"end", "font-size":12, fill:"#161412"}, chart).textContent = v + "%"; });
    var pts = []; for(var p=1;p<=20;p++) pts.push((CX + (p-1)/19*CWm) + "," + (CY + CHm - W.mid(p)/100*CHm));
    var path = svgEl("polyline", {points:pts.join(" "), fill:"none", stroke:"#1f4e79", "stroke-width":3, "stroke-linejoin":"round"}, chart);
    path.style.strokeDasharray = 1000; path.style.strokeDashoffset = 1000; path.style.transition = "stroke-dashoffset 1.6s ease";
    chart._path = path;
    svgEl("text", {x:CX, y:CY+CHm+20, "font-size":12, fill:"#161412"}, chart).textContent = "Start";
    svgEl("text", {x:CX+CWm/2, y:CY+CHm+20, "font-size":12, fill:"#161412", "text-anchor":"middle"}, chart).textContent = "Middle";
    svgEl("text", {x:CX+CWm, y:CY+CHm+20, "font-size":12, fill:"#161412", "text-anchor":"end"}, chart).textContent = "End";
    svgEl("text", {x:CX+CWm/2, y:CY+CHm+40, "font-size":12, fill:"#5b544a", "text-anchor":"middle"}, chart).textContent = "Where the key fact sits in the input (illustrative)";
    chart._dot = svgEl("circle", {r:9, fill:"#c0281f", stroke:"#fff", "stroke-width":2}, chart);
    chart._lab = svgEl("text", {"font-size":13, "font-weight":700, fill:"#c0281f", "text-anchor":"middle"}, chart);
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
    chart._dot.setAttribute("cx", x); chart._dot.setAttribute("cy", y);
    chart._lab.setAttribute("x", Math.min(Math.max(x, CX+30), CX+CWm-30)); chart._lab.setAttribute("y", y-16); chart._lab.textContent = v + "% used";
    midTried[p<=4 ? "start" : p>=17 ? "end" : "mid"] = 1;
    var n = Object.keys(midTried).length;
    $("#mid-msg").innerHTML = (p>=7 && p<=14 ? "<b>Buried in the middle:</b> the model is most likely to miss it here. " : p<=4 ? "<b>At the start:</b> the model is likely to use it. " : p>=17 ? "<b>At the end:</b> also well remembered. " : "") +
      (n>=3 ? "You've tried the start, middle, and end. Answer the question below." : "Try the start, the middle, and the end (" + n + " of 3).");
    if(n>=3) $("#mcq-mid").hidden = false;
  }
  $("#mid-pos").addEventListener("input", midDraw);
  document.addEventListener("deck:slide", function(e){
    if(e.detail.slide.dataset.title==="Too much to read: lost in the middle"){ midDraw(); setTimeout(function(){ chart._path.style.strokeDashoffset = 0; }, 60); }
  });
  window.addEventListener("resize", function(){ midDraw(); });
  midTried = {}; // first draw shouldn't count until the student moves it
  // (midDraw on slide entry records "start"; that's fine, it's where it starts)

  /* ---------- 9. guardrails ---------- */
  var railOn = [0,0,0], railTried = {};
  function railRender(){
    var key = railOn.join(""), r = W.rails[key];
    var out = $("#rail-out");
    typeInto(out, r[0], 10, function(){
      out.insertAdjacentHTML("beforeend", '<span class="flag ' + r[1] + '">' + (r[1]==="good" ? "Better" : "Problem") + '</span>');
    });
    $("#rail-note").textContent = r[2];
    railTried[key] = 1;
    var each = railTried["100"] || railTried["110"] || railTried["101"] || railTried["111"];
    each = [0,1,2].every(function(g){ return Object.keys(railTried).some(function(k){ return k[g]==="1"; }); });
    if(each && railTried["111"]) stamp("rails");
  }
  $$(".rail").forEach(function(b){
    b.addEventListener("click", function(){
      var g = +b.dataset.g; railOn[g] = railOn[g] ? 0 : 1; b.setAttribute("aria-pressed", railOn[g] ? "true" : "false");
      railRender();
    });
  });
  $("#rail-out").textContent = W.rails["000"][0];
  $("#rail-note").textContent = "No guardrails yet. " + W.rails["000"][2];

  /* ---------- 10. fact-check desk ---------- */
  var claimOk = store.get("claims", {});
  $("#claims").innerHTML = W.claims.map(function(c, i){
    return '<div class="claimrow" data-c="'+i+'"><p class="ctext"><b>Claim '+(i+1)+':</b> '+esc(c[0])+' <span class="cite">[¶'+c[1]+']</span></p>' +
      '<div class="cbtns" role="group" aria-label="Stamp claim '+(i+1)+'"><button data-s="v">VERIFIED</button><button data-s="c">CORRECTION</button><button data-s="n">NOT IN SOURCE</button></div><p class="cfb" aria-live="polite"></p></div>';
  }).join("");
  function solveClaim(row, i, anim){
    var c = W.claims[i];
    row.classList.add("solved");
    row.querySelector(".cfb").innerHTML = "<b>Right.</b> " + esc(c[3]);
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
          row.querySelector(".cfb").innerHTML = "<b>Not quite.</b> " + (miss>=2 ? "<b>Hint:</b> " + esc(c[5]) : "<b>Clue:</b> " + esc(c[4])) + " Try a different stamp.";
          row.classList.remove("shake"); void row.offsetWidth; row.classList.add("shake");
        }
      });
    });
  });
  function lit(p){ $$("#reading p[data-p]").forEach(function(x){ x.classList.toggle("lit", +x.dataset.p===p); }); }

  /* ---------- 11. confab cards ---------- */
  var cfSeen = {};
  $$("#confab-cards .flip").forEach(function(f){
    f.addEventListener("click", function(){
      cfSeen[f.dataset.c] = 1; var n = Object.keys(cfSeen).length;
      $("#confab-score").textContent = n>=5 ? "All five flipped. Watch for each kind when you check AI answers." : n + " of 5 cards flipped.";
      if(n>=5) stamp("confab");
    });
  });

  /* ---------- 12. reduce, not replace ---------- */
  var gMax = false;
  function gDraw(){
    var n = +$("#g-n").value; $("#g-n-v").textContent = n;
    if(n===3) gMax = true;
    var labels = ["No guardrails", "1 guardrail", "2 guardrails", "3 guardrails"];
    $("#g-bars").innerHTML = W.reduce.map(function(v, i){
      return '<div class="hbar"' + (i===n ? ' style="font-weight:700"' : ' style="opacity:' + (i<=n ? .55 : .25) + '"') + '><span>' + labels[i] + '</span><span class="tr"><i style="width:' + (i<=n ? v*3 : 0) + '%"></i></span><span>' + (i<=n ? v + "%" : "") + '</span></div>';
    }).join("") + '<p class="small" style="margin:6px 0 0">' + (n===3 ? "<b>Still not zero.</b> About 1 in 25 claims remains unsupported. Checking catches those." : "Unsupported claims in the answer (illustrative).") + "</p>";
    checkReduce();
  }
  function checkReduce(){ if(gMax && $("#mcq-reduce").dataset.done==="1") stamp("reduce"); }
  $("#g-n").addEventListener("input", gDraw);
  gDraw();

  /* ---------- 14. quiz ---------- */
  function quizUpdate(q){
    var i = qs.indexOf(q);
    if(q.dataset.done==="1") quiz.right[i] = 1;
    store.set("quiz", quiz);
    var r = Object.keys(quiz.right).length;
    $("#quiz-score").textContent = r>=qs.length ? "All six reviewed. You're ready for the lab!" : r + " of " + qs.length + " questions finished.";
    if(r>=qs.length) stamp("quiz");
  }

  /* ---------- certificate (front page) ---------- */
  function code(){
    var s = (store.get("name","")||"").toLowerCase().replace(/\s+/g," ").trim() + "|" + (store.get("finished","")||"");
    var h = 5381; for(var i=0;i<s.length;i++) h = ((h<<5) + h + s.charCodeAt(i)) >>> 0;
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    for(var j=0;j<8;j++){ out += a[h % a.length]; h = Math.floor(h / a.length) ^ (j*7919); h >>>= 0; }
    return "W2-" + out.slice(0,4) + "-" + out.slice(4);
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
    var nm = store.get("name","");
    $("#cert-name").textContent = nm || "Add your name below";
    $("#cert-date").textContent = store.get("finished","");
    $("#cert-code").textContent = code();
    $("#cert-count").textContent = W.stamps.length;
    if(!fixIn.value) fixIn.value = nm;
  }
  function confetti(){
    if(calm()) return;
    var c = document.createElement("div"); c.className = "confetti"; c.setAttribute("aria-hidden","true");
    var h = "";
    for(var i=0;i<70;i++) h += '<i style="left:'+(Math.random()*100)+'%;transform:rotate('+(Math.random()*90-45)+'deg);animation-delay:'+(Math.random()*1.2)+'s;animation-duration:'+(2+Math.random()*1.6)+'s"></i>';
    c.innerHTML = h; document.body.appendChild(c); setTimeout(function(){ c.remove(); }, 5000);
  }
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title==="Your front page") renderCert(false); });

  function drawCertificate(){
    var W2 = 1600, H2 = 1100, c = document.createElement("canvas"); c.width = W2; c.height = H2;
    var x = c.getContext("2d"), INK = "#161412", RED = "#c0281f";
    var serif = '"Playfair Display", Georgia, "Times New Roman", serif', type = '"Special Elite", "Courier New", monospace', sans = '"Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif';
    x.fillStyle = "#f3ecdc"; x.fillRect(0, 0, W2, H2);
    x.strokeStyle = INK; x.lineWidth = 4; x.strokeRect(50, 50, W2-100, H2-100);
    function rule(y, w){ x.fillStyle = INK; x.fillRect(90, y, W2-180, w); }
    function line(t, y, font, color, maxW){ x.font = font; x.fillStyle = color || INK; x.textAlign = "center";
      var words = String(t).split(" "), cur = "", lines = [];
      words.forEach(function(w){ var test = cur ? cur + " " + w : w; if(x.measureText(test).width > (maxW || W2-260) && cur){ lines.push(cur); cur = w; } else cur = test; });
      lines.push(cur); lines.forEach(function(l, i){ x.fillText(l, W2/2, y + i*Math.round(parseInt(font.match(/(\d+)px/)[1], 10)*1.3)); });
      return lines.length; }
    // masthead
    x.font = "24px " + type; x.fillStyle = INK; x.textAlign = "left"; x.fillText("WILMINGTON UNIVERSITY", 100, 115);
    x.textAlign = "right"; x.fillText("AI LITERACY FOR EDUCATORS", W2-100, 115);
    rule(130, 3);
    line("The Daily Prompt", 250, "900 120px " + serif);
    rule(280, 8); rule(294, 2);
    x.font = "24px " + type; x.textAlign = "center"; x.fillStyle = INK; x.fillText("WEEK 2 EDITION  ·  " + (store.get("finished","") || "").toUpperCase(), W2/2, 330);
    rule(345, 2);
    line("EXTRA! REPORTER COMPLETES WEEK 2", 425, "900 62px " + serif, RED);
    var nm = store.get("name", "") || "Name not entered";
    line(nm, 535, "900 86px " + serif);
    line("The copy desk confirmed that this reporter finished every stop of the Week 2 walkthrough: CRAFT prompts, examples and constraints, context windows, grounding with guardrails, and catching confabulations before they reached print.", 625, "32px " + sans, INK, W2-360);
    line("All " + W.stamps.length + " stamps earned", 820, "bold 34px " + sans);
    // stamp
    x.save(); x.translate(W2-260, H2-200); x.rotate(-0.15);
    x.strokeStyle = RED; x.lineWidth = 6; x.strokeRect(-150, -50, 300, 100);
    x.fillStyle = RED; x.font = "bold 44px " + type; x.textAlign = "center"; x.fillText("VERIFIED", 0, 15);
    x.restore();
    var code2 = code();
    x.font = "bold 46px ui-monospace, Menlo, Consolas, monospace"; var cw = x.measureText(code2).width + 60;
    x.fillStyle = INK; x.fillRect(W2/2 - cw/2, 870, cw, 80);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(code2, W2/2, 927);
    line("Completion code", 990, "26px " + sans, "#5b544a");
    return c;
  }
  $("#cert-dl").addEventListener("click", function(){
    var msg = $("#cert-dl-msg");
    if(!store.get("name", "")){ msg.textContent = "Add your name in the box below first."; fixIn.focus(); return; }
    var fname = "Week2-front-page-" + (store.get("name","").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student") + ".png";
    var c = drawCertificate();
    function fallback(){ var w = window.open(); if(w){ w.document.write('<title>Week 2 front page</title><p style="font-family:sans-serif">Right-click or long-press the image and choose Save image.</p><img style="max-width:100%" src="' + c.toDataURL("image/png") + '">'); msg.textContent = "Opened in a new tab: save the image from there."; } else msg.textContent = "Your browser blocked the download. Take a screenshot instead."; }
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
    if(b.dataset.armed){ ["done","name","quiz","finished","claims","mixTried"].forEach(function(k){ try{ localStorage.removeItem(ID+":"+k); }catch(e){} }); location.hash = "#s1"; location.reload(); }
    else { b.dataset.armed = "1"; b.textContent = "Press again to erase your progress and start over"; setTimeout(function(){ delete b.dataset.armed; b.textContent = "Start the walkthrough over (clears this browser's progress)"; }, 5000); }
  });

  renderStamps(false);
})();
