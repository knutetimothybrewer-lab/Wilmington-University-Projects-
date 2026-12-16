/* The Wildcat's roar: a real lion's roar (sound/growl.mp3, trimmed from a public-domain recording on Wikimedia Commons; credit in README.md).
   Browsers only allow sound after a click or tap, so it plays when someone clicks the Wildcat.
   Use: <script src=".../canvas-buttons/growl.js"></script>, then wildcatGrowl(). */
(function(){
  var me = document.currentScript, src = new URL("sound/growl.mp3", me ? me.src : location.href).href, a = null;
  window.wildcatGrowl = function(){
    if(!a){ a = new Audio(src); a.volume = .75; }
    try { a.pause(); a.currentTime = 0; } catch(e){}
    var p = a.play(); if(p && p.catch) p.catch(function(){});
  };
})();
