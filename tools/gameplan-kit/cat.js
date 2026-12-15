/* =========================================================
   GAME PLAN KIT · the WU Wildcat as head coach (Week 2: module and micro-lecture)
   Same original mascot drawing as assignment-banners/kit.js (fierce face, green WU sweater,
   real paws with claws), plus coach gear: a headset, and props (clipboard, football,
   whistle, penalty flag, play sheet). No real team or league marks.

   GP.cat(o)            -> { svg, hand, mouth, top }   one frame, feet at (0,0)
   GP.mount(el, opts)   -> live Wildcat in an element: blinks, watches the pointer, reacts to a press
   GP.defs()            -> injects the shared gradients once (called automatically)
   ========================================================= */
(function(){
"use strict";
var GP = window.GP = window.GP || {};
var INK = "#1d1a16";
var SI = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
function n(v){ return Math.round(v*10)/10; }

GP.calm = function(){ var b = document.body.classList; return b.contains("calm") || b.contains("lk-calm") || (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches); };

/* ---------- shared gradients (one hidden-size svg at the top of <body>) ---------- */
GP.defs = function(){
  if(document.getElementById("gp-defs")) return;
  var d = document.createElement("div");
  d.setAttribute("aria-hidden", "true");
  d.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  d.innerHTML = '<svg id="gp-defs" width="0" height="0" focusable="false"><defs>' +
    '<linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84f"/><stop offset="1" stop-color="#f1b414"/></linearGradient>' +
    '<linearGradient id="sweater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c9a4c"/><stop offset="1" stop-color="#0b5a2b"/></linearGradient>' +
    '<radialGradient id="iris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8ff0b0"/><stop offset=".5" stop-color="#1fae57"/><stop offset="1" stop-color="#0a5e2c"/></radialGradient>' +
    '<linearGradient id="gp-ball" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5622c"/><stop offset="1" stop-color="#6e3a14"/></linearGradient>' +
    '</defs></svg>';
  document.body.insertBefore(d, document.body.firstChild);
};

/* ---------- props, drawn around the fist at (0,0) ---------- */
var BALL = '<ellipse cx="0" cy="0" rx="27" ry="16" fill="url(#gp-ball)" ' + SI + '/>' +
  '<path d="M-18 -11 Q-13 0 -18 11 M18 -11 Q13 0 18 11" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>' +
  '<path d="M-9 -3 H9 M-6 -7 V1 M-2 -7 V1 M2 -7 V1 M6 -7 V1" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>';
GP.BALL = BALL;
var PROPS = GP.PROPS = {
  none: '',
  football: '<g transform="translate(0 -22) rotate(-24)">' + BALL + '</g>',
  clipboard: '<g transform="translate(4 -34) rotate(8)"><rect x="-27" y="-34" width="54" height="68" rx="5" fill="#a26b36" ' + SI + '/>' +
    '<rect x="-22" y="-27" width="44" height="56" rx="2" fill="#fffdf2" stroke="' + INK + '" stroke-width="2"/>' +
    '<rect x="-11" y="-40" width="22" height="11" rx="3" fill="#b8bcc2" ' + SI + '/>' +
    '<g fill="none" stroke="#0e6b34" stroke-width="2.4" stroke-linecap="round"><circle cx="-12" cy="14" r="4"/><circle cx="0" cy="14" r="4"/><circle cx="12" cy="14" r="4"/>' +
    '<path d="M-12 8 V-6 Q-12 -14 -2 -14"/><path d="M12 8 V-16"/><path d="M0 8 V0"/></g>' +
    '<path d="M-16 -22 l6 6 m0 -6 l-6 6 M10 -24 l6 6 m0 -6 l-6 6" stroke="#c0392b" stroke-width="2.4" stroke-linecap="round"/>' +
    '<path d="M-5 -17 l3 3 l-4 1 z M9 -19 l3 3 l3 -3 z" fill="#0e6b34"/></g>',
  whistle: '<g transform="translate(2 -18) rotate(-18)"><path d="M-20 -8 H6 Q20 -8 20 4 Q20 16 6 16 Q-6 16 -8 4 H-20 Z" fill="#f2b705" ' + SI + '/>' +
    '<rect x="-25" y="-8" width="8" height="12" rx="2" fill="#d19a04" ' + SI + '/><circle cx="7" cy="4" r="4" fill="' + INK + '"/>' +
    '<path d="M6 -8 Q8 -22 22 -24" fill="none" stroke="#0e6b34" stroke-width="3" stroke-linecap="round"/></g>',
  flag: '<g transform="translate(0 -14)"><path d="M0 0 Q14 -34 34 -30 Q26 -18 38 -6 Q20 -8 10 6 Z" fill="#ffd400" ' + SI + '/>' +
    '<path d="M8 -6 Q18 -18 30 -20" fill="none" stroke="#d19a04" stroke-width="2.4" stroke-linecap="round"/><circle cx="2" cy="2" r="6" fill="#f2b705" ' + SI + '/></g>',
  sheet: '<g transform="translate(4 -34) rotate(-6)"><rect x="-30" y="-24" width="60" height="48" rx="4" fill="#fffdf2" ' + SI + '/>' +
    '<path d="M-22 -14 H22 M-22 -5 H22 M-22 4 H10 M-22 13 H16" stroke="#0e6b34" stroke-width="2.6" stroke-linecap="round"/>' +
    '<rect x="-30" y="-24" width="60" height="8" rx="3" fill="#f2b705" stroke="' + INK + '" stroke-width="2"/></g>',
  pointer: '<g transform="rotate(86)"><rect x="-3" y="-64" width="6" height="74" rx="3" fill="#a26b36" stroke="' + INK + '" stroke-width="2.5"/><circle cx="0" cy="-64" r="5" fill="#f9c31d" stroke="' + INK + '" stroke-width="2.5"/></g>',
  magnifier: '<g transform="rotate(-30)"><rect x="-4" y="-6" width="8" height="34" rx="3" fill="#a26b36" stroke="' + INK + '" stroke-width="2.5"/><circle cx="0" cy="-22" r="17" fill="#cfe8ff" fill-opacity=".55" stroke="' + INK + '" stroke-width="5"/><circle cx="0" cy="-22" r="17" fill="none" stroke="#f9c31d" stroke-width="2.5"/></g>'
};

/* ---------- head parts (300-wide drawing) ---------- */
var HEAD = (function(){
  var I = 'stroke="' + INK + '"';
  return {
  back:'<path d="M92 78 L70 6 Q80 14 84 6 Q90 26 128 46 Z" fill="url(#fur)" '+I+' stroke-width="5" stroke-linejoin="round"/><path d="M96 66 L82 24 Q100 38 118 48 Z" fill="#2a1d0c"/>'+
       '<path d="M208 78 L230 6 Q220 14 216 6 Q210 26 172 46 Z" fill="url(#fur)" '+I+' stroke-width="5" stroke-linejoin="round"/><path d="M204 66 L218 24 Q200 38 182 48 Z" fill="#2a1d0c"/>'+
       '<path d="M150 34 Q206 32 222 74 L244 82 L228 94 L250 108 L228 114 L244 132 L220 134 L230 156 L70 156 L80 134 L56 132 L72 114 L50 108 L72 94 L56 82 L78 74 Q94 32 150 34 Z" fill="url(#fur)" '+I+' stroke-width="5" stroke-linejoin="round"/>'+
       '<path d="M150 44 l0 12 M140 46 l3 10 M160 46 l-3 10" stroke="#c98a06" stroke-width="3" stroke-linecap="round"/>'+
       '<path d="M86 118 q-8 6 -14 6 M214 118 q8 6 14 6 M82 100 q-8 2 -14 0 M218 100 q8 2 14 0" stroke="#c98a06" stroke-width="3" fill="none" stroke-linecap="round"/>'+
       '<path d="M96 64 Q118 56 142 74" stroke="#1d1a16" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M204 64 Q182 56 158 74" stroke="#1d1a16" stroke-width="7" fill="none" stroke-linecap="round"/>',
  eyes:'<path d="M100 76 Q118 68 140 80 Q132 96 112 94 Q100 90 100 76 Z" fill="#fff" '+I+' stroke-width="3.5"/><path d="M200 76 Q182 68 160 80 Q168 96 188 94 Q200 90 200 76 Z" fill="#fff" '+I+' stroke-width="3.5"/>',
  shut:'<path d="M100 78 Q118 90 140 80" fill="none" '+I+' stroke-width="4" stroke-linecap="round"/><path d="M200 78 Q182 90 160 80" fill="none" '+I+' stroke-width="4" stroke-linecap="round"/>',
  muzzle:'<ellipse cx="132" cy="118" rx="22" ry="15" fill="#ffe48a"/><ellipse cx="168" cy="118" rx="22" ry="15" fill="#ffe48a"/>'+
       '<g fill="#6b4a12"><circle cx="122" cy="113" r="1.6"/><circle cx="128" cy="119" r="1.6"/><circle cx="118" cy="121" r="1.6"/><circle cx="178" cy="113" r="1.6"/><circle cx="172" cy="119" r="1.6"/><circle cx="182" cy="121" r="1.6"/></g>',
  jaw:'<path d="M122 120 Q150 114 178 120 Q174 146 150 148 Q126 146 122 120 Z" fill="#1d1010" '+I+' stroke-width="4" stroke-linejoin="round"/><path d="M134 140 Q150 134 166 140 Q160 147 150 147 Q140 147 134 140 Z" fill="#d9475a"/>'+
       '<path d="M127 121 L131 136 L136 120 Z M173 121 L169 136 L164 120 Z" fill="#fff" '+I+' stroke-width="1.5" stroke-linejoin="round"/>',
  nose:'<path d="M136 100 Q150 94 164 100 Q162 110 150 116 Q138 110 136 100 Z" fill="#4a4a52" '+I+' stroke-width="3.5" stroke-linejoin="round"/><ellipse cx="145" cy="101" rx="5" ry="2.2" fill="#8d8d99"/>'+
       '<g stroke="#3a2a10" stroke-width="1.6" stroke-linecap="round"><path d="M112 114 L40 98 M112 120 L36 122 M114 126 L44 144"/><path d="M188 114 L260 98 M188 120 L264 122 M186 126 L256 144"/></g>',
  /* coach headset: band over the top, one ear cup, a boom mic toward the mouth */
  bandBack:'<path d="M60 96 Q58 14 150 12 Q242 14 240 96" fill="none" '+I+' stroke-width="13" stroke-linecap="round"/><path d="M60 96 Q58 14 150 12 Q242 14 240 96" fill="none" stroke="#3b4048" stroke-width="7" stroke-linecap="round"/>',
  headset:'<rect x="228" y="78" width="30" height="50" rx="12" fill="#23262b" '+I+' stroke-width="4"/><rect x="236" y="88" width="14" height="30" rx="6" fill="#f2b705"/>'+
       '<rect x="44" y="84" width="20" height="34" rx="9" fill="#23262b" '+I+' stroke-width="4"/>'+
       '<path d="M244 126 Q240 160 200 156" fill="none" '+I+' stroke-width="8" stroke-linecap="round"/><path d="M244 126 Q240 160 200 156" fill="none" stroke="#3b4048" stroke-width="4" stroke-linecap="round"/>'+
       '<ellipse cx="196" cy="155" rx="10" ry="7" fill="#23262b" '+I+' stroke-width="3"/>'
  };
})();

/* same thumb as assignment-banners/kit.js, so every Wildcat's paws match */
var THUMB = (function(){
  var I = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"', f = '';
  f += '<path d="M-13 5 Q-10 17 2 18.5 Q13 19.5 17 15 Q18.5 11.5 15 10.5 Q6 11.5 -1 8 Q-6 5 -8 2 Z" fill="url(#fur)" ' + I + '/>';
  f += '<path d="M13.5 12.6 Q16.6 13.2 16 15.4" fill="none" stroke="#c98a06" stroke-width="1.5" stroke-linecap="round"/>';
  f += '<path d="M17 13.6 Q21 14.6 22 17.4 Q19 16.6 16.6 16.8 Z" fill="#fff6dc" stroke="' + INK + '" stroke-width="1.6" stroke-linejoin="round"/>';
  return f;
})();

var FIST = (function(){
  var I = 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"', f = '';
  f += '<path d="M-15 -13 Q-4 -18 8 -15 L8 15 Q-4 18 -15 13 Z" fill="url(#fur)" ' + I + '/>';
  [-11.3,-3.8,3.8,11.3].forEach(function(y){
    f += '<path d="M16 '+(y-1.5)+' Q23 '+(y-1)+' 25 '+(y+2.2)+' Q22 '+(y+1.6)+' 17 '+(y+2.6)+' Z" fill="#fff6dc" stroke="' + INK + '" stroke-width="1.8" stroke-linejoin="round"/>';
    f += '<rect x="2" y="'+(y-4.4)+'" width="17" height="8.8" rx="4.4" fill="url(#fur)" ' + I + '/>';
    f += '<path d="M9 '+(y-2.4)+' Q11 '+y+' 9 '+(y+2.4)+'" fill="none" stroke="#c98a06" stroke-width="1.6" stroke-linecap="round"/>';
  });
  f += '<path d="M-12 -6 Q-8 -8 -4 -6" fill="none" stroke="#c98a06" stroke-width="1.6" stroke-linecap="round"/>';
  /* thumb: folded over the outside of the index finger, tip near the knuckles, like a real fist */
  f += THUMB;
  return f;
})();

/* o = { armR:[upper,fore], armL:[upper,fore] (degrees; 0 = straight out, 90 = down, negative = up),
         talk 0..1, look [-1..1,-1..1], prop, propA, propHand "l"|"r", coach:true (headset), t (ms), still, bust:true (no legs) } */
GP.cat = function(o){
  var t = o.t || 0, out = '', hand = null, thumbTop = '';
  var tw = o.still ? 0 : Math.sin(t/420)*10;
  if(!o.bust){
    var tail = 'M-30 -96 Q-92 -84 -96 '+n(-130+tw)+' Q-98 '+n(-150+tw)+' -84 '+n(-158+tw);
    out += '<path d="'+tail+'" fill="none" stroke="'+INK+'" stroke-width="22" stroke-linecap="round"/><path d="'+tail+'" fill="none" stroke="#f6c21e" stroke-width="15" stroke-linecap="round"/>';
    var L = {i:'', f:''};
    [-1,1].forEach(function(s){
      var d = 'x1="'+(s*22)+'" y1="-84" x2="'+(s*26)+'" y2="-16" stroke-linecap="round"';
      L.i += '<line '+d+' stroke="'+INK+'" stroke-width="45"/>'; L.f += '<line '+d+' stroke="#f6c21e" stroke-width="38"/>';
      var e = 'cx="'+(s*32)+'" cy="-10" rx="29" ry="13"';
      L.i += '<ellipse '+e+' fill="'+INK+'" stroke="'+INK+'" stroke-width="7"/>'; L.f += '<ellipse '+e+' fill="url(#fur)"/>';
      L.f += '<path d="M'+(s*30+s*12)+' -14 v8 M'+(s*30+s*2)+' -16 v8" stroke="'+INK+'" stroke-width="2" stroke-linecap="round"/>';
    });
    out += L.i + L.f;
  }
  /* sweater */
  out += '<path d="M-48 -78 L48 -78 Q62 -130 66 -160 Q64 -184 38 -188 L-38 -188 Q-64 -184 -66 -160 Q-62 -130 -48 -78 Z" fill="url(#sweater)" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
  out += '<path d="M-50 -94 L50 -94 L48 -78 L-48 -78 Z" fill="#0b5a2b" stroke="'+INK+'" stroke-width="3.5" stroke-linejoin="round"/>';
  var rib = ''; for(var x=-42;x<=42;x+=7) rib += 'M'+x+' -92 V-80 ';
  out += '<path d="'+rib+'" stroke="#074a22" stroke-width="2"/>';
  out += '<path d="M-30 -150 Q-24 -120 -36 -100 M30 -150 Q24 -120 36 -100" stroke="#0b5a2b" stroke-width="3" fill="none" opacity=".6"/>';
  out += '<text x="0" y="-118" text-anchor="middle" transform="skewX(-8) translate(-16 0)" font-family="Anton,Impact,\'Arial Narrow\',sans-serif" font-size="40" letter-spacing="-1" fill="#fff" stroke="'+INK+'" stroke-width="5" paint-order="stroke">WU</text>';
  /* arms */
  var A = {i:'', f:'', d:''};
  [[1, o.armR || [78,96]], [-1, o.armL || [78,96]]].forEach(function(pr){
    var s = pr[0], a1 = pr[1][0]*Math.PI/180, a2 = pr[1][1]*Math.PI/180;
    var Sx = s*56, Sy = -168, up = 50, fo = 44;
    var Ex = Sx + s*Math.cos(a1)*up, Ey = Sy + Math.sin(a1)*up, Wx = Ex + s*Math.cos(a2)*fo, Wy = Ey + Math.sin(a2)*fo;
    var Cx = Ex + (Wx-Ex)*.78, Cy = Ey + (Wy-Ey)*.78;
    if((s>0) !== (o.propHand==="l")) hand = [Wx, Wy];
    function ln(x1,y1,x2,y2,w,col){
      A.i += '<line x1="'+n(x1)+'" y1="'+n(y1)+'" x2="'+n(x2)+'" y2="'+n(y2)+'" stroke="'+INK+'" stroke-width="'+(w+7)+'" stroke-linecap="round"/>';
      A.f += '<line x1="'+n(x1)+'" y1="'+n(y1)+'" x2="'+n(x2)+'" y2="'+n(y2)+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>';
    }
    A.i += '<circle cx="'+Sx+'" cy="'+Sy+'" r="25.5" fill="'+INK+'"/>'; A.f += '<circle cx="'+Sx+'" cy="'+Sy+'" r="22" fill="#14833f"/>';
    ln(Sx,Sy,Ex,Ey,34,"#14833f"); ln(Ex,Ey,Cx,Cy,31,"#14833f");
    var Dx = Ex + (Wx-Ex)*.92, Dy = Ey + (Wy-Ey)*.92;
    A.d += '<line x1="'+n(Cx)+'" y1="'+n(Cy)+'" x2="'+n(Dx)+'" y2="'+n(Dy)+'" stroke="'+INK+'" stroke-width="35"/>' +
           '<line x1="'+n(Cx)+'" y1="'+n(Cy)+'" x2="'+n(Dx)+'" y2="'+n(Dy)+'" stroke="#0b5a2b" stroke-width="28" stroke-dasharray="2 3"/>';
    var deg = Math.atan2(Wy-Ey, Wx-Ex)*180/Math.PI;
    /* the thumb goes on the side of the fist that faces up, or toward the body when the arm hangs down */
    var fl = Math.hypot(Wx-Ex, Wy-Ey) || 1, tnx = -(Wy-Ey)/fl, tny = (Wx-Ex)/fl, tf = (-tny - .8*s*tnx) >= 0 ? 1 : -1;
    A.d += '<g transform="translate('+n(Wx)+' '+n(Wy)+') rotate('+n(deg)+') scale(1.12 '+(tf*1.12)+')">'+FIST+'</g>';
    /* drawn again over whatever the paw holds, so the thumb wraps it */
    if((s>0) !== (o.propHand==="l")) thumbTop = '<g transform="translate('+n(Wx)+' '+n(Wy)+') rotate('+n(deg)+') scale(1.12 '+(tf*1.12)+')">'+THUMB+'</g>';
    A.d += '<path d="M'+n((Sx+Ex)/2-6)+' '+n((Sy+Ey)/2-4)+' q6 4 12 0" stroke="#0b5a2b" stroke-width="3" fill="none" stroke-linecap="round"/>';
  });
  out += A.i + A.f + A.d;
  var pa = o.propA === undefined ? 1 : o.propA;
  if(o.prop && pa > .02 && PROPS[o.prop] && hand)
    out += '<g opacity="'+n(pa)+'" transform="translate('+n(hand[0])+' '+n(hand[1]-6)+') scale(1.3)">'+PROPS[o.prop]+'</g>' + thumbTop;
  /* head */
  var hs = .62, bob = o.still ? 0 : Math.sin(t/600)*1.5;
  out += '<g transform="translate('+n(-150*hs)+' '+n(-180-156*hs+bob)+') scale('+hs+')">';
  if(o.coach) out += HEAD.bandBack;
  out += HEAD.back;
  var blink = !o.still && (t%4300) < 140;
  if(blink || o.shut) out += HEAD.shut; else {
    var lx = (o.look ? o.look[0] : 0)*4, ly = (o.look ? o.look[1] : 0)*3;
    out += HEAD.eyes + '<g transform="translate('+n(lx)+' '+n(ly)+')"><circle cx="122" cy="83" r="9" fill="url(#iris)"/><circle cx="123" cy="83" r="4.5" fill="#000"/><circle cx="119" cy="79.5" r="2.4" fill="#fff"/><circle cx="178" cy="83" r="9" fill="url(#iris)"/><circle cx="177" cy="83" r="4.5" fill="#000"/><circle cx="174" cy="79.5" r="2.4" fill="#fff"/></g>';
  }
  out += HEAD.muzzle;
  var jy = .7 + .55*(o.talk || 0);
  out += '<g transform="translate(0 120) scale(1 '+n(jy)+') translate(0 -120)">'+HEAD.jaw+'</g>'+HEAD.nose;
  if(o.coach) out += HEAD.headset;
  out += '</g>';
  out += '<path d="M-40 -186 Q0 -170 40 -186 L44 -172 Q0 -154 -44 -172 Z" fill="#14833f" stroke="'+INK+'" stroke-width="4" stroke-linejoin="round"/>';
  out += '<path d="M-32 -180 l-1 9 M-20 -176 l-1 9 M-8 -174 v9 M4 -174 v9 M16 -176 l1 9 M28 -179 l1 9" stroke="#0b5a2b" stroke-width="2.5" stroke-linecap="round"/>';
  return { svg: out, hand: hand, mouth: [0, -180-156*hs+125*hs], top: -180-156*hs };
};

/* a still Wildcat as a complete <svg> string (for static spots and the certificate image) */
GP.catSvg = function(o, w, h, inline){
  o = o || {}; o.still = true;
  var vb = o.bust ? "-150 -292 300 216" : "-190 -296 380 306";
  var defs = inline ? '<defs><linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84f"/><stop offset="1" stop-color="#f1b414"/></linearGradient><linearGradient id="sweater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c9a4c"/><stop offset="1" stop-color="#0b5a2b"/></linearGradient><radialGradient id="iris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8ff0b0"/><stop offset=".5" stop-color="#1fae57"/><stop offset="1" stop-color="#0a5e2c"/></radialGradient><linearGradient id="gp-ball" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a5622c"/><stop offset="1" stop-color="#6e3a14"/></linearGradient></defs>' : '';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'"'+(w?' width="'+w+'" height="'+h+'"':'')+' aria-hidden="true">'+defs+GP.cat(o).svg+'</svg>';
};

/* ---------- a live Wildcat ----------
   opts: { pose:{armR,armL}, prop, propHand, bust, coach (default true), say:[lines], label, viewBox, flip,
           active:function(){...}  (defaults to "my slide is on screen") }
   returns { set(pose/prop), cheer(), talk(ms), el } */
var POSES = GP.POSES = {
  rest:   { armR:[78,96],  armL:[78,96] },
  hold:   { armR:[20,-30], armL:[78,96] },
  point:  { armR:[-8,-4],  armL:[70,120] },
  cheer:  { armR:[-62,-84],armL:[-62,-84] },
  think:  { armR:[40,-70], armL:[78,96] },
  hips:   { armR:[60,150], armL:[60,150] },
  td:     { armR:[-80,-90],armL:[-80,-90] },
  flag:   { armR:[-40,-70],armL:[78,96] }
};
var live = [], pointer = null, looping = false;
function loop(now){
  var calm = GP.calm();
  for(var i=0;i<live.length;i++){
    var c = live[i];
    if(!c.el.isConnected){ live.splice(i--,1); continue; }
    if(!c.isActive()){ c.wasOn = false; continue; }
    if(calm && c.wasOn && !c.dirty) continue;
    if(now - c.last < 42 && !c.dirty) continue;
    c.last = now; c.wasOn = true; c.dirty = false;
    /* ease the pose */
    var k = calm ? 1 : .18;
    ["armR","armL"].forEach(function(a){ c.cur[a][0] += (c.to[a][0]-c.cur[a][0])*k; c.cur[a][1] += (c.to[a][1]-c.cur[a][1])*k; });
    var talk = 0;
    if(now < c.talkEnd && !calm) talk = .5 + .5*Math.sin(now/55);
    else if(now < c.roarEnd) talk = 1;
    var look = [0,0];
    if(pointer && !calm){
      var r = c.el.getBoundingClientRect();
      if(r.width){ var dx = (pointer[0] - (r.left+r.width/2)) / Math.max(120, r.width), dy = (pointer[1] - (r.top+r.height*.25)) / Math.max(120, r.height);
        look = [Math.max(-1, Math.min(1, dx*(c.flip?-1:1))), Math.max(-1, Math.min(1, dy))]; }
    }
    c.g.innerHTML = GP.cat({ t: now + c.seed, armR: c.cur.armR, armL: c.cur.armL, talk: talk, look: look, prop: c.prop, propHand: c.propHand, coach: c.coach, bust: c.bust, still: calm }).svg;
  }
  if(live.length) requestAnimationFrame(loop); else looping = false;
}
document.addEventListener("pointermove", function(e){ pointer = [e.clientX, e.clientY]; }, {passive:true});

GP.mount = function(el, opts){
  opts = opts || {};
  GP.defs();
  var bust = !!opts.bust, vb = opts.viewBox || (bust ? "-150 -292 300 216" : "-190 -296 380 306");
  var NS = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", vb); svg.setAttribute("class", "gp-cat-svg");
  if(opts.label){ svg.setAttribute("role", "img"); svg.setAttribute("aria-label", opts.label); } else svg.setAttribute("aria-hidden", "true");
  var g = document.createElementNS(NS, "g");
  if(opts.flip) g.setAttribute("transform", "scale(-1 1)");
  svg.appendChild(g); el.appendChild(svg);
  var p0 = opts.pose || POSES.rest;
  var c = { el: el, g: g, cur: { armR: p0.armR.slice(), armL: p0.armL.slice() }, to: { armR: p0.armR.slice(), armL: p0.armL.slice() }, base: p0,
    prop: opts.prop || null, propHand: opts.propHand || "r", coach: opts.coach !== false, bust: bust, flip: !!opts.flip,
    talkEnd: 0, roarEnd: 0, last: 0, dirty: true, wasOn: false, seed: Math.random()*4000,
    isActive: opts.active || function(){ var s = el.closest(".slide"); return !s || s.classList.contains("active") || s.classList.contains("lk-on"); } };
  live.push(c);
  if(!looping){ looping = true; requestAnimationFrame(loop); }
  var api = {
    el: el,
    set: function(p){ if(p.pose){ c.to = { armR: p.pose.armR.slice(), armL: p.pose.armL.slice() }; c.base = p.pose; } if("prop" in p) c.prop = p.prop; c.dirty = true; },
    talk: function(ms){ c.talkEnd = performance.now() + (ms || 1200); c.dirty = true; },
    cheer: function(ms){
      var back = c.base; c.to = { armR: POSES.cheer.armR.slice(), armL: POSES.cheer.armL.slice() }; c.roarEnd = performance.now() + 700; c.dirty = true;
      setTimeout(function(){ c.to = { armR: back.armR.slice(), armL: back.armL.slice() }; c.dirty = true; }, ms || 1400);
    }
  };
  if(opts.say && opts.say.length){
    var bub = document.createElement("div"); bub.className = "gp-say"; bub.setAttribute("role", "status"); el.appendChild(bub);
    var btn = document.createElement("button"); btn.type = "button"; btn.className = "gp-cat-btn";
    btn.setAttribute("aria-label", opts.btnLabel || "Coach Wildcat: press for a coaching tip");
    el.appendChild(btn);
    var k = -1, hideT = null;
    btn.addEventListener("click", function(e){
      e.stopPropagation();
      k = (k+1) % opts.say.length; bub.textContent = opts.say[k]; bub.classList.add("show");
      api.cheer(1100); api.talk(1500);
      clearTimeout(hideT); hideT = setTimeout(function(){ bub.classList.remove("show"); }, 6500);
    });
  }
  return api;
};
})();
