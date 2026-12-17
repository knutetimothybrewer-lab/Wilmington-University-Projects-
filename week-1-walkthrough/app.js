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
      if(!s[2]){ var bd = document.querySelector('[data-badge="'+s[0]+'"]'); s[2] = bd ? $$(".slide").indexOf(bd.closest(".slide")) + 1 : 1; }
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
  var sortMap = { "sort-eras":"eras", "sort-ti":"traininfer", "sort-cma":"cma", "sort-parts":"parts", "sort-cutoff":"cutoff", "sort-ferpa":"ferpa" };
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
    if(q.id==="mcq-cw" && q.dataset.done==="1") stamp("context");
    if(q.hasAttribute("data-quiz")) quizUpdate(q);
  });

  /* ---------- be the machine: fit a line by hand, then watch the algorithm ---------- */
  var FIT = [[5,52],[10,58],[15,63],[20,70],[25,74],[30,81],[35,85],[40,90]];
  var fitSvg = $("#fit"), fw = $("#fit-w"), fbias = $("#fit-b"), fitDoneHand = false, fitRunning = false;
  var FX = function(m){ return 50 + m/45*450; }, FY = function(sc){ return 290 - (sc-20)/80*270; };
  function fitErr(w, b){ var e = 0; FIT.forEach(function(p){ e += Math.abs(w*p[0] + b - p[1]); }); return e/FIT.length; }
  function drawFit(w, b){
    fitSvg.innerHTML = '<title id="fit-t">Minutes studied versus quiz score, with the prediction line</title>';
    [20,40,60,80,100].forEach(function(v){ svgEl("line", {x1:50, x2:500, y1:FY(v), y2:FY(v), stroke:"#1d2350", "stroke-opacity":.1}, fitSvg); var t = svgEl("text", {x:42, y:FY(v)+4, "text-anchor":"end", "font-size":12}, fitSvg); t.textContent = v; });
    [0,10,20,30,40].forEach(function(v){ var t = svgEl("text", {x:FX(v), y:308, "text-anchor":"middle", "font-size":12}, fitSvg); t.textContent = v; });
    var xl = svgEl("text", {x:275, y:326, "text-anchor":"middle", "font-size":13, "font-weight":700}, fitSvg); xl.textContent = "Minutes studied";
    var yl = svgEl("text", {x:14, y:160, "text-anchor":"middle", "font-size":13, "font-weight":700, transform:"rotate(-90 14 160)"}, fitSvg); yl.textContent = "Quiz score";
    FIT.forEach(function(p){
      var py = w*p[0] + b;
      svgEl("line", {x1:FX(p[0]), x2:FX(p[0]), y1:FY(p[1]), y2:FY(Math.max(20, Math.min(100, py))), stroke:"#d94f3d", "stroke-width":2, "stroke-dasharray":"4 3"}, fitSvg);
      svgEl("circle", {cx:FX(p[0]), cy:FY(p[1]), r:7, fill:"#2c6bd6"}, fitSvg);
    });
    var y0 = b, y1 = w*45 + b;
    svgEl("line", {x1:FX(0), y1:FY(y0), x2:FX(45), y2:FY(y1), stroke:"#1f8a83", "stroke-width":4, "stroke-linecap":"round"}, fitSvg);
    var e = fitErr(w, b);
    $("#fit-err").textContent = e.toFixed(1);
    $("#fit-err-bar").style.width = Math.min(100, e/30*100) + "%";
    $("#fit-err-bar").style.background = e < 3 ? "var(--ok)" : "var(--accent)";
    return e;
  }
  function fitFromSliders(){
    if(fitRunning) return;
    var w = +fw.value, b = +fbias.value;
    $("#fit-w-v").textContent = w.toFixed(2); $("#fit-b-v").textContent = b;
    var e = drawFit(w, b), msg = $("#fit-msg");
    if(e < 3){
      msg.innerHTML = "<b>You trained it!</b> Average error " + e.toFixed(1) + " points. You just did by hand what a training algorithm does automatically.";
      if(!fitDoneHand){ fitDoneHand = true; $("#fit-auto").disabled = false; $("#fit-auto-msg").textContent = "Now watch an algorithm find the parameters on its own, starting from a bad guess."; }
    } else {
      // coaching: tell them which way to move
      var avg = 0; FIT.forEach(function(p){ avg += (w*p[0] + b) - p[1]; }); avg /= FIT.length;
      var early = (w*FIT[0][0] + b) - FIT[0][1], late = (w*FIT[7][0] + b) - FIT[7][1];
      var tip = (early < 0 && late > 0) || (early > 0 && late < 0) ? (late > early ? "The line is too steep: lower points per minute, then fix the starting score." : "The line isn't steep enough: raise points per minute, then fix the starting score.")
        : (avg < 0 ? "The line sits below most dots. Raise the starting score or points per minute." : "The line sits above most dots. Lower the starting score or points per minute.");
      msg.innerHTML = "Average error " + e.toFixed(1) + " points. Goal: under 3. <b>Hint:</b> " + tip;
    }
  }
  fw.addEventListener("input", fitFromSliders); fbias.addEventListener("input", fitFromSliders);
  $("#fit-auto").addEventListener("click", function(){
    if(fitRunning) return;
    fitRunning = true; this.disabled = true; $("#fit-msg").textContent = "Watch the algorithm adjust both parameters, one small step at a time.";
    var w = 0.1, b = 30, step = 0, btn = this;
    (function tick(){
      for(var k=0;k<1;k++){
        var gw = 0, gb = 0;
        FIT.forEach(function(p){ var d = w*p[0] + b - p[1]; gw += 2*d*p[0]; gb += 2*d; });
        w -= 0.0002 * gw/FIT.length; b -= 0.05 * gb/FIT.length; step++;
      }
      var e = drawFit(w, b);
      $("#fit-auto-msg").textContent = "Algorithm step " + step + ": points per minute " + w.toFixed(2) + ", starting score " + b.toFixed(1) + ", average error " + e.toFixed(1) + ".";
      if(step < 400 && e > 1.0) setTimeout(tick, document.body.classList.contains("calm") ? 0 : 60);
      else {
        fitRunning = false; btn.disabled = false; btn.textContent = "Run the algorithm again";
        $("#fit-auto-msg").textContent = "Done after " + step + " small steps: points per minute " + w.toFixed(2) + ", starting score " + b.toFixed(1) + ". The algorithm never \"knew\" the answer; it just kept nudging both numbers to shrink the error.";
        fw.value = w.toFixed(2); fbias.value = Math.round(b);
        $("#fit-llm").hidden = false; stamp("learn");
      }
    })();
  });
  fitFromSliders();
  if(done.learn){ $("#fit-llm").hidden = false; }

  /* ---------- context window ---------- */
  var CW_MAX = 8000;
  var CWI = [
    {id:"rubric", label:"Your discussion rubric (you pasted it first)", tok:1200, need:true},
    {id:"hist", label:"A long side conversation about next month's unit", tok:3500, need:false},
    {id:"policy", label:"The whole district handbook (PDF)", tok:9000, need:false},
    {id:"story", label:"The short story", tok:5500, need:true},
    {id:"q", label:"Your question: \"Do my discussion questions match the rubric and the story?\"", tok:150, need:true, lock:true}
  ];
  var cwOn = {hist:true, policy:false, rubric:true, story:true, q:true}, cwSolved = false;
  var CWCOL = {hist:"#9aa0c3", policy:"#7b4bb8", rubric:"#e9b23a", story:"#2c6bd6", q:"#d94f3d"};
  $("#cw-items").innerHTML = CWI.map(function(it){
    return '<label><input type="checkbox" data-cw="'+it.id+'"'+(cwOn[it.id]?' checked':'')+(it.lock?' disabled':'')+'><span><b>'+esc(it.label)+'</b><br><span class="small">'+it.tok.toLocaleString()+' tokens'+(it.lock?' · always included':'')+'</span></span></label>';
  }).join("");
  function cwState(){
    // newest items stay; the oldest fall out once the total passes the window
    var inc = CWI.filter(function(it){ return cwOn[it.id]; }), total = 0, fell = {};
    for(var i=inc.length-1;i>=0;i--){ total += inc[i].tok; if(total > CW_MAX) fell[inc[i].id] = true; }
    var sum = inc.reduce(function(a, it){ return a + it.tok; }, 0);
    return {inc:inc, fell:fell, sum:sum};
  }
  function cwDraw(){
    var st = cwState();
    $("#cw-count").textContent = "· " + st.sum.toLocaleString() + " of " + CW_MAX.toLocaleString() + " tokens";
    var scale = Math.max(st.sum, CW_MAX);
    $("#cw-bar").innerHTML = '<span class="cw-limit" style="left:'+(CW_MAX/scale*100)+'%"></span>' + st.inc.map(function(it){
      return '<i style="width:'+(it.tok/scale*100)+'%;background:'+(st.fell[it.id] ? "#c9c9d6" : CWCOL[it.id])+'" title="'+esc(it.label)+'"></i>';
    }).join("");
    $$("#cw-items input").forEach(function(c){ c.parentNode.style.opacity = st.fell[c.dataset.cw] ? .55 : 1; });
  }
  $("#cw-items").addEventListener("change", function(e){ var c = e.target.closest("input"); if(!c) return; cwOn[c.dataset.cw] = c.checked; cwDraw(); });
  $("#cw-check").addEventListener("click", function(){
    var st = cwState(), fb = $("#cw-fb"), lost = CWI.filter(function(it){ return it.need && (st.fell[it.id] || !cwOn[it.id]); });
    if(!lost.length){
      cwSolved = true;
      fb.innerHTML = '<div class="fb show ok"><b>The model can see everything it needs.</b> Your question, rubric, and story fit in the window with room to spare. Leaving out unrelated material keeps the important parts in view.</div>';
      $("#mcq-cw").hidden = false;
      if(done.context) return;
    } else {
      var why = lost.map(function(it){ return st.fell[it.id] ? "<b>" + esc(it.label) + "</b> fell out of the window because older and bigger items pushed the total past 8,000 tokens" : "<b>" + esc(it.label) + "</b> isn't included, and the model needs it for this question"; });
      fb.innerHTML = '<div class="fb show no"><b>Not quite.</b> ' + why.join("; ") + '. <b>Hint:</b> look at what the question actually needs, and remove anything that isn\'t about it. Then send again.</div>';
    }
  });
  if(done.context) $("#mcq-cw").hidden = false;
  cwDraw();

  /* ---------- training data and bias ---------- */
  var BIAS = [["United States","pizza and chocolate milk","#d94f3d"],["Japan","rice, fish, and miso soup","#2c6bd6"],["Brazil","rice, beans, and salad","#1f8a83"],["India","dal, rice, and roti","#e9b23a"]];
  var biasMix = [70, 10, 10, 10], biasDone = false;
  $("#bias-sliders").innerHTML = BIAS.map(function(b, i){
    return '<div class="range" style="margin:6px 0"><label for="bias-'+i+'" style="min-width:130px"><b>'+esc(b[0])+'</b></label><input type="range" id="bias-'+i+'" data-i="'+i+'" min="0" max="100" step="5" value="'+biasMix[i]+'"><output id="bias-v'+i+'">'+biasMix[i]+'</output></div>';
  }).join("");
  function biasShares(){ var t = biasMix.reduce(function(a,b){ return a+b; }, 0) || 1; return biasMix.map(function(v){ return v/t; }); }
  function drawBias(){
    var sh = biasShares(), svg = $("#bias-chart");
    svg.innerHTML = '<title id="bias-t">How often the model gives each lunch answer</title>';
    BIAS.forEach(function(b, i){
      var y = 16 + i*56, w = sh[i]*330;
      var l = svgEl("text", {x:0, y:y+14, "font-size":13, "font-weight":700}, svg); l.textContent = "“" + b[1] + "”";
      svgEl("rect", {x:0, y:y+22, width:420, height:20, rx:6, fill:"#ece2cb"}, svg);
      svgEl("rect", {x:0, y:y+22, width:Math.max(2,w*420/330), height:20, rx:6, fill:b[2], class:"bar"}, svg);
      var v = svgEl("text", {x:430, y:y+37, "font-size":14, "font-weight":700}, svg); v.textContent = Math.round(sh[i]*100) + "%";
    });
    $("#bias-total").textContent = "Each answer's share matches its share of the training text.";
    var off = BIAS.map(function(b, i){ return [b[0], Math.round(sh[i]*100)]; }).filter(function(x){ return x[1] < 20 || x[1] > 30; });
    if(!off.length){
      $("#bias-msg").innerHTML = '<p style="margin:0"><b>Balanced!</b> Now the model reflects all four places. Real training data is never this tidy: most LLM training text is English-language web pages, so some languages, regions, and communities show up far less.</p>';
      $("#mcq-bias").hidden = false; biasDone = true;
    } else {
      var hi = off.filter(function(x){ return x[1] > 30; }), lo = off.filter(function(x){ return x[1] < 20; });
      $("#bias-msg").innerHTML = '<p style="margin:0"><b>Not balanced yet.</b> ' + (hi.length ? 'Too much text from <b>' + hi.map(function(x){ return esc(x[0]); }).join(", ") + '</b>. ' : '') + (lo.length ? 'Too little from <b>' + lo.map(function(x){ return esc(x[0]); }).join(", ") + '</b>. ' : '') + 'Goal: each answer between 20% and 30%.</p>';
    }
  }
  $$("#bias-sliders input").forEach(function(r){ r.addEventListener("input", function(){ biasMix[+r.dataset.i] = +r.value; $("#bias-v"+r.dataset.i).textContent = r.value; drawBias(); }); });
  drawBias();
  if(done.bias) $("#mcq-bias").hidden = false;

  /* ---------- knowledge cutoff: web search toggle ---------- */
  function wsShow(on){
    $("#ws-off").setAttribute("aria-pressed", on ? "false" : "true"); $("#ws-on").setAttribute("aria-pressed", on ? "true" : "false");
    $(".search-beam").setAttribute("opacity", on ? "1" : "0");
    $("#ws-demo").innerHTML = '<p class="small" style="margin:6px 0 2px"><b>You ask:</b> "What does our state\'s newest AI guidance for schools say?"</p>' + (on
      ? '<p class="small" style="margin:0"><b>AI (search on):</b> "Your state education department posted updated guidance this fall. Here are its four main points…" <span class="tag">Source: state education website</span></p><p class="small" style="margin:4px 0 0;color:var(--ok)"><b>Better:</b> current, with a link you can open and check.</p>'
      : '<p class="small" style="margin:0"><b>AI (search off):</b> "Your state\'s guidance says…" (describing the version from before its cutoff, as if it were current)</p><p class="small" style="margin:4px 0 0;color:var(--bad)"><b>Risk:</b> sounds confident, may be out of date, and gives no source.</p>');
  }
  $("#ws-off").addEventListener("click", function(){ wsShow(false); });
  $("#ws-on").addEventListener("click", function(){ wsShow(true); });
  wsShow(false);

  /* ---------- confident errors ---------- */
  var confFound = {};
  $$(".claim").forEach(function(c, i){
    c.addEventListener("click", function(){
      var ok = c.dataset.ok==="1";
      c.classList.add(ok ? "checked" : "caught");
      if(!ok) confFound[i] = 1;
      var n = Object.keys(confFound).length;
      $("#conf-fb").innerHTML = '<p style="margin:0 0 6px">' + (ok ? '<b>That one checks out.</b> ' : '<b>Caught one!</b> ') + esc(c.dataset.why) + '</p><p style="margin:0"><b>Found ' + n + ' of 2 errors.</b>' + (n<2 ? (ok ? ' Keep comparing each sentence with the source card.' : ' One more to find.') : '') + '</p>';
      if(n>=2){ $("#conf-next").hidden = false; stamp("confab"); }
    });
  });
  if(done.confab) $("#conf-next").hidden = false;

  /* ---------- energy and water ---------- */
  var enTouched = false;
  function drawEnergy(){
    var p = +$("#en-p").value, s2 = +$("#en-s").value, d = +$("#en-d").value, n = p*s2*d;
    $("#en-p-v").textContent = p; $("#en-s-v").textContent = s2; $("#en-d-v").textContent = d;
    var kwh = n*0.24/1000, liters = n*0.26/1000;
    $("#en-wh").textContent = kwh < 10 ? kwh.toFixed(1) : Math.round(kwh).toLocaleString();
    $("#en-ml").textContent = liters < 10 ? liters.toFixed(1) : Math.round(liters).toLocaleString();
    $("#en-compare").textContent = n.toLocaleString() + " prompts. That's about the energy of running a 10-watt LED bulb for " + Math.round(kwh*1000/10).toLocaleString() + " hours, and about " + (liters/0.5).toFixed(liters/0.5 < 10 ? 1 : 0) + " half-liter water bottles. Small for a class; enormous across billions of prompts a day.";
  }
  ["#en-p","#en-s","#en-d"].forEach(function(id){ $(id).addEventListener("input", function(){ enTouched = true; drawEnergy(); }); });
  drawEnergy();
  (function(){
    var svg = $("#en-chart"), data = [["2024", 415, "#2c6bd6"], ["2030 (projected)", 945, "#d94f3d"]];
    data.forEach(function(d, i){
      var h = d[1]/1000*170, x = 70 + i*170;
      svgEl("rect", {x:x, y:200-h, width:110, height:h, rx:8, fill:d[2], class:"bar grow"}, svg);
      var v = svgEl("text", {x:x+55, y:192-h, "text-anchor":"middle", "font-size":16, "font-weight":700}, svg); v.textContent = d[1] + " TWh";
      var l = svgEl("text", {x:x+55, y:222, "text-anchor":"middle", "font-size":13}, svg); l.textContent = d[0];
    });
    var t = svgEl("text", {x:210, y:18, "text-anchor":"middle", "font-size":14, "font-weight":700}, svg); t.textContent = "World data center electricity use";
  })();
  document.addEventListener("deck:mcq", function(e){
    var q = e.detail.q;
    if(q.id==="mcq-bias" && q.dataset.done==="1" && biasDone) stamp("bias");
    if(q.id==="mcq-energy" && q.dataset.done==="1"){ if(enTouched) stamp("energy"); else $("#en-compare").textContent = "Now try the calculator: move any slider to earn this stamp."; }
  });
  ["#en-p","#en-s","#en-d"].forEach(function(id){ $(id).addEventListener("input", function(){ if($("#mcq-energy").dataset.done==="1") stamp("energy"); }); });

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
    $("#quiz-score").textContent = r>=qs.length ? "All seven reviewed. You're ready for the lab!" : r + " of " + qs.length + " questions finished.";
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
  function countLine(){
    var n = W.stamps.filter(function(s){ return done[s[0]]; }).length;
    return n + " of " + W.stamps.length + " stops completed";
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
    $("#cert-count").textContent = countLine();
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
    line(countLine(), 715, "bold 34px " + sans);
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
