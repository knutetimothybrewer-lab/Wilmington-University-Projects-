/* ===== Week 3: the builder crew ("Brickies", an original character design) ===== */
(function(){
  "use strict";
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var calm = function(){ return document.body.classList.contains("calm"); };
  var SKIN = ["#f6d2ae","#e0a477","#c98b5e","#8d5a3b","#f2c49b","#6b4428"];
  var LOOKS = [ // shirt, pants, hat, brick
    ["#d7261e","#1565c0","#f5c000","#2e8b3e"], ["#1565c0","#3b3f46","#d7261e","#f5c000"], ["#f5c000","#1565c0","#f07d16","#d7261e"],
    ["#2e8b3e","#5a3d2b","#f5c000","#1565c0"], ["#f07d16","#1d3b70","#1565c0","#2e8b3e"], ["#7b4bb8","#3b3f46","#f5c000","#f07d16"]
  ];
  var n = 0;

  function svg(look, skin){
    var sh = look[0], pa = look[1], ha = look[2], br = look[3];
    return '<svg viewBox="-12 -20 84 124" aria-hidden="true"><g class="bkb">' +
      '<g class="leg legL"><rect x="19" y="66" width="10" height="27" rx="4" fill="'+pa+'"/><rect x="15" y="89" width="15" height="8" rx="3.5" fill="#2b2f36"/></g>' +
      '<g class="leg legR"><rect x="31" y="66" width="10" height="27" rx="4" fill="'+pa+'"/><rect x="30" y="89" width="15" height="8" rx="3.5" fill="#2b2f36"/></g>' +
      '<g class="arm armL"><rect x="7" y="42" width="9" height="23" rx="4.5" fill="'+sh+'"/><circle cx="11.5" cy="66" r="5" fill="'+skin+'"/></g>' +
      '<rect x="15" y="40" width="30" height="30" rx="8" fill="'+sh+'"/>' +
      '<rect x="18" y="51" width="24" height="18" rx="4" fill="'+pa+'"/><rect x="20" y="44" width="3" height="9" fill="'+pa+'"/><rect x="37" y="44" width="3" height="9" fill="'+pa+'"/>' +
      '<circle cx="21.5" cy="54" r="1.7" fill="#ffd54a"/><circle cx="38.5" cy="54" r="1.7" fill="#ffd54a"/><rect x="26" y="57" width="8" height="6" rx="1.5" fill="rgba(255,255,255,.25)"/>' +
      '<g class="arm armR"><g class="tool"><rect x="47" y="60" width="3.2" height="17" rx="1.2" fill="#8a5a2b"/><rect x="42" y="74" width="13" height="7" rx="2" fill="#9aa3ad"/></g><rect x="44" y="42" width="9" height="23" rx="4.5" fill="'+sh+'"/><circle cx="48.5" cy="66" r="5" fill="'+skin+'"/></g>' +
      '<g class="head"><rect x="14" y="11" width="32" height="30" rx="11" fill="'+skin+'"/>' +
        '<g class="eyes"><ellipse cx="24" cy="25" rx="2.6" ry="3.4" fill="#1d1f24"/><ellipse cx="36" cy="25" rx="2.6" ry="3.4" fill="#1d1f24"/><circle cx="25" cy="23.6" r=".9" fill="#fff"/><circle cx="37" cy="23.6" r=".9" fill="#fff"/></g>' +
        '<path d="M23.5 31.5 Q30 37.5 36.5 31.5" stroke="#1d1f24" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="19" cy="31" rx="3" ry="2" fill="rgba(230,90,90,.3)"/><ellipse cx="41" cy="31" rx="3" ry="2" fill="rgba(230,90,90,.3)"/></g>' +
      '<g class="hat"><path d="M12 15 Q12 0 30 0 Q48 0 48 15 Z" fill="'+ha+'"/><rect x="8" y="13" width="44" height="5" rx="2.5" fill="'+ha+'"/><rect x="28" y="1" width="4" height="12" rx="2" fill="rgba(255,255,255,.45)"/></g>' +
      '<g class="carry"><rect x="8" y="-17" width="44" height="14" rx="3" fill="'+br+'"/><rect x="8" y="-7" width="44" height="4" rx="2" fill="rgba(0,0,0,.2)"/>' +
        '<ellipse cx="17" cy="-17" rx="5" ry="2.6" fill="'+br+'"/><ellipse cx="30" cy="-17" rx="5" ry="2.6" fill="'+br+'"/><ellipse cx="43" cy="-17" rx="5" ry="2.6" fill="'+br+'"/></g>' +
      '</g></svg>';
  }
  function make(opts){
    opts = opts || {};
    var i = opts.look!=null ? opts.look : n, look = LOOKS[i % LOOKS.length], skin = SKIN[(opts.skin!=null ? opts.skin : n*2+1) % SKIN.length]; n++;
    var el = document.createElement("div");
    el.className = "bk " + (opts.pose || "idle") + (opts.flip ? " fx" : "");
    el.innerHTML = svg(look, skin);
    el._brick = look[3];
    if(opts.left!=null) el.style.left = opts.left;
    if(opts.bottom!=null) el.style.bottom = opts.bottom;
    if(opts.parent) opts.parent.appendChild(el);
    return el;
  }
  function pose(el, p, flip){ el.className = "bk " + p + (flip ? " fx" : ""); }
  function say(parent, el, text, ms){
    $$(".say", parent).forEach(function(s){ s.remove(); });
    var b = document.createElement("div"); b.className = "say"; b.textContent = text;
    b.style.left = (el.offsetLeft + 10) + "px";
    if(el.style.bottom) b.style.bottom = "calc(" + el.style.bottom + " + 112px)";
    parent.appendChild(b);
    setTimeout(function(){ b.remove(); }, ms || 2600);
  }
  function sparks(parent, x, y){
    if(calm()) return;
    for(var i=0;i<6;i++){ var s = document.createElement("i"); s.className = "spark"; s.style.left = x + "px"; s.style.bottom = y + "px";
      s.style.setProperty("--dx", (Math.random()*40-20) + "px"); s.style.setProperty("--dy", (-Math.random()*30-6) + "px");
      parent.appendChild(s); setTimeout(function(s){ return function(){ s.remove(); }; }(s), 600); }
  }

  /* ---------- the job site at the bottom of each content slide ---------- */
  var LINES = {
    "Your build plate": ["Every brick counts!", "Fill that plate!"],
    "What AI can build for your class": ["Four kits, one yard!", "What should we build?"],
    "Same brief, different crews": ["Same booklet, new build!", "Our crew builds it taller!"],
    "Change the blueprint": ["New blueprint coming up!", "Change one line, watch!"],
    "Compare two builds": ["Inspect before you pick!", "Strengths AND gaps!"],
    "Check the answer key": ["Measure twice!", "Check every answer!"],
    "Slide text or a real PowerPoint?": ["Text or a real file?", "Look for .pptx!"],
    "Open the exported file": ["Open it up!", "Did it export right?"],
    "Test the HTML activity on student devices": ["Try it on a tablet!", "Tap, don't just drag!"],
    "Build a project brief": ["Milestones first!", "Can you score that row?"],
    "Organize a project workspace": ["Keep the site tidy!", "Files go on the shelf!"],
    "The polish routine": ["Polish time!", "Almost classroom-ready!"],
    "Quick review": ["You've got this!", "Last inspection!"],
    "This week's lab": ["Your turn to build!", "Two crews, one brief!"]
  };
  var sites = [];
  $$(".slide").forEach(function(sl, idx){
    var t = sl.dataset.title; if(!LINES[t]) return;
    var lane = document.createElement("div"); lane.className = "site-lane"; lane.setAttribute("aria-hidden", "true");
    $(".slide-inner", sl).appendChild(lane);
    var mirror = idx % 2 === 1;
    sites.push({slide:sl, lane:lane, lines:LINES[t], mirror:mirror, look:idx});
  });
  function buildSite(s){
    var L = s.lane; L.innerHTML = "";
    var W = L.clientWidth || 800;
    var stackX = s.mirror ? Math.round(W*0.18) : Math.round(W*0.72);
    var stack = document.createElement("div"); stack.className = "stack"; stack.style.left = stackX + "px"; L.appendChild(stack);
    s.stack = stack; s.count = 0;
    for(var i=0;i<2;i++) addBrick(s, ["#d7261e","#1565c0","#f5c000","#2e8b3e","#f07d16"][(s.look+i)%5], true);
    s.walker = make({look:s.look, parent:L, pose:"idle"});
    s.hammerer = make({look:s.look+3, parent:L, pose:"hammer", flip:s.mirror});
    s.hammerer.style.left = (s.mirror ? stackX + 92 : stackX - 74) + "px";
    s.home = s.mirror ? W - 80 : 10;
    s.drop = s.mirror ? stackX + 150 : stackX - 140;
    s.walker.style.left = s.home + "px";
    s.watcher = make({look:s.look+1, parent:L, pose:"wave", flip:s.mirror});
    s.watcher.style.left = (s.mirror ? Math.round(W*0.55) : Math.round(W*0.4)) + "px";
  }
  function addBrick(s, col, instant){
    if(s.count >= 5){ // clear the stack: tumble and restart
      $$(".brick", s.stack).forEach(function(b, i){ if(!calm() && b.animate) b.animate([{transform:"none", opacity:1}, {transform:"translate("+((i%2?1:-1)*60)+"px,40px) rotate("+((i%2?1:-1)*80)+"deg)", opacity:0}], {duration:600, delay:i*40, fill:"forwards"}); });
      setTimeout(function(){ s.stack.innerHTML = ""; }, 900); s.count = 0;
      return;
    }
    var b = document.createElement("span"); b.className = "brick"; b.style.setProperty("--c", col); b.style.bottom = (s.count*22) + "px";
    s.stack.appendChild(b); s.count++;
    if(!instant && !calm() && b.animate) b.animate([{transform:"translateY(-60px)", opacity:0}, {transform:"translateY(4px)", opacity:1, offset:.7}, {transform:"none", opacity:1}], {duration:450, easing:"ease-out"});
  }
  var running = null, timers = [];
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function stopSite(){ timers.forEach(clearTimeout); timers = []; if(running && running.walker && running.walker.getAnimations) running.walker.getAnimations().forEach(function(a){ a.cancel(); }); running = null; }
  function cycle(s){
    if(running !== s) return;
    var w = s.walker, from = s.home, to = s.drop, dur = Math.max(1600, Math.abs(to-from)*5);
    pose(w, "walk carry", s.mirror);
    var a = w.animate([{left:from+"px"}, {left:to+"px"}], {duration:dur, easing:"linear", fill:"forwards"});
    a.onfinish = function(){
      if(running !== s) return;
      pose(w, "idle", s.mirror);
      addBrick(s, w._brick);
      sparks(s.lane, s.stack.offsetLeft + 40, s.count*22);
      if(Math.random() < .55) say(s.lane, Math.random() < .5 ? w : s.watcher, s.lines[Math.floor(Math.random()*s.lines.length)]);
      pose(s.watcher, "cheer", s.mirror); later(function(){ pose(s.watcher, "wave", s.mirror); }, 1400);
      later(function(){
        if(running !== s) return;
        pose(w, "walk", !s.mirror);
        var b2 = w.animate([{left:to+"px"}, {left:from+"px"}], {duration:dur*0.8, easing:"linear", fill:"forwards"});
        b2.onfinish = function(){ later(function(){ cycle(s); }, 500); };
      }, 700);
    };
  }
  function startFor(slide){
    stopSite();
    var s = sites.filter(function(x){ return x.slide===slide; })[0]; if(!s) return;
    buildSite(s);
    if(calm() || !s.walker.animate){ pose(s.walker, "carry", s.mirror); return; }
    running = s;
    later(function(){ say(s.lane, s.watcher, s.lines[0]); }, 600);
    later(function(){ cycle(s); }, 900);
  }
  document.addEventListener("deck:slide", function(e){ startFor(e.detail.slide); });
  var act = $(".slide.active"); if(act) setTimeout(function(){ startFor(act); }, 100);
  window.addEventListener("resize", function(){ var a = $(".slide.active"); if(a) startFor(a); });

  /* ---------- title slide crew ---------- */
  (function(){
    var wall = $("#yard-wall"); if(!wall) return;
    var top = document.createElement("div"); top.className = "title-crew"; top.style.bottom = "calc(var(--rh) * 2 + 26px)"; wall.appendChild(top);
    var a = make({look:0, parent:top, pose:"hammer", left:"18%"}), b = make({look:2, parent:top, pose:"wave", left:"46%", flip:true}), c = make({look:4, parent:top, pose:"walk carry", left:"70%"});
    [a,b,c].forEach(function(f, i){ f.style.opacity = 0; setTimeout(function(){ f.style.transition = "opacity .4s"; f.style.opacity = 1; if(!calm() && f.animate) f.animate([{transform:"translateY(-120px)"}, {transform:"none"}], {duration:600, easing:"cubic-bezier(.3,1.4,.5,1)"}); }, 1500 + i*250); });
    if(c.animate && !calm()) c.animate([{left:"70%"}, {left:"88%"}, {left:"70%"}], {duration:6000, iterations:Infinity, delay:2400});
    setTimeout(function(){ say(top, b, "Welcome to the yard!", 3200); }, 2300);
    // ground crews on both sides of the title card
    var slide = wall.closest(".slide"), side = document.createElement("div"); side.className = "yard-side"; side.setAttribute("aria-hidden","true"); slide.appendChild(side);
    var w1 = make({look:1, parent:side, pose:"walk carry", left:"2%"}), w2 = make({look:5, parent:side, pose:"hammer", left:"88%", flip:true}), w3 = make({look:3, parent:side, pose:"cheer", left:"94%"});
    if(w1.animate && !calm()) w1.animate([{left:"1%"}, {left:"14%"}, {left:"1%"}], {duration:5000, iterations:Infinity});
    var st = document.createElement("div"); st.className = "stack"; st.style.cssText = "position:absolute;bottom:0;left:15%;width:70px"; side.appendChild(st);
    ["#f5c000","#d7261e"].forEach(function(c, i){ var b = document.createElement("span"); b.className = "brick"; b.style.cssText = "position:absolute;left:0;width:70px;height:20px;bottom:" + (i*20) + "px;--c:" + c; st.appendChild(b); });
  })();

  /* ---------- helpers other code can call ---------- */
  window.Brickies = {
    make: make, pose: pose, say: say, sparks: sparks,
    cheer: function(text){
      if(calm()) return;
      var old = $(".bk-cheer"); if(old) old.remove();
      var box = document.createElement("div"); box.className = "bk-cheer"; box.setAttribute("aria-hidden", "true");
      document.body.appendChild(box);
      var f = make({parent:box, pose:"cheer carry"});
      var b = document.createElement("div"); b.className = "say"; b.textContent = text; box.appendChild(b);
      setTimeout(function(){ box.remove(); }, 2900);
    }
  };
})();
