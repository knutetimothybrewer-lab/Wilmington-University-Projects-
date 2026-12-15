/* ===== Certificate download reminders for every Digital Learning Module =====
   Shared by all weekly walkthroughs and the Week 1 fundamentals primer. Include it last (after the page's own script).
   It needs only what every module already has: #cert-dl (download button), #cert-open (unlocked certificate area).
   1. START: a pop-up on every visit that says the module ends with a certificate to download and submit in Canvas.
   2. END: a pop-up the first time the unlocked certificate comes on screen, with its own big download button.
   3. The certificate's own download button is made large and easy to spot (see remind.css).
   4. If the certificate is unlocked but was never downloaded, the browser asks before the tab closes. */
(function(){
  "use strict";
  var dl = document.getElementById("cert-dl"), open = document.getElementById("cert-open");
  if(!dl || !open) return;

  var KEY = "remind:" + location.pathname;
  function getDone(){ try { return localStorage.getItem(KEY) === "1"; } catch(e){ return false; } }
  function setDone(){ try { localStorage.setItem(KEY, "1"); } catch(e){} }

  /* What this week calls its certificate ("certificate", "front page", "license") */
  var noun = (dl.textContent || "").replace(/\(PNG\)/i, "").replace(/[^A-Za-z' ]+/g, " ").replace(/\bdownload\b|\bmy\b/gi, " ").replace(/\s+/g, " ").trim() || "certificate";
  var nounLc = noun.toLowerCase();

  dl.classList.add("rm-dl");
  /* A second, unmissable download bar at the top of the unlocked certificate, so nobody has to scroll to find it */
  var bar = document.createElement("div"); bar.className = "rm-bar";
  bar.innerHTML = '<p><b>Your ' + nounLc + ' is ready.</b> Download it, then <b>submit it in Canvas</b> (upload it to this week\'s assignment).</p>';
  var barBtn = document.createElement("button"); barBtn.type = "button"; barBtn.className = "rm-dl rm-dl2";
  barBtn.innerHTML = "&#11015; Download my " + nounLc + " (PNG)";
  barBtn.addEventListener("click", function(){ dl.click(); });
  bar.appendChild(barBtn); open.insertBefore(bar, open.firstChild);
  /* Count it as downloaded unless the page refused (for example, no name typed yet) */
  dl.addEventListener("click", function(){
    hide();
    setTimeout(function(){ var m = document.getElementById("cert-dl-msg"); if(!(m && /add your name/i.test(m.textContent))) setDone(); }, 60);
  }, true);

  var ICON = '<svg viewBox="0 0 96 96" aria-hidden="true"><rect x="10" y="8" width="62" height="78" rx="6" fill="#fff" stroke="currentColor" stroke-width="5"/>' +
    '<path d="M22 26h38M22 38h38M22 50h24" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="68" cy="68" r="22" fill="#f2b705" stroke="currentColor" stroke-width="5"/>' +
    '<path d="M68 55v22m-9-9 9 9 9-9" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var ov = document.createElement("div");
  ov.className = "rm-ov"; ov.hidden = true;
  ov.innerHTML = '<div class="rm-box" role="dialog" aria-modal="true" aria-labelledby="rm-h" aria-describedby="rm-b">' +
    '<div class="rm-tag" id="rm-tag"></div><div class="rm-ico">' + ICON + '</div>' +
    '<h2 id="rm-h"></h2><div id="rm-b"></div><div class="rm-btns" id="rm-btns"></div></div>';
  document.body.appendChild(ov);
  var box = ov.querySelector(".rm-box"), lastFocus = null;

  function btn(label, cls, fn){
    var b = document.createElement("button"); b.type = "button"; b.className = "rm-btn " + cls; b.innerHTML = label;
    b.addEventListener("click", fn); return b;
  }
  function show(tag, title, body, buttons){
    lastFocus = document.activeElement;
    ov.querySelector("#rm-tag").textContent = tag;
    ov.querySelector("#rm-h").textContent = title;
    ov.querySelector("#rm-b").innerHTML = body;
    var row = ov.querySelector("#rm-btns"); row.innerHTML = "";
    buttons.forEach(function(b){ row.appendChild(b); });
    ov.hidden = false; document.documentElement.classList.add("rm-lock");
    setTimeout(function(){ buttons[0].focus(); }, 30);
  }
  function hide(){
    if(ov.hidden) return;
    ov.hidden = true; document.documentElement.classList.remove("rm-lock");
    if(lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus();
  }

  /* While a pop-up is open, keys stay inside it (arrow keys must not turn the page behind it). */
  window.addEventListener("keydown", function(e){
    if(ov.hidden) return;
    if(e.key === "Tab"){
      var f = box.querySelectorAll("button"); if(!f.length) return;
      var first = f[0], last = f[f.length-1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      e.stopPropagation(); return;
    }
    if(e.key === "Escape"){ e.preventDefault(); e.stopPropagation(); hide(); return; }
    if(e.key === "Enter" || e.key === " "){ e.stopPropagation(); return; }
    e.stopPropagation();
  }, true);

  /* ---------- 1. START ---------- */
  var steps = '<ol class="rm-steps">' +
    '<li><b>Finish every stop.</b> Your ' + nounLc + ' unlocks at the very end.</li>' +
    '<li><b>Download your ' + nounLc + '</b> with the big <span class="rm-pill">&#11015; Download</span> button on the last screen.</li>' +
    '<li><b>Submit it in Canvas.</b> Upload the downloaded file to this week\'s assignment. You must submit it to get credit.</li></ol>' +
    '<p class="rm-small">Your progress saves in this browser, so you can stop and come back. If the download won\'t work, take a screenshot of the ' + nounLc + ' and submit that instead.</p>';
  function startPop(){
    if(open.hidden === false && getDone()) return; /* already finished and downloaded */
    var resume = open.hidden === false;
    show("Before you start", resume ? "Your " + nounLc + " is ready to download" : "Download and submit your " + nounLc + " at the end",
      steps, [resume ? btn("Take me to my " + nounLc, "rm-go", function(){ hide(); goCert(); }) : btn("Got it, let's start", "rm-go", hide)]
        .concat(resume ? [btn("Not now", "rm-later", hide)] : []));
  }

  /* ---------- 2. END ---------- */
  function visible(el){ var r = el.getBoundingClientRect(); return el.offsetParent !== null && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight * 1.5 && getComputedStyle(el).visibility !== "hidden"; }
  function certOnScreen(){ var s = open.closest("section, .slide, .screen") || open; return !open.hidden && visible(s); }
  function goCert(){
    var t = document.querySelector('[data-go="cert"]');
    if(t){ t.click(); }
    else {
      var slides = Array.prototype.slice.call(document.querySelectorAll(".slide")), i = slides.indexOf(open.closest(".slide"));
      if(i >= 0) location.hash = "#s" + (i + 1);
    }
    setTimeout(function(){ dl.scrollIntoView({block: "center", behavior: "smooth"}); }, 350);
  }
  var endShown = false;
  function endPop(){
    endShown = true;
    show("You finished!", "Download your " + nounLc + " and submit it",
      '<p>Don\'t close this page yet. Download your ' + nounLc + ', then <b>submit it in Canvas</b> by uploading it to this week\'s assignment. You must submit it to get credit.</p>' +
      '<p class="rm-small">Need to fix the name first? Choose <b>Check my name first</b>, fix it on the ' + nounLc + ' page, then use the big download button there.</p>',
      [btn("&#11015; Download my " + nounLc + " (PNG)", "rm-go rm-big", function(){ hide(); dl.click(); dl.scrollIntoView({block: "center", behavior: "smooth"}); }),
       btn("Check my name first", "rm-later", function(){ hide(); var n = document.getElementById("cert-fix") || document.getElementById("cert-name"); (n || dl).scrollIntoView({block: "center", behavior: "smooth"}); if(n) n.focus({preventScroll: true}); })]);
  }
  setInterval(function(){
    if(!ov.hidden) return;
    var on = certOnScreen();
    if(on && !endShown && !getDone()) endPop();
    if(!on) endShown = endShown && getDone(); /* leaving and coming back without downloading shows it again */
  }, 600);

  /* ---------- 4. LEAVING WITHOUT DOWNLOADING ---------- */
  window.addEventListener("beforeunload", function(e){
    if(!open.hidden && !getDone()){ e.preventDefault(); e.returnValue = "Download your " + nounLc + " before you leave."; return e.returnValue; }
  });

  if(document.readyState === "complete") setTimeout(startPop, 400);
  else window.addEventListener("load", function(){ setTimeout(startPop, 400); });
})();
