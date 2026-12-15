/* =========================================================
   DECK KIT ENGINE (shared by the outline-aligned pieces)
   Needs: window.DECK = { id, glossary:[[term,def],...], dwell:25 }
   Slides: <section class="slide" data-title="..." data-section="..." data-dwell="30" data-activity>
           with an optional <aside class="notes">presenter notes</aside>
   Activities (data driven, keyboard + click + drag):
     .mcq[data-answer]  > .opts > button.opt[data-k][data-fb]
     .sorter            > .pool > button.chip[data-bin]   + .bins > .bin[data-bin]
     .orderer           > ol > li[data-pos]
     button.flip        > .fi > .ff + .fbk
   ========================================================= */
(function(){
  "use strict";
  var D = window.DECK || {};
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var store = {
    get:function(k){ try{ return localStorage.getItem(D.id+":"+k); }catch(e){ return null; } },
    set:function(k,v){ try{ localStorage.setItem(D.id+":"+k,v); }catch(e){} }
  };
  var slides = $$(".slide");
  var N = slides.length, cur = 0;
  var live = $("#live");
  function say(t){ if(live){ live.textContent = ""; setTimeout(function(){ live.textContent = t; }, 30); } }

  /* ---------- navigation ---------- */
  /* ---------- gate: a slide with an unearned stop badge must be finished before moving past it ---------- */
  function locked(k){ return $$("[data-badge]", slides[k]).some(function(b){ return !b.classList.contains("show"); }); }
  function maxReach(){ for(var k=0;k<N;k++){ if(locked(k)) return k; } return N-1; }
  var gateMsg = null, gateT = null;
  function nudge(){
    if(!gateMsg){ gateMsg = document.createElement("div"); gateMsg.className = "gate-msg"; gateMsg.setAttribute("role", "status"); document.body.appendChild(gateMsg); }
    gateMsg.innerHTML = "<b>&#128274; Finish this stop first.</b> Complete the activity on this page to unlock the next page.";
    gateMsg.classList.remove("show"); void gateMsg.offsetWidth; gateMsg.classList.add("show");
    var nb = $("#next"); nb.classList.remove("shake"); void nb.offsetWidth; nb.classList.add("shake");
    clearTimeout(gateT); gateT = setTimeout(function(){ gateMsg.classList.remove("show"); }, 4200);
    say("Finish this stop first. Complete the activity on this page to unlock the next page.");
  }
  function paintGate(){
    var mx = maxReach(), nb = $("#next"), lock = cur >= mx && cur < N-1;
    nb.classList.toggle("locked", lock);
    nb.setAttribute("aria-disabled", lock ? "true" : "false");
    nb.innerHTML = lock ? "&#128274; Finish this stop" : "Next &rarr;";
    nb.title = lock ? "Complete the activity on this page to unlock Next" : "";
    $$("#toc a").forEach(function(a){ var l = +a.dataset.i > mx; a.classList.toggle("locked", l); a.setAttribute("aria-disabled", l ? "true" : "false"); });
  }
  function go(i, opts){
    opts = opts || {};
    i = Math.max(0, Math.min(N-1, i));
    var mx = maxReach();
    if(i > mx && !opts.free){ if(cur >= mx && !opts.restore){ nudge(); return; } i = mx; if(!opts.restore) setTimeout(nudge, 450); }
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
    $("#bar").style.width = ((i+1)/N*100) + "%";
    $$("#toc a").forEach(function(a){ a.setAttribute("aria-current", +a.dataset.i===i ? "true" : "false"); });
    if(!opts.noHash){ try{ history.replaceState(null, "", "#s"+(i+1)); }catch(e){ location.hash = "s"+(i+1); } }
    var s = slides[i]; s.scrollTop = 0;
    var h = $("h1,h2", s);
    if(h && !opts.noFocus){ h.setAttribute("tabindex","-1"); h.focus({preventScroll:true}); }
    say("Slide " + (i+1) + " of " + N + ": " + (s.dataset.title || ""));
    renderNotes();
    paintGate();
    autoArm();
    document.dispatchEvent(new CustomEvent("deck:slide", {detail:{index:i, slide:s}}));
  }
  function next(){ if(cur<N-1) go(cur+1); }
  function prev(){ if(cur>0) go(cur-1); }
  $("#prev").addEventListener("click", function(){ userAct(); prev(); });
  $("#next").addEventListener("click", function(){ userAct(); next(); });
  $$("[data-goto]").forEach(function(b){ b.addEventListener("click", function(){ go(+b.dataset.goto-1); }); });
  $$("[data-next]").forEach(function(b){ b.addEventListener("click", next); });

  document.addEventListener("keydown", function(e){
    var t = e.target, tag = (t.tagName||"").toLowerCase();
    var typing = tag==="input" || tag==="textarea" || tag==="select" || t.isContentEditable;
    if(e.key==="Escape"){ closeDrawers(); return; }
    if(typing || e.altKey || e.ctrlKey || e.metaKey) return;
    var k = e.key;
    if(k==="ArrowRight" || k==="PageDown"){ e.preventDefault(); userAct(); next(); }
    else if(k==="ArrowLeft" || k==="PageUp"){ e.preventDefault(); userAct(); prev(); }
    else if(k==="Home"){ e.preventDefault(); go(0); }
    else if(k==="End"){ e.preventDefault(); go(N-1); }
    else if(k==="Enter" && /^h[12]$/i.test(tag)){ e.preventDefault(); next(); }
    else if(k==="f" || k==="F"){ toggleFs(); }
    else if(k==="p" || k==="P"){ toggleDrawer("notes"); }
    else if(k==="a" || k==="A"){ toggleAuto(); }
    else if(k==="g" || k==="G"){ toggleDrawer("gloss"); }
    else if(k==="m" || k==="M"){ toggleDrawer("toc"); }
  });

  // swipe
  var sx = null, sy = null;
  $("#stage").addEventListener("touchstart", function(e){ var p = e.touches[0]; sx = p.clientX; sy = p.clientY; }, {passive:true});
  $("#stage").addEventListener("touchend", function(e){
    if(sx===null) return;
    var p = e.changedTouches[0], dx = p.clientX - sx, dy = p.clientY - sy;
    if(Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)*1.6 && !e.target.closest(".sorter,.orderer,input,textarea")){ userAct(); dx<0 ? next() : prev(); }
    sx = null;
  }, {passive:true});

  /* ---------- drawers: sections, glossary, presenter notes ---------- */
  var drawers = { toc:$("#d-toc"), gloss:$("#d-gloss"), notes:$("#d-notes") };
  var dbtn = { toc:$("#b-toc"), gloss:$("#b-gloss"), notes:$("#b-notes") };
  function closeDrawers(except){
    Object.keys(drawers).forEach(function(k){
      if(k===except) return;
      drawers[k].classList.remove("open"); dbtn[k].setAttribute("aria-expanded","false");
      drawers[k].setAttribute("aria-hidden","true");
    });
  }
  function toggleDrawer(k){
    var open = !drawers[k].classList.contains("open");
    closeDrawers(k);
    drawers[k].classList.toggle("open", open);
    drawers[k].setAttribute("aria-hidden", open ? "false" : "true");
    dbtn[k].setAttribute("aria-expanded", open ? "true" : "false");
    if(k==="notes") dbtn.notes.setAttribute("aria-pressed", open ? "true" : "false");
    if(open){ var f = $("input,a,button.xbtn", drawers[k]); if(f) f.focus(); }
    else dbtn[k].focus();
  }
  Object.keys(dbtn).forEach(function(k){ dbtn[k].addEventListener("click", function(){ toggleDrawer(k); }); });
  $$(".drawer .xbtn").forEach(function(b){ b.addEventListener("click", function(){ toggleDrawer(b.dataset.close); }); });

  // table of contents
  var toc = $("#toc"), lastSec = null, html = "";
  slides.forEach(function(s, i){
    var sec = s.dataset.section;
    if(sec && sec!==lastSec){ html += '<div class="sec">'+sec+'</div>'; lastSec = sec; }
    html += '<a href="#s'+(i+1)+'" data-i="'+i+'"><b>'+(i+1)+'</b><span>'+(s.dataset.title||("Slide "+(i+1)))+'</span></a>';
  });
  toc.innerHTML = html;
  toc.addEventListener("click", function(e){
    var a = e.target.closest("a"); if(!a) return;
    e.preventDefault(); go(+a.dataset.i); toggleDrawer("toc");
  });

  // glossary
  var gl = (D.glossary||[]).slice().sort(function(a,b){ return a[0].localeCompare(b[0]); });
  function renderGloss(q){
    q = (q||"").trim().toLowerCase();
    var rows = gl.filter(function(g){ return !q || (g[0]+" "+g[1]).toLowerCase().indexOf(q) > -1; });
    $("#gl").innerHTML = rows.length ? rows.map(function(g){ return "<dt>"+g[0]+"</dt><dd>"+g[1]+"</dd>"; }).join("") : "<dd>No matching terms.</dd>";
  }
  renderGloss("");
  $("#gl-q").addEventListener("input", function(){ renderGloss(this.value); });

  // presenter notes + timer
  var t0 = Date.now();
  function fmt(ms){ var s = Math.floor(ms/1000); return Math.floor(s/60) + ":" + ("0"+(s%60)).slice(-2); }
  function renderNotes(){
    var s = slides[cur], n = $("aside.notes", s);
    $("#notes-text").textContent = n ? n.textContent.trim().replace(/[ \t]+/g," ") : "No notes for this slide.";
    $("#notes-slide").textContent = "Slide " + (cur+1) + " of " + N;
    var nx = slides[cur+1];
    $("#notes-next").textContent = nx ? "Next: " + (nx.dataset.title||"") : "Last slide.";
  }
  setInterval(function(){ $("#notes-timer").textContent = "Elapsed " + fmt(Date.now()-t0); }, 1000);
  $("#notes-reset").addEventListener("click", function(){ t0 = Date.now(); });

  /* ---------- autoplay ---------- */
  var auto = false, autoT = null, autoEnd = 0, tick = null;
  function autoArm(){
    clearTimeout(autoT); clearInterval(tick);
    var st = $("#autostatus");
    if(!auto){ st.textContent = ""; return; }
    var s = slides[cur];
    if(cur===N-1){ st.textContent = "Autoplay finished"; setAuto(false); return; }
    if(s.hasAttribute("data-activity")){ st.textContent = "Autoplay paused: try the activity, then press Next"; return; }
    var dwell = (+s.dataset.dwell || D.dwell || 25) * 1000;
    autoEnd = Date.now() + dwell;
    tick = setInterval(function(){ st.textContent = "Next slide in " + Math.max(0, Math.ceil((autoEnd-Date.now())/1000)) + "s"; }, 250);
    autoT = setTimeout(function(){ go(cur+1, {noFocus:true}); }, dwell);
  }
  function setAuto(on){
    auto = on;
    var b = $("#b-auto"); b.setAttribute("aria-pressed", on ? "true" : "false");
    $(".lbl", b).textContent = on ? "Autoplay on" : "Autoplay";
    if(!on){ clearTimeout(autoT); clearInterval(tick); }
  }
  function toggleAuto(){ setAuto(!auto); autoArm(); say(auto ? "Autoplay on" : "Autoplay off"); }
  function userAct(){ /* manual navigation restarts the countdown on the next slide */ }
  $("#b-auto").addEventListener("click", toggleAuto);
  $("#stage").addEventListener("pointerdown", function(e){
    if(auto && e.target.closest("button,input,textarea,select,.chip")){ /* interacting pauses autoplay */ setAuto(false); $("#autostatus").textContent = "Autoplay stopped while you work"; }
  });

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
  } else {
    $("#b-fs").hidden = true; $$("[data-fs]").forEach(function(b){ b.hidden = true; });
  }

  /* ---------- calm mode ---------- */
  function setCalm(on){
    document.body.classList.toggle("calm", on);
    $("#b-calm").setAttribute("aria-pressed", on ? "true" : "false");
    store.set("calm", on ? "1" : "0");
  }
  var rm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setCalm(store.get("calm")==="1" || (store.get("calm")===null && rm));
  $("#b-calm").addEventListener("click", function(){ setCalm(!document.body.classList.contains("calm")); });

  /* ---------- activities ---------- */
  // multiple choice
  $$(".mcq").forEach(function(q){
    var fb = $(".fb", q);
    $$(".opt", q).forEach(function(o){
      o.addEventListener("click", function(){
        var right = o.dataset.k === q.dataset.answer;
        $$(".opt", q).forEach(function(x){ x.classList.remove("right","wrong"); x.removeAttribute("aria-describedby"); });
        o.classList.add(right ? "right" : "wrong");
        fb.className = "fb show " + (right ? "ok" : "no");
        fb.innerHTML = (right ? "<b>Yes!</b> " : "<b>Not quite.</b> ") + (o.dataset.fb || "") + (right ? "" : " <b>Try another answer.</b>");
        q.dataset.done = right ? "1" : "0";
        document.dispatchEvent(new CustomEvent("deck:mcq", {detail:{q:q}}));
      });
    });
  });

  // sorter: pick a chip (click / Enter), then pick a bin; or drag
  $$(".sorter").forEach(function(S){
    var pool = $(".pool", S), picked = null;
    function pick(c){
      if(picked) picked.setAttribute("aria-pressed","false");
      picked = (picked===c) ? null : c;
      if(picked) picked.setAttribute("aria-pressed","true");
      $(".sorter-status", S).textContent = picked ? "Selected: " + picked.textContent + ". Now choose a box." : "";
    }
    function place(c, bin){
      c.classList.remove("right","wrong");
      (bin ? $(".chips", bin) : pool).appendChild(c);
      c.setAttribute("aria-pressed","false"); picked = null;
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
      bb.addEventListener("click", function(){ if(picked) place(picked, b); });
      b.addEventListener("click", function(e){ if(picked && !e.target.closest(".chip")) place(picked, b); });
      b.addEventListener("dragover", function(e){ e.preventDefault(); b.classList.add("over"); });
      b.addEventListener("dragleave", function(){ b.classList.remove("over"); });
      b.addEventListener("drop", function(e){ e.preventDefault(); b.classList.remove("over"); if(picked) place(picked, b); });
    });
    pool.addEventListener("dragover", function(e){ e.preventDefault(); });
    pool.addEventListener("drop", function(e){ e.preventDefault(); if(picked) place(picked, null); });
    pool.addEventListener("click", function(e){ if(picked && !e.target.closest(".chip")) place(picked, null); });
    var check = $("[data-sort-check]", S), show = $("[data-sort-show]", S), reset = $("[data-sort-reset]", S), out = $(".score", S);
    if(check) check.addEventListener("click", function(){
      // coaching, not scoring: correct cards turn green; misplaced cards go back to the pile, outlined in red, with a hint
      var ok = 0, all = $$(".chip", S).length, wrong = [];
      $$(".chip", S).forEach(function(c){ c.classList.remove("wrong"); });
      $$(".bin", S).forEach(function(b){ $$(".chip", b).forEach(function(c){
        if(c.dataset.bin===b.dataset.bin){ c.classList.add("right"); ok++; }
        else { c.classList.remove("right"); c.classList.add("wrong"); pool.appendChild(c); c._miss = (c._miss||0) + 1; wrong.push([c, $("h4 span", b).textContent]); }
      }); });
      var left = all - ok, esc = function(t){ return String(t).replace(/[&<>"]/g, function(ch){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]; }); };
      if(left===0){ out.textContent = "All sorted. Nice work!" + (S.dataset.explain ? " " + S.dataset.explain : ""); }
      else if(wrong.length){
        out.innerHTML = "<b>Not quite yet.</b> " + (ok ? ok + " " + (ok===1 ? "card is" : "cards are") + " right (green). " : "") +
          (wrong.length===1 ? "This card went" : "These cards went") + " back to the pile, outlined in red:<ul style=\"margin:6px 0 0;padding-left:20px\">" +
          wrong.map(function(w){
            var c = w[0], tip = c._miss>=2 ? "<b>Hint:</b> " + esc(c.dataset.hint || "Reread the card and try a different box.") : "<b>Clue:</b> " + esc(c.dataset.clue || "Reread the card's key words and think about which box fits.");
            return "<li><b>" + esc(c.textContent) + "</b> doesn't go in <i>" + esc(w[1]) + "</i>. " + tip + "</li>"; }).join("") +
          "</ul>Think it through, move " + (wrong.length===1 ? "it" : "them") + ", and press Check again.";
      }
      setTimeout(function(){ out.scrollIntoView({block:"nearest", behavior:"smooth"}); }, 50);
      if(left && !wrong.length) out.textContent = "Everything you've placed so far is right. Place the " + left + " remaining " + (left===1 ? "card" : "cards") + ", then press Check.";
      document.dispatchEvent(new CustomEvent("deck:sort", {detail:{el:S, ok:ok, all:all}}));
    });
    if(show) show.addEventListener("click", function(){
      $$(".chip", S).forEach(function(c){ var b = $('.bin[data-bin="'+c.dataset.bin+'"]', S); if(b){ $(".chips", b).appendChild(c); c.classList.add("right"); c.classList.remove("wrong"); } });
      out.textContent = "Answers shown." + (S.dataset.explain ? " " + S.dataset.explain : "");
    });
    if(reset) reset.addEventListener("click", function(){ $$(".chip", S).forEach(function(c){ c.classList.remove("right","wrong"); pool.appendChild(c); }); out.textContent = ""; });
  });

  // orderer: shuffled list with up/down buttons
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
    // deterministic shuffle so it never starts solved
    var arr = items.slice(); arr.push(arr.shift()); arr.reverse(); arr.forEach(function(li){ ol.appendChild(li); });
    var out = $(".score", O);
    $("[data-order-check]", O).addEventListener("click", function(){
      var ok = 0; $$("li", ol).forEach(function(li, i){ var r = +li.dataset.pos===i+1; li.classList.toggle("right", r); li.classList.toggle("wrong", !r); if(r) ok++; });
      if(ok===items.length) out.textContent = "That's the right order. Nice work!" + (O.dataset.explain ? " " + O.dataset.explain : "");
      else {
        // hint for the first step that is out of place: the step that belongs in that spot
        var lis = $$("li", ol), firstBad = -1;
        for(var k=0;k<lis.length;k++){ if(+lis[k].dataset.pos!==k+1){ firstBad = k; break; } }
        var need = items.filter(function(li){ return +li.dataset.pos===firstBad+1; })[0];
        out.innerHTML = "<b>Not quite yet.</b> Green steps are in the right spot; red ones need to move. Look at spot " + (firstBad+1) + ". <b>Hint:</b> " +
          (need && need.dataset.hint ? need.dataset.hint.replace(/[&<>]/g, function(ch){ return {"&":"&amp;","<":"&lt;",">":"&gt;"}[ch]; }) : "Ask yourself what has to happen first.") + " Move a step there and press Check again.";
      }
      setTimeout(function(){ out.scrollIntoView({block:"nearest", behavior:"smooth"}); }, 50);
      document.dispatchEvent(new CustomEvent("deck:order", {detail:{el:O, ok:ok, all:items.length}}));
    });
    var oshow = $("[data-order-show]", O);
    if(oshow) oshow.addEventListener("click", function(){
      items.slice().sort(function(a,b){ return a.dataset.pos-b.dataset.pos; }).forEach(function(li){ ol.appendChild(li); li.classList.add("right"); li.classList.remove("wrong"); });
      out.textContent = "Correct order shown." + (O.dataset.explain ? " " + O.dataset.explain : "");
    });
  });

  // flip cards
  $$("button.flip").forEach(function(f){
    f.setAttribute("aria-pressed","false");
    f.addEventListener("click", function(){ f.setAttribute("aria-pressed", f.getAttribute("aria-pressed")==="true" ? "false" : "true"); });
  });

  // copy & download helpers for generated text
  window.DeckKit = {
    go:go, next:next,
    copy:function(text, btn){
      function done(){ if(btn){ var o = btn.textContent; btn.textContent = "Copied"; setTimeout(function(){ btn.textContent = o; }, 1600); } }
      if(navigator.clipboard && window.isSecureContext){ navigator.clipboard.writeText(text).then(done, fallback); } else fallback();
      function fallback(){ var ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); try{ document.execCommand("copy"); done(); }catch(e){} document.body.removeChild(ta); }
    },
    download:function(name, text){
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], {type:"text/plain"}));
      a.download = name; document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
    },
    esc:function(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
  };

  /* ---------- start ---------- */
  var m = /^#s(\d+)$/.exec(location.hash);
  go(m ? (+m[1]-1) : 0, {noFocus:true, noHash:!m, free:true});
  /* Progress badges are painted by the page's own script after this one, so check the gate again once it has run */
  setTimeout(function(){
    if(cur > maxReach()) go(maxReach(), {noFocus:true, restore:true}); else paintGate();
    var mo = window.MutationObserver && new MutationObserver(paintGate);
    $$("[data-badge]").forEach(function(b){ if(mo) mo.observe(b, {attributes:true, attributeFilter:["class"]}); });
  }, 0);
  window.addEventListener("hashchange", function(){ var m2 = /^#s(\d+)$/.exec(location.hash); if(m2 && +m2[1]-1!==cur) go(+m2[1]-1); });
})();
