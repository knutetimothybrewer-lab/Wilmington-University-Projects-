/* =========================================================
   GO FOR LAUNCH: engine for the Week 7 Digital Learning Module
   Based on the shared deck kit (tools/deck-kit), rebuilt for the Mission Control layout:
   a launch pad camera beside the console instead of a full-width slide.
   Needs window.DECK { id, glossary } and window.WALK { stamps, req, cert, ... } (data.js).

   Slides:  <section class="slide" data-title data-section [data-cam="hero|launch"]>
   A slide with an unearned <p class="done-badge" data-badge="stopId"> or an unopened [data-gate="name"]
   cannot be passed: students finish each flight check before the next page opens.
   Activities (keyboard, click and drag):
     .mcq[data-answer] > .opts > button.opt[data-k][data-fb]
     .sorter > .pool > button.chip[data-bin] + .bins > .bin[data-bin]
     .orderer > ol > li[data-pos]            button.flip > .fi > .ff + .fbk
   Events on document: deck:slide, deck:mcq, deck:sort, deck:order, mission:stamp, mission:calm
   ========================================================= */
(function(){
  "use strict";
  var D = window.DECK || {}, C = window.WALK || {};
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var esc = function(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); };
  var store = {
    get:function(k, d){ try{ var v = localStorage.getItem(D.id+":"+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } },
    set:function(k, v){ try{ localStorage.setItem(D.id+":"+k, JSON.stringify(v)); }catch(e){} }
  };
  var slides = $$(".slide"), N = slides.length, cur = 0, live = $("#live");
  function say(t){ if(live){ live.textContent = ""; setTimeout(function(){ live.textContent = t; }, 30); } }
  function calm(){ return document.body.classList.contains("calm"); }
  function emit(name, detail){ document.dispatchEvent(new CustomEvent(name, {detail:detail||{}})); }

  var stopN = 0;
  $$(".kicker").forEach(function(k){ if(/^Flight check X/.test(k.textContent)){ stopN++; k.textContent = k.textContent.replace("Flight check X", "Flight check " + stopN); } });

  /* ---------- progress ---------- */
  var done = store.get("done", {}), gates = store.get("gates", {});
  var TOTAL = C.stamps.length;
  function count(){ return C.stamps.filter(function(s){ return done[s[0]]; }).length; }
  function slideOf(id){ var b = document.querySelector('[data-badge="'+id+'"]'); return b ? slides.indexOf(b.closest(".slide")) : 0; }

  /* ---------- gate: a page with an unfinished flight check cannot be passed ---------- */
  function locked(k){
    return $$("[data-badge]", slides[k]).some(function(b){ return !done[b.dataset.badge]; }) ||
           $$("[data-gate]", slides[k]).some(function(g){ return !gates[g.dataset.gate]; });
  }
  function maxReach(){ for(var k=0;k<N;k++){ if(locked(k)) return k; } return N-1; }
  var gateMsg = null, gateT = null;
  function gateWords(k){ return $("[data-gate]", slides[k]) && !$("[data-badge]", slides[k]) ? ["Launch first", "Start the countdown on this page to unlock the next page."] : ["Finish this flight check first", "Complete the activity on this page to unlock the next page."]; }
  function nudge(){
    var w = gateWords(maxReach());
    if(!gateMsg){ gateMsg = document.createElement("div"); gateMsg.className = "gate-msg"; gateMsg.setAttribute("role", "status"); document.body.appendChild(gateMsg); }
    gateMsg.innerHTML = "<b>&#128274; " + w[0] + ".</b> " + w[1];
    gateMsg.classList.remove("show"); void gateMsg.offsetWidth; gateMsg.classList.add("show");
    var nb = $("#next"); nb.classList.remove("shake"); void nb.offsetWidth; nb.classList.add("shake");
    clearTimeout(gateT); gateT = setTimeout(function(){ gateMsg.classList.remove("show"); }, 4200);
    say(w[0] + ". " + w[1]);
  }
  function paintGate(){
    var mx = maxReach(), nb = $("#next"), lock = cur >= mx && cur < N-1;
    nb.classList.toggle("locked", lock);
    nb.setAttribute("aria-disabled", lock ? "true" : "false");
    nb.innerHTML = lock ? "&#128274; " + (gateWords(cur)[0]==="Launch first" ? "Launch first" : "Finish this check") : "Next &rarr;";
    nb.title = lock ? gateWords(cur)[1] : "";
    $$("#toc a").forEach(function(a){ var l = +a.dataset.i > mx; a.classList.toggle("locked", l); a.setAttribute("aria-disabled", l ? "true" : "false"); });
  }

  /* ---------- navigation ---------- */
  function go(i, opts){
    opts = opts || {};
    i = Math.max(0, Math.min(N-1, i));
    var mx = maxReach();
    if(i > mx){ if(cur >= mx && !opts.restore){ nudge(); return; } i = mx; if(!opts.restore) setTimeout(nudge, 450); }
    slides.forEach(function(s, k){
      s.classList.toggle("active", k===i);
      s.classList.toggle("prev", k<i);
      s.setAttribute("aria-hidden", k===i ? "false" : "true");
      if(k!==i) s.setAttribute("inert",""); else s.removeAttribute("inert");
    });
    cur = i;
    $("#prev").disabled = i===0;
    $("#next").disabled = i===N-1;
    $("#count").textContent = (i+1) + " / " + N;
    $("#bar").style.width = (N>1 ? i/(N-1)*100 : 100) + "%";
    $$("#toc a").forEach(function(a){ a.setAttribute("aria-current", +a.dataset.i===i ? "true" : "false"); });
    if(!opts.noHash){ try{ history.replaceState(null, "", "#s"+(i+1)); }catch(e){ location.hash = "s"+(i+1); } }
    var s = slides[i]; s.scrollTop = 0;
    document.body.dataset.cam = s.dataset.cam || "side";
    var h = $("h1,h2", s);
    if(h && !opts.noFocus){ h.setAttribute("tabindex","-1"); h.focus({preventScroll:true}); }
    say("Page " + (i+1) + " of " + N + ": " + (s.dataset.title || ""));
    paintGate();
    emit("deck:slide", {index:i, slide:s});
  }
  function next(){ if(cur<N-1) go(cur+1); }
  function prev(){ if(cur>0) go(cur-1); }
  $("#prev").addEventListener("click", prev);
  $("#next").addEventListener("click", next);
  document.addEventListener("click", function(e){ var b = e.target.closest("[data-goto-slide]"); if(b) go(+b.dataset.gotoSlide); });

  document.addEventListener("keydown", function(e){
    var t = e.target, tag = (t.tagName||"").toLowerCase();
    var typing = tag==="input" || tag==="textarea" || tag==="select" || t.isContentEditable;
    if(e.key==="Escape"){ closeDrawers(); return; }
    if(typing || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if(k==="ArrowRight" || k==="PageDown"){ e.preventDefault(); next(); }
    else if(k==="ArrowLeft" || k==="PageUp"){ e.preventDefault(); prev(); }
    else if(k==="Home"){ e.preventDefault(); go(0); }
    else if(k==="End"){ e.preventDefault(); go(N-1); }
    else if(k==="f" || k==="F"){ toggleFs(); }
    else if(k==="g" || k==="G"){ toggleDrawer("gloss"); }
    else if(k==="m" || k==="M"){ toggleDrawer("toc"); }
  });
  var sx = null, sy = null, stage = $("#stage");
  stage.addEventListener("touchstart", function(e){ var p = e.touches[0]; sx = p.clientX; sy = p.clientY; }, {passive:true});
  stage.addEventListener("touchend", function(e){
    if(sx===null) return;
    var p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy;
    if(Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)*1.6 && !e.target.closest(".sorter,.orderer,input,textarea")){ dx<0 ? next() : prev(); }
    sx = null;
  }, {passive:true});

  /* ---------- drawers: flight plan (sections) and key terms ---------- */
  var drawers = { toc:$("#d-toc"), gloss:$("#d-gloss") };
  var dbtn = { toc:$("#b-toc"), gloss:$("#b-gloss") };
  function closeDrawers(except){
    Object.keys(drawers).forEach(function(k){
      if(k===except) return;
      drawers[k].classList.remove("open"); dbtn[k].setAttribute("aria-expanded","false"); drawers[k].setAttribute("aria-hidden","true");
    });
  }
  function toggleDrawer(k){
    var open = !drawers[k].classList.contains("open");
    closeDrawers(k);
    drawers[k].classList.toggle("open", open);
    drawers[k].setAttribute("aria-hidden", open ? "false" : "true");
    dbtn[k].setAttribute("aria-expanded", open ? "true" : "false");
    if(open){ var f = $("input,a,button.xbtn", drawers[k]); if(f) f.focus(); } else dbtn[k].focus();
  }
  Object.keys(dbtn).forEach(function(k){ dbtn[k].addEventListener("click", function(){ toggleDrawer(k); }); });
  $$(".drawer .xbtn").forEach(function(b){ b.addEventListener("click", function(){ toggleDrawer(b.dataset.close); }); });

  var toc = $("#toc"), lastSec = null, html = "";
  slides.forEach(function(s, i){
    var sec = s.dataset.section;
    if(sec && sec!==lastSec){ html += '<div class="sec">'+esc(sec)+'</div>'; lastSec = sec; }
    html += '<a href="#s'+(i+1)+'" data-i="'+i+'"><b>'+(i+1)+'</b><span>'+esc(s.dataset.title||("Page "+(i+1)))+'</span></a>';
  });
  toc.innerHTML = html;
  toc.addEventListener("click", function(e){ var a = e.target.closest("a"); if(!a) return; e.preventDefault(); toggleDrawer("toc"); go(+a.dataset.i); });

  var gl = (D.glossary||[]).slice().sort(function(a,b){ return a[0].localeCompare(b[0]); });
  function renderGloss(q){
    q = (q||"").trim().toLowerCase();
    var rows = gl.filter(function(g){ return !q || (g[0]+" "+g[1]).toLowerCase().indexOf(q) > -1; });
    $("#gl").innerHTML = rows.length ? rows.map(function(g){ return "<dt>"+esc(g[0])+"</dt><dd>"+esc(g[1])+"</dd>"; }).join("") : "<dd>No matching terms.</dd>";
  }
  renderGloss("");
  $("#gl-q").addEventListener("input", function(){ renderGloss(this.value); });

  /* ---------- full screen ---------- */
  var fsEl = document.documentElement;
  var canFs = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen);
  function isFs(){ return !!(document.fullscreenElement || document.webkitFullscreenElement); }
  function toggleFs(){
    if(!canFs) return;
    if(isFs()){ (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    else { (fsEl.requestFullscreen || fsEl.webkitRequestFullscreen).call(fsEl); }
  }
  function fsChanged(){
    var on = isFs();
    document.body.classList.toggle("fs", on);
    $("#b-fs").setAttribute("aria-pressed", on ? "true" : "false");
    $(".lbl", $("#b-fs")).textContent = on ? "Exit full screen" : "Full screen";
  }
  if(canFs){
    $("#b-fs").addEventListener("click", toggleFs);
    $$("[data-fs]").forEach(function(b){ b.addEventListener("click", toggleFs); });
    document.addEventListener("fullscreenchange", fsChanged);
    document.addEventListener("webkitfullscreenchange", fsChanged);
  } else { $("#b-fs").hidden = true; $$("[data-fs]").forEach(function(b){ b.hidden = true; }); }

  /* ---------- calm mode ---------- */
  function setCalm(on){
    document.body.classList.toggle("calm", on);
    $("#b-calm").setAttribute("aria-pressed", on ? "true" : "false");
    store.set("calm", on ? 1 : 0);
    emit("mission:calm", {on:on});
  }
  var rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var savedCalm = store.get("calm", null);
  document.body.classList.toggle("calm", savedCalm===1 || (savedCalm===null && rm));
  $("#b-calm").setAttribute("aria-pressed", calm() ? "true" : "false");
  $("#b-calm").addEventListener("click", function(){ setCalm(!calm()); });

  /* ---------- activities ---------- */
  $$(".mcq").forEach(function(q){
    var fb = $(".fb", q);
    $$(".opt", q).forEach(function(o){
      o.addEventListener("click", function(){
        var right = o.dataset.k === q.dataset.answer;
        $$(".opt", q).forEach(function(x){ x.classList.remove("right","wrong"); });
        o.classList.add(right ? "right" : "wrong");
        fb.className = "fb show " + (right ? "ok" : "no");
        fb.innerHTML = (right ? "<b>GO.</b> " : "<b>Not quite.</b> ") + (o.dataset.fb || "") + (right ? "" : " <b>Try another answer.</b>");
        q.dataset.done = right ? "1" : "0";
        emit("deck:mcq", {q:q});
      });
    });
  });

  // sorter: pick a card (click or Enter), then pick a box; or drag. Check coaches: misplaced cards go back with a clue, then a hint.
  $$(".sorter").forEach(function(S){
    var pool = $(".pool", S), picked = null;
    function pick(c){
      if(picked) picked.setAttribute("aria-pressed","false");
      picked = (picked===c) ? null : c;
      if(picked) picked.setAttribute("aria-pressed","true");
      S.classList.toggle("picking", !!picked);
      $(".sorter-status", S).textContent = picked ? "Selected: " + picked.textContent + ". Now choose a box." : "";
    }
    function place(c, bin){
      c.classList.remove("right","wrong");
      (bin ? $(".chips", bin) : pool).appendChild(c);
      c.setAttribute("aria-pressed","false"); picked = null; S.classList.remove("picking");
      $(".sorter-status", S).textContent = bin ? c.textContent + " placed in " + $("h4 span", bin).textContent + "." : "";
    }
    $$(".chip", S).forEach(function(c){
      c.setAttribute("aria-pressed","false"); c.draggable = true;
      c.addEventListener("click", function(e){ e.stopPropagation(); pick(c); });
      c.addEventListener("dragstart", function(e){ picked = c; try{ e.dataTransfer.setData("text/plain","x"); }catch(_){} });
    });
    $$(".bin", S).forEach(function(b){
      var bb = document.createElement("button");
      bb.className = "binbtn"; bb.type = "button"; bb.textContent = "Place here";
      bb.setAttribute("aria-label", "Place selected card in " + $("h4 span", b).textContent);
      $("h4", b).appendChild(bb);
      bb.addEventListener("click", function(e){ e.stopPropagation(); if(picked) place(picked, b); });
      b.addEventListener("click", function(e){ if(picked && !e.target.closest(".chip")) place(picked, b); });
      b.addEventListener("dragover", function(e){ e.preventDefault(); b.classList.add("over"); });
      b.addEventListener("dragleave", function(){ b.classList.remove("over"); });
      b.addEventListener("drop", function(e){ e.preventDefault(); b.classList.remove("over"); if(picked) place(picked, b); });
    });
    pool.addEventListener("dragover", function(e){ e.preventDefault(); });
    pool.addEventListener("drop", function(e){ e.preventDefault(); if(picked) place(picked, null); });
    pool.addEventListener("click", function(e){ if(picked && !e.target.closest(".chip")) place(picked, null); });
    var check = $("[data-sort-check]", S), reset = $("[data-sort-reset]", S), out = $(".score", S);
    if(check) check.addEventListener("click", function(){
      var ok = 0, all = $$(".chip", S).length, wrong = [];
      $$(".chip", S).forEach(function(c){ c.classList.remove("wrong"); });
      $$(".bin", S).forEach(function(b){ $$(".chip", b).forEach(function(c){
        if(c.dataset.bin===b.dataset.bin){ c.classList.add("right"); ok++; }
        else { c.classList.remove("right"); c.classList.add("wrong"); pool.appendChild(c); c._miss = (c._miss||0) + 1; wrong.push([c, $("h4 span", b).textContent]); }
      }); });
      var left = all - ok;
      if(left===0){ out.textContent = "All sorted. That's a GO." + (S.dataset.explain ? " " + S.dataset.explain : ""); }
      else if(wrong.length){
        out.innerHTML = "<b>Not quite yet.</b> " + (ok ? ok + " " + (ok===1 ? "card is" : "cards are") + " right (green). " : "") +
          (wrong.length===1 ? "This card went" : "These cards went") + " back to the pile, outlined in red:<ul>" +
          wrong.map(function(w){
            var c = w[0], tip = c._miss>=2 ? "<b>Hint:</b> " + esc(c.dataset.hint || "Reread the card and try a different box.") : "<b>Clue:</b> " + esc(c.dataset.clue || "Reread the card's key words and think about which box fits.");
            return "<li><b>" + esc(c.textContent) + "</b> doesn't go in <i>" + esc(w[1]) + "</i>. " + tip + "</li>"; }).join("") +
          "</ul>Think it through, move " + (wrong.length===1 ? "it" : "them") + ", and press Check again.";
      }
      else out.textContent = "Everything you've placed so far is right. Place the " + left + " remaining " + (left===1 ? "card" : "cards") + ", then press Check.";
      setTimeout(function(){ out.scrollIntoView({block:"nearest", behavior: calm() ? "auto" : "smooth"}); }, 50);
      emit("deck:sort", {el:S, ok:ok, all:all});
    });
    if(reset) reset.addEventListener("click", function(){ $$(".chip", S).forEach(function(c){ c.classList.remove("right","wrong"); pool.appendChild(c); }); out.textContent = ""; emit("deck:sort", {el:S, ok:0, all:$$(".chip", S).length, reset:true}); });
  });

  // orderer: a shuffled list with up and down buttons
  $$(".orderer").forEach(function(O){
    var ol = $("ol", O), items = $$("li", ol);
    items.forEach(function(li){
      var t = li.innerHTML; li.innerHTML = "<span>"+t+"</span>";
      var up = document.createElement("button"), dn = document.createElement("button");
      up.className = dn.className = "mv"; up.type = dn.type = "button";
      up.textContent = "↑"; dn.textContent = "↓";
      up.setAttribute("aria-label","Move up: " + li.textContent); dn.setAttribute("aria-label","Move down: " + li.textContent);
      up.addEventListener("click", function(){ var p = li.previousElementSibling; if(p){ ol.insertBefore(li, p); up.focus(); } });
      dn.addEventListener("click", function(){ var n = li.nextElementSibling; if(n){ ol.insertBefore(n, li); dn.focus(); } });
      li.appendChild(up); li.appendChild(dn);
    });
    var arr = items.slice(); arr.push(arr.shift()); arr.reverse(); arr.forEach(function(li){ ol.appendChild(li); });
    var out = $(".score", O);
    $("[data-order-check]", O).addEventListener("click", function(){
      var ok = 0; $$("li", ol).forEach(function(li, i){ var r = +li.dataset.pos===i+1; li.classList.toggle("right", r); li.classList.toggle("wrong", !r); if(r) ok++; });
      if(ok===items.length) out.textContent = "That's the right order. GO." + (O.dataset.explain ? " " + O.dataset.explain : "");
      else {
        var lis = $$("li", ol), firstBad = -1;
        for(var k=0;k<lis.length;k++){ if(+lis[k].dataset.pos!==k+1){ firstBad = k; break; } }
        var need = items.filter(function(li){ return +li.dataset.pos===firstBad+1; })[0];
        out.innerHTML = "<b>Not quite yet.</b> Green steps are in the right spot; red ones need to move. Look at spot " + (firstBad+1) + ". <b>Hint:</b> " +
          esc(need && need.dataset.hint ? need.dataset.hint : "Ask yourself what has to happen first.") + " Move a step there and press Check again.";
      }
      setTimeout(function(){ out.scrollIntoView({block:"nearest", behavior: calm() ? "auto" : "smooth"}); }, 50);
      emit("deck:order", {el:O, ok:ok, all:items.length});
    });
  });

  $$("button.flip").forEach(function(f){
    f.setAttribute("aria-pressed","false");
    f.addEventListener("click", function(){ f.setAttribute("aria-pressed", f.getAttribute("aria-pressed")==="true" ? "false" : "true"); });
  });

  /* ---------- the GO board, badges and the certificate lock ---------- */
  function render(fresh){
    var n = count(), firstOpen = -1;
    C.stamps.forEach(function(s, i){ if(firstOpen<0 && !done[s[0]]) firstOpen = i; });
    $("#passport").innerHTML = C.stamps.map(function(s, i){
      var d = !!done[s[0]], st = d ? "GO" : (i===firstOpen ? "NEXT" : "HOLD");
      return '<button class="stn ' + (d ? "go" : (i===firstOpen ? "nxt" : "hold")) + (d && fresh===s[0] ? " new" : "") + '" data-goto-slide="' + slideOf(s[0]) + '">' +
        '<span class="lamp" aria-hidden="true"></span><span class="no" aria-hidden="true">' + ("0"+(i+1)).slice(-2) + '</span>' +
        '<span class="nm"><b>' + esc(s[1]) + '</b><small>' + esc(s[2]) + '</small></span><span class="stt">' + st + '</span>' +
        '<span class="sr-only">' + (d ? " (finished)" : " (not finished yet)") + '</span></button>';
    }).join("");
    $$("[data-badge]").forEach(function(b){ b.classList.toggle("show", !!done[b.dataset.badge]); });
    var t = $(".deck-title small"); if(t) t.textContent = C.week + " Digital Learning Module · " + n + " of " + TOTAL + " " + C.unit;
    renderCert(!!fresh);
  }
  function stamp(id){
    if(done[id]) return;
    done[id] = Date.now(); store.set("done", done);
    render(id); paintGate();
    emit("mission:stamp", {id:id, n:count(), total:TOTAL});
  }
  function openGate(name){ if(gates[name]) return; gates[name] = Date.now(); store.set("gates", gates); $$('[data-gate="'+name+'"]').forEach(function(g){ g.classList.add("open"); }); paintGate(); }

  /* a flight check is earned when all its pieces are done */
  var met = {}, req = C.req || {};
  function mark(key){ met[key] = 1; Object.keys(req).forEach(function(id){ if(!done[id] && req[id].every(function(k){ return met[k]; })) stamp(id); }); }
  document.addEventListener("deck:mcq", function(e){
    var q = e.detail.q;
    if(q.id && q.dataset.done==="1") mark("mcq:" + q.id);
    var box = q.closest("[data-quizbox]");
    if(box){
      var all = $$(".mcq", box), saved = store.get("quiz:" + box.id, {});
      if(q.dataset.done==="1") saved[all.indexOf(q)] = 1; store.set("quiz:" + box.id, saved);
      var r = Object.keys(saved).length, out = $(".quiz-score", box.parentNode);
      if(out) out.textContent = r>=all.length ? (C.quizDone || "All " + all.length + " finished.") : r + " of " + all.length + " stations are GO.";
      emit("mission:quiz", {box:box, saved:saved, all:all.length});
      if(r>=all.length) mark("quiz:" + box.id);
    }
  });
  document.addEventListener("deck:sort", function(e){ if(e.detail.ok===e.detail.all) mark("sort:" + e.detail.el.id); });
  document.addEventListener("deck:order", function(e){ if(e.detail.ok===e.detail.all) mark("ord:" + e.detail.el.id); });

  /* ---------- name ---------- */
  var nameIn = $("#stu-name"), fixIn = $("#cert-fix");
  nameIn.value = store.get("name", "");
  function setName(v){ v = v.trim().slice(0,60); store.set("name", v); if(nameIn.value.trim()!==v) nameIn.value = v; if(fixIn.value.trim()!==v) fixIn.value = v; renderCert(); emit("mission:name", {name:v}); }
  nameIn.addEventListener("input", function(){ setName(nameIn.value); });
  fixIn.addEventListener("input", function(){ setName(fixIn.value); });
  nameIn.addEventListener("keydown", function(e){ if(e.key==="Enter") $("#start-btn").click(); });
  $("#start-btn").addEventListener("click", function(){
    if(!nameIn.value.trim()){ nameIn.focus(); nameIn.setAttribute("aria-invalid","true"); nameIn.placeholder = "Please type your name first"; return; }
    nameIn.removeAttribute("aria-invalid"); next();
  });

  /* ---------- certificate ---------- */
  function code(){
    var s = (store.get("name","")||"").toLowerCase().replace(/\s+/g," ").trim() + "|" + (store.get("finished","")||"");
    var h = 5381; for(var i=0;i<s.length;i++) h = ((h<<5) + h + s.charCodeAt(i)) >>> 0;
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    for(var j=0;j<8;j++){ out += a[h % a.length]; h = Math.floor(h / a.length) ^ (j*7919); h >>>= 0; }
    return C.code + "-" + out.slice(0,4) + "-" + out.slice(4);
  }
  function countLine(){ return count() + " of " + TOTAL; }
  function renderCert(fresh){
    var all = count()===TOTAL;
    $("#cert-locked").hidden = all; $("#cert-open").hidden = !all;
    if(!all){
      $("#missing").innerHTML = C.stamps.filter(function(s){ return !done[s[0]]; }).map(function(s){ return '<li><button class="btn ghost" data-goto-slide="'+slideOf(s[0])+'">'+esc(s[2])+' &rarr;</button></li>'; }).join("");
      return;
    }
    if(!store.get("finished","")){
      var d = new Date();
      store.set("finished", d.toLocaleDateString(undefined, {year:"numeric", month:"long", day:"numeric"}) + " at " + d.toLocaleTimeString(undefined, {hour:"numeric", minute:"2-digit"}));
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
    var cols = C.confetti || ["#ffb53c","#6fe0ff","#3ddc84"], h = "";
    for(var i=0;i<80;i++) h += '<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%cols.length]+';animation-delay:'+(Math.random()*1.2)+'s;animation-duration:'+(2+Math.random()*1.6)+'s"></i>';
    c.innerHTML = h; document.body.appendChild(c); setTimeout(function(){ if(c.parentNode) c.parentNode.removeChild(c); }, 5000);
  }

  /* the mission patch, drawn on the PNG (app.js draws the same patch on screen as SVG) */
  function drawPatch(x, cx, cy, r){
    x.save(); x.translate(cx, cy);
    x.fillStyle = "#0b1b3d"; x.beginPath(); x.arc(0, 0, r, 0, Math.PI*2); x.fill();
    x.save(); x.beginPath(); x.arc(0, 0, r-8, 0, Math.PI*2); x.clip();
    var g = x.createRadialGradient(0, r*1.9, r*1.2, 0, r*1.9, r*1.75); g.addColorStop(0, "#1b62b5"); g.addColorStop(.9, "#58a8e8"); g.addColorStop(1, "#c9ecff");
    x.fillStyle = g; x.beginPath(); x.arc(0, r*1.9, r*1.75, 0, Math.PI*2); x.fill();
    x.fillStyle = "#fff"; [[-.62,-.5,2.2],[-.3,-.72,1.6],[.1,-.6,2],[.5,-.66,1.5],[.7,-.3,2.2],[-.74,-.1,1.6],[.36,-.36,1.4]].forEach(function(s){ x.beginPath(); x.arc(s[0]*r, s[1]*r, s[2]*r/60, 0, Math.PI*2); x.fill(); });
    x.restore();
    // exhaust trail and shuttle
    x.save(); x.rotate(.5);
    var tg = x.createLinearGradient(0, r*.05, 0, r*.95); tg.addColorStop(0, "#fff6c4"); tg.addColorStop(.35, "#ffb53c"); tg.addColorStop(1, "rgba(255,120,40,0)");
    x.fillStyle = tg; x.beginPath(); x.moveTo(-r*.1, r*.06); x.quadraticCurveTo(-r*.2, r*.6, 0, r*.98); x.quadraticCurveTo(r*.2, r*.6, r*.1, r*.06); x.fill();
    x.fillStyle = "#d97a2b"; x.beginPath(); x.moveTo(-r*.085, r*.08); x.lineTo(-r*.085, -r*.4); x.quadraticCurveTo(-r*.08, -r*.6, 0, -r*.68); x.quadraticCurveTo(r*.08, -r*.6, r*.085, -r*.4); x.lineTo(r*.085, r*.08); x.fill();
    x.fillStyle = "#eef1f5"; [-1, 1].forEach(function(s){ x.beginPath(); x.moveTo(s*r*.09, r*.1); x.lineTo(s*r*.09, -r*.42); x.lineTo(s*r*.125, -r*.5); x.lineTo(s*r*.16, -r*.42); x.lineTo(s*r*.16, r*.1); x.fill(); });
    x.fillStyle = "#ffffff"; x.beginPath(); x.moveTo(0, -r*.46); x.quadraticCurveTo(r*.055, -r*.42, r*.055, -r*.32); x.lineTo(r*.07, -r*.12); x.lineTo(r*.26, r*.06); x.lineTo(r*.26, r*.1); x.lineTo(-r*.26, r*.1); x.lineTo(-r*.26, r*.06); x.lineTo(-r*.07, -r*.12); x.lineTo(-r*.055, -r*.32); x.quadraticCurveTo(-r*.055, -r*.42, 0, -r*.46); x.fill();
    x.fillStyle = "#1d2127"; x.beginPath(); x.moveTo(0, -r*.46); x.quadraticCurveTo(r*.05, -r*.43, r*.05, -r*.38); x.lineTo(-r*.05, -r*.38); x.quadraticCurveTo(-r*.05, -r*.43, 0, -r*.46); x.fill();
    x.restore();
    x.lineWidth = r*.085; x.strokeStyle = "#ffb53c"; x.beginPath(); x.arc(0, 0, r - r*.045, 0, Math.PI*2); x.stroke();
    x.lineWidth = r*.02; x.strokeStyle = "#ffffff"; x.beginPath(); x.arc(0, 0, r - r*.12, 0, Math.PI*2); x.stroke();
    x.fillStyle = "#ffffff"; x.textAlign = "center"; x.font = "800 " + Math.round(r*.3) + 'px "Saira Condensed", "Arial Narrow", Arial, sans-serif';
    x.fillText("WU-7", -r*.02, r*.72);
    x.restore();
  }
  function drawCertificate(){
    var W2 = 1600, H2 = 1100, c = document.createElement("canvas"); c.width = W2; c.height = H2;
    var x = c.getContext("2d"), T = C.cert, INK = "#0b1b3d";
    var disp = '"Saira Condensed", "Arial Narrow", Arial, sans-serif', sans = '"Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif', mono = '"Share Tech Mono", ui-monospace, Menlo, Consolas, monospace';
    var g = x.createLinearGradient(0, 0, 0, H2); g.addColorStop(0, "#030716"); g.addColorStop(1, "#14265a"); x.fillStyle = g; x.fillRect(0, 0, W2, H2);
    var seed = 77; function rnd(){ seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    x.fillStyle = "#fff"; for(var i=0;i<320;i++){ x.globalAlpha = .3 + rnd()*.7; x.beginPath(); x.arc(rnd()*W2, rnd()*H2, .6 + rnd()*1.7, 0, Math.PI*2); x.fill(); } x.globalAlpha = 1;
    function rr(px, py, w, h, r){ x.beginPath(); if(x.roundRect) x.roundRect(px, py, w, h, r); else x.rect(px, py, w, h); }
    x.fillStyle = "#fbfcfe"; rr(64, 64, W2-128, H2-128, 26); x.fill();
    x.strokeStyle = "#ffb53c"; x.lineWidth = 8; rr(64, 64, W2-128, H2-128, 26); x.stroke();
    x.strokeStyle = INK; x.lineWidth = 2.5; rr(88, 88, W2-176, H2-176, 14); x.stroke();
    // a faint orbit behind the words
    x.save(); x.strokeStyle = "rgba(11,27,61,.07)"; x.lineWidth = 4; x.beginPath(); x.ellipse(W2/2, 590, 690, 330, -.1, 0, Math.PI*2); x.stroke();
    x.beginPath(); x.ellipse(W2/2, 590, 610, 250, .16, 0, Math.PI*2); x.stroke(); x.restore();
    drawPatch(x, 236, 236, 104);
    // GO stamp
    x.save(); x.translate(1364, 236); x.rotate(-.14); x.strokeStyle = "#1c8a4c"; x.fillStyle = "#1c8a4c"; x.lineWidth = 7;
    x.beginPath(); x.arc(0, 0, 96, 0, Math.PI*2); x.stroke(); x.lineWidth = 2.5; x.beginPath(); x.arc(0, 0, 82, 0, Math.PI*2); x.stroke();
    x.textAlign = "center"; x.font = "800 74px " + disp; x.fillText("GO", 0, 22);
    x.font = "700 19px " + sans; x.fillText(countLine().toUpperCase(), 0, -42); x.font = "700 14px " + sans; x.fillText("FLIGHT CHECKS", 0, 50); x.restore();
    function line(t, y, font, color, maxW){ x.font = font; x.fillStyle = color || INK; x.textAlign = "center";
      var words = String(t).split(" "), cu = "", lines = [];
      words.forEach(function(w){ var test = cu ? cu + " " + w : w; if(x.measureText(test).width > (maxW || W2-360) && cu){ lines.push(cu); cu = w; } else cu = test; });
      lines.push(cu); lines.forEach(function(l, k){ x.fillText(l, W2/2, y + k*Math.round(parseInt(font.match(/(\d+)px/)[1], 10)*1.32)); });
      return lines.length; }
    line("WILMINGTON UNIVERSITY · AI LITERACY FOR EDUCATORS", 176, "bold 27px " + sans, "#00693c", W2-720);
    var ts = 104; x.font = "800 " + ts + "px " + disp; while(x.measureText(T.title.toUpperCase()).width > 850 && ts > 60){ ts -= 2; x.font = "800 " + ts + "px " + disp; }
    line(T.title.toUpperCase(), 304, "800 " + ts + "px " + disp, INK, W2);
    line("This certifies that Flight Director", 378, "30px " + sans, "#33415f");
    var nm = store.get("name", "") || "Name not entered", fs = 82;
    x.font = "700 " + fs + "px " + disp; while(x.measureText(nm).width > W2-420 && fs > 44){ fs -= 4; x.font = "700 " + fs + "px " + disp; }
    line(nm, 476, "700 " + fs + "px " + disp, "#b4530a");
    x.fillStyle = "#ffb53c"; x.fillRect(W2/2-430, 504, 860, 5);
    line(T.line, 566, "29px " + sans, INK, W2-470);
    line(countLine() + " " + C.unit + " completed · " + store.get("finished", ""), 742, "bold 33px " + sans, INK);
    var code2 = code();
    x.font = "46px " + mono; var cw = x.measureText(code2).width + 64;
    x.fillStyle = INK; rr(W2/2 - cw/2, 786, cw, 78, 10); x.fill();
    x.fillStyle = "#ffb53c"; x.textAlign = "center"; x.fillText(code2, W2/2, 841);
    line("Completion code", 902, "25px " + sans, "#4a5672");
    line("Mission WU-7 · Orbiter Wildcat · Flight Director certification", 968, "600 26px " + disp, "#4a5672");
    return c;
  }
  $("#cert-dl").addEventListener("click", function(){
    var msg = $("#cert-dl-msg");
    if(!store.get("name", "")){ msg.textContent = "Add your name in the box below first."; fixIn.focus(); return; }
    var fname = C.week.replace(/\s+/g, "") + "-certificate-" + (store.get("name","").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student") + ".png";
    var c = drawCertificate();
    function fallback(){ var w = window.open(); if(w){ w.document.write('<title>' + esc(C.week) + ' certificate</title><p style="font-family:sans-serif">Right-click or long-press the image and choose Save image.</p><img style="max-width:100%" src="' + c.toDataURL("image/png") + '">'); msg.textContent = "Opened in a new tab: save the image from there."; } else msg.textContent = "Your browser blocked the download. Take a screenshot instead."; }
    try{
      c.toBlob(function(blob){
        if(!blob){ fallback(); return; }
        var a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = fname;
        document.body.appendChild(a); a.click();
        setTimeout(function(){ URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 1500);
        msg.textContent = "Saved as " + fname + ". Check your Downloads folder, then upload it in Canvas.";
      }, "image/png");
    }catch(e){ fallback(); }
  });

  $("#restart-all").addEventListener("click", function(){
    var b = this;
    if(b.dataset.armed){
      var keys = []; for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); if(k && (k.indexOf(D.id+":")===0 || k==="remind:"+location.pathname)) keys.push(k); }
      keys.forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
      location.hash = "#s1"; location.reload();
    }
    else { b.dataset.armed = "1"; b.textContent = "Press again to erase your progress and start over"; setTimeout(function(){ delete b.dataset.armed; b.textContent = "Start the module over (clears this browser's progress)"; }, 5000); }
  });

  window.Mission = {
    go:go, next:next, prev:prev, cur:function(){ return cur; }, slides:slides, slideOf:slideOf,
    stamp:stamp, flag:function(name){ mark("flag:" + name); }, done:function(id){ return !!done[id]; }, count:count, total:TOTAL,
    openGate:openGate, gateOpen:function(n){ return !!gates[n]; },
    store:store, calm:calm, say:say, esc:esc, confetti:confetti, drawPatch:drawPatch, drawCertificate:drawCertificate,
    name:function(){ return store.get("name", ""); }
  };

  /* ---------- start ---------- */
  $$("[data-gate]").forEach(function(g){ g.classList.toggle("open", !!gates[g.dataset.gate]); });
  render(false);
  var m = /^#s(\d+)$/.exec(location.hash);
  go(m ? (+m[1]-1) : 0, {noFocus:true, noHash:!m, restore:true});
  window.addEventListener("hashchange", function(){
    var m2 = /^#s(\d+)$/.exec(location.hash);
    if(m2 && +m2[1]-1!==cur){ go(+m2[1]-1); if(+m2[1]-1!==cur){ try{ history.replaceState(null, "", "#s"+(cur+1)); }catch(e){} } }
  });
})();
