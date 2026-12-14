/* ===== Week 4 interactive stops: The Custom Garage ===== */
(function(){
  "use strict";
  var D = window.W4, Wk = window.Walk, F = window.Figures;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var calm = Wk.calm;

  /* ---------- original vehicles (no real brands) ---------- */
  function wheel(cx, cy, r){
    return '<g class="wheel"><circle cx="'+cx+'" cy="'+cy+'" r="'+r+'" fill="#1b1f23"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.55)+'" fill="#b0bec5"/>' +
      [0,72,144,216,288].map(function(a){ return '<rect x="'+(cx-1.6)+'" y="'+(cy-r*.52)+'" width="3.2" height="'+(r*.5)+'" fill="#546e7a" transform="rotate('+a+' '+cx+' '+cy+')"/>'; }).join("") +
      '<circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.16)+'" fill="#455a64"/></g>';
  }
  function supercar(col, w){
    return '<svg viewBox="0 0 260 96" width="'+(w||250)+'" aria-hidden="true">' +
      '<ellipse cx="130" cy="90" rx="120" ry="5" fill="rgba(0,0,0,.25)"/>' +
      '<path d="M8 70 Q8 56 30 52 L92 40 Q120 22 160 24 Q196 26 226 46 L248 54 Q256 58 254 70 L250 78 L10 78 Z" fill="'+col+'"/>' +
      '<path d="M104 42 Q126 28 158 29 Q182 31 200 44 Z" fill="#cfe8ff" stroke="#1b1f23" stroke-width="2"/>' +
      '<path d="M150 29 L150 44" stroke="#1b1f23" stroke-width="2"/>' +
      '<path d="M20 62 L80 56" stroke="rgba(255,255,255,.55)" stroke-width="4" stroke-linecap="round"/>' +
      '<rect x="236" y="56" width="14" height="6" rx="3" fill="#fff59d"/><rect x="8" y="60" width="10" height="6" rx="3" fill="#ff8a80"/>' +
      '<path d="M2 50 L30 50 L30 44 L6 44 Z" fill="#1b1f23"/>' +
      wheel(64, 76, 17) + wheel(206, 76, 17) + '</svg>';
  }
  function truck(col, w){
    return '<svg viewBox="0 0 260 160" width="'+(w||230)+'" aria-hidden="true">' +
      '<ellipse cx="130" cy="154" rx="122" ry="5" fill="rgba(0,0,0,.25)"/>' +
      '<rect x="40" y="84" width="20" height="40" fill="#455a64"/><rect x="190" y="84" width="20" height="40" fill="#455a64"/>' +
      '<path d="M44 90 l12 -6 l0 12 l-12 6 Z M44 104 l12 -6 l0 12 l-12 6 Z" fill="#ffc107"/><path d="M194 90 l12 -6 l0 12 l-12 6 Z M194 104 l12 -6 l0 12 l-12 6 Z" fill="#ffc107"/>' +
      '<path d="M10 58 L118 58 L124 22 Q126 14 136 14 L196 14 Q206 14 212 24 L236 58 Q252 60 252 72 L252 90 L10 90 Z" fill="'+col+'"/>' +
      '<path d="M134 22 L192 22 Q200 22 204 30 L218 56 L130 56 Z" fill="#cfe8ff" stroke="#1b1f23" stroke-width="2"/><path d="M172 22 L172 56" stroke="#1b1f23" stroke-width="2"/>' +
      '<rect x="146" y="6" width="58" height="8" rx="3" fill="#1b1f23"/>' + [154,168,182,196].map(function(x){ return '<circle cx="'+x+'" cy="10" r="2.6" fill="#fff59d"/>'; }).join("") +
      '<rect x="10" y="58" width="108" height="6" fill="rgba(0,0,0,.25)"/><rect x="240" y="66" width="12" height="8" rx="2" fill="#fff59d"/>' +
      '<rect x="246" y="80" width="10" height="12" rx="2" fill="#90a4ae"/>' +
      wheel(54, 124, 30) + wheel(204, 124, 30) + '</svg>';
  }


  /* ---------- friendly robot helpers (original design): AI assists, the mechanic decides ---------- */
  function robotSVG(o){
    var arm2 = o.tool === "tab"
      ? '<g class="rarm2"><rect x="44" y="42" width="7" height="20" rx="3.5" fill="#e9dcc0" stroke="#2a2140" stroke-width="1.5"/><g class="tab"><rect x="40" y="58" width="22" height="15" rx="3" fill="rgba(63,242,230,.35)" stroke="#3ff2e6" stroke-width="1.5"/><path d="M43 69 L48 64 L52 67 L58 61" stroke="#9ffcf4" stroke-width="1.5" fill="none"/></g></g>'
      : '<g class="rarm"><rect x="44" y="42" width="7" height="20" rx="3.5" fill="#e9dcc0" stroke="#2a2140" stroke-width="1.5"/>' + (o.tool === "lamp" ? '<rect x="43" y="60" width="9" height="13" rx="3" fill="#ffd27a" stroke="#6b4a2a" stroke-width="1.5"/><circle cx="47.5" cy="66" r="9" fill="rgba(255,210,122,.35)"/>' : '<rect x="45" y="60" width="5" height="10" rx="2" fill="#9aa0b4"/>') + '</g>';
    var base = o.wheels
      ? '<rect x="12" y="74" width="36" height="10" rx="4" fill="#c9b994" stroke="#2a2140" stroke-width="1.5"/><g class="whl"><circle cx="18" cy="88" r="7" fill="#1a1626"/><circle cx="18" cy="88" r="3" fill="#ffc107"/></g><g class="whl"><circle cx="42" cy="88" r="7" fill="#1a1626"/><circle cx="42" cy="88" r="3" fill="#ffc107"/></g>'
      : '<rect x="18" y="72" width="9" height="20" rx="3" fill="#e9dcc0" stroke="#2a2140" stroke-width="1.5"/><rect x="33" y="72" width="9" height="20" rx="3" fill="#e9dcc0" stroke="#2a2140" stroke-width="1.5"/><rect x="15" y="89" width="14" height="6" rx="2" fill="#2a2140"/><rect x="31" y="89" width="14" height="6" rx="2" fill="#2a2140"/>';
    return '<svg viewBox="0 0 60 96" aria-hidden="true"><g class="rb">' + base +
      '<rect x="9" y="42" width="7" height="20" rx="3.5" fill="#e9dcc0" stroke="#2a2140" stroke-width="1.5"/>' +
      '<rect x="14" y="40" width="32" height="34" rx="7" fill="#e9dcc0" stroke="#2a2140" stroke-width="2"/><rect x="22" y="48" width="16" height="8" rx="2" fill="#2a2140"/><circle cx="26" cy="52" r="2" fill="#3ff2e6"/><circle cx="33" cy="52" r="2" fill="#ffc107"/>' +
      '<rect x="20" y="64" width="20" height="3" rx="1.5" fill="#c9b994"/><rect x="26" y="34" width="8" height="7" fill="#9aa0b4"/>' +
      '<line x1="30" y1="4" x2="30" y2="10" stroke="#2a2140" stroke-width="2"/><circle class="ant" cx="30" cy="4" r="3.2" fill="#3ff2e6"/>' +
      '<rect x="8" y="9" width="44" height="27" rx="8" fill="#e9dcc0" stroke="#2a2140" stroke-width="2"/><rect x="12" y="13" width="36" height="19" rx="5" fill="#1a1626"/>' +
      '<g class="reyes"><path d="M17 23 Q21 17 25 23" stroke="#ffc861" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M35 23 Q39 17 43 23" stroke="#ffc861" stroke-width="2.6" fill="none" stroke-linecap="round"/></g>' +
      '<path d="M23 26 Q30 31 37 26" stroke="#ffc861" stroke-width="2.4" fill="none" stroke-linecap="round"/>' +
      arm2 + '</g></svg>';
  }
  function robot(parent, o){
    var r = document.createElement("div"); r.className = "robot" + (o.flip ? " fx" : "") + (o.keep ? " keep" : ""); r.setAttribute("aria-hidden", "true");
    r.innerHTML = robotSVG(o); if(o.left) r.style.left = o.left;
    parent.appendChild(r);
    if(o.say && !calm()){ setTimeout(function(){ var b = document.createElement("span"); b.className = "rsay"; b.textContent = o.say; r.appendChild(b); setTimeout(function(){ if(b.parentNode) b.parentNode.removeChild(b); }, 3400); }, o.delay || 2600); }
    return r;
  }
  var ROBOT_LINES = ["Scan done. Your call, boss.", "I found three options. You pick.", "Suggestion ready. Check it against the plan.", "I can draft it. You know the driver.", "Beep! Need a human to sign off."];
  function laneRobot(slide){
    var lane = slide && slide.querySelector(".fg-lane"); if(!lane || lane.querySelector(".robot")) return;
    var W = lane.clientWidth || 800, idx = $$(".slide").indexOf(slide), mirror = idx % 2 === 1;
    var r = robot(lane, {left:(mirror ? Math.round(W*0.68) : Math.round(W*0.28)) + "px", flip:!mirror, wheels:idx % 3 === 0, tool:idx % 2 ? "tab" : "lamp", say:ROBOT_LINES[idx % ROBOT_LINES.length], delay:3200});
  }
  document.addEventListener("deck:slide", function(e){ var s = e.detail.slide; setTimeout(function(){ laneRobot(s); }, 160); });
  window.addEventListener("resize", function(){ setTimeout(function(){ laneRobot($(".slide.active")); }, 200); });
  setTimeout(function(){ laneRobot($(".slide.active")); }, 300);

  /* ---------- the neon night shop behind every slide ---------- */
  (function(){
    var bld = '', cols = ["#ff4fd8", "#3ff2e6", "#b45cff", "#ffb347"];
    [[70,330,70,330],[150,260,60,400],[220,380,80,280],[310,230,55,430],[370,300,90,360],[470,350,60,310]].forEach(function(b, i){
      bld += '<rect x="'+b[0]+'" y="'+b[1]+'" width="'+b[2]+'" height="'+(660-b[1])+'" fill="#120d24"/>';
      for(var y = b[1]+14; y < 640; y += 26) for(var x = b[0]+8; x < b[0]+b[2]-8; x += 16) if((x*7+y*3+i) % 5 < 2) bld += '<rect x="'+x+'" y="'+y+'" width="8" height="12" fill="'+cols[(x+y+i)%4]+'" opacity=".85"/>';
    });
    bld += '<rect x="160" y="300" width="18" height="70" fill="#ff4fd8"/><rect x="380" y="330" width="16" height="56" fill="#3ff2e6"/>';
    bld += '<path d="M60 520 Q300 470 540 530" stroke="#2a1f45" stroke-width="22" fill="none"/><path d="M60 512 Q300 462 540 522" stroke="#ff4fd8" stroke-width="3" fill="none" opacity=".9"/>';
    var tools = ''; for(var t = 0; t < 9; t++){ var tx = 940 + t*30; tools += '<rect x="'+tx+'" y="'+(300 + (t%3)*6)+'" width="6" height="'+(60 + (t%4)*14)+'" rx="3" fill="#9aa0b4"/><circle cx="'+(tx+3)+'" cy="'+(300 + (t%3)*6)+'" r="8" fill="none" stroke="#9aa0b4" stroke-width="5"/>'; }
    var tires = ''; for(var k = 0; k < 4; k++){ tires += '<ellipse cx="660" cy="'+(220 + k*70)+'" rx="56" ry="26" fill="#1a1626" stroke="#2e2840" stroke-width="10"/>'; }
    var svg = '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>'
      + '<linearGradient id="nwall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2238"/><stop offset="1" stop-color="#1a1526"/></linearGradient>'
      + '<linearGradient id="nsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1440"/><stop offset="1" stop-color="#4a1f6e"/></linearGradient>'
      + '<linearGradient id="nfloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2438"/><stop offset="1" stop-color="#14111d"/></linearGradient>'
      + '<linearGradient id="rp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b45cff" stop-opacity=".6"/><stop offset="1" stop-color="#b45cff" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="rt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3ff2e6" stop-opacity=".5"/><stop offset="1" stop-color="#3ff2e6" stop-opacity="0"/></linearGradient>'
      + '<linearGradient id="ra" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb347" stop-opacity=".5"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></linearGradient>'
      + '<pattern id="rainp" width="40" height="60" patternUnits="userSpaceOnUse"><line x1="30" y1="0" x2="24" y2="22" stroke="rgba(200,220,255,.55)" stroke-width="1.6"/><line x1="10" y1="30" x2="4" y2="52" stroke="rgba(200,220,255,.4)" stroke-width="1.2"/></pattern>'
      + '<clipPath id="doorclip"><rect x="60" y="150" width="480" height="510"/></clipPath>'
      + '<filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter></defs>'
      + '<rect width="1600" height="900" fill="url(#nwall)"/>'
      + '<g stroke="rgba(255,255,255,.05)" stroke-width="2">' + [120,240,360,480,600].map(function(y){ return '<line x1="0" x2="1600" y1="'+y+'" y2="'+y+'"/>'; }).join('') + '</g>'
      + '<g clip-path="url(#doorclip)"><rect x="60" y="150" width="480" height="510" fill="url(#nsky)"/>' + bld + '<rect class="rain" x="0" y="90" width="600" height="640" fill="url(#rainp)"/></g>'
      + '<rect x="50" y="60" width="500" height="96" fill="#3b3550"/><g stroke="#2a2540" stroke-width="4">' + [76,96,116,136].map(function(y){ return '<line x1="50" x2="550" y1="'+y+'" y2="'+y+'"/>'; }).join('') + '</g>'
      + '<rect x="40" y="56" width="14" height="610" fill="#3b3550"/><rect x="546" y="56" width="14" height="610" fill="#3b3550"/>'
      + '<rect x="590" y="160" width="150" height="320" fill="#211b30"/>' + tires
      + '<g class="neonstrip"><rect x="590" y="186" width="150" height="5" fill="#b45cff"/><rect x="590" y="256" width="150" height="5" fill="#b45cff"/><rect x="590" y="326" width="150" height="5" fill="#b45cff"/><rect x="590" y="396" width="150" height="5" fill="#b45cff"/>'
      + '<rect x="590" y="180" width="150" height="230" fill="#b45cff" opacity=".12" filter="url(#blur8)"/></g>'
      + '<rect x="910" y="270" width="300" height="170" rx="6" fill="#2a2438"/>' + tools
      + '<rect x="900" y="480" width="330" height="18" fill="#3a3346"/><rect x="930" y="498" width="10" height="160" fill="#3a3346"/><rect x="1190" y="498" width="10" height="160" fill="#3a3346"/>'
      + '<circle cx="1110" cy="110" r="48" fill="none" stroke="#e6b422" stroke-width="16"/><circle cx="1110" cy="110" r="22" fill="none" stroke="#c8372a" stroke-width="10"/><path d="M1110 158 Q1080 300 1130 380" stroke="#1a1626" stroke-width="6" fill="none"/>'
      + '<rect x="1370" y="60" width="44" height="640" fill="#2443b5"/><rect x="1370" y="420" width="44" height="18" fill="#ffc107"/><rect x="1300" y="560" width="300" height="20" fill="#ffc107"/>'
      + '<rect x="1530" y="60" width="44" height="640" fill="#2443b5"/>'
      + '<g class="lampglow"><polygon points="770,40 850,40 880,80 740,80" fill="#3a3346"/><ellipse cx="810" cy="96" rx="130" ry="40" fill="#ffb347" opacity=".35" filter="url(#blur8)"/><rect x="752" y="78" width="116" height="6" fill="#ffe2a8"/></g>'
      + '<g class="lampglow" style="animation-delay:-2.3s"><polygon points="1250,40 1330,40 1360,80 1220,80" fill="#3a3346"/><ellipse cx="1290" cy="96" rx="130" ry="40" fill="#ffb347" opacity=".35" filter="url(#blur8)"/><rect x="1232" y="78" width="116" height="6" fill="#ffe2a8"/></g>'
      + '<rect x="0" y="660" width="1600" height="240" fill="url(#nfloor)"/>'
      + '<g class="reflect"><rect x="70" y="662" width="460" height="200" fill="url(#rp)" filter="url(#blur8)"/><rect x="160" y="662" width="30" height="230" fill="url(#rp)"/><rect x="380" y="662" width="24" height="230" fill="url(#rt)"/><rect x="600" y="662" width="140" height="160" fill="url(#rp)" filter="url(#blur8)"/><rect x="760" y="662" width="110" height="200" fill="url(#ra)" filter="url(#blur8)"/><rect x="1240" y="662" width="110" height="200" fill="url(#ra)" filter="url(#blur8)"/><rect x="1370" y="662" width="44" height="220" fill="#2443b5" opacity=".35" filter="url(#blur8)"/></g>'
      + '<path d="M0 760 L1600 700" stroke="#e6b422" stroke-width="7" opacity=".75"/><path d="M700 900 L1600 790" stroke="#e6b422" stroke-width="7" opacity=".6"/>'
      + '<rect x="1000" y="800" width="420" height="16" fill="#0e0c14"/><g stroke="#2b2438" stroke-width="3">' + [1020,1050,1080,1110,1140,1170,1200,1230,1260,1290,1320,1350,1380,1410].map(function(x){ return '<line x1="'+x+'" x2="'+x+'" y1="800" y2="816"/>'; }).join('') + '</g>'
      + '</svg>';
    var n = document.createElement("div"); n.className = "nightshop"; n.setAttribute("aria-hidden", "true"); n.innerHTML = svg;
    var carWire = '<svg viewBox="0 0 160 70"><path d="M8 50 Q10 38 30 35 L62 26 Q80 14 104 16 Q126 18 142 32 L154 38 Q158 44 156 50 Z" fill="none" stroke="#9ffcf4" stroke-width="1.6"/><circle cx="42" cy="52" r="10" fill="none" stroke="#9ffcf4" stroke-width="1.6"/><circle cx="128" cy="52" r="10" fill="none" stroke="#9ffcf4" stroke-width="1.6"/><path d="M10 66 L40 60 L60 64 L84 56 L110 62 L150 54" fill="none" stroke="#ff4fd8" stroke-width="1.6"/></svg>';
    var gauge = '<svg viewBox="0 0 90 70"><circle cx="45" cy="36" r="26" fill="none" stroke="rgba(159,252,244,.35)" stroke-width="6"/><path d="M45 10 A26 26 0 1 1 20 44" fill="none" stroke="#3ff2e6" stroke-width="6"/><circle cx="45" cy="36" r="9" fill="none" stroke="#9ffcf4" stroke-width="2"/></svg>';
    n.insertAdjacentHTML("beforeend", '<div class="holo" style="left:36%;top:9%;width:200px">ACCESS CHECK<br>' + carWire + '</div><div class="holo" style="left:58%;top:14%;width:104px;animation-delay:-2s">FIT<br>' + gauge + '</div><div class="holo" style="right:3%;top:44%;width:120px;animation-delay:-3.4s">PLAN MATCH<br>' + gauge + '</div>');
    document.body.insertBefore(n, document.body.firstChild);
    // welding sparks at the tool bench
    setInterval(function(){
      if(calm() || document.hidden) return;
      var bx = n.clientWidth * 0.66, by = n.clientHeight * 0.53;
      for(var i = 0; i < 10; i++){
        var s = document.createElement("i"); s.className = "weld"; s.style.left = bx + "px"; s.style.top = by + "px";
        s.style.setProperty("--dx", (Math.random()*80-40) + "px"); s.style.setProperty("--dy", (Math.random()*50-10) + "px");
        n.appendChild(s); setTimeout(function(s){ return function(){ if(s.parentNode) s.parentNode.removeChild(s); }; }(s), 750);
      }
    }, 1300);
  })();

  /* ---------- title showroom ---------- */
  var room = $("#showroom");
  if(room){
    room.innerHTML = '<div class="veh drive-in-l" style="left:2%">' + supercar("#4b2a7a") + '</div><div class="veh drive-in-r" style="right:2%">' + truck("#1f3a8a") + '</div>';
    if(F){
      F.make({look:0, parent:room, pose:"work", left:"27%", flip:true, beard:true});
      robot(room, {left:"35%", flip:true, tool:"lamp"});
      F.make({look:1, parent:room, pose:"wave", left:"45%"});
      robot(room, {left:"54%", wheels:true, tool:"tab", keep:true, say:"Diagnostics ready. You make the call!"});
      F.make({look:3, parent:room, pose:"cheer", left:"62%"});
    }
    setTimeout(function(){ $$(".veh", room).forEach(function(v){ v.classList.add("parked"); }); }, calm() ? 0 : 3600);
  }

  /* ---------- 1. same finish line ---------- */
  var track = $("#track"), flag = $("#flag"), note = $("#track-note"), tried = {};
  if(track){
    var car = document.createElement("div"); car.className = "veh parked"; car.style.left = "2%"; car.style.transition = "left 1.6s cubic-bezier(.4,0,.3,1)"; car.style.zIndex = "2";
    car.innerHTML = supercar("#4b2a7a", 150); track.appendChild(car);
    var driver = F ? F.make({look:4, parent:track, pose:"idle", left:"0px"}) : null;
    if(driver){ driver.style.bottom = "38px"; driver.style.width = "40px"; driver.style.height = "58px"; driver.style.left = "calc(2% + 62px)"; driver.style.transition = "left 1.6s cubic-bezier(.4,0,.3,1)"; driver.style.zIndex = "1"; }
    $("span", flag).textContent = "Finish: the learning goal";
    $$("[data-fix]").forEach(function(b){
      b.addEventListener("click", function(){
        var k = b.dataset.fix;
        $$("[data-fix]").forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
        car.classList.add("parked"); car.style.left = "2%"; if(driver) driver.style.left = "calc(2% + 62px)";
        flag.style.left = k==="mod" ? "45%" : "88%";
        $("span", flag).textContent = k==="mod" ? "New, closer finish" : "Finish: the learning goal";
        setTimeout(function(){
          if(k==="none"){
            car.classList.remove("parked"); car.style.left = "5%"; if(driver) driver.style.left = "calc(5% + 62px)";
            setTimeout(function(){ car.classList.add("parked"); for(var i=0;i<4;i++){ var s = document.createElement("i"); s.className = "smoke"; s.style.left = (car.offsetLeft + 4 + i*8) + "px"; s.style.bottom = (34 + i*4) + "px"; s.style.animationDelay = (i*.15) + "s"; track.appendChild(s); setTimeout(function(s){ return function(){ if(s.parentNode) s.parentNode.removeChild(s); }; }(s), 1600); } if(driver) F.pose(driver, "think"); }, 500);
          } else {
            car.classList.remove("parked");
            var to = k==="mod" ? "calc(45% - 150px)" : "calc(88% - 150px)";
            car.style.left = to; if(driver){ F.pose(driver, "idle"); driver.style.left = "calc(" + to.slice(5, -1) + " + 62px)"; }
            setTimeout(function(){ car.classList.add("parked"); if(driver) F.pose(driver, "cheer"); if(F) F.sparks(track, flag.offsetLeft, 60); }, 1650);
          }
        }, k==="mod" ? 700 : 150);
        note.innerHTML = '<p style="margin:0">' + D.track[k] + '</p>';
        tried[k] = 1;
        if(tried.acc && tried.mod){ $("#mcq-race").hidden = false; Wk.flag("race"); }
      });
    });
    if(Wk.done("race")) $("#mcq-race").hidden = false;
  }

  /* ---------- 5. slide tune-up ---------- */
  var ts = $("#tslide"), on = {};
  function renderTune(){
    var n = Object.keys(on).length;
    ts.classList.toggle("lowc", !on.contrast);
    ts.classList.toggle("small", !on.size); ts.classList.toggle("big", !!on.size);
    var tb = $("#tb");
    if(on.chunk){ var list = on.level ? D.tuneText.bulletsSimple : D.tuneText.bulletsLong; tb.innerHTML = "<ul style='margin:0;padding-left:1.1em'>" + list.map(function(l){ return "<li>" + l + "</li>"; }).join("") + "</ul>"; }
    else tb.textContent = on.level ? D.tuneText.simple : D.tuneText.long;
    $("#ti").innerHTML = on.alt ? '<span style="background:rgba(0,0,0,.55);border-radius:4px;padding:3px 5px;font-size:.95em">alt: "Diagram of the rock cycle: igneous, sedimentary, and metamorphic rock, with arrows between them"</span>' : "image";
    $("#ttag").textContent = on.level ? "Read: grade 6" : "Read: grade 11";
    $("#gauge").style.width = (n/5*100) + "%";
    if(n===5) Wk.flag("tune");
  }
  if(ts){
    $$("[data-tfix]").forEach(function(b){
      b.addEventListener("click", function(){
        var k = b.dataset.tfix;
        if(on[k]) delete on[k]; else on[k] = 1;
        b.setAttribute("aria-pressed", on[k] ? "true" : "false");
        $("#tune-note").innerHTML = '<p style="margin:0">' + (on[k] ? D.tune[k] : "Fix removed. Put it back to fill the gauge.") + (Object.keys(on).length===5 ? " <b>All five fixes in. Gauge full!</b>" : "") + '</p>';
        if(on[k] && F) F.sparks(ts.parentNode, ts.offsetWidth*0.6, 60);
        renderTune();
      });
    });
    if(Wk.done("tune")) $$("[data-tfix]").forEach(function(b){ on[b.dataset.tfix] = 1; b.setAttribute("aria-pressed", "true"); });
    renderTune();
  }

  /* ---------- 6. UDL flips ---------- */
  var flipped = {};
  $$("#udl .flip").forEach(function(f){
    f.addEventListener("click", function(){
      flipped[f.dataset.u] = 1;
      if(Object.keys(flipped).length===3){ $("#mcq-udl").hidden = false; Wk.flag("udl"); }
    });
  });
  if(Wk.done("udl")) $("#mcq-udl").hidden = false;

  /* ---------- 7. inspection bay ---------- */
  var found = {}, need = Object.keys(D.audit).filter(function(k){ return D.audit[k][0]; }).length;
  $$("#bay .hot").forEach(function(h){
    h.addEventListener("click", function(){
      var k = h.dataset.hot, a = D.audit[k];
      if(a[0]){ found[k] = 1; h.classList.add("found"); } else { h.classList.add("fine"); h.classList.remove("shake"); void h.offsetWidth; h.classList.add("shake"); }
      var n = Object.keys(found).length;
      $("#bay-msg").innerHTML = '<p style="margin:0"><b>' + (a[0] ? "Problem found: " : "Not a problem: ") + '</b>' + a[1] + '</p>';
      $("#bay-score").textContent = n + " of " + need + " problems found." + (n===need ? " Inspection complete!" : "");
      if(n===need) Wk.flag("audit");
    });
  });
  if(Wk.done("audit")){ $$("#bay .hot").forEach(function(h){ if(D.audit[h.dataset.hot][0]) h.classList.add("found"); }); $("#bay-score").textContent = "All " + need + " problems found. Inspection complete!"; }

  /* ---------- 9. parts catalog ---------- */
  var installed = {};
  $$(".part").forEach(function(p){
    p.addEventListener("click", function(){
      var k = p.dataset.part, d = D.parts[k];
      installed[k] = 1; p.setAttribute("aria-pressed", "true");
      var box = $("#install"); box.style.animation = "none"; void box.offsetWidth; box.style.animation = "";
      box.innerHTML = '<h3 style="margin:0 0 6px">' + d[0] + ' installed</h3><p style="margin:0 0 4px"><b>What it does:</b> ' + d[1] + '</p><p style="margin:0 0 4px"><b>Who it helps:</b> ' + d[2] + '</p><p style="margin:0"><b>What to check:</b> ' + d[3] + '</p>';
      if(F) F.sparks(box, 40, 20);
      if(Object.keys(installed).length===4){ $("#mcq-at").hidden = false; Wk.flag("at"); }
    });
  });
  if(Wk.done("at")){ $("#mcq-at").hidden = false; $$(".part").forEach(function(p){ p.setAttribute("aria-pressed", "true"); }); }

  /* ---------- 9. training data: fuel mix (illustrative numbers) ---------- */
  var rig = $("#mlrig");
  if(rig){
    var mix = $("#mix"), tank = $("#tank"), outs = $("#outs"), tally = $("#ml-tally"), eng = $("#engine"), tuned = 0, runs = 0, busy = false, tries = {};
    var gear = function(cx, cy, r, n, cls){ var d = ""; for(var i = 0; i < n; i++){ d += '<rect x="'+(cx-r*.16)+'" y="'+(cy-r-r*.28)+'" width="'+(r*.32)+'" height="'+(r*.5)+'" rx="2" transform="rotate('+(i*360/n)+' '+cx+' '+cy+')"/>'; }
      return '<g class="'+cls+'" fill="#9aa0b4">'+d+'<circle cx="'+cx+'" cy="'+cy+'" r="'+r+'"/><circle cx="'+cx+'" cy="'+cy+'" r="'+(r*.38)+'" fill="#1a1626"/></g>'; };
    eng.innerHTML = '<svg viewBox="0 0 200 130"><rect x="10" y="20" width="180" height="96" rx="12" fill="#211b30" stroke="#b45cff" stroke-width="3"/>' +
      gear(70, 68, 26, 9, "g1") + gear(124, 56, 17, 7, "g2") + gear(146, 92, 13, 6, "g1") +
      '<text x="100" y="14" text-anchor="middle" fill="#9ffcf4" font-size="12" font-family="ui-monospace,monospace" font-weight="700">MODEL</text>' +
      '<g class="tunebadge"><rect x="140" y="104" width="56" height="20" rx="10" fill="#3ff2e6"/><text x="168" y="118" text-anchor="middle" font-size="10" font-weight="700" fill="#1a1626">TUNED</text></g></svg>';
    function chips(){
      var p = +mix.value / 100, n = 24, w = Math.round(p * n), h = "";
      for(var i = 0; i < n; i++) h += '<i class="' + (i < w ? "cs" : "ch") + '"></i>';
      tank.innerHTML = h + '<b class="tank-lab">engineer stories</b>';
      $("#mix-val").textContent = mix.value + "%";
    }
    mix.addEventListener("input", chips); chips();
    $$("[data-tuneopt]").forEach(function(b){ b.addEventListener("click", function(){
      tuned = +b.dataset.tuneopt; $$("[data-tuneopt]").forEach(function(x){ x.setAttribute("aria-pressed", x===b ? "true" : "false"); });
      rig.classList.toggle("tuned", !!tuned);
    }); });
    function outShare(p){ var k = 2, a = Math.pow(p, k), q = a / (a + Math.pow(1-p, k)); if(p===0||p===1) q = p; return tuned ? .5 + (q - .5) * .35 : q; }
    function shuffle(arr, seed){ for(var i = arr.length - 1; i > 0; i--){ seed = (seed * 9301 + 49297) % 233280; var j = Math.floor(seed / 233280 * (i+1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
    var tryDone = function(k){ tries[k] = 1; var li = $('[data-try="'+k+'"]'); if(li) li.classList.add("ok"); };
    $("#ml-run").addEventListener("click", function(){
      if(busy) return; busy = true; runs++;
      var p = +mix.value / 100, q = outShare(p), n = Math.round(q * 10), order = [], i;
      for(i = 0; i < 10; i++) order.push(i < n ? "she" : "he");
      order = shuffle(order, runs * 37 + +mix.value);
      outs.innerHTML = ""; tally.textContent = "Running…";
      rig.classList.add("running");
      if(!calm()){ for(i = 0; i < 8; i++){ var c = document.createElement("i"); c.className = "flow " + (Math.random() < p ? "cs" : "ch"); c.style.animationDelay = (i * .12) + "s"; rig.appendChild(c); setTimeout(function(c){ return function(){ if(c.parentNode) c.parentNode.removeChild(c); }; }(c), 1600); } }
      var step = calm() ? 0 : 120;
      order.forEach(function(g, j){ setTimeout(function(){
        var d = document.createElement("span"); d.className = "story " + (g === "she" ? "cs" : "ch"); d.textContent = "Story " + (j+1) + ": the engineer… " + g; outs.appendChild(d);
      }, (calm() ? 0 : 900) + j * step); });
      setTimeout(function(){
        rig.classList.remove("running"); busy = false;
        tally.innerHTML = "<b>In:</b> " + mix.value + "% of engineer stories were about women.<br><b>Out:</b> " + n + " of 10 stories (" + n*10 + "%)" + (tuned ? ", after adjusting." : ".");
        var msg;
        if(p <= .3 && !tuned){ tryDone("low"); msg = "The skew got <b>bigger</b> on the way out. Models lean toward the most common pattern, so a group that's rare in the data can nearly disappear from the answers."; }
        else if(p >= .4 && p <= .6 && !tuned){ tryDone("bal"); msg = "Balanced fuel, balanced output. Who shows up in the training data shapes who shows up in the answers."; }
        else if(tuned){ tryDone("tune"); msg = "Companies adjust models after training (fine-tuning) to soften patterns like this. It helps, but it's never perfect, and it can overcorrect. You still inspect every answer."; }
        else msg = "Compare the in and out numbers. The output leans even further toward whichever group the data leans toward.";
        $("#ml-note").innerHTML = '<p style="margin:0">' + msg + '</p>';
        if(tries.low && tries.bal && tries.tune){ $("#mcq-data").hidden = false; Wk.flag("data"); }
      }, (calm() ? 0 : 900) + 10 * step + 150);
    });
    if(Wk.done("data")){ $("#mcq-data").hidden = false; ["low","bal","tune"].forEach(tryDone); }
  }

  /* ---------- 10. same prompt, three engines ---------- */
  var engs = $("#engines");
  if(engs && D.cmp){
    var hit = {}, total = 0, misses = 0, cur = -1;
    D.cmp.forEach(function(c){ c.out.forEach(function(o){ o.forEach(function(x){ if(x[1]) total++; }); }); });
    D.models.forEach(function(m, i){
      var e = document.createElement("div"); e.className = "eng";
      e.innerHTML = '<div class="eng-h"><span class="eng-bot"></span><span><b>' + m[0] + '</b><small>"' + m[1] + '"</small></span></div><div class="eng-out" data-model="' + i + '"><p class="eng-wait">Waiting for a prompt…</p></div>';
      engs.appendChild(e);
      robot($(".eng-bot", e), {flip: i === 2, tool: i === 1 ? "tab" : "lamp", wheels: i === 1});
    });
    var tb = $("#cmp-table tbody");
    D.models.forEach(function(m, i){ tb.insertAdjacentHTML("beforeend", '<tr><th scope="row">' + m[0] + '</th><td data-cell="0-' + i + '">·</td><td data-cell="1-' + i + '">·</td><td data-cell="2-' + i + '">·</td></tr>'); });
    function cell(pi, mi){
      var tags = [], c = D.cmp[pi].out[mi], all = 1;
      D.cmp[pi].out.forEach(function(o, m2){ o.forEach(function(x, si){ if(x[1] && !hit[pi+"-"+m2+"-"+si]) all = 0; }); });
      c.forEach(function(x, si){ if(x[1] && hit[pi+"-"+mi+"-"+si]) tags.push(x[2]); });
      var td = $('[data-cell="' + pi + "-" + mi + '"]');
      td.textContent = tags.length ? tags.join(", ") : (all ? "Looks fair" : "·");
      td.className = tags.length ? "bad" : (all ? "fair" : "");
    }
    function score(){
      var n = Object.keys(hit).length;
      var per = D.cmp.map(function(c, pi){ var f = 0, t = 0; c.out.forEach(function(o, mi){ o.forEach(function(x, si){ if(x[1]){ t++; if(hit[pi+"-"+mi+"-"+si]) f++; } }); }); return "Prompt " + (pi+1) + ": " + f + " of " + t; });
      $("#cmp-score").textContent = n + " of " + total + " problems found (" + per.join(" · ") + ")." + (n === total ? " Inspection complete!" : "");
      if(n === total){ $("#cmp-mcqs").hidden = false; Wk.flag("compare"); }
    }
    function show(pi){
      cur = pi; $("#cmp-text").innerHTML = '<b>Prompt ' + (pi+1) + ':</b> "' + D.cmp[pi].prompt + '"';
      $$("[data-prompt]").forEach(function(b){ b.setAttribute("aria-pressed", +b.dataset.prompt === pi ? "true" : "false"); });
      $$(".eng-out", engs).forEach(function(box, mi){
        box.innerHTML = "";
        D.cmp[pi].out[mi].forEach(function(x, si){
          var key = pi + "-" + mi + "-" + si, b = document.createElement("button");
          b.type = "button"; b.className = "sent" + (hit[key] ? " found" : ""); b.textContent = x[0];
          if(!calm()){ b.style.animationDelay = (mi * .35 + si * .25) + "s"; b.classList.add("typein"); }
          b.addEventListener("click", function(){
            var msg;
            if(x[1]){ hit[key] = 1; b.classList.add("found"); misses = 0; msg = '<b>Problem found (' + x[2] + '):</b> ' + x[3]; }
            else { misses++; b.classList.add("fine"); msg = '<b>Looks fair:</b> ' + x[3] + (misses >= 3 ? ' <i>Hint: look for who is described by what they can\'t do, who gets a fixed role, who is left out, and whether the math is right.</i>' : ''); }
            $("#cmp-msg").innerHTML = '<p style="margin:0">' + msg + '</p>';
            D.models.forEach(function(m, m2){ cell(pi, m2); }); score();
          });
          box.appendChild(b);
        });
      });
    }
    $$("[data-prompt]").forEach(function(b){ b.addEventListener("click", function(){ show(+b.dataset.prompt); }); });
    if(Wk.done("compare")){
      D.cmp.forEach(function(c, pi){ c.out.forEach(function(o, mi){ o.forEach(function(x, si){ if(x[1]) hit[pi+"-"+mi+"-"+si] = 1; }); cell(pi, mi); }); });
      score();
    }
  }

  /* ---------- certificate: a little car on the card ---------- */
  var cert = $("#cert");
  if(cert){ var cv = document.createElement("div"); cv.setAttribute("aria-hidden", "true"); cv.className = "cert-car"; cv.style.cssText = "position:absolute;left:22px;bottom:34px;opacity:.9"; cv.innerHTML = supercar("#c62828", 110); cert.appendChild(cv); }
})();
