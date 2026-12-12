/* ===== Week 7 interactive stops: Opening Night ===== */
(function(){
  "use strict";
  var D = window.W7, Wk = window.Walk, F = window.Figures;
  var $ = function(s, r){ return (r||document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); };
  var calm = Wk.calm;

  /* ---------- title: curtains open, the cast takes the stage and bows ---------- */
  var stage = $("#theater");
  if(stage && F){
    var cast = [
      F.make({look:0, parent:stage, pose:"idle", left:"26%"}),
      F.make({look:1, parent:stage, pose:"idle", left:"40%"}),
      F.make({look:2, parent:stage, pose:"idle", left:"54%"}),
      F.make({look:3, parent:stage, pose:"idle", left:"68%"})
    ];
    var bows = ["cheer", "wave", "cheer carry", "wave"];
    var lines = ["Opening night!", "Places, everyone!", "Break a leg!", "Bravo!"];
    var k = 0;
    var loop = function(){
      if(!calm()){
        cast.forEach(function(c, i){ F.pose(c, (i + k) % 2 ? bows[i] : "idle", i > 1); });
        F.say(stage, cast[k % 4], lines[k % 4], 1800);
      }
      k++; setTimeout(loop, 2200);
    };
    setTimeout(loop, 2600);
  }

  /* ---------- 1. the first read-through ---------- */
  var gen = $("#gen-draft"), script = $("#script"), notes = {}, need = Object.keys(D.lines).filter(function(k){ return D.lines[k][0]; }).length;
  function showScript(instant){
    script.hidden = false; $("#note-msg").hidden = false;
    $$(".line", script).forEach(function(l, i){ l.style.animationDelay = instant || calm() ? "0s" : (i*0.45) + "s"; });
    gen.textContent = "Draft generated"; gen.disabled = true;
  }
  if(gen){
    gen.addEventListener("click", function(){ showScript(false); });
    $$(".line", script).forEach(function(l){
      l.addEventListener("click", function(){
        var d = D.lines[l.dataset.l];
        l.classList.add(d[0] ? "noted" : "fine");
        if(d[0]) notes[l.dataset.l] = 1; else { l.classList.remove("shake"); void l.offsetWidth; l.classList.add("shake"); }
        var n = Object.keys(notes).length;
        $("#note-msg").innerHTML = '<p style="margin:0">' + d[1] + '</p>';
        $("#note-score").textContent = n + " of " + need + " notes given." + (n===need ? " That's directing: AI drafted, you verified and revised." : "");
        if(n===need) Wk.flag("notes");
      });
    });
    if(Wk.done("draft")){ showScript(true); $$(".line", script).forEach(function(l){ l.classList.add(D.lines[l.dataset.l][0] ? "noted" : "fine"); }); }
  }

  /* ---------- 6. advocacy plan flips ---------- */
  var seen = {};
  $$("#adv .flip").forEach(function(f, i){
    f.addEventListener("click", function(){ seen[i] = 1; if(Object.keys(seen).length===4){ $("#mcq-letter").hidden = false; Wk.flag("adv"); } });
  });
  if(Wk.done("speech")) $("#mcq-letter").hidden = false;

  /* ---------- 9. the critics' reviews come in ---------- */
  function showReviews(){
    var box = $("#reviews"); if(!box || !box.hidden) return;
    box.hidden = false;
    box.innerHTML = D.reviews.map(function(r, i){ return '<div class="review" style="animation-delay:' + (i*0.35) + 's"><div class="stars" aria-label="Five stars">' + r[1] + '</div><b>' + r[0] + '</b><p style="margin:4px 0 0">"' + r[2] + '"</p></div>'; }).join("");
  }
  document.addEventListener("deck:sort", function(e){ if(e.detail.el.id === "sort-rubric" && e.detail.ok === e.detail.all) showReviews(); });
  if(Wk.done("critics")) showReviews();
})();
