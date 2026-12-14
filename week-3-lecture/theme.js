/* WEEK 3 LECTURE: script-driven builds */
(function () {
  "use strict";
  var X = window.LKX;
  /* 7. answer key: errors light up one per click */
  X.onStep("s-key", function (st) {
    var n = 0;
    document.querySelectorAll("#s-key tr.err").forEach(function (r) { var on = st >= +r.dataset.e; r.classList.toggle("hot", on); if (on) n++; });
    document.getElementById("keyn").textContent = n;
  });
})();
