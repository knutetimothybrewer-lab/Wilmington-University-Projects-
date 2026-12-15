/* =========================================================
   GAME PLAN KIT · scenery for the Week 2 football theme (module and micro-lecture)
   All original SVG art drawn in code. No photos, no real team or league marks.

   GP.stadium(opts)        -> <svg> string: night stadium looking downfield (1600 x 900, covers its box)
   GP.turf(w, h, opts)     -> <svg> inner markup for a top-down piece of field (yard lines, hashes)
   GP.playSvg(spec)        -> <svg> string of a top-down play diagram (X's, O's, routes)
   GP.runPlay(svgEl, opts) -> animates the routes of a play diagram
   GP.ballSvg(size)        -> a football
   ========================================================= */
(function(){
"use strict";
var GP = window.GP = window.GP || {};
function n(v){ return Math.round(v*10)/10; }
function rng(seed){ var s = seed || 7; return function(){ s = (s*16807) % 2147483647; return (s-1)/2147483646; }; }

GP.ballSvg = function(size){
  size = size || 60;
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-32 -20 64 40" width="'+size+'" height="'+n(size*.625)+'" aria-hidden="true">' +
    '<ellipse cx="0" cy="0" rx="29" ry="17" fill="#8a4b1d" stroke="#1d1a16" stroke-width="3"/>' +
    '<path d="M-19 -12 Q-14 0 -19 12 M19 -12 Q14 0 19 12" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>' +
    '<path d="M-10 -3 H10 M-7 -7 V1 M-2.5 -7 V1 M2.5 -7 V1 M7 -7 V1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>';
};

/* ---------- a small football player seen from behind or in front (for the stadium) ---------- */
function player(x, y, s, jersey, helmet, num, pants){
  var o = '<g transform="translate('+n(x)+' '+n(y)+') scale('+n(s)+')">';
  o += '<ellipse cx="0" cy="2" rx="15" ry="4" fill="#000" opacity=".28"/>';
  o += '<path d="M-7 -22 L-9 -2 M7 -22 L9 -2" stroke="'+(pants||"#f2ead6")+'" stroke-width="8" stroke-linecap="round"/>';
  o += '<path d="M-9 -2 h-3 M9 -2 h3" stroke="#1d1a16" stroke-width="5" stroke-linecap="round"/>';
  o += '<path d="M-17 -48 Q0 -56 17 -48 L14 -22 Q0 -18 -14 -22 Z" fill="'+jersey+'" stroke="#0c1410" stroke-width="2"/>';
  o += '<path d="M-17 -47 L-22 -32 M17 -47 L22 -32" stroke="'+jersey+'" stroke-width="7" stroke-linecap="round"/>';
  if(num) o += '<text x="0" y="-29" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" fill="#fff">'+num+'</text>';
  o += '<circle cx="0" cy="-60" r="10.5" fill="'+helmet+'" stroke="#0c1410" stroke-width="2"/>';
  o += '<path d="M0 -70 V-50" stroke="#0e6b34" stroke-width="2.5"/>';
  return o + '</g>';
}

/* ---------- the stadium ----------
   opts: { board:[home, homeScore, away, awayScore, clock, quarter], ribbon:"text", players:true, id:"st" } */
GP.stadium = function(opts){
  opts = opts || {};
  var id = opts.id || "st", R = rng(opts.seed || 11);
  var W = 1600, H = 900, yH = 440, K = 4600, F = 1115, ZG = 70.8;
  function py(z){ return yH + K/z; }
  function px(yd, z){ return 800 + yd*F/z; }
  var o = '<svg class="gp-stadium" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' +
    '<linearGradient id="'+id+'-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020d0a"/><stop offset=".55" stop-color="#062a1c"/><stop offset="1" stop-color="#0f5a36"/></linearGradient>' +
    '<radialGradient id="'+id+'-glow"><stop offset="0" stop-color="#fffbe0" stop-opacity=".95"/><stop offset=".18" stop-color="#fff3b0" stop-opacity=".5"/><stop offset="1" stop-color="#fff3b0" stop-opacity="0"/></radialGradient>' +
    '<linearGradient id="'+id+'-turf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f8a45"/><stop offset="1" stop-color="#0d5a2a"/></linearGradient>' +
    '<linearGradient id="'+id+'-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8cf" stop-opacity=".2"/><stop offset="1" stop-color="#fff8cf" stop-opacity="0"/></linearGradient>' +
    '<pattern id="'+id+'-crowd" width="34" height="22" patternUnits="userSpaceOnUse"><rect width="34" height="22" fill="#0c2a1c"/>' +
      '<circle cx="5" cy="6" r="3.6" fill="#f2b705"/><circle cx="16" cy="5" r="3.6" fill="#e9efe9"/><circle cx="27" cy="6.5" r="3.6" fill="#17964a"/>' +
      '<circle cx="10.5" cy="16.5" r="3.6" fill="#17964a"/><circle cx="22" cy="17" r="3.6" fill="#f6d04a"/><circle cx="33" cy="16" r="3.6" fill="#c9d6cc"/><circle cx="-1" cy="16" r="3.6" fill="#c9d6cc"/>' +
      '<rect x="2" y="9" width="6" height="5" rx="2" fill="#0e6b34"/><rect x="13" y="8" width="6" height="5" rx="2" fill="#d9a514"/><rect x="24" y="9.5" width="6" height="5" rx="2" fill="#f4f1e4"/></pattern>' +
    '<pattern id="'+id+'-crowd2" width="26" height="17" patternUnits="userSpaceOnUse"><rect width="26" height="17" fill="#08200f"/>' +
      '<circle cx="4" cy="5" r="2.8" fill="#caa21a"/><circle cx="13" cy="4" r="2.8" fill="#b9c4bc"/><circle cx="22" cy="5" r="2.8" fill="#127a3b"/><circle cx="8.5" cy="13" r="2.8" fill="#127a3b"/><circle cx="18" cy="13" r="2.8" fill="#d8b638"/></pattern>' +
    '</defs>';
  o += '<rect width="'+W+'" height="'+H+'" fill="url(#'+id+'-sky)"/>';
  /* stars */
  for(var i=0;i<46;i++){ o += '<circle cx="'+n(R()*W)+'" cy="'+n(R()*230)+'" r="'+n(.6+R()*1.3)+'" fill="#fff" opacity="'+n(.25+R()*.5)+'"/>'; }
  /* light towers (behind the stands) */
  [[150,60],[470,26],[1130,26],[1450,60]].forEach(function(t, k){
    var x = t[0], y = t[1];
    var tx = x + (800-x)*.62;
    o += '<path d="M'+(x-70)+' '+(y+34)+' L'+(x+70)+' '+(y+34)+' L'+n(tx+330)+' 900 L'+n(tx-330)+' 900 Z" fill="url(#'+id+'-beam)" class="gp-beam" style="animation-delay:'+(k*-1.7)+'s"/>';
    o += '<rect x="'+(x-5)+'" y="'+(y+30)+'" width="10" height="330" fill="#1a2a22"/><path d="M'+(x-5)+' '+(y+120)+' l-26 240 M'+(x+5)+' '+(y+120)+' l26 240" stroke="#1a2a22" stroke-width="5"/>';
    o += '<rect x="'+(x-74)+'" y="'+(y-22)+'" width="148" height="62" rx="6" fill="#1b2620" stroke="#0a120e" stroke-width="3"/>';
    for(var r=0;r<3;r++) for(var c=0;c<7;c++) o += '<circle cx="'+(x-60+c*20)+'" cy="'+(y-8+r*17)+'" r="6.6" fill="#fffbe0" class="gp-lamp" style="animation-delay:'+n(-R()*5)+'s"/>';
    o += '<circle cx="'+x+'" cy="'+(y+9)+'" r="230" fill="url(#'+id+'-glow)" class="gp-glow" style="animation-delay:'+(k*-1.1)+'s"/>';
  });
  /* upper deck and far stands (a bowl behind the end zone) */
  o += '<path d="M-20 250 Q800 150 1620 250 L1620 330 Q800 236 -20 330 Z" fill="url(#'+id+'-crowd2)"/>';
  o += '<path d="M-20 250 Q800 150 1620 250" fill="none" stroke="#0a120e" stroke-width="10"/>';
  o += '<path id="'+id+'-rib" d="M-20 334 Q800 240 1620 334 L1620 362 Q800 268 -20 362 Z" fill="#0b3d22" stroke="#f2b705" stroke-width="2.5"/>';
  o += '<path id="'+id+'-ribp" d="M40 352 Q800 262 1560 352" fill="none"/>';
  o += '<text font-family="Anton,Impact,sans-serif" font-size="19" letter-spacing="5" fill="#ffd84f"><textPath href="#'+id+'-ribp" startOffset="50%" text-anchor="middle">'+(opts.ribbon || "WILMINGTON WILDCATS  ★  AI LITERACY FOR EDUCATORS  ★  WEEK 2  ★  THE GAME PLAN  ★  WILMINGTON WILDCATS")+'</textPath></text>';
  o += '<path d="M-20 362 Q800 268 1620 362 L1620 480 L-20 480 Z" fill="url(#'+id+'-crowd)"/>';
  /* aisles */
  for(var a=0;a<9;a++){ var ax = 80 + a*180; o += '<path d="M'+ax+' '+n(360 - 92*(1-Math.pow((ax-800)/820,2)) + 8)+' L'+n(800+(ax-800)*1.06)+' 480" stroke="#081a11" stroke-width="7" opacity=".85"/>'; }
  /* side stands */
  o += '<path d="M-20 330 L330 430 L250 520 L-20 620 Z" fill="url(#'+id+'-crowd)"/><path d="M-20 330 L330 430 L250 520 L-20 620 Z" fill="#03140c" opacity=".35"/>';
  o += '<path d="M1620 330 L1270 430 L1350 520 L1620 620 Z" fill="url(#'+id+'-crowd)"/><path d="M1620 330 L1270 430 L1350 520 L1620 620 Z" fill="#03140c" opacity=".35"/>';
  /* camera flashes in the crowd */
  for(var f=0;f<26;f++){ var fx = R()*W, fy = 290 + R()*170; o += '<circle class="gp-flash" cx="'+n(fx)+'" cy="'+n(fy)+'" r="'+n(2.2+R()*2.4)+'" fill="#fff" style="animation-delay:'+n(-R()*7)+'s;animation-duration:'+n(3.4+R()*4)+'s"/>'; }
  /* pennant flags on the rim */
  for(var g=0;g<10;g++){ var gx = 60 + g*164, gy = 250 - 96*(1-Math.pow((gx-800)/820,2));
    o += '<g transform="translate('+n(gx)+' '+n(gy)+')"><rect x="-1.5" y="-44" width="3" height="46" fill="#cfd8d2"/><path class="gp-pennant" style="animation-delay:'+n(-g*.37)+'s" d="M1 -44 L34 -36 L1 -27 Z" fill="'+(g%2?"#f2b705":"#17964a")+'" stroke="#0a120e" stroke-width="1.5"/></g>'; }
  /* scoreboard */
  var b = opts.board === false ? null : opts.board || ["GAME PLAN", "28", "GUESSWORK", "3", "2:00", "4TH"];
  if(b) o += '<g transform="translate('+(opts.boardX || 800)+' '+(opts.boardY || 60)+')">' +
    '<rect x="-270" y="-30" width="540" height="186" rx="12" fill="#0a1a12" stroke="#f2b705" stroke-width="5"/>' +
    '<rect x="-256" y="-18" width="512" height="34" rx="6" fill="#0e6b34"/><text x="0" y="8" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="25" letter-spacing="5" fill="#fff">WILDCAT STADIUM</text>' +
    '<text x="-140" y="48" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="22" letter-spacing="2" fill="#ffd84f">'+b[0]+'</text>' +
    '<text x="140" y="48" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="22" letter-spacing="2" fill="#c9d6cc">'+b[2]+'</text>' +
    '<rect x="-196" y="58" width="112" height="82" rx="6" fill="#020806"/><rect x="84" y="58" width="112" height="82" rx="6" fill="#020806"/>' +
    '<text x="-140" y="124" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="68" fill="#ffd400" class="gp-led">'+b[1]+'</text>' +
    '<text x="140" y="124" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="68" fill="#ff6b57" class="gp-led">'+b[3]+'</text>' +
    '<rect x="-56" y="58" width="112" height="46" rx="6" fill="#020806"/><text x="0" y="93" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="34" fill="#8ff0b0">'+b[4]+'</text>' +
    '<text x="0" y="132" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="20" letter-spacing="3" fill="#fff">'+b[5]+' QTR</text></g>';
  /* back wall of the end zone */
  o += '<rect x="-20" y="470" width="1640" height="22" fill="#0a3a20"/><rect x="-20" y="470" width="1640" height="5" fill="#f2b705"/>';
  /* field: mowing stripes every 5 yards, looking toward the goal line */
  o += '<path d="M-20 486 H1620 V900 H-20 Z" fill="url(#'+id+'-turf)"/>';
  var zEnd = ZG + 10;
  /* end zone */
  o += '<path d="M'+n(px(-26.7,zEnd))+' '+n(py(zEnd))+' L'+n(px(26.7,zEnd))+' '+n(py(zEnd))+' L'+n(px(26.7,ZG))+' '+n(py(ZG))+' L'+n(px(-26.7,ZG))+' '+n(py(ZG))+' Z" fill="#0b5a2b"/>';
  o += '<text x="800" y="'+n(py(ZG+4.4))+'" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" letter-spacing="14" fill="#f2b705" transform="translate(800 0) scale(1.6 1) translate(-800 0)">WILDCATS</text>';
  for(var d=0; d<13; d++){
    var z1 = ZG - d*5, z2 = Math.max(9.2, ZG - (d+1)*5);
    if(z1 <= 9.2) break;
    if(d%2===0) o += '<path d="M'+n(px(-40,z1))+' '+n(py(z1))+' L'+n(px(40,z1))+' '+n(py(z1))+' L'+n(px(40,z2))+' '+n(py(z2))+' L'+n(px(-40,z2))+' '+n(py(z2))+' Z" fill="#fff" opacity=".055"/>';
  }
  /* sidelines */
  o += '<path d="M'+n(px(-26.7,zEnd))+' '+n(py(zEnd))+' L'+n(px(-26.7,9.2))+' '+n(py(9.2))+' M'+n(px(26.7,zEnd))+' '+n(py(zEnd))+' L'+n(px(26.7,9.2))+' '+n(py(9.2))+'" stroke="#fff" stroke-width="5" opacity=".9"/>';
  o += '<path d="M'+n(px(-26.7,zEnd))+' '+n(py(zEnd))+' H'+n(px(26.7,zEnd))+'" stroke="#fff" stroke-width="2.5" opacity=".9"/>';
  /* yard lines, hashes, numbers */
  var nums = ["G","10","20","30","40","50"];
  for(var yd=0; yd<=60; yd++){
    var z = ZG - yd; if(z < 9.6) break;
    var y = py(z), sw = Math.max(1.2, 46/z);
    if(yd%5===0){
      o += '<path d="M'+n(px(-26.7,z))+' '+n(y)+' H'+n(px(26.7,z))+'" stroke="#fff" stroke-width="'+n(yd===0?sw*2.2:sw)+'" opacity=".92"/>';
      if(yd%10===0 && yd>0 && z>13){
        var fs = 300/z*4.2;
        [-1,1].forEach(function(sd){ o += '<text x="'+n(px(sd*17,z))+'" y="'+n(y - fs*.12)+'" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="'+n(fs)+'" fill="#fff" opacity=".9" transform="translate('+n(px(sd*17,z))+' '+n(y)+') scale(1.5 .5) translate('+n(-px(sd*17,z))+' '+n(-y)+')">'+nums[yd/10]+'</text>'; });
      }
    } else if(z < 52){
      var hl = 0.7;
      [-26.2,-6.2,6.2,26.2].forEach(function(hx){ o += '<path d="M'+n(px(hx-hl/2,z))+' '+n(y)+' H'+n(px(hx+hl/2,z))+'" stroke="#fff" stroke-width="'+n(sw*.8)+'" opacity=".85"/>'; });
    }
  }
  /* goalpost at the back of the end zone */
  var gy0 = py(zEnd), gs = F/zEnd;
  o += '<g stroke="#ffd400" stroke-linecap="round" fill="none"><path d="M800 '+n(gy0)+' V'+n(gy0-3.3*gs)+'" stroke-width="7"/><path d="M'+n(800-3.1*gs)+' '+n(gy0-3.3*gs)+' H'+n(800+3.1*gs)+'" stroke-width="6"/>' +
    '<path d="M'+n(800-3.1*gs)+' '+n(gy0-3.3*gs)+' V'+n(gy0-11*gs)+' M'+n(800+3.1*gs)+' '+n(gy0-3.3*gs)+' V'+n(gy0-11*gs)+'" stroke-width="5"/></g>';
  o += '<path d="M'+n(800-3.1*gs)+' '+n(gy0-11*gs)+' l10 4 l-10 4 Z M'+n(800+3.1*gs)+' '+n(gy0-11*gs)+' l10 4 l-10 4 Z" fill="#ff6b57" class="gp-pennant"/>';
  /* the teams: offense in green and gold (backs to us) at the 30, defense in white beyond */
  if(opts.players !== false){
    var zo = 41, zd = 44.5, so = F/zo/17.5, sd2 = F/zd/17.5;
    [-9,-4.6,0,4.6,9,-16,16].forEach(function(xx, k2){ o += player(px(xx,zd), py(zd), sd2, "#eef1ec", "#c9d0cb", "", "#9aa5a0"); });
    [-13,13,-5.5,5.5].forEach(function(xx){ o += player(px(xx,zd+6), py(zd+6), F/(zd+6)/17.5, "#eef1ec", "#c9d0cb", "", "#9aa5a0"); });
    [[-8,0,"71"],[-4,0,"64"],[0,0,"55"],[4,0,"66"],[8,0,"78"],[-19,.6,"81"],[19,.6,"88"],[12.5,.2,"85"]].forEach(function(p){ o += player(px(p[0],zo-p[1]), py(zo-p[1]), F/(zo-p[1])/17.5, "#0e6b34", "#f2b705", p[2]); });
    o += player(px(0,zo-4.2), py(zo-4.2), F/(zo-4.2)/17.5, "#0e6b34", "#f2b705", "12");
    o += player(px(-3.2,zo-6.4), py(zo-6.4), F/(zo-6.4)/17.5, "#0e6b34", "#f2b705", "24");
  }
  /* soft vignette */
  o += '<rect width="'+W+'" height="'+H+'" fill="url(#'+id+'-vig)"/>';
  o += '</svg>';
  return o.replace('</defs>', '<radialGradient id="'+id+'-vig" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs>');
};

/* ---------- top-down field for play diagrams ----------
   spec: { w, h, chalk:true (chalkboard instead of turf), players:[[x,y,"o"|"x"|"q", label]], routes:[{d, cls, dash}], labels:[[x,y,text,cls]] } */
GP.turf = function(w, h, chalk){
  var o = '';
  if(chalk){
    o += '<rect width="'+w+'" height="'+h+'" rx="10" fill="#17402b"/><rect x="3" y="3" width="'+(w-6)+'" height="'+(h-6)+'" rx="8" fill="none" stroke="#c9a15a" stroke-width="6"/>';
    o += '<g stroke="#e9f2ea" opacity=".2" stroke-width="1.5">'; for(var y=h*.2; y<h; y+=h*.2) o += '<path d="M10 '+n(y)+' H'+(w-10)+'"/>'; o += '</g>';
  } else {
    o += '<rect width="'+w+'" height="'+h+'" rx="10" fill="#178443"/>';
    for(var k=0; k<5; k++) if(k%2===0) o += '<rect x="0" y="'+n(k*h/5)+'" width="'+w+'" height="'+n(h/5)+'" fill="#fff" opacity=".07"/>';
    o += '<g stroke="#fff" opacity=".8" stroke-width="2">'; for(var y2=h/5; y2<h-1; y2+=h/5) o += '<path d="M0 '+n(y2)+' H'+w+'"/>'; o += '</g>';
    o += '<g stroke="#fff" opacity=".7" stroke-width="1.5">'; for(var y3=h/25; y3<h; y3+=h/25){ o += '<path d="M'+n(w*.36)+' '+n(y3)+' h8 M'+n(w*.64-8)+' '+n(y3)+' h8"/>'; } o += '</g>';
    o += '<rect x="1.5" y="1.5" width="'+(w-3)+'" height="'+(h-3)+'" rx="9" fill="none" stroke="#fff" stroke-width="3"/>';
  }
  return o;
};
GP.playSvg = function(spec){
  var w = spec.w || 400, h = spec.h || 260, ink = spec.chalk ? "#f4f7f2" : "#fff";
  var o = '<svg class="gp-play'+(spec.chalk?' chalk':'')+'" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" '+(spec.label?'role="img" aria-label="'+spec.label+'"':'aria-hidden="true"')+'><defs>' +
    '<marker id="'+(spec.id||"pl")+'-ah" viewBox="0 0 10 10" refX="7" refY="5" markerUnits="userSpaceOnUse" markerWidth="13" markerHeight="13" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="context-stroke"/></marker></defs>';
  o += GP.turf(w, h, spec.chalk);
  (spec.routes||[]).forEach(function(r, i){
    o += '<path class="gp-route '+(r.cls||"")+'" data-i="'+i+'"'+(r.who!==undefined?' data-who="'+r.who+'"':'')+' d="'+r.d+'" fill="none" stroke="'+(r.color||"#ffd400")+'" stroke-width="'+(r.w||4)+'" stroke-linecap="round" stroke-linejoin="round" pathLength="1" marker-end="url(#'+(spec.id||"pl")+'-ah)"'+(r.dash?' data-dash="1"':'')+'/>';
  });
  (spec.players||[]).forEach(function(p, i){
    var x = p[0], y = p[1], t = p[2];
    o += '<g class="gp-pl '+t+'" data-i="'+i+'" transform="translate('+x+' '+y+')">';
    if(t==="x") o += '<path d="M-8 -8 L8 8 M8 -8 L-8 8" stroke="'+(spec.chalk?"#ff9d8f":"#ffe1dc")+'" stroke-width="4.5" stroke-linecap="round"/>';
    else o += '<circle r="10" fill="'+(t==="q"?"#f2b705":(spec.chalk?"none":"#0b5a2b"))+'" stroke="'+ink+'" stroke-width="3.5"/>';
    if(p[3]) o += '<text y="4.5" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="12" fill="'+(t==="q"?"#1d1a16":ink)+'">'+p[3]+'</text>';
    o += '</g>';
  });
  (spec.labels||[]).forEach(function(l){ o += '<text class="gp-lab '+(l[3]||"")+'" x="'+l[0]+'" y="'+l[1]+'" text-anchor="'+(l[4]||"middle")+'" font-family="\'Permanent Marker\',\'Comic Sans MS\',cursive" font-size="'+(l[5]||16)+'" fill="'+(l[6]||ink)+'">'+l[2]+'</text>'; });
  if(spec.ball) o += '<g class="gp-ballg" transform="translate('+spec.ball[0]+' '+spec.ball[1]+')"><ellipse rx="9" ry="5.5" fill="#8a4b1d" stroke="#1d1a16" stroke-width="1.5"/><path d="M-4 0 H4" stroke="#fff" stroke-width="1.4"/></g>';
  return o + '</svg>';
};

/* draw the routes one after another; players slide along their route.
   opts: { stagger:ms, dur:ms, only:[indexes], done:fn } */
GP.runPlay = function(svg, opts){
  opts = opts || {};
  var routes = Array.prototype.slice.call(svg.querySelectorAll(".gp-route"));
  if(opts.only) routes = routes.filter(function(r){ return opts.only.indexOf(+r.dataset.i) > -1; });
  var calm = GP.calm(), dur = opts.dur || 900, stag = opts.stagger === undefined ? 140 : opts.stagger;
  routes.forEach(function(r, k){
    r._run = (r._run||0) + 1; var run = r._run;
    var who = r.dataset.who !== undefined ? svg.querySelector('.gp-pl[data-i="'+r.dataset.who+'"]') : null;
    var len = r.getTotalLength ? r.getTotalLength() : 0;
    r.style.transition = "none"; r.style.strokeDasharray = "1"; r.style.strokeDashoffset = "1"; r.style.opacity = calm ? "1" : "0";
    if(who && !who._home) who._home = who.getAttribute("transform");
    if(calm){ r.style.strokeDashoffset = "0"; if(who && len){ var e = r.getPointAtLength(len); who.setAttribute("transform", "translate("+n(e.x)+" "+n(e.y)+")"); } return; }
    setTimeout(function(){
      if(r._run !== run) return;
      var t0 = performance.now(); r.style.opacity = "1";
      (function step(now){
        if(r._run !== run) return;
        var t = Math.min(1, (now-t0)/dur), e2 = 1 - Math.pow(1-t, 3);
        r.style.strokeDashoffset = String(1-e2);
        if(who && len){ var p = r.getPointAtLength(len*e2); who.setAttribute("transform", "translate("+n(p.x)+" "+n(p.y)+")"); }
        if(t < 1) requestAnimationFrame(step);
        else if(k === routes.length-1 && opts.done) opts.done();
      })(t0);
    }, k*stag);
  });
  if(calm && opts.done) opts.done();
  if(!routes.length && opts.done) opts.done();
};
GP.resetPlay = function(svg){
  svg.querySelectorAll(".gp-route").forEach(function(r){ r._run = (r._run||0) + 1; r.style.transition = "none"; r.style.strokeDasharray = "1"; r.style.strokeDashoffset = "1"; r.style.opacity = "0"; });
  svg.querySelectorAll(".gp-pl").forEach(function(p){ if(p._home) p.setAttribute("transform", p._home); });
};
})();
