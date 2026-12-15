/* WEEK 6 LECTURE: script-driven builds */
(function () {
  "use strict";
  window.LKX.onStep("s-ver", function (st) {
    document.querySelectorAll("#s-ver .cl.bad").forEach(function (c) { c.classList.toggle("on", st >= +c.dataset.s); });
  });
})();
