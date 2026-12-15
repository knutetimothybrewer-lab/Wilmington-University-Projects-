/* ===== Shared walkthrough logic for Weeks 4 to 7: stops, progress meter, name, certificate =====
   Settings come from window.WALK (set in each week's data.js):
   id, code ("W4"), week ("Week 4"), unit ("parts"), stamps [[id, label], ...],
   certTitle (slide title of the certificate slide), req {stampId: ["mcq:id","sort:id","ord:id","quiz:id","flag:name"]},
   cheer ["Nice!", ...], meterColors [...], meterLabel "Tune-up", drawCert(x, W, H, info) to decorate the PNG,
   cert {bg, ink, accent, accent2, title, line, font}, confetti [...colors]
*/
(function(){
  "use strict";
  var C = window.WALK, K = window.DeckKit, ID = window.DECK.id;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var esc = K.esc;
  var store = {
    get:function(k, d){ try{ var v = localStorage.getItem(ID+":"+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } },
    set:function(k, v){ try{ localStorage.setItem(ID+":"+k, JSON.stringify(v)); }catch(e){} }
  };
  var calm = function(){ return document.body.classList.contains("calm"); };

  var stopN = 0;
  $$(".kicker").forEach(function(k){ if(/^Stop X/.test(k.textContent)){ stopN++; k.textContent = k.textContent.replace("Stop X", "Stop " + stopN); } });

  /* ---------- stops and the meter ---------- */
  var done = store.get("done", {});
  function stamp(id){
    if(done[id]) return;
    done[id] = Date.now(); store.set("done", done);
    render(true);
    if(window.Figures){ var left = C.stamps.filter(function(s){ return !done[s[0]]; }).length; var ch = C.cheer || ["Nice work!"]; window.Figures.cheer(left ? ch[Math.floor(Math.random()*ch.length)] : (C.allDone || "All done!")); }
  }
  var meter = document.createElement("div"); meter.className = "meter"; meter.setAttribute("role", "img"); document.body.appendChild(meter);
  function renderMeter(n, fresh){
    meter.setAttribute("aria-label", "Progress: " + n + " of " + C.stamps.length + " " + (C.unit || "stops"));
    var cols = C.meterColors || ["var(--accent)"], h = "";
    for(var i=0;i<C.stamps.length;i++){ var on = i < n; h += '<span class="seg' + (on ? ' on' : '') + (on && fresh && i===n-1 ? ' new' : '') + '"' + (on ? ' style="--seg:' + cols[i % cols.length] + '"' : '') + '></span>'; }
    if(C.meterLabel) h += '<span class="mlabel">' + esc(C.meterLabel) + '</span>';
    h += '<span class="count">' + n + '/' + C.stamps.length + '</span>';
    meter.innerHTML = h;
    if(window.Figures){ var f = window.Figures.make({look:C.meterLook || 0, parent:meter, pose: (fresh || n>=C.stamps.length) ? "cheer" : "wave"}); meter.insertBefore(f, meter.querySelector(".count")); if(fresh && n<C.stamps.length) setTimeout(function(){ window.Figures.pose(f, "wave"); }, 1600); }
  }
  function render(fresh){
    var n = 0;
    $("#passport").innerHTML = C.stamps.map(function(s, i){
      if(!s[2]){ var bd = document.querySelector('[data-badge="'+s[0]+'"]'); s[2] = bd ? $$(".slide").indexOf(bd.closest(".slide")) + 1 : 1; }
      var d = !!done[s[0]]; if(d) n++;
      return '<button class="stamp'+(d?' done':'')+'" data-goto-slide="'+s[2]+'"><span class="dot">'+(d?'✓':(i+1))+'</span><span>'+esc(s[1])+'<span class="sr-only">'+(d?' (done)':' (not done yet)')+'</span></span></button>';
    }).join("");
    $$("[data-badge]").forEach(function(b){ b.classList.toggle("show", !!done[b.dataset.badge]); });
    var t = $(".deck-title small"); if(t) t.textContent = C.week + " walkthrough · " + n + " of " + C.stamps.length + " " + (C.unit || "stops");
    renderMeter(n, fresh);
    renderCert(fresh);
  }
  document.addEventListener("click", function(e){ var b = e.target.closest("[data-goto-slide]"); if(b) K.go(+b.dataset.gotoSlide - 1); });

  /* ---------- requirements: a stop is earned when all its pieces are done ---------- */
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
      if(out) out.textContent = r>=all.length ? "All " + all.length + " reviewed. You're ready for the lab!" : r + " of " + all.length + " questions finished.";
      if(r>=all.length) mark("quiz:" + box.id);
    }
  });
  document.addEventListener("deck:sort", function(e){ if(e.detail.ok===e.detail.all) mark("sort:" + e.detail.el.id); });
  document.addEventListener("deck:order", function(e){ if(e.detail.ok===e.detail.all) mark("ord:" + e.detail.el.id); });

  /* ---------- name ---------- */
  var nameIn = $("#stu-name"), fixIn = $("#cert-fix");
  nameIn.value = store.get("name", "");
  function setName(v){ v = v.trim().slice(0,60); store.set("name", v); if(nameIn.value.trim()!==v) nameIn.value = v; if(fixIn.value.trim()!==v) fixIn.value = v; renderCert(); }
  nameIn.addEventListener("input", function(){ setName(nameIn.value); });
  fixIn.addEventListener("input", function(){ setName(fixIn.value); });
  $("#start-btn").addEventListener("click", function(){
    if(!nameIn.value.trim()){ nameIn.focus(); nameIn.setAttribute("aria-invalid","true"); nameIn.placeholder = "Please type your name first"; return; }
    nameIn.removeAttribute("aria-invalid"); K.next();
  });

  /* ---------- certificate ---------- */
  function code(){
    var s = (store.get("name","")||"").toLowerCase().replace(/\s+/g," ").trim() + "|" + (store.get("finished","")||"");
    var h = 5381; for(var i=0;i<s.length;i++) h = ((h<<5) + h + s.charCodeAt(i)) >>> 0;
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    for(var j=0;j<8;j++){ out += a[h % a.length]; h = Math.floor(h / a.length) ^ (j*7919); h >>>= 0; }
    return C.code + "-" + out.slice(0,4) + "-" + out.slice(4);
  }
  function countLine(){
    var n = C.stamps.filter(function(s){ return done[s[0]]; }).length;
    return n + " of " + C.stamps.length + " " + (C.unit || "stops") + " completed";
  }
  function renderCert(fresh){
    var all = C.stamps.every(function(s){ return done[s[0]]; });
    $("#cert-locked").hidden = all; $("#cert-open").hidden = !all;
    if(!all){
      $("#missing").innerHTML = C.stamps.filter(function(s){ return !done[s[0]]; }).map(function(s){ return '<li><button class="btn ghost" data-goto-slide="'+s[2]+'">'+esc(s[1])+' &rarr;</button></li>'; }).join("");
      return;
    }
    if(!store.get("finished","")){
      var d = new Date();
      store.set("finished", d.toLocaleDateString(undefined, {year:"numeric", month:"long", day:"numeric"}) + " at " + d.toLocaleTimeString(undefined, {hour:"numeric", minute:"2-digit"}));
      if(fresh) confetti();
    }
    if(window.Figures && !$(".cert-crew")){
      var cc = document.createElement("div"); cc.className = "cert-crew"; cc.setAttribute("aria-hidden","true"); $("#cert").parentNode.insertBefore(cc, $("#cert"));
      [["12%",0,"cheer"],["40%",2,"cheer carry"],["70%",4,"cheer"]].forEach(function(f){ window.Figures.make({look:f[1], parent:cc, pose:f[2], left:f[0]}); });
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
    var cols = C.confetti || ["#d7261e","#1565c0","#f5c000"], h = "";
    for(var i=0;i<70;i++) h += '<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%cols.length]+';animation-delay:'+(Math.random()*1.2)+'s;animation-duration:'+(2+Math.random()*1.6)+'s"></i>';
    c.innerHTML = h; document.body.appendChild(c); setTimeout(function(){ if(c.parentNode) c.parentNode.removeChild(c); }, 5000);
  }
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title===C.certTitle) renderCert(false); });

  function drawCertificate(){
    var W2 = 1600, H2 = 1100, c = document.createElement("canvas"); c.width = W2; c.height = H2;
    var x = c.getContext("2d"), T = C.cert, INK = T.ink;
    var disp = T.font + ', Georgia, "Times New Roman", serif', sans = '"Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif';
    x.fillStyle = T.bg; x.fillRect(0, 0, W2, H2);
    function rr(px, py, w, h, r){ x.beginPath(); if(x.roundRect) x.roundRect(px, py, w, h, r); else x.rect(px, py, w, h); }
    x.fillStyle = T.card || "#fff"; x.strokeStyle = T.frame || INK; x.lineWidth = 6; rr(90, 90, W2-180, H2-180, 24); x.fill(); x.stroke();
    if(C.drawCert) C.drawCert(x, W2, H2);
    function line(t, y, font, color, maxW){ x.font = font; x.fillStyle = color || INK; x.textAlign = "center";
      var words = String(t).split(" "), cur = "", lines = [];
      words.forEach(function(w){ var test = cur ? cur + " " + w : w; if(x.measureText(test).width > (maxW || W2-360) && cur){ lines.push(cur); cur = w; } else cur = test; });
      lines.push(cur); lines.forEach(function(l, i){ x.fillText(l, W2/2, y + i*Math.round(parseInt(font.match(/(\d+)px/)[1], 10)*1.3)); });
      return lines.length; }
    line("WILMINGTON UNIVERSITY · AI LITERACY FOR EDUCATORS", 200, "bold 28px " + sans, T.accent2);
    line(T.title, 300, "700 84px " + disp, T.accent);
    line("This certifies that", 370, "32px " + sans);
    line(store.get("name", "") || "Name not entered", 465, "700 76px " + disp);
    x.fillStyle = "rgba(0,0,0,.2)"; x.fillRect(W2/2-420, 495, 840, 4);
    line(T.line, 560, "30px " + sans, INK, W2-440);
    line(countLine() + " · " + store.get("finished", ""), 720, "bold 32px " + sans);
    var code2 = code();
    x.font = "bold 46px ui-monospace, Menlo, Consolas, monospace"; var cw = x.measureText(code2).width + 60;
    x.fillStyle = INK; rr(W2/2 - cw/2, 765, cw, 76, 10); x.fill();
    x.fillStyle = T.card || "#fff"; x.textAlign = "center"; x.fillText(code2, W2/2, 820);
    line("Completion code", 882, "26px " + sans, T.muted || "#5a616c");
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
    if(b.dataset.armed){ var keys = []; for(var i=0;i<localStorage.length;i++){ var k = localStorage.key(i); if(k && k.indexOf(ID+":")===0) keys.push(k); } keys.forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} }); location.hash = "#s1"; location.reload(); }
    else { b.dataset.armed = "1"; b.textContent = "Press again to erase your progress and start over"; setTimeout(function(){ delete b.dataset.armed; b.textContent = "Start the walkthrough over (clears this browser's progress)"; }, 5000); }
  });

  window.Walk = { stamp: stamp, flag: function(name){ mark("flag:" + name); }, store: store, calm: calm, done: function(id){ return !!done[id]; } };
  render(false);
})();
