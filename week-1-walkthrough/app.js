/* ===== Week 1 walkthrough: activities, stamps, certificate ===== */
(function(){
  "use strict";
  var W = window.W1, K = window.DeckKit, ID = window.DECK.id;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var esc = K.esc;
  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs, parent){ var e = document.createElementNS(NS, tag); for(var k in attrs) e.setAttribute(k, attrs[k]); if(parent) parent.appendChild(e); return e; }
  var store = {
    get:function(k, d){ try{ var v = localStorage.getItem(ID+":"+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } },
    set:function(k, v){ try{ localStorage.setItem(ID+":"+k, JSON.stringify(v)); }catch(e){} }
  };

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
      var d = !!done[s[0]]; if(d) n++;
      return '<button class="stamp'+(d?' done':'')+'" data-goto-slide="'+s[2]+'"><span class="dot">'+(d?'✓':(i+1))+'</span><span>'+esc(s[1])+'<span class="sr-only">'+(d?' (done)':' (not done yet)')+'</span></span></button>';
    }).join("");
    $$("[data-badge]").forEach(function(b){ b.classList.toggle("show", !!done[b.dataset.badge]); });
    var t = $(".deck-title small"); if(t) t.textContent = "Week 1 walkthrough · " + n + " of " + W.stamps.length + " stamps";
    renderCert(fresh);
  }
  document.addEventListener("click", function(e){ var b = e.target.closest("[data-goto-slide]"); if(b) K.go(+b.dataset.gotoSlide - 1); });

  /* ---------- name + title slide ---------- */
  var nameIn = $("#stu-name"), fixIn = $("#cert-fix");
  nameIn.value = store.get("name", "");
  function setName(v){ v = v.trim().slice(0,60); store.set("name", v); if(nameIn.value.trim()!==v) nameIn.value = v; if(fixIn.value.trim()!==v) fixIn.value = v; renderCert(); }
  nameIn.addEventListener("input", function(){ setName(nameIn.value); });
  fixIn.addEventListener("input", function(){ setName(fixIn.value); });
  $("#start-btn").addEventListener("click", function(){
    if(!nameIn.value.trim()){ nameIn.focus(); nameIn.setAttribute("aria-invalid","true"); nameIn.placeholder = "Please type your name first"; return; }
    nameIn.removeAttribute("aria-invalid"); K.next();
  });
  // stars
  var sky = $("#sky"), sh = "";
  for(var i=0;i<70;i++){ sh += '<i style="left:'+(Math.random()*100)+'%;top:'+(Math.random()*70)+'%;animation-delay:'+(Math.random()*3)+'s;transform:scale('+(0.5+Math.random())+')"></i>'; }
  sky.innerHTML = sh;

  /* ---------- 3. timeline ---------- */
  var tlSeen = store.get("tl", {});
  var stops = $("#tl-stops");
  stops.innerHTML = W.timeline.map(function(t, i){
    var c = W.eras[t[1]][1];
    return '<button class="tl-stop'+(tlSeen[i]?' seen':'')+'" data-i="'+i+'" aria-pressed="false" aria-label="'+esc(t[0]+": "+t[2])+'"><span class="yr">'+esc(t[0])+'</span><span class="pin"></span><span class="era" style="background:'+c+'"></span></button>';
  }).join("");
  function tlShow(i){
    var t = W.timeline[i], era = W.eras[t[1]];
    $$(".tl-stop", stops).forEach(function(b){ b.setAttribute("aria-pressed", +b.dataset.i===i ? "true" : "false"); });
    var b = $('.tl-stop[data-i="'+i+'"]', stops); b.classList.add("seen");
    var tl = $("#tl"), loco = $("#tl-loco");
    loco.style.left = Math.max(0, b.offsetLeft + b.offsetWidth/2 - 28) + "px";
    tlSeen[i] = 1; store.set("tl", tlSeen);
    $("#tl-card").innerHTML = '<span class="era-tag" style="background:'+era[1]+'">'+esc(era[0])+'</span><h3>'+esc(t[0])+' · '+esc(t[2])+'</h3><p>'+esc(t[3])+'</p>' + (i<W.timeline.length-1 ? '<button class="btn ghost" id="tl-next">Next stop &rarr;</button>' : '');
    var nb = $("#tl-next"); if(nb) nb.addEventListener("click", function(){ tlShow(i+1); $('.tl-stop[data-i="'+(i+1)+'"]', stops).focus(); });
    var n = Object.keys(tlSeen).length;
    $("#tl-score").textContent = n + " of " + W.timeline.length + " stops visited.";
    if(n>=W.timeline.length) stamp("timeline");
  }
  stops.addEventListener("click", function(e){ var b = e.target.closest(".tl-stop"); if(b) tlShow(+b.dataset.i); });
  $("#tl-score").textContent = Object.keys(tlSeen).length + " of " + W.timeline.length + " stops visited.";

  /* ---------- sorters / orderer / mcq stamps ---------- */
  var sortMap = { "sort-eras":"eras", "sort-ti":"traininfer", "sort-cma":"cma" };
  document.addEventListener("deck:sort", function(e){ var id = sortMap[e.detail.el.id]; if(id && e.detail.ok===e.detail.all) stamp(id); });
  document.addEventListener("deck:order", function(e){ if(e.detail.el.id==="ord-journey" && e.detail.ok===e.detail.all) stamp("order"); });

  /* ---------- 5. chart ---------- */
  var chart = $("#chart"), logMode = false, chartUsed = {log:false, bar:false};
  var CX = 70, CY = 20, CW = 550, CH = 280;
  function fmtN(n){ return n>=1e9 ? (n/1e9).toLocaleString()+" billion" : (n/1e6).toLocaleString()+" million"; }
  function drawChart(){
    chart.innerHTML = '<title id="chart-t">Bar chart of published parameter counts, 2012 to 2022, '+(logMode?'log':'ordinary')+' scale</title>';
    var max = 6e11, minL = 7, maxL = 12;
    var ticks = logMode ? [1e7,1e8,1e9,1e10,1e11,1e12] : [0,1e11,2e11,3e11,4e11,5e11,6e11];
    function y(v){ if(logMode){ var l = Math.log10(Math.max(v,1e7)); return CY + CH - (l-minL)/(maxL-minL)*CH; } return CY + CH - v/max*CH; }
    ticks.forEach(function(t){
      svgEl("line", {x1:CX, x2:CX+CW, y1:y(t), y2:y(t), stroke:"#1d2350", "stroke-opacity":.12}, chart);
      var tx = svgEl("text", {x:CX-8, y:y(t)+4, "text-anchor":"end", "font-size":12}, chart);
      tx.textContent = t===0 ? "0" : (t>=1e9 ? (t/1e9)+"B" : (t/1e6)+"M");
    });
    var bw = CW / W.models.length;
    W.models.forEach(function(m, i){
      var x = CX + i*bw + bw*.15, w = bw*.7, top = y(m[2]), h = Math.max(2, CY+CH-top);
      var g = svgEl("g", {tabindex:0, role:"button", "aria-label":m[0]+", "+m[1]+": "+fmtN(m[2])+" parameters"}, chart);
      var r = svgEl("rect", {class:"bar", x:x, y:CY+CH-h, width:w, height:h, rx:5, fill:["#e9b23a","#d94f3d","#2c6bd6","#1f8a83","#7b4bb8","#1d2350"][i]}, g);
      var lb = svgEl("text", {x:x+w/2, y:CY+CH+16, "text-anchor":"middle", "font-size":12, "font-weight":700}, chart); lb.textContent = m[0];
      var yr = svgEl("text", {x:x+w/2, y:CY+CH+31, "text-anchor":"middle", "font-size":11}, chart); yr.textContent = m[1];
      var vt = svgEl("text", {x:x+w/2, y:Math.max(CY+12, CY+CH-h-6), "text-anchor":"middle", "font-size":11}, chart); vt.textContent = m[2]>=1e9 ? (m[2]/1e9)+"B" : (m[2]/1e6)+"M";
      function pick(){
        $$(".bar", chart).forEach(function(b){ b.classList.remove("sel"); }); r.classList.add("sel");
        $("#chart-info").innerHTML = "<h3>"+esc(m[0])+" ("+m[1]+")</h3><p>"+esc(m[3])+"</p>";
        chartUsed.bar = true; checkChart();
      }
      g.addEventListener("click", pick);
      g.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(); } });
    });
  }
  function checkChart(){ if(chartUsed.log && chartUsed.bar) stamp("chart"); }
  $("#sc-lin").addEventListener("click", function(){ logMode = false; this.setAttribute("aria-pressed","true"); $("#sc-log").setAttribute("aria-pressed","false"); drawChart(); });
  $("#sc-log").addEventListener("click", function(){ logMode = true; this.setAttribute("aria-pressed","true"); $("#sc-lin").setAttribute("aria-pressed","false"); chartUsed.log = true; drawChart(); checkChart();
    $("#chart-info").innerHTML = "<p><b>On the log scale</b>, each grid line is ten times the one below it, so you can see every model. Small-looking steps are actually huge: GPT-3 is more than 100 times GPT-2.</p><p class='small'>Click a bar to learn about that model.</p>"; });
  drawChart();

  /* ---------- 6. paper ---------- */
  var hlSeen = {};
  $$(".hl").forEach(function(b){
    b.setAttribute("aria-pressed","false");
    b.addEventListener("click", function(){
      var i = +b.dataset.hl, h = W.highlights[i];
      $$(".hl").forEach(function(x){ x.setAttribute("aria-pressed","false"); });
      b.setAttribute("aria-pressed","true"); b.classList.add("seen"); hlSeen[i] = 1;
      var n = Object.keys(hlSeen).length;
      $("#hl-card").innerHTML = "<h3>“"+esc(h[0])+"”</h3><p>"+esc(h[1])+"</p><p class='small'>"+n+" of 4 phrases opened.</p>";
      if(n>=4) $("#mcq-paper").hidden = false;
    });
  });
  if(done.paper) $("#mcq-paper").hidden = false;
  document.addEventListener("deck:mcq", function(e){
    var q = e.detail.q;
    if(q.id==="mcq-paper" && q.dataset.done==="1") stamp("paper");
    if(q.id==="mcq-plan" && q.dataset.done==="1") stamp("plan");
    if(q.hasAttribute("data-quiz")) quizUpdate(q);
  });

  /* ---------- 7. tokens ---------- */
  var SAMPLE = $("#tok-in").value.trim();
  var SUFFIXES = ["ization","ation","tion","ing","ness","ment","ally","able","ed","ly","er","es","s"];
  function splitWord(w){
    if(w.length<=6) return [w];
    for(var i=0;i<SUFFIXES.length;i++){ var s = SUFFIXES[i]; if(w.length-s.length>=3 && w.toLowerCase().slice(-s.length)===s) return splitWord(w.slice(0,-s.length)).concat([s]); }
    var out = [], k = 0; while(k<w.length){ out.push(w.slice(k, k+4)); k += 4; } return out;
  }
  function tokenize(text){
    var parts = text.match(/\s*[A-Za-zÀ-ɏ']+|\s*\d{1,3}|\s*[^\sA-Za-z\d]/g) || [], toks = [];
    parts.forEach(function(p){
      var lead = /^\s/.test(p) ? " " : "", core = p.trim();
      if(/^[A-Za-zÀ-ɏ']+$/.test(core)){ splitWord(core).forEach(function(piece, j){ toks.push((j===0?lead:"") + piece); }); }
      else toks.push(lead + core);
    });
    return toks;
  }
  function tokId(s){ var h = 2166136261; for(var i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h>>>0) % 100000; }
  var TCOL = ["#fde2b3","#cfe7ff","#d9f2e6","#f6d5f0","#ffd9cf","#e4e0ff"];
  function runTok(){
    var text = $("#tok-in").value.slice(0, 400), toks = tokenize(text);
    var words = (text.match(/[A-Za-zÀ-ɏ'\d]+/g) || []).length;
    $("#tok-out").innerHTML = toks.map(function(t, i){ return '<span class="tok" style="background:'+TCOL[i%TCOL.length]+';animation-delay:'+(i*40)+'ms">'+esc(t.replace(/ /g,"␣"))+'<small>'+tokId(t)+'</small></span>'; }).join("");
    $("#tok-w").textContent = words; $("#tok-t").textContent = toks.length;
    $("#tok-r").textContent = words ? (toks.length/words).toFixed(2) : "0";
    if(text.trim() && text.trim()!==SAMPLE && words>=3) stamp("tokens");
  }
  $("#tok-go").addEventListener("click", function(){ runTok(); if($("#tok-in").value.trim()===SAMPLE) say2("Now try a sentence of your own to earn the stamp."); });
  function say2(t){ $("#tok-out").insertAdjacentHTML("beforeend", '<p class="small" style="width:100%;margin:4px 0">'+esc(t)+'</p>'); }
  runTok();

  /* ---------- 8. vectors ---------- */
  var vec = $("#vec"), vSeen = {};
  [["animals",60,40],["school",300,40],["food",80,265],["science",320,265]].forEach(function(c){
    var t = svgEl("text", {x:c[1], y:c[2], "font-size":13, fill:"#5b6080", "font-style":"italic"}, vec); t.textContent = c[0]+" region";
  });
  var links = svgEl("g", {}, vec);
  W.words.forEach(function(w, i){
    var g = svgEl("g", {class:"w", tabindex:0, role:"button", "aria-label":w[0]}, vec);
    svgEl("circle", {cx:w[1][0], cy:w[1][1], r:8, fill:["#d94f3d","#2c6bd6","#1f8a83","#7b4bb8"][i<4?0:i<8?1:i<11?2:3]}, g);
    var t = svgEl("text", {x:w[1][0]+12, y:w[1][1]+5}, g); t.textContent = w[0];
    function pick(){
      $$(".w", vec).forEach(function(x){ x.classList.remove("sel"); }); g.classList.add("sel");
      links.innerHTML = "";
      var near = W.words.map(function(o, j){ var dx = o[1][0]-w[1][0], dy = o[1][1]-w[1][1]; return [j, Math.sqrt(dx*dx+dy*dy)]; }).filter(function(p){ return p[0]!==i; }).sort(function(a,b){ return a[1]-b[1]; }).slice(0,2);
      near.forEach(function(p){ var o = W.words[p[0]]; svgEl("line", {class:"link", x1:w[1][0], y1:w[1][1], x2:o[1][0], y2:o[1][1]}, links); });
      vSeen[w[0]] = 1;
      var n = Object.keys(vSeen).length;
      $("#vec-card").innerHTML = "<h3>“"+esc(w[0])+"”</h3><p>Its vector (2 of its numbers):</p><span class='numlist'>["+w[2][0].toFixed(2)+", "+w[2][1].toFixed(2)+", …]</span><p>Nearest neighbours: <b>"+near.map(function(p){ return esc(W.words[p[0]][0]); }).join("</b> and <b>")+"</b>.</p><p class='small'>"+Math.min(n,3)+" of 3 words explored.</p>";
      if(n>=3) stamp("vectors");
    }
    g.addEventListener("click", pick);
    g.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); pick(); } });
  });

  /* ---------- 9. attention ---------- */
  var att = $("#att"), A = W.attention, attTried = {};
  function drawAtt(which){
    var cfg = A[which], toks = A.tokens.slice(); toks[11] = cfg.last;
    att.innerHTML = '<title id="att-t">Attention arcs from the word it, ending in '+cfg.last+'</title>';
    var x = 10, pos = [];
    var widths = toks.map(function(t){ return Math.max(40, t.length*11+20); });
    var total = widths.reduce(function(a,b){ return a+b+8; }, 0), scale = Math.min(1, 980/total);
    var arcs = svgEl("g", {}, att);
    toks.forEach(function(t, i){
      var w = widths[i]*scale;
      var g = svgEl("g", {class:"tk"+(i===A.query?" q":"")}, att);
      svgEl("rect", {x:x, y:140, width:w, height:40}, g);
      var tx = svgEl("text", {x:x+w/2, y:166, "text-anchor":"middle"}, g); tx.textContent = t;
      pos.push(x+w/2); x += w + 8*scale;
    });
    var bars = [];
    Object.keys(cfg.w).forEach(function(k){
      var j = +k, wgt = cfg.w[k], x1 = pos[A.query], x2 = pos[j], mid = (x1+x2)/2, hgt = 30 + Math.abs(x2-x1)*.28;
      svgEl("path", {class:"arc", d:"M"+x1+" 138 Q"+mid+" "+(138-hgt*1.6)+" "+x2+" 138", "stroke-width":(2+wgt*22).toFixed(1), opacity:(.25+wgt).toFixed(2)}, arcs);
      bars.push([toks[j], wgt]);
    });
    bars.sort(function(a,b){ return b[1]-a[1]; });
    $("#att-bars").innerHTML = '<p style="margin:0"><b>How much "it" attends to each word:</b></p>' + bars.map(function(b){ return '<div class="wbar"><span>'+esc(b[0])+'</span><span class="tr"><i style="width:'+(b[1]*100)+'%"></i></span><b>'+Math.round(b[1]*100)+'%</b></div>'; }).join("") +
      '<p style="margin:6px 0 0">With <b>'+esc(cfg.last)+'</b>, "it" most likely means <b>the '+esc(bars[0][0])+'</b>.</p>';
    attTried[which] = 1;
    if(attTried.a && attTried.b) stamp("attention");
  }
  $("#att-a").addEventListener("click", function(){ this.setAttribute("aria-pressed","true"); $("#att-b").setAttribute("aria-pressed","false"); drawAtt("a"); });
  $("#att-b").addEventListener("click", function(){ this.setAttribute("aria-pressed","true"); $("#att-a").setAttribute("aria-pressed","false"); drawAtt("b"); });
  drawAtt("a"); attTried = {a:1};

  /* ---------- 10. next token ---------- */
  var ntc = $("#nt-chart"), temp = 1, picks = 0, tempMoved = false;
  function probs(){ var ex = W.next.options.map(function(o){ return Math.exp(o[1]/temp); }), s = ex.reduce(function(a,b){ return a+b; }, 0); return ex.map(function(e){ return e/s; }); }
  function drawNt(hi){
    var p = probs();
    ntc.innerHTML = '<title id="nt-t">Probability of each candidate next word at temperature '+temp.toFixed(1)+'</title>';
    W.next.options.forEach(function(o, i){
      var y = 14 + i*44, w = p[i]*380;
      var lb = svgEl("text", {x:96, y:y+22, "text-anchor":"end", "font-size":15, "font-weight":700}, ntc); lb.textContent = o[0];
      svgEl("rect", {x:104, y:y+4, width:380, height:26, rx:6, fill:"#ece2cb"}, ntc);
      svgEl("rect", {x:104, y:y+4, width:Math.max(2,w), height:26, rx:6, fill: i===hi ? "#d94f3d" : "#2c6bd6", class:"bar"}, ntc);
      var v = svgEl("text", {x:Math.min(104+w+6, 470), y:y+22, "font-size":13}, ntc); v.textContent = Math.round(p[i]*100)+"%";
    });
  }
  $("#temp").addEventListener("input", function(){ temp = +this.value; $("#temp-v").textContent = temp.toFixed(1); tempMoved = true; drawNt(); checkNt(); });
  $("#nt-gen").addEventListener("click", function(){
    var p = probs(), r = Math.random(), acc = 0, k = 0;
    for(; k<p.length; k++){ acc += p[k]; if(r<=acc) break; }
    k = Math.min(k, p.length-1);
    $("#nt-prompt").innerHTML = esc(W.next.prompt) + ' <span class="gen">'+esc(W.next.options[k][0])+'</span>';
    drawNt(k); picks++;
    $("#nt-score").textContent = "Picked “"+W.next.options[k][0]+"” ("+Math.round(p[k]*100)+"% chance). Picks so far: "+picks+".";
    checkNt();
  });
  $("#nt-reset").addEventListener("click", function(){ $("#nt-prompt").textContent = W.next.prompt; drawNt(); });
  function checkNt(){ if(tempMoved && picks>=3) stamp("nexttoken"); }
  drawNt();

  /* ---------- 12. journey ---------- */
  var jStep = -1, jr = $("#jr"), NODEX = [85, 370, 630, 880];
  function jShow(){
    var s = W.journey[jStep];
    $$(".node", jr).forEach(function(n){ n.classList.toggle("on", +n.dataset.n===s[2]); });
    $$(".wire", jr).forEach(function(w){ var k = +w.dataset.w; w.classList.toggle("on", jStep===W.journey.length-1 ? true : k<=s[2]); });
    $("#packet").setAttribute("transform", "translate("+(NODEX[s[2]]-118)+" 0)");
    $("#packet-t").textContent = s[3];
    $("#packet").querySelector("rect").setAttribute("fill", jStep>=4 ? "#1f8a83" : "#d94f3d");
    $("#jr-step").innerHTML = "<h3>Step "+(jStep+1)+" of "+W.journey.length+": "+esc(s[0])+"</h3><p>"+esc(s[1])+"</p>";
    $("#jr-next").disabled = jStep===W.journey.length-1;
    if(jStep===W.journey.length-1) stamp("journey");
  }
  $("#jr-next").addEventListener("click", function(){ if(jStep<W.journey.length-1){ jStep++; jShow(); } });
  $("#jr-reset").addEventListener("click", function(){ jStep = 0; jShow(); });
  jStep = 0; jShow();

  /* ---------- 13. data center ---------- */
  var racks = $("#racks"), rh = "";
  for(var r=0;r<4;r++){
    var rx = 30 + r*105;
    rh += '<rect x="'+rx+'" y="110" width="90" height="190" rx="6" fill="#0d1235" stroke="#4b56a8"/>';
    for(var s=0;s<7;s++){ rh += '<rect x="'+(rx+8)+'" y="'+(120+s*25)+'" width="74" height="18" rx="3" fill="#232b63"/>';
      for(var l=0;l<3;l++) rh += '<circle class="led" cx="'+(rx+16+l*10)+'" cy="'+(129+s*25)+'" r="2.6" fill="'+(["#2bd98a","#4fd8eb","#e9b23a"][(r+s+l)%3])+'"/>'; }
  }
  racks.innerHTML = rh;
  var dcSeen = {};
  $$(".hot").forEach(function(h){
    function open(){
      var d = W.hotspots[h.dataset.h]; h.classList.add("seen"); dcSeen[h.dataset.h] = 1;
      var n = Object.keys(dcSeen).length;
      $("#dc-card").innerHTML = "<h3>"+esc(d[0])+"</h3><p>"+esc(d[1])+"</p><p class='small'>"+n+" of 5 hotspots explored.</p>";
      if(n>=5) stamp("datacenter");
    }
    h.addEventListener("click", open);
    h.addEventListener("keydown", function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); open(); } });
  });
  function load(){
    var v = +$("#load").value; $("#load-v").textContent = v + "%";
    var p = 15 + v*.85, h = p*.97, c = h;
    $("#m-power").style.width = p + "%"; $("#m-heat").style.width = h + "%"; $("#m-cool").style.width = c + "%";
    $("#m-power-v").textContent = Math.round(p); $("#m-heat-v").textContent = Math.round(h); $("#m-cool-v").textContent = Math.round(c);
    $$(".fan").forEach(function(f){ f.style.animationDuration = (2.2 - v/55).toFixed(2) + "s"; });
  }
  $("#load").addEventListener("input", load); load();

  /* ---------- 16. capabilities ---------- */
  var capSeen = {};
  $$(".capbtn").forEach(function(b){
    b.addEventListener("click", function(){
      var c = W.caps[b.dataset.cap]; capSeen[b.dataset.cap] = 1; b.classList.add("seen");
      $("#cap-card").innerHTML = "<h3>"+esc(c[0])+"</h3><p>"+esc(c[1])+"</p><p class='small'>"+Object.keys(capSeen).length+" of 3 features explored.</p>";
      if(Object.keys(capSeen).length>=3) stamp("caps");
    });
  });

  /* ---------- 17. access lenses ---------- */
  function lens(k){
    $$("[data-lens]").forEach(function(b){ b.setAttribute("aria-selected", b.dataset.lens===k ? "true" : "false"); });
    var cols = ["#7b4bb8","#2c6bd6","#00693C"];
    $("#acc-panel").innerHTML = W.access[k].map(function(a, i){ return '<div class="card" style="border-top:6px solid '+cols[i]+';animation:pop .4s '+(i*.1)+'s both"><h3>'+esc(a[0])+'</h3><p>'+esc(a[1])+'</p></div>'; }).join("");
  }
  $$("[data-lens]").forEach(function(b){
    b.addEventListener("click", function(){ lens(b.dataset.lens); });
    b.addEventListener("keydown", function(e){
      var all = $$("[data-lens]"), i = all.indexOf(b);
      if(e.key==="ArrowRight"||e.key==="ArrowLeft"){ e.preventDefault(); e.stopPropagation(); var n = all[(i + (e.key==="ArrowRight"?1:all.length-1)) % all.length]; n.focus(); lens(n.dataset.lens); }
    });
  });
  lens("tools");

  /* ---------- 18. quiz ---------- */
  var quiz = store.get("quiz", {right:{}});
  var qs = $$("#quiz .mcq");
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
    return "W1-" + out.slice(0,4) + "-" + out.slice(4);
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
    if(!fixIn.value) fixIn.value = nm;
  }
  function confetti(){
    if(document.body.classList.contains("calm")) return;
    var c = document.createElement("div"); c.className = "confetti"; c.setAttribute("aria-hidden","true");
    var cols = ["#d94f3d","#e9b23a","#2c6bd6","#1f8a83","#7b4bb8","#00693C"], h = "";
    for(var i=0;i<90;i++) h += '<i style="left:'+(Math.random()*100)+'%;background:'+cols[i%6]+';animation-delay:'+(Math.random()*1.2)+'s;animation-duration:'+(2+Math.random()*1.6)+'s"></i>';
    c.innerHTML = h; document.body.appendChild(c); setTimeout(function(){ c.remove(); }, 5000);
  }
  document.addEventListener("deck:slide", function(e){ if(e.detail.slide.dataset.title==="Your completion certificate") renderCert(false); });
  /* ---------- downloadable certificate image (drawn on a canvas, no libraries) ---------- */
  function drawCertificate(){
    var W2 = 1600, H2 = 1100, c = document.createElement("canvas"); c.width = W2; c.height = H2;
    var x = c.getContext("2d"), G = "#00693C", INK = "#1d2350";
    var serif = '"Fraunces", Georgia, "Times New Roman", serif', sans = '"Atkinson Hyperlegible", "Segoe UI", Arial, sans-serif';
    x.fillStyle = "#fffdf3"; x.fillRect(0, 0, W2, H2);
    x.strokeStyle = G; x.lineWidth = 14; x.strokeRect(40, 40, W2-80, H2-80);
    x.lineWidth = 4; x.strokeRect(70, 70, W2-140, H2-140);
    // seal
    x.save(); x.translate(W2-215, H2-215);
    x.fillStyle = G; x.beginPath(); x.arc(0, 0, 100, 0, Math.PI*2); x.fill();
    x.strokeStyle = "#fff"; x.lineWidth = 3; x.setLineDash([8, 8]); x.beginPath(); x.arc(0, 0, 82, 0, Math.PI*2); x.stroke(); x.setLineDash([]);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.font = "bold 30px " + sans; x.fillText("WEEK 1", 0, -4); x.font = "22px " + sans; x.fillText("COMPLETE", 0, 30);
    x.restore();
    function line(t, y, font, color){ x.font = font; x.fillStyle = color || INK; x.textAlign = "center";
      var words = String(t).split(" "), cur = "", lines = [];
      words.forEach(function(w){ var test = cur ? cur + " " + w : w; if(x.measureText(test).width > W2-360 && cur){ lines.push(cur); cur = w; } else cur = test; });
      lines.push(cur); lines.forEach(function(l, i){ x.fillText(l, W2/2, y + i*Math.round(parseInt(font.match(/(\d+)px/)[1], 10)*1.35)); });
      return lines.length; }
    line("WILMINGTON UNIVERSITY \u00b7 AI LITERACY FOR EDUCATORS", 190, "bold 28px " + sans, "#d94f3d");
    line("Week 1 Walkthrough Complete", 275, "800 72px " + serif, G);
    line("This certifies that", 360, "34px " + sans);
    var nm = store.get("name", "") || "Name not entered";
    line(nm, 465, "700 80px " + serif);
    x.strokeStyle = "rgba(29,35,80,.3)"; x.lineWidth = 3; x.beginPath(); x.moveTo(W2/2-420, 500); x.lineTo(W2/2+420, 500); x.stroke();
    line("completed From Rules to Language: AI history, the Transformer, tokens, vectors, attention, training and inference, data centers, and today's AI platforms.", 575, "32px " + sans);
    line("All 16 stops completed", 715, "bold 34px " + sans);
    line("Completed " + store.get("finished", ""), 780, "34px " + sans);
    var code2 = code();
    x.font = "bold 46px ui-monospace, Menlo, Consolas, monospace"; var cw = x.measureText(code2).width + 60;
    x.fillStyle = INK; x.fillRect(W2/2 - cw/2, 840, cw, 80);
    x.fillStyle = "#fff"; x.textAlign = "center"; x.fillText(code2, W2/2, 897);
    line("Completion code", 965, "26px " + sans, "#5b6080");
    return c;
  }
  $("#cert-dl").addEventListener("click", function(){
    var msg = $("#cert-dl-msg");
    if(!store.get("name", "")){ msg.textContent = "Add your name in the box below first."; fixIn.focus(); return; }
    var fname = "Week1-certificate-" + (store.get("name","").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "") || "student") + ".png";
    var c = drawCertificate();
    function fallback(){ var w = window.open(); if(w){ w.document.write('<title>Week 1 certificate</title><p style="font-family:sans-serif">Right-click or long-press the image and choose Save image.</p><img style="max-width:100%" src="' + c.toDataURL("image/png") + '">'); msg.textContent = "Opened in a new tab: save the image from there."; } else msg.textContent = "Your browser blocked the download. Take a screenshot instead."; }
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
    // no blocking dialogs: a two-step button instead of confirm()
    var b = this;
    if(b.dataset.armed){ ["done","name","tl","quiz","finished"].forEach(function(k){ try{ localStorage.removeItem(ID+":"+k); }catch(e){} }); location.hash = "#s1"; location.reload(); }
    else { b.dataset.armed = "1"; b.textContent = "Press again to erase your progress and start over"; setTimeout(function(){ delete b.dataset.armed; b.textContent = "Start the walkthrough over (clears this browser's progress)"; }, 5000); }
  });

  renderStamps(false);
})();
