/* LLM Fundamentals: The Story Tree Classroom. All logic, no tracking.
   Progress and name are saved only in this browser (localStorage). */
(function(){
"use strict";
var $ = function(s, r){ return (r||document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
var KEY = "w1-fundamentals:";
var store = {
  get:function(k, d){ try{ var v = localStorage.getItem(KEY+k); return v===null ? d : JSON.parse(v); }catch(e){ return d; } },
  set:function(k, v){ try{ localStorage.setItem(KEY+k, JSON.stringify(v)); }catch(e){} }
};
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function el(tag, cls, html){ var e = document.createElement(tag); if(cls) e.className = cls; if(html!=null) e.innerHTML = html; return e; }
function say(fb, kind, html){ fb.innerHTML = ""; fb.appendChild(el("span", kind, html)); }
function clueHint(fb, misses, clue, hint){
  fb.innerHTML = "";
  if(clue) fb.appendChild(el("span", "clue", "<b>Clue:</b> " + clue));
  if(misses >= 2 && hint) fb.appendChild(el("span", "hint", "<b>Stronger hint:</b> " + hint));
}

/* ================= the room (static decoration) ================= */
(function(){
  var NS = "http://www.w3.org/2000/svg";
  function add(parent, tag, attrs){ var n = document.createElementNS(NS, tag); for(var k in attrs) n.setAttribute(k, attrs[k]); parent.appendChild(n); return n; }
  var seed = 7; function rnd(){ seed = (seed*9301 + 49297) % 233280; return seed/233280; }
  var can = document.getElementById("canopy");
  if(can){
    var greens = ["#2f6b3a","#3f8a4e","#5aa35a","#7dbb6a","#2c5e34","#4f9a58"];
    for(var i=0;i<70;i++){
      var x = -40 + rnd()*700, y = -20 + rnd()*330 - (x>420 ? 40 : 0);
      if(y > 300 - (x>300 ? 120 : 0)) y -= 120;
      var rx = 30 + rnd()*36, ry = 14 + rnd()*14, rot = rnd()*180;
      var g = add(can, "g", {transform:"translate("+x.toFixed(0)+" "+y.toFixed(0)+") rotate("+rot.toFixed(0)+")"});
      add(g, "ellipse", {rx:rx.toFixed(0), ry:ry.toFixed(0), fill:greens[i%greens.length]});
      add(g, "path", {d:"M"+(-rx*0.9).toFixed(0)+" 0H"+(rx*0.9).toFixed(0), stroke:"#1f4426", "stroke-opacity":".35", "stroke-width":"2"});
      if(i%3===0){ for(var c=-2;c<=2;c++){ add(g, "path", {d:"M"+(c*rx/3).toFixed(0)+" 0l"+(c*4)+" "+(ry*0.9).toFixed(0), stroke:"#fff6e3", "stroke-opacity":".35", "stroke-width":"2"}); } }
    }
  }
  var bun = document.getElementById("bunting");
  if(bun){
    var cols = ["#d9712b","#3f7f4a","#f2c441","#2b7f80","#c85b4a"];
    for(var b=0;b<14;b++){
      var t = (b+0.5)/14, bx = 380 + t*740, by = 60 + 4*60*t*(1-t) - 0; // follows the curve loosely
      add(bun, "path", {d:"M"+(bx-20).toFixed(0)+" "+by.toFixed(0)+"h40l-20 34Z", fill:cols[b%cols.length], opacity:".9"});
    }
  }
  var rays = document.getElementById("sunrays");
  if(rays){ for(var r=0;r<12;r++){ var a = r*30; add(rays, "path", {d:"M-9 -50 L0 -72 L9 -50Z", transform:"rotate("+a+")"}); } }
  var cb = document.getElementById("cubbyback");
  if(cb){ for(var cx=0;cx<4;cx++){ add(cb, "rect", {x:12+cx*104, y:22, width:94, height:96, rx:3}); add(cb, "rect", {x:12+cx*104, y:126, width:94, height:96, rx:3}); } }
})();

/* ================= screens and navigation ================= */
var screens = $$(".screen");
var stops = $$(".stop");
var done = store.get("done", {});     // stop id -> time
var met = store.get("met", {});       // widget id -> 1
var partNames = {1:"Meet the model", 2:"Inside the conversation", 3:"Using it wisely"};

// trail of dots in the top bar
var trail = $("#trail");
[1,2,3].forEach(function(p){
  var wrap = el("div", "part"); wrap.appendChild(el("span", "plabel", "Part " + p));
  stops.filter(function(s){ return s.dataset.part==p; }).forEach(function(s){
    var n = stops.indexOf(s) + 1;
    var d = el("button", "dot", String(n)); d.type = "button"; d.dataset.go = s.id;
    d.setAttribute("aria-label", "Stop " + n + ": " + s.dataset.title);
    d.title = "Stop " + n + ": " + s.dataset.title;
    wrap.appendChild(d);
  });
  trail.appendChild(wrap);
});
var cdot = el("button", "dot cert", "★"); cdot.type = "button"; cdot.dataset.go = "cert"; cdot.setAttribute("aria-label", "Certificate"); cdot.title = "Certificate";
trail.appendChild(cdot);

// back / next on every screen except intro
screens.forEach(function(s, i){
  if(s.id === "intro") return;
  var nav = el("div", "nav");
  var back = el("button", "btn alt", "← Back"); back.type = "button"; back.dataset.go = screens[i-1].id;
  nav.appendChild(back);
  if(i < screens.length - 1){
    var nx = screens[i+1];
    var lbl = nx.id === "cert" ? "Certificate →" : (nx.dataset.part !== s.dataset.part ? "Start Part " + nx.dataset.part + " →" : "Next →");
    var next = el("button", "btn", lbl); next.type = "button"; next.dataset.go = nx.id; nav.appendChild(next);
  }
  $(".card", s).appendChild(nav);
});

document.addEventListener("click", function(e){
  var b = e.target.closest("[data-go]"); if(!b) return;
  show(b.dataset.go, true);
});

var current = null;
/* Gate: students can't move past a stop until it's finished (and need a name before stop 1) */
function maxReach(){
  if(!store.get("name", "")) return 0;
  for(var k=0;k<screens.length;k++){ var x = screens[k]; if(x.classList.contains("stop") && !done[x.id]) return k; }
  return screens.length - 1;
}
var gateMsg = null, gateT = null;
function nudge(){
  var nameFirst = !store.get("name", "");
  if(!gateMsg){ gateMsg = el("div", "gate-msg"); gateMsg.setAttribute("role", "status"); document.body.appendChild(gateMsg); }
  gateMsg.innerHTML = nameFirst ? "<b>&#128274; Add your name first.</b> Type it on this page, then start the lesson." : "<b>&#128274; Finish this stop first.</b> Complete the activity on this page to unlock the next one.";
  gateMsg.classList.add("show"); clearTimeout(gateT); gateT = setTimeout(function(){ gateMsg.classList.toggle("show", false); }, 4200);
}
function paintGate(){
  var mx = maxReach();
  $$("[data-go]").forEach(function(b){
    var t = document.getElementById(b.dataset.go), l = t ? screens.indexOf(t) > mx : false;
    b.classList.toggle("locked", l); b.setAttribute("aria-disabled", l ? "true" : "false");
    if(b.classList.contains("btn") && !b.classList.contains("alt")){
      if(!b.dataset.lbl) b.dataset.lbl = b.textContent;
      b.textContent = l ? "\uD83D\uDD12 Finish this stop" : b.dataset.lbl;
    }
  });
}
function show(id, push){
  var s = document.getElementById(id); if(!s || !s.classList.contains("screen")) s = screens[0];
  var mx = maxReach(), ti = screens.indexOf(s);
  if(ti > mx){
    if(current && screens.indexOf(document.getElementById(current)) >= mx){ nudge(); if(!push) history.replaceState(null, "", "#" + current); return; }
    s = screens[mx]; if(current) setTimeout(nudge, 300);
  }
  screens.forEach(function(x){ x.classList.toggle("on", x===s); });
  current = s.id;
  $$(".dot", trail).forEach(function(d){ d.classList.toggle("here", d.dataset.go===s.id); if(d.dataset.go===s.id) d.setAttribute("aria-current","step"); else d.removeAttribute("aria-current"); });
  var sub = $("#ttl-sub");
  if(s.dataset.part) sub.textContent = "Part " + s.dataset.part + " · " + partNames[s.dataset.part] + " · Stop " + (stops.indexOf(s)+1) + " of " + stops.length;
  else sub.textContent = "Week 1 primer · " + countDone() + " of " + stops.length + " stops complete";
  if(push && location.hash !== "#" + s.id) history.pushState(null, "", "#" + s.id);
  window.scrollTo(0, 0);
  var h = $("h1, h2", s); if(h){ h.setAttribute("tabindex","-1"); h.focus({preventScroll:true}); }
  if(s.id === "cert") renderCert();
  if(window.DeskRefit) setTimeout(window.DeskRefit, 0);
}
window.addEventListener("popstate", function(){ show(location.hash.slice(1) || "intro", false); });

function countDone(){ return stops.filter(function(s){ return done[s.id]; }).length; }
function paintDone(){
  stops.forEach(function(s){
    s.classList.toggle("isdone", !!done[s.id]);
    var d = $('.dot[data-go="'+s.id+'"]', trail); if(d) d.classList.toggle("done", !!done[s.id]);
  });
  cdot.classList.toggle("done", countDone() === stops.length);
  paintGate();
}

/* ================= completion ================= */
function complete(wid){
  if(!met[wid]){ met[wid] = 1; store.set("met", met); }
  var t = document.getElementById(wid);
  var task = t && t.closest(".task"); if(task && $$(".mcq, .sort", task).length <= 1) task.classList.add("ok");
  stops.forEach(function(s){
    if(done[s.id]) return;
    var req = (s.dataset.req || "").split(/\s+/).filter(Boolean);
    if(req.length && req.every(function(r){ return met[r]; })){ done[s.id] = Date.now(); store.set("done", done); }
  });
  paintDone();
}

/* ================= name ================= */
var nameIn = $("#stu-name"), certName = $("#cert-name");
nameIn.value = certName.value = store.get("name", "");
function setName(v){ v = v.replace(/\s+/g, " ").trim().slice(0, 60); store.set("name", v); paintGate(); return v; }
nameIn.addEventListener("input", function(){ certName.value = nameIn.value; setName(nameIn.value); $("#name-fb").innerHTML = ""; });
certName.addEventListener("input", function(){ nameIn.value = certName.value; setName(certName.value); drawCert(); });
$("#start-btn").addEventListener("click", function(){
  if(!setName(nameIn.value)){ say($("#name-fb"), "clue", "Please type your name first. It goes on your certificate."); nameIn.focus(); return; }
  show("s-llm", true);
});

/* ================= multiple choice ================= */
$$(".mcq").forEach(function(q){
  var misses = 0, fb = $(".fb", q);
  $$(".opt", q).forEach(function(o){
    o.type = "button";
    o.addEventListener("click", function(){
      if(q.classList.contains("locked")) return;
      if(o.hasAttribute("data-ok")){
        o.classList.add("right"); q.classList.add("locked");
        $$(".opt", q).forEach(function(x){ x.disabled = true; });
        say(fb, "yes", "✓ " + (o.dataset.say || "That's it."));
        complete(q.id);
      } else {
        misses++; o.classList.add("tried"); o.disabled = true;
        clueHint(fb, misses, o.dataset.clue, q.dataset.hint);
      }
    });
  });
});

/* ================= sorting ================= */
$$(".sort").forEach(function(box){
  var bins = box.dataset.bins.split("|"), items = $$(".it", box), placed = 0;
  box.insertBefore(el("p", "legend", "Choose: " + bins.map(function(b){ return "<b>" + esc(b) + "</b>"; }).join(" · ")), box.firstChild);
  items.forEach(function(it){
    var text = it.innerHTML, misses = 0;
    it.innerHTML = "";
    it.appendChild(el("span", "tx", text));
    var bwrap = el("span", "bins"); bwrap.setAttribute("role", "group"); bwrap.setAttribute("aria-label", "Sort this item");
    var put = el("span", "put");
    var fb = el("div", "fb"); fb.setAttribute("aria-live", "polite");
    bins.forEach(function(b, i){
      var btn = el("button", "bin", esc(b)); btn.type = "button";
      btn.addEventListener("click", function(){
        if(String(i) === it.dataset.bin){
          it.classList.add("placed"); put.textContent = "✓ " + b; fb.innerHTML = "";
          placed++;
          if(placed === items.length) complete(box.id);
        } else {
          misses++; btn.classList.add("tried"); btn.disabled = true;
          clueHint(fb, misses, it.dataset.clue, it.dataset.hint);
        }
      });
      bwrap.appendChild(btn);
    });
    it.appendChild(bwrap); it.appendChild(put); it.appendChild(fb);
  });
});

/* ================= flip cards ================= */
(function(){
  var box = $("#flips-llm"), seen = {};
  $$(".flip", box).forEach(function(f, i){
    f.setAttribute("aria-pressed", "false");
    f.addEventListener("click", function(){
      var on = f.classList.toggle("on"); f.setAttribute("aria-pressed", on ? "true" : "false");
      seen[i] = 1; if(Object.keys(seen).length === 3) complete("flips-llm");
    });
  });
})();

/* ================= next word ================= */
(function(){
  var data = [
    {s:"Once upon a", w:[["time",91],["hill",3],["dream",2],["Tuesday",1]], hint:"Think of how so many fairy tales begin."},
    {s:"The students lined up at the", w:[["door",64],["front",17],["window",4],["banana",0.1]], hint:"Where do students usually line up before leaving the room?"},
    {s:"The opposite of hot is", w:[["cold",88],["warm",5],["icy",3],["purple",0.1]], hint:"What word do you hear paired with \"hot\" most often?"}
  ];
  var box = $("#nw"), idx = 0;
  function bars(list, pick, target){
    target.innerHTML = "";
    list.forEach(function(w){
      var row = el("div", "bar" + (w[0]===pick ? " pick" : ""), '<span class="w">' + esc(w[0]) + '</span><span class="track"><span class="fill" style="display:block"></span></span><span>' + (w[1] < 1 ? "&lt;1" : w[1]) + '%</span>');
      target.appendChild(row);
      requestAnimationFrame(function(){ requestAnimationFrame(function(){ $(".fill", row).style.width = Math.max(1, w[1]) + "%"; }); });
    });
  }
  function render(){
    var d = data[idx], misses = 0;
    box.innerHTML = "";
    box.appendChild(el("p", "small", "Sentence " + (idx+1) + " of " + data.length));
    var s = el("p", "nw-s", esc(d.s) + ' <span class="blank">___</span>'); box.appendChild(s);
    var opts = el("div", "row"); box.appendChild(opts);
    var fb = el("div", "fb"); fb.setAttribute("aria-live","polite"); box.appendChild(fb);
    var chart = el("div", "bars"); box.appendChild(chart);
    var order = d.w.slice().sort(function(a, b){ return a[0].localeCompare(b[0]); });
    order.forEach(function(w){
      var b = el("button", "opt", esc(w[0])); b.type = "button";
      b.addEventListener("click", function(){
        if(w[0] === d.w[0][0]){
          $(".blank", s).textContent = w[0];
          $$("button", opts).forEach(function(x){ x.disabled = true; }); b.classList.add("right");
          say(fb, "yes", "✓ Yes. Here's how a model might weigh the choices. It has seen \"" + esc(d.s + " " + w[0]) + "\" far more often than the others.");
          bars(d.w, w[0], chart);
          if(idx < data.length - 1){
            var nx = el("button", "btn alt", "Next sentence →"); nx.type = "button"; nx.style.marginTop = ".5rem";
            nx.addEventListener("click", function(){ idx++; render(); $(".opt", box).focus(); });
            box.appendChild(nx);
          } else { complete("nw"); }
        } else {
          misses++; b.classList.add("tried"); b.disabled = true;
          clueHint(fb, misses, "\"" + esc(w[0]) + "\" " + (w[1] < 1 ? "would be a real surprise here." : "could fit, but is it what most people would say?") + " Think about what you've heard most often after these words.", esc(d.hint));
        }
      });
      opts.appendChild(b);
    });
  }
  render();

  var steps = [
    ["learn",[["learn",38],["read",21],["practice",14]]],
    ["how",[["about",52],["how",27],["to",9]]],
    ["to",[["to",71],["many",6],["plants",5]]],
    ["write",[["write",24],["read",22],["make",15]]],
    ["a",[["a",63],["their",14],["poems",8]]],
    ["short",[["letter",30],["short",22],["poem",18]]],
    ["story",[["story",58],["poem",21],["paragraph",9]]],
    [".",[[".",72],["about",12],["together",6]]]
  ];
  var k = 0, line = $("#nw-line"), barsBox = $("#nw-bars"), stepBtn = $("#nw-step"), left = $("#nw-left");
  left.textContent = steps.length + " words to go";
  stepBtn.addEventListener("click", function(){
    if(k >= steps.length) return;
    var st = steps[k];
    $$(".new", line).forEach(function(n){ n.classList.remove("new"); });
    var w = el("span", "new", esc(st[0])); line.appendChild(document.createTextNode(st[0]==="." ? "" : " ")); line.appendChild(w);
    bars(st[1], st[0], barsBox);
    k++;
    var note = st[0] !== st[1][0][0] ? " It took the second choice this time. That bit of chance is normal." : "";
    left.textContent = (k < steps.length ? (steps.length - k) + " words to go." : "Done.") + note;
    if(k >= steps.length){ stepBtn.disabled = true; stepBtn.textContent = "Sentence finished"; complete("nw-write"); }
  });
})();

/* ================= prompt builder ================= */
(function(){
  var pool = $("#pb-pool"), out = $("#pb-text"), fb = $("#pb-fb"), misses = 0;
  var order = ["task","aud","ctx","fmt","tone","vague","vague2"];
  function sel(){ var o = {}; $$(".pcard", pool).forEach(function(c){ if(c.getAttribute("aria-pressed")==="true") o[c.dataset.k] = c; }); return o; }
  function text(c){ return c.childNodes[c.childNodes.length-1].textContent; }
  function render(){
    var s = sel(), parts = order.filter(function(k){ return s[k]; }).map(function(k){ return text(s[k]); });
    if(!parts.length){ out.innerHTML = '<span class="ph">Click cards to build your prompt…</span>'; return; }
    var str = parts.join(" ").replace(/equivalent fractions for/, "equivalent fractions for");
    out.textContent = str;
  }
  $$(".pcard", pool).forEach(function(c){
    c.addEventListener("click", function(){ c.setAttribute("aria-pressed", c.getAttribute("aria-pressed")==="true" ? "false" : "true"); render(); });
  });
  $("#pb-check").addEventListener("click", function(){
    var s = sel(), clue = null;
    if(s.vague || s.vague2) clue = "One of your cards doesn't tell the model anything it can use. Could any teacher have written it about any request?";
    else if(!s.task) clue = "What should it make? The model needs to know the job.";
    else if(!s.aud) clue = "Who is it for? The model can't see your classroom.";
    else if(!s.fmt) clue = "How should it look when it comes back? Think about what you'd hand to students.";
    if(clue){ misses++; clueHint(fb, misses, clue, "A strong prompt here needs at least three cards: what to make, who it's for, and how it should look. Leave out the cards marked \"?\". Background and tone are optional extras."); return; }
    var extra = (s.ctx && s.tone) ? " You also added background and tone, which helps it match your class even better." : " Want to make it even better? Background and tone cards help it match what your class already knows.";
    say(fb, "yes", "✓ That's a clear prompt. It says what to make, who it's for, and how it should look." + extra);
    complete("pb");
  });
})();

/* ================= regenerate ================= */
(function(){
  var v = [
    "A noun is a word that names a person, place, or thing, like \"teacher,\" \"park,\" or \"ball.\"",
    "A noun is a naming word. It tells us who or what, like \"dog,\" \"school,\" or \"mom.\"",
    "If you can point to it or name it, like a \"cat,\" a \"desk,\" or \"Grandma,\" it's a noun!"
  ];
  var i = 0, seen = {0:1}, out = $("#regen-out"), cnt = $("#regen-count");
  $("#regen-btn").addEventListener("click", function(){
    i = (i + 1) % v.length; seen[i] = 1;
    out.style.animation = "none"; void out.offsetWidth; out.style.animation = "";
    out.innerHTML = '<span class="who">AI · version ' + (i+1) + '</span>' + esc(v[i]);
    var n = Object.keys(seen).length;
    cnt.textContent = n < 3 ? "You've seen " + n + " of 3 versions." : "You've seen all 3 versions. Same prompt, three different answers, and all of them fine.";
    if(n === 3) complete("regen");
  });
})();

/* ================= tokens ================= */
var tokenize = (function(){
  var suffixes = ["esis","tion","sion","ness","ment","able","ible","ing","ous","ful","ity","ally","ly","ed","er","est"];
  function splitWord(w){
    if(w.length <= 7) return [w];
    var suf = "", lw = w.toLowerCase();
    for(var i=0;i<suffixes.length;i++){ if(lw.length - suffixes[i].length >= 4 && lw.slice(-suffixes[i].length) === suffixes[i]){ suf = w.slice(-suffixes[i].length); w = w.slice(0, -suffixes[i].length); break; } }
    var out = [], n = 5;
    while(w.length){ out.push(w.slice(0, n)); w = w.slice(n); n = n===5 ? 4 : 5; if(w.length && w.length < 3){ out[out.length-1] += w; w = ""; } }
    if(suf) out.push(suf);
    return out;
  }
  return function(text){
    var parts = text.match(/\s*[A-Za-zÀ-ɏ']+|\s*\d{1,3}|\s*[^\sA-Za-z\d]|\s+/g) || [];
    var toks = [];
    parts.forEach(function(p){
      var m = p.match(/^(\s*)([A-Za-zÀ-ɏ']+)$/);
      if(m){ var pieces = splitWord(m[2]); pieces[0] = m[1].replace(/\s+/, " ") + pieces[0]; toks = toks.concat(pieces); }
      else if(/^\s+$/.test(p)){ if(toks.length===0 || /\n/.test(p)) toks.push(p.indexOf("\n")>=0 ? "↵" : " "); }
      else toks.push(p.replace(/^\s+/, " "));
    });
    return toks;
  };
})();
(function(){
  var inp = $("#tok-in"), out = $("#tok-out"), start = inp.value, timer;
  function run(){
    var t = tokenize(inp.value);
    out.innerHTML = t.map(function(x){ return '<span class="tok">' + esc(x) + '</span>'; }).join("");
    var words = inp.value.trim() ? inp.value.trim().split(/\s+/).length : 0;
    $("#tok-w").textContent = words; $("#tok-t").textContent = t.length;
    return {words:words, toks:t.length};
  }
  run();
  inp.addEventListener("input", function(){
    var r = run(); clearTimeout(timer);
    timer = setTimeout(function(){
      if(inp.value.trim() !== start && r.words >= 4){
        say($("#tok-fb"), "yes", "✓ Your " + r.words + " words became " + r.toks + " tokens. Notice which words got split into more than one tile.");
        complete("tok");
      }
    }, 700);
  });
})();

/* ================= whiteboard / context window ================= */
(function(){
  var CAP = 400;
  var msgs = [
    ["you","I teach 3rd grade. We're starting a unit on weather.",20,true],
    ["ai","Great! Here are some ideas for a 3rd-grade weather unit…",60],
    ["you","Can you add a hands-on activity?",10],
    ["ai","Try a homemade rain gauge. Here's how…",70],
    ["you","What vocabulary words should I teach?",10],
    ["ai","Here are 10 vocabulary words with kid-friendly definitions…",80],
    ["you","Now write a short quiz.",8],
    ["ai","Here's a 5-question quiz…",70],
    ["you","Make a parent letter about the unit.",10],
    ["ai","Dear families, this month our class… (a long letter)",90],
    ["you","Now write a reading passage about hurricanes.",10],
    ["ai","Hurricanes are cyclonic systems that derive their energy from warm ocean water… (written at a high school level)",60]
  ];
  var board = $("#wb-board"), tray = $("#wb-tray"), meter = $("#wb-meter"), cap = $("#wb-cap"), left = $("#wb-left"), btn = $("#wb-add");
  var on = [], k = 0, used = 0;
  function paint(){
    meter.querySelector("i").style.width = Math.min(100, used / CAP * 100) + "%";
    meter.classList.toggle("full", used > CAP * 0.85);
    cap.textContent = "Pretend capacity: " + used + " / " + CAP + " tokens";
    left.textContent = k < msgs.length ? (msgs.length - k) + " messages to go" : "All messages added.";
  }
  paint();
  btn.addEventListener("click", function(){
    if(k >= msgs.length) return;
    var m = msgs[k++];
    var n = el("div", "sticky" + (m[0]==="ai" ? " ai" : "") + (m[3] ? " key" : ""), '<span class="tk">' + (m[0]==="ai" ? "AI" : "You") + " · " + m[2] + " tokens</span>" + esc(m[1]));
    board.appendChild(n); on.push([n, m]); used += m[2];
    var dropped = [];
    while(used > CAP){ var o = on.shift(); used -= o[1][2]; dropped.push(o); }
    dropped.forEach(function(o){ tray.appendChild(o[0]); });
    paint();
    if(dropped.some(function(o){ return o[1][3]; })) say($(".fb", $("#wb-task")) || addFb(), "clue", "The board filled up, and the very first note, \"I teach 3rd grade,\" just fell off. Keep going and look at how the last reply is written.");
    if(k >= msgs.length){ btn.disabled = true; complete("wb"); }
  });
  function addFb(){ var f = el("div", "fb"); f.setAttribute("aria-live","polite"); $("#wb-task").appendChild(f); return f; }
})();

/* ================= memory demo ================= */
(function(){
  var chat = $("#mem-chat"), sees = $("#mem-sees"), send = $("#mem-send"), nw = $("#mem-new"), next = $("#mem-next");
  var script = [
    ["My class is 2nd grade and we're studying insects.","Sounds fun! How can I help with your insect unit?"],
    ["Give me 3 fun facts for my class.","Here are 3 facts for 2nd graders:\n1. Insects have six legs.\n2. Ants can carry many times their own weight.\n3. Butterflies taste with their feet!"],
    ["Give me 3 fun facts for my class.","Happy to! What grade do you teach, and what topic are you studying? I don't see anything from an earlier conversation."]
  ];
  var step = 0, convo = [];
  function paintSees(){
    var t = convo.map(function(c){ return (c[0]==="you" ? "User: " : "Assistant: ") + c[1]; }).join("\n\n");
    sees.innerHTML = '<span class="h">What the model receives this turn</span>' + (t ? esc(t) : "(nothing yet: a clean board)");
  }
  function prompt(){
    if(step === 2 && nw.disabled === false){ next.textContent = "Now press New chat to start a fresh conversation."; send.disabled = true; return; }
    if(step < script.length){ next.innerHTML = "Next message: <b>“" + esc(script[step][0]) + "”</b>"; send.disabled = false; }
    else { next.textContent = "See the difference? Same words, but the new chat has no idea about 2nd grade or insects."; send.disabled = true; }
  }
  send.addEventListener("click", function(){
    if(step >= script.length) return;
    var s = script[step];
    chat.appendChild(el("div", "msg you", '<span class="who">You</span>' + esc(s[0])));
    convo.push(["you", s[0]]); paintSees();
    chat.appendChild(el("div", "msg ai", '<span class="who">AI</span>' + esc(s[1])));
    convo.push(["ai", s[1]]);
    step++;
    if(step === 2) nw.disabled = false;
    if(step === 3) complete("mem");
    prompt();
  });
  nw.addEventListener("click", function(){
    chat.innerHTML = '<div class="msg sys">New conversation</div>'; convo = []; paintSees();
    nw.disabled = true; prompt();
  });
  paintSees(); prompt();
})();

/* ================= flag what to verify ================= */
(function(){
  var sents = $$("#flag .sent"), fb = $("#flag-fb"), misses = 0, target = {2:1, 4:1};
  sents.forEach(function(s){
    s.setAttribute("aria-pressed","false");
    s.addEventListener("click", function(){ var on = s.classList.toggle("flag"); s.setAttribute("aria-pressed", on ? "true" : "false"); s.classList.remove("miss"); });
  });
  $("#flag-check").addEventListener("click", function(){
    var extra = sents.filter(function(s){ return s.classList.contains("flag") && !target[s.dataset.c]; });
    var missing = sents.filter(function(s){ return !s.classList.contains("flag") && target[s.dataset.c]; });
    if(!extra.length && !missing.length){
      say(fb, "yes", "✓ Right. Both of those were invented for this activity. There's no \"exactly 73%\" finding, and that doctor and journal don't exist. They <i>sound</i> real because they look like the real studies the model has seen. The other three sentences are general, well-known facts.");
      sents.forEach(function(s){ s.disabled = true; });
      complete("flag"); return;
    }
    misses++;
    extra.forEach(function(s){ s.classList.add("miss"); });
    var clue = extra.length ? "You flagged a general, widely known fact (shaded gray). It never hurts to double-check, but focus on the claims that are oddly exact." : "There's still a sentence with a very specific claim you haven't flagged.";
    clueHint(fb, misses, clue, "Look for the exact percentage, and for the named expert and journal with a quote.");
  });
})();

/* ================= find the control ================= */
(function(){
  var tasks = [
    ["new","Start a fresh conversation with a clean board","the New chat button. It starts a fresh conversation.","Look at the top of the left sidebar for a plus sign."],
    ["edit","Fix a typo in the message you already sent","the Edit button. It lets you change your message and get a new answer.","Look right under your own message for a pencil."],
    ["regen","Get a different version of the same answer","the Regenerate button. It asks for a fresh version of the answer.","Look under the AI's answer for a circular arrow."],
    ["copy","Copy the answer so you can paste it into a document","the Copy button. It copies the answer to paste somewhere else.","Under the AI's answer, look for two overlapping squares."],
    ["attach","Add a worksheet file to your message","the Attach button. It adds a file or picture to your message.","Down in the message box, look for a paperclip."],
    ["model","Switch to a different model","the model picker. Some apps let you choose which model answers.","Look at the top left of the chat area for a word with a small dropdown arrow."],
    ["hist","Go back to last week's newsletter conversation","your chat history. Each line is an earlier conversation you can reopen.","The list under \"Recent\" on the left holds your past chats."],
    ["temp","Start a chat that won't be saved to your history","the temporary chat button. Those chats aren't kept in your history.","At the top right of the chat area, look for a speech bubble with a dashed outline."],
    ["set","Find the privacy and data controls","Settings. That's where privacy, data, and memory options usually live.","Look at the bottom of the left sidebar for a gear."]
  ];
  var names = {send:"the Send button. It sends your message.", rate:"the feedback button. It lets you rate an answer."};
  tasks.forEach(function(t){ names[t[0]] = t[2]; });
  var i = 0, misses = 0, q = $("#find-q"), n = $("#find-n"), fb = $("#find-fb"), list = $("#find-list");
  tasks.forEach(function(t){ list.appendChild(el("li", "", esc(t[1]))); });
  function paint(){
    if(i < tasks.length){ q.textContent = "Find: " + tasks[i][1] + "."; n.textContent = (i+1) + " of " + tasks.length; }
    else { q.textContent = "You found all nine. You can find your way around almost any chat app now."; n.textContent = ""; }
    $$("li", list).forEach(function(li, j){ li.classList.toggle("got", j < i); });
  }
  paint();
  $$("#find-app .ctl").forEach(function(c){
    c.addEventListener("click", function(){
      if(i >= tasks.length) return;
      var want = tasks[i][0], got = c.dataset.ctl;
      $$("#find-app .ctl.miss").forEach(function(x){ x.classList.remove("miss"); });
      if(got === want){
        c.classList.add("found"); misses = 0; i++;
        say(fb, "yes", "✓ Found it: " + names[got]);
        paint();
        if(i === tasks.length) complete("find");
      } else {
        misses++; c.classList.add("miss");
        clueHint(fb, misses, "That's " + (names[got] || "a different control.") + " Try again.", tasks[i][3]);
      }
    });
  });
})();

/* ================= practice chat (simulated) ================= */
(function(){
  var feed = $("#lab-feed"), inp = $("#lab-in"), fb = $("#lab-fb");
  var goals = {}, chatMsgs = 0, prevChatMsgs = 0, freshAfterNew = false, grade = null, format = null;
  var GRADE = /\b(pre-?k|kindergarten|kinder|\d{1,2}(st|nd|rd|th)?[\s-]*grade(rs)?|grade\s*\d{1,2}|(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth)[\s-]*grade(rs)?|high school(ers)?|middle school(ers)?|elementary)\b/i;
  var FORMAT = /\b(numbered list|bulleted list|bullet points?|list|table|chart|worksheet|quiz|questions|steps|outline|paragraphs?|email|letter|rubric|checklist|poem|slides?|exit tickets?)\b/i;
  function tick(g){ if(goals[g]) return; goals[g] = 1; var li = $('[data-g="'+g+'"]', $("#lab-goals")); if(li) li.classList.add("got");
    if(goals.first && goals.grade && goals.format && goals.newchat){ say(fb, "yes", "✓ All four goals done. You asked, refined with follow-ups, and saw that a new chat starts with a clean board."); complete("lab"); } }
  function add(who, text){ var m = el("div", "msg " + who, '<span class="who">' + (who==="you" ? "You" : "Practice AI") + "</span>" + esc(text)); feed.appendChild(m); feed.scrollTop = feed.scrollHeight; }
  function reply(t){
    var g = t.match(GRADE), f = t.match(FORMAT);
    var first = chatMsgs === 1;
    if(first && freshAfterNew && /\b(it|that|this|shorter|longer|before|again|more|those|them)\b/i.test(t) && !(g && f && t.split(/\s+/).length > 8)){
      tick("newchat");
      return "I'm not sure what \"it\" refers to. This is a brand-new conversation, so I can't see anything from before. Could you paste what you'd like me to shorten, or tell me more about it?";
    }
    if(first && freshAfterNew) tick("newchat");
    if(g){ grade = g[0]; if(!first) tick("grade"); }
    if(f){ format = f[0].toLowerCase(); if(!first) tick("format"); }
    if(first){
      if(t.trim().split(/\s+/).length >= 3) tick("first");
      if(g && f){ tick("grade"); tick("format"); return "Here's a " + format + " for " + grade + ":\n1. A quick warm-up question to get students thinking\n2. A short example worked together\n3. Two practice items students try with a partner\n4. One exit question to check understanding\n\nYou gave me the grade and the format up front, which saves a round of back-and-forth. (Practice reply: a real AI would fill this in with content on your topic.)"; }
      return "Happy to help with that! Here's a general starting point:\n• A short warm-up to get students thinking\n• A main activity with a clear example\n• A quick check for understanding at the end\n\nTo make this fit your class, tell me the grade level and the format you'd like, for example a numbered list, a table, or a worksheet.";
    }
    if(f){ return "Here it is as a " + format + (grade ? " for " + grade : "") + ":\n1. Warm-up: a picture or question students talk about with a partner\n2. Mini-lesson: one clear example, step by step\n3. Practice: three short items, easiest first\n4. Exit ticket: one question to check understanding\n\n(Practice reply: a real AI would fill this in with content on your topic.)" + (grade ? "" : "\n\nWhat grade is this for? I'll adjust the wording."); }
    if(g){ return "Got it, I'll aim this at " + grade + ". Here's a revised idea:\n• A 5-minute warm-up using a picture students describe\n• A partner activity with simple, familiar words\n• Two exit-ticket questions\n\nWould you like it in a particular format, like a numbered list or a table?"; }
    return "Sure. Can you tell me a bit more, like the grade level or the format you'd like? Then I can revise it to fit.";
  }
  function send(){
    var t = inp.value.trim(); if(!t) return;
    inp.value = ""; chatMsgs++;
    add("you", t);
    var r = reply(t);
    setTimeout(function(){ add("ai", r); }, 350);
  }
  $("#lab-send").addEventListener("click", send);
  inp.addEventListener("keydown", function(e){ if(e.key === "Enter" && !e.shiftKey){ e.preventDefault(); send(); } });
  $("#lab-new").addEventListener("click", function(){
    if(chatMsgs < 2 && !goals.newchat){ say(fb, "clue", "<b>Clue:</b> Try the first three goals before starting a new chat, so there's something to forget."); return; }
    prevChatMsgs = chatMsgs; chatMsgs = 0; freshAfterNew = true; grade = null; format = null;
    feed.innerHTML = '<div class="msg sys">New conversation</div>'; fb.innerHTML = "";
    inp.focus();
  });
})();

/* ================= certificate ================= */
function renderCert(){
  var all = countDone() === stops.length;
  $("#cert-locked").hidden = all; $("#cert-open").hidden = !all;
  var ul = $("#cert-list"); ul.innerHTML = "";
  stops.forEach(function(s, i){
    var li = el("li", done[s.id] ? "got" : "", done[s.id] ? "✓ Stop " + (i+1) + ": " + esc(s.dataset.title) : '<a href="#' + s.id + '" data-go="' + s.id + '">Stop ' + (i+1) + ": " + esc(s.dataset.title) + "</a>");
    ul.appendChild(li);
  });
  if(all){ certName.value = store.get("name", ""); drawCert(); }
}
function drawCert(){
  var c = $("#cert-canvas"); if(!c || $("#cert-open").hidden) return;
  var x = c.getContext("2d"), W = c.width, H = c.height;
  var go = function(){
    x.clearRect(0,0,W,H);
    x.fillStyle = "#c08a52"; x.fillRect(0,0,W,H);
    x.fillStyle = "#d9a66b"; x.fillRect(18,18,W-36,H-36);
    x.fillStyle = "#fffaf0"; x.fillRect(48,48,W-96,H-96);
    x.strokeStyle = "#2b7f80"; x.lineWidth = 3; x.strokeRect(74,74,W-148,H-148);
    // leaves in the corners
    function leaf(cx, cy, rot, col){ x.save(); x.translate(cx,cy); x.rotate(rot); x.fillStyle = col; x.beginPath(); x.ellipse(0,0,58,22,0,0,Math.PI*2); x.fill(); x.strokeStyle = "rgba(255,250,240,.5)"; x.lineWidth = 2; x.beginPath(); x.moveTo(-50,0); x.lineTo(50,0); x.stroke(); x.restore(); }
    [[96,110,.5,"#3f7f4a"],[150,86,-.2,"#5aa35a"],[86,170,1.2,"#7dbb6a"],[W-96,H-110,.5,"#3f7f4a"],[W-150,H-86,-.2,"#5aa35a"],[W-86,H-170,1.2,"#7dbb6a"]].forEach(function(l){ leaf(l[0],l[1],l[2],l[3]); });
    // small paper sun
    x.save(); x.translate(W-150,150); x.fillStyle = "#f2c441";
    for(var r=0;r<12;r++){ x.rotate(Math.PI/6); x.beginPath(); x.moveTo(-8,-40); x.lineTo(0,-58); x.lineTo(8,-40); x.fill(); }
    x.beginPath(); x.arc(0,0,36,0,Math.PI*2); x.fillStyle = "#f6cf55"; x.fill();
    x.fillStyle = "#7a5a1a"; x.beginPath(); x.arc(-11,-5,3.5,0,7); x.arc(11,-5,3.5,0,7); x.fill();
    x.strokeStyle = "#7a5a1a"; x.lineWidth = 3.5; x.beginPath(); x.arc(0,4,12,.2,Math.PI-.2); x.stroke(); x.restore();
    x.textAlign = "center"; x.fillStyle = "#3b2a1e";
    var head = '"Fraunces", Georgia, serif', body = '"Atkinson Hyperlegible", Arial, sans-serif';
    x.font = "700 26px " + body; x.fillStyle = "#1e6162"; x.fillText("WILMINGTON UNIVERSITY  ·  AI LITERACY FOR EDUCATORS", W/2, 170);
    x.fillStyle = "#3b2a1e"; x.font = "600 76px " + head; x.fillText("Certificate of Completion", W/2, 285);
    x.font = "30px " + body; x.fillStyle = "#55402f"; x.fillText("This certifies that", W/2, 370);
    var nm = store.get("name", "") || "Your Name";
    var size = 84; x.font = "600 " + size + "px " + head; while(x.measureText(nm).width > W-360 && size > 40){ size -= 4; x.font = "600 " + size + "px " + head; }
    x.fillStyle = "#2f6239"; x.fillText(nm, W/2, 475);
    x.strokeStyle = "#d9a66b"; x.lineWidth = 2; x.beginPath(); x.moveTo(W/2-420, 505); x.lineTo(W/2+420, 505); x.stroke();
    x.fillStyle = "#3b2a1e"; x.font = "32px " + body; x.fillText("completed the Week 1 primer", W/2, 570);
    x.font = "600 50px " + head; x.fillText("LLM Fundamentals: The Story Tree Classroom", W/2, 640);
    x.font = "26px " + body; x.fillStyle = "#55402f";
    x.fillText("Large language models  ·  training  ·  model vs. app  ·  prompts  ·  outputs  ·  tokens", W/2, 720);
    x.fillText("context windows  ·  memory and new chats  ·  knowledge cutoff  ·  confabulation", W/2, 760);
    x.fillText("the chat screen  ·  protecting student privacy  ·  practice chat", W/2, 800);
    x.fillStyle = "#2f6b3a"; x.font = "700 30px " + body; x.fillText(countDone() + " of " + stops.length + " stops completed", W/2, 875);
    var d = new Date(); x.fillStyle = "#55402f"; x.font = "28px " + body;
    x.fillText(d.toLocaleDateString("en-US", {year:"numeric", month:"long", day:"numeric"}), W/2, 935);
    x.font = "20px " + body; x.fillStyle = "#6f5b4a"; x.fillText("Submit this certificate (download or screenshot) to the Week 1 assignment in Canvas.", W/2, H-108);
  };
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(go); else go();
}
$("#cert-dl").addEventListener("click", function(){
  var c = $("#cert-canvas"), a = document.createElement("a");
  var nm = (store.get("name", "") || "student").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "");
  a.download = "Week1-LLM-Fundamentals-Certificate-" + nm + ".png";
  try { a.href = c.toDataURL("image/png"); a.click(); } catch(e){ alert("Your browser blocked the download. Please take a screenshot of the certificate instead."); }
});

/* ================= start ================= */
paintDone();
show(location.hash.slice(1) || "intro", false);
})();
