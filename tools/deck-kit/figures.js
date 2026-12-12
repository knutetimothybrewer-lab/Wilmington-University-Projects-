/* ===== Animated characters (original design) and job-site lanes, shared by the Week 4 to 7 walkthroughs =====
   Theme settings come from window.FIG (set in each week's data.js):
   looks: [[shirt, pants, hat, item], ...]   hats: ["cap","hard","visor","top","beret","hair","none"]
   outfit: "overalls" | "jersey" | "suit" | "vest" (hi-vis, color FIG.vest) | "plain"
   tool:  SVG drawn in the right hand (hand is at 48.5,66)      carry: function(color) -> SVG above the head (y -20..-2)
   pile:  function(color, i) -> HTML for one stacked item       pileStep: px per stacked item    pileMax: items before reset
   buff: true | function(lookIndex) -> true for big lifters (Week 5)      beard: function(lookIndex) -> true for a beard (buff figures)
   hats also: "pony" (ponytail)
   lines: { "Slide title": ["tip", ...] }                        cheer: ["Nice!", ...]
*/
(function(){
  "use strict";
  var F = window.FIG || {};
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var calm = function(){ return document.body.classList.contains("calm"); };
  var SKIN = ["#f6d2ae","#e0a477","#c98b5e","#8d5a3b","#f2c49b","#6b4428"];
  var HAIR = ["#2b1d14","#5a3a22","#1d1f24","#8a5a2b","#3b2a20","#c2884f"];
  var LOOKS = F.looks || [["#d7261e","#1565c0","#f5c000","#2e8b3e"]];
  var HATS = F.hats || ["cap"];
  var n = 0;

  function hatSvg(kind, col, hair){
    switch(kind){
      case "hard": return '<path d="M12 15 Q12 0 30 0 Q48 0 48 15 Z" fill="'+col+'"/><rect x="8" y="13" width="44" height="5" rx="2.5" fill="'+col+'"/><rect x="28" y="1" width="4" height="12" rx="2" fill="rgba(255,255,255,.45)"/>';
      case "cap": return '<path d="M13 18 Q13 3 30 3 Q47 3 47 18 Z" fill="'+col+'"/><rect x="38" y="14" width="22" height="5" rx="2.5" fill="'+col+'"/><circle cx="30" cy="4" r="2" fill="rgba(0,0,0,.25)"/>';
      case "visor": return '<path d="M14 20 Q14 7 30 7 Q46 7 46 20 Q40 13 30 13 Q20 13 14 20 Z" fill="'+hair+'"/><rect x="13" y="13" width="34" height="5" rx="2.5" fill="'+col+'"/><rect x="36" y="14" width="20" height="4" rx="2" fill="'+col+'"/>';
      case "top": return '<rect x="18" y="-13" width="24" height="24" rx="2" fill="'+col+'"/><rect x="18" y="5" width="24" height="4" fill="rgba(255,255,255,.35)"/><rect x="10" y="9" width="40" height="5" rx="2.5" fill="'+col+'"/>';
      case "beret": return '<path d="M14 20 Q14 8 30 8 Q46 8 46 20 Z" fill="'+hair+'"/><ellipse cx="28" cy="10" rx="19" ry="6.5" fill="'+col+'"/><circle cx="27" cy="3.5" r="2" fill="'+col+'"/>';
      case "hair": return '<path d="M13 24 Q12 6 30 6 Q48 6 47 24 Q44 14 30 13 Q18 13 13 24 Z" fill="'+hair+'"/>';
      case "pony": return '<path d="M44 12 Q60 14 58 34 Q56 44 50 46 Q54 34 46 20 Z" fill="'+hair+'"/><path d="M13 24 Q12 6 30 6 Q48 6 47 24 Q44 14 30 13 Q18 13 13 24 Z" fill="'+hair+'"/><rect x="43" y="12" width="6" height="5" rx="2" fill="'+col+'"/>';
      case "bun": return '<path d="M13 24 Q12 6 30 6 Q48 6 47 24 Q44 14 30 13 Q18 13 13 24 Z" fill="'+hair+'"/><circle cx="30" cy="3" r="7" fill="'+hair+'"/>';
      default: return "";
    }
  }
  function outfitSvg(kind, sh, pa){
    if(kind==="overalls") return '<rect x="18" y="51" width="24" height="18" rx="4" fill="'+pa+'"/><rect x="20" y="44" width="3" height="9" fill="'+pa+'"/><rect x="37" y="44" width="3" height="9" fill="'+pa+'"/><circle cx="21.5" cy="54" r="1.7" fill="#ffd54a"/><circle cx="38.5" cy="54" r="1.7" fill="#ffd54a"/>';
    if(kind==="jersey") return '<rect x="15" y="40" width="30" height="5" rx="2" fill="rgba(255,255,255,.35)"/><text x="30" y="62" text-anchor="middle" font-size="13" font-weight="700" font-family="Arial,sans-serif" fill="rgba(255,255,255,.85)">'+(1+n*7%40)+'</text>';
    if(kind==="vest") return '<path d="M15 42 L24 42 L30 56 L36 42 L45 42 L45 66 Q45 70 41 70 L19 70 Q15 70 15 66 Z" fill="'+(F.vest||"#ff8f00")+'"/><rect x="15" y="57" width="30" height="3.4" fill="#e0e0e0"/><rect x="18" y="44" width="3" height="26" fill="#e0e0e0"/><rect x="39" y="44" width="3" height="26" fill="#e0e0e0"/>';
    if(kind==="suit") return '<path d="M26 40 L30 50 L34 40 Z" fill="#fff"/><path d="M29 44 L31 44 L32 60 L30 63 L28 60 Z" fill="'+pa+'"/>';
    return "";
  }
  /* "buff" body for big lifters (FIG.buff or make({buff:true})): tank top, shorts, lifting belt; right hand at 52,66 */
  function svgBuff(look, skin, hair, hat, beard){
    var sh = look[0], pa = look[1], ha = look[2], it = look[3];
    var leg = function(x, c){ return '<g class="leg '+c+'"><rect x="'+x+'" y="64" width="15" height="16" rx="4" fill="'+pa+'"/><rect x="'+(x+1.5)+'" y="77" width="12" height="16" rx="5" fill="'+skin+'"/><rect x="'+(x-3)+'" y="89" width="18" height="8" rx="3.5" fill="#2b2f36"/></g>'; };
    var arm = function(c, x, bx){ return '<g class="arm '+c+'"><circle cx="'+(x+6)+'" cy="44" r="7.5" fill="'+skin+'"/><rect x="'+x+'" y="42" width="12" height="23" rx="6" fill="'+skin+'"/><ellipse cx="'+bx+'" cy="52" rx="7.5" ry="6" fill="'+skin+'"/><path d="M'+(bx-4)+' 54 Q'+bx+' 57 '+(bx+4)+' 54" stroke="rgba(0,0,0,.18)" stroke-width="1.4" fill="none"/><circle cx="'+(x+6)+'" cy="66" r="5.5" fill="'+skin+'"/></g>'; };
    return '<svg viewBox="-12 -20 84 124" aria-hidden="true"><g class="fgb">' + leg(14, "legL") + leg(31, "legR") +
      arm("armL", 2, 6) +
      '<rect x="22" y="33" width="16" height="10" fill="'+skin+'"/>' +
      '<path d="M7 42 Q30 33 53 42 L47 70 L13 70 Z" fill="'+skin+'"/>' +
      '<path d="M15 41 L22 41 Q30 50 38 41 L45 41 L44 70 L16 70 Z" fill="'+sh+'"/>' +
      '<path d="M20 50 Q25 54 30 50 Q35 54 40 50" stroke="rgba(0,0,0,.2)" stroke-width="1.6" fill="none"/>' +
      '<rect x="14" y="62" width="32" height="8" rx="2" fill="#3e2723"/><rect x="26" y="62.5" width="8" height="7" rx="1.5" fill="#ffd54a"/>' +
      '<g class="arm armR"><g class="tool">'+(F.tool || "")+'</g>' + arm("", 46, 54).replace('<g class="arm ">', "").replace(/<\/g>$/, "") + '</g>' +
      '<g class="head"><rect x="14" y="11" width="32" height="28" rx="11" fill="'+skin+'"/>' +
        '<g class="eyes"><ellipse cx="24" cy="25" rx="2.6" ry="3.2" fill="#1d1f24"/><ellipse cx="36" cy="25" rx="2.6" ry="3.2" fill="#1d1f24"/><circle cx="25" cy="23.6" r=".9" fill="#fff"/><circle cx="37" cy="23.6" r=".9" fill="#fff"/></g>' +
        '<path d="M19.5 19 Q23.5 16 27.5 18.5 M32.5 18.5 Q36.5 16 40.5 19" stroke="#1d1f24" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        (beard ? '<path d="M14 26 Q14 42 30 43 Q46 42 46 26 Q44 34 38 34 L22 34 Q16 34 14 26 Z" fill="'+hair+'"/>' : '') +
        '<path d="M21.5 29.5 Q30 29 38.5 29.5 Q37.5 39.5 30 39.5 Q22.5 39.5 21.5 29.5 Z" fill="#5a1a1a" stroke="#1d1f24" stroke-width="1.6" stroke-linejoin="round"/>' +
        '<path d="M22.6 30 Q30 29.6 37.4 30 L37 32.2 Q30 31.8 23 32.2 Z" fill="#fff"/><ellipse cx="30" cy="37" rx="4.5" ry="2.2" fill="#e57373"/>' +
        '<ellipse cx="18.5" cy="29.5" rx="3" ry="2" fill="rgba(230,90,90,.35)"/><ellipse cx="41.5" cy="29.5" rx="3" ry="2" fill="rgba(230,90,90,.35)"/>' +
        hatSvg(hat, ha, hair) + '</g>' +
      '<g class="carry">' + (F.carry ? F.carry(it) : '<rect x="8" y="-17" width="44" height="14" rx="3" fill="'+it+'"/>') + '</g>' +
      '</g></svg>';
  }
  function svg(look, skin, hair, hat, buff, beard){
    if(buff) return svgBuff(look, skin, hair, hat, beard);
    var sh = look[0], pa = look[1], ha = look[2], it = look[3];
    return '<svg viewBox="-12 -20 84 124" aria-hidden="true"><g class="fgb">' +
      '<g class="leg legL"><rect x="19" y="66" width="10" height="27" rx="4" fill="'+pa+'"/><rect x="15" y="89" width="15" height="8" rx="3.5" fill="#2b2f36"/></g>' +
      '<g class="leg legR"><rect x="31" y="66" width="10" height="27" rx="4" fill="'+pa+'"/><rect x="30" y="89" width="15" height="8" rx="3.5" fill="#2b2f36"/></g>' +
      '<g class="arm armL"><rect x="7" y="42" width="9" height="23" rx="4.5" fill="'+sh+'"/><circle cx="11.5" cy="66" r="5" fill="'+skin+'"/></g>' +
      '<rect x="15" y="40" width="30" height="30" rx="8" fill="'+sh+'"/>' + outfitSvg(F.outfit || "plain", sh, pa) +
      '<g class="arm armR"><g class="tool">'+(F.tool || '<rect x="47" y="60" width="3.2" height="17" rx="1.2" fill="#8a5a2b"/><rect x="42" y="74" width="13" height="7" rx="2" fill="#9aa3ad"/>')+'</g><rect x="44" y="42" width="9" height="23" rx="4.5" fill="'+sh+'"/><circle cx="48.5" cy="66" r="5" fill="'+skin+'"/></g>' +
      '<g class="head"><rect x="14" y="11" width="32" height="30" rx="11" fill="'+skin+'"/>' +
        '<g class="eyes"><ellipse cx="24" cy="25" rx="2.6" ry="3.4" fill="#1d1f24"/><ellipse cx="36" cy="25" rx="2.6" ry="3.4" fill="#1d1f24"/><circle cx="25" cy="23.6" r=".9" fill="#fff"/><circle cx="37" cy="23.6" r=".9" fill="#fff"/></g>' +
        '<path d="M23.5 31.5 Q30 37.5 36.5 31.5" stroke="#1d1f24" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
        '<ellipse cx="19" cy="31" rx="3" ry="2" fill="rgba(230,90,90,.3)"/><ellipse cx="41" cy="31" rx="3" ry="2" fill="rgba(230,90,90,.3)"/>' + hatSvg(hat, ha, hair) + '</g>' +
      '<g class="carry">' + (F.carry ? F.carry(it) : '<rect x="8" y="-17" width="44" height="14" rx="3" fill="'+it+'"/>') + '</g>' +
      '</g></svg>';
  }
  function make(opts){
    opts = opts || {};
    var i = opts.look!=null ? opts.look : n;
    var look = LOOKS[i % LOOKS.length], skin = SKIN[(opts.skin!=null ? opts.skin : i*2+1) % SKIN.length], hair = HAIR[i % HAIR.length];
    var hat = opts.hat || HATS[i % HATS.length]; n++;
    var el = document.createElement("div");
    el.className = "fg " + (opts.pose || "idle") + (opts.flip ? " fx" : "");
    el.innerHTML = svg(look, skin, hair, hat, opts.buff!=null ? opts.buff : (typeof F.buff === "function" ? F.buff(i) : F.buff), opts.beard!=null ? opts.beard : (typeof F.beard === "function" ? F.beard(i) : false));
    el._item = look[3];
    if(opts.left!=null) el.style.left = opts.left;
    if(opts.bottom!=null) el.style.bottom = opts.bottom;
    if(opts.parent) opts.parent.appendChild(el);
    return el;
  }
  function pose(el, p, flip){ el.className = "fg " + p + (flip ? " fx" : ""); }
  function say(parent, el, text, ms){
    $$(".fg-say", parent).forEach(function(s){ parent.removeChild(s); });
    var b = document.createElement("div"); b.className = "fg-say"; b.textContent = text;
    b.style.left = (el.offsetLeft + 10) + "px";
    parent.appendChild(b);
    setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, ms || 2600);
  }
  function sparks(parent, x, y){
    if(calm()) return;
    for(var i=0;i<6;i++){ var s = document.createElement("i"); s.className = "fg-spark"; s.style.left = x + "px"; s.style.bottom = y + "px";
      s.style.setProperty("--dx", (Math.random()*40-20) + "px"); s.style.setProperty("--dy", (-Math.random()*30-6) + "px");
      parent.appendChild(s); setTimeout(function(s){ return function(){ if(s.parentNode) s.parentNode.removeChild(s); }; }(s), 600); }
  }

  /* ---------- a job-site lane at the bottom of each slide listed in FIG.lines ---------- */
  var LINES = F.lines || {}, step = F.pileStep || 22, max = F.pileMax || 5;
  var sites = [];
  $$(".slide").forEach(function(sl, idx){
    var t = sl.dataset.title; if(!LINES[t]) return;
    var lane = document.createElement("div"); lane.className = "fg-lane"; lane.setAttribute("aria-hidden", "true");
    $(".slide-inner", sl).appendChild(lane);
    sites.push({slide:sl, lane:lane, lines:LINES[t], mirror:idx % 2 === 1, look:idx});
  });
  function addItem(s, col, instant){
    if(s.count >= max){
      $$(".pile > *", s.lane).forEach(function(b, i){ if(!calm() && b.animate) b.animate([{transform:"none", opacity:1}, {transform:"translate("+((i%2?1:-1)*60)+"px,30px) rotate("+((i%2?1:-1)*70)+"deg)", opacity:0}], {duration:600, delay:i*40, fill:"forwards"}); });
      setTimeout(function(){ s.pile.innerHTML = ""; }, 900); s.count = 0;
      return;
    }
    s.pile.insertAdjacentHTML("beforeend", F.pile ? F.pile(col, s.count) : '<span style="display:block;width:84px;height:20px;border-radius:4px;background:'+col+'"></span>');
    var b = s.pile.lastElementChild; b.style.bottom = (s.count*step) + "px"; s.count++;
    if(!instant && !calm() && b.animate) b.animate([{transform:"translateY(-60px)", opacity:0}, {transform:"translateY(4px)", opacity:1, offset:.7}, {transform:"none", opacity:1}], {duration:450, easing:"ease-out"});
  }
  function build(s){
    var L = s.lane; L.innerHTML = "";
    var W = L.clientWidth || 800, x = s.mirror ? Math.round(W*0.18) : Math.round(W*0.72);
    s.pile = document.createElement("div"); s.pile.className = "pile"; s.pile.style.left = x + "px"; L.appendChild(s.pile); s.count = 0;
    var cols = F.pileColors || ["#d7261e","#1565c0","#f5c000","#2e8b3e","#f07d16"];
    for(var i=0;i<2;i++) addItem(s, cols[(s.look+i)%cols.length], true);
    s.walker = make({look:s.look, parent:L, pose:"idle"});
    s.worker = make({look:s.look+3, parent:L, pose:"work", flip:s.mirror});
    s.worker.style.left = (s.mirror ? x + 96 : x - 74) + "px";
    s.home = s.mirror ? W - 80 : 10;
    s.drop = s.mirror ? x + 150 : x - 140;
    s.walker.style.left = s.home + "px";
    s.watcher = make({look:s.look+1, parent:L, pose:"wave", flip:s.mirror});
    s.watcher.style.left = (s.mirror ? Math.round(W*0.55) : Math.round(W*0.4)) + "px";
  }
  var running = null, timers = [];
  function later(fn, ms){ timers.push(setTimeout(fn, ms)); }
  function stop(){ timers.forEach(clearTimeout); timers = []; if(running && running.walker && running.walker.getAnimations) running.walker.getAnimations().forEach(function(a){ a.cancel(); }); running = null; }
  function cycle(s){
    if(running !== s) return;
    var w = s.walker, from = s.home, to = s.drop, dur = Math.max(1600, Math.abs(to-from)*5);
    pose(w, "walk carry", s.mirror);
    var a = w.animate([{left:from+"px"}, {left:to+"px"}], {duration:dur, easing:"linear", fill:"forwards"});
    a.onfinish = function(){
      if(running !== s) return;
      pose(w, "idle", s.mirror);
      addItem(s, w._item);
      sparks(s.lane, s.pile.offsetLeft + 40, s.count*step);
      if(Math.random() < .6) say(s.lane, Math.random() < .5 ? w : s.watcher, s.lines[Math.floor(Math.random()*s.lines.length)]);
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
    stop();
    var s = sites.filter(function(x){ return x.slide===slide; })[0]; if(!s) return;
    build(s);
    if(calm() || !s.walker.animate){ pose(s.walker, "carry", s.mirror); return; }
    running = s;
    later(function(){ say(s.lane, s.watcher, s.lines[0]); }, 600);
    later(function(){ cycle(s); }, 900);
  }
  document.addEventListener("deck:slide", function(e){ startFor(e.detail.slide); });
  var act = $(".slide.active"); if(act) setTimeout(function(){ startFor(act); }, 100);
  window.addEventListener("resize", function(){ var a = $(".slide.active"); if(a) startFor(a); });

  window.Figures = {
    make: make, pose: pose, say: say, sparks: sparks,
    cheer: function(text){
      if(calm()) return;
      var old = $(".fg-cheer"); if(old) old.parentNode.removeChild(old);
      var box = document.createElement("div"); box.className = "fg-cheer"; box.setAttribute("aria-hidden", "true");
      document.body.appendChild(box);
      make({parent:box, pose:"cheer carry"});
      var b = document.createElement("div"); b.className = "fg-say"; b.textContent = text; box.appendChild(b);
      setTimeout(function(){ if(box.parentNode) box.parentNode.removeChild(box); }, 2900);
    }
  };
})();
