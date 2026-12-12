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

  /* ---------- title showroom ---------- */
  var room = $("#showroom");
  if(room){
    room.innerHTML = '<div class="veh drive-in-l" style="left:2%">' + supercar("#c62828") + '</div><div class="veh drive-in-r" style="right:2%">' + truck("#0d47a1") + '</div>';
    if(F){
      F.make({look:1, parent:room, pose:"wave", left:"41%"});
      F.make({look:2, parent:room, pose:"work", left:"30%", flip:true});
      F.make({look:3, parent:room, pose:"cheer", left:"55%"});
    }
    setTimeout(function(){ $$(".veh", room).forEach(function(v){ v.classList.add("parked"); }); }, calm() ? 0 : 3600);
  }

  /* ---------- 1. same finish line ---------- */
  var track = $("#track"), flag = $("#flag"), note = $("#track-note"), tried = {};
  if(track){
    var car = document.createElement("div"); car.className = "veh parked"; car.style.left = "2%"; car.style.transition = "left 1.6s cubic-bezier(.4,0,.3,1)"; car.style.zIndex = "2";
    car.innerHTML = supercar("#c62828", 150); track.appendChild(car);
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

  /* ---------- certificate: a little car on the card ---------- */
  var cert = $("#cert");
  if(cert){ var cv = document.createElement("div"); cv.setAttribute("aria-hidden", "true"); cv.className = "cert-car"; cv.style.cssText = "position:absolute;left:22px;bottom:34px;opacity:.9"; cv.innerHTML = supercar("#c62828", 110); cert.appendChild(cv); }
})();
