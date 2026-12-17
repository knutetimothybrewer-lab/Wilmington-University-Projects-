/* Wildcat assignment banners: shared kit. Each banner page sets a config and calls runBanner(cfg). */
(function(){
"use strict";
/* the growl (shared with the Canvas buttons) */
(function(){var g=document.createElement("script");g.src="../canvas-buttons/growl.js";document.head.appendChild(g);})();
var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var token=0;
function lerp(a,b,t){return a+(b-a)*t}
function clamp(t){return t<0?0:t>1?1:t}
function sm(t,a,b){t=clamp((t-a)/(b-a));return t*t*(3-2*t)}
function n(v){return Math.round(v*10)/10}
var EASE={
  inOut:function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2},
  out:function(t){return 1-Math.pow(1-t,3)},
  back:function(t){var c=2.2;return 1+(c+1)*Math.pow(t-1,3)+c*Math.pow(t-1,2)},
  lin:function(t){return t}
};
function tween(obj,key,to,dur,ease,tk){
  return new Promise(function(res){
    if(tk!==token) return res(false);
    var from=obj[key], t0=performance.now();
    if(reduce||dur<=0){obj[key]=to;return res(true)}
    (function step(now){
      if(tk!==token) return res(false);
      var t=clamp((now-t0)/dur); obj[key]=from+(to-from)*(EASE[ease]||EASE.inOut)(t);
      if(t<1) requestAnimationFrame(step); else res(true);
    })(t0);
  });
}
function wait(ms,tk){return new Promise(function(res){if(reduce&&ms<1500)ms=0;setTimeout(function(){res(tk===token)},ms)})}

/* ===== props the Wildcat holds each week (drawn around 0,0) ===== */
var INK='stroke="#1d1a16" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';
var PROPS={
  book:'<path d="M-24 -14 Q-12 -20 0 -14 L0 12 Q-12 6 -24 12 Z" fill="#fff" '+INK+'/><path d="M24 -14 Q12 -20 0 -14 L0 12 Q12 6 24 12 Z" fill="#fff" '+INK+'/><path d="M-19 -8 l13 -2 M-19 -1 l13 -2 M6 -10 l13 2 M6 -3 l13 2" stroke="#9bb59a" stroke-width="2"/>',
  bubble:'<path d="M-30 -36 H30 Q38 -36 38 -28 V-4 Q38 4 30 4 H-6 L-18 16 L-16 4 H-30 Q-38 4 -38 -4 V-28 Q-38 -36 -30 -36 Z" fill="#fff" '+INK+'/><circle cx="-16" cy="-16" r="4.5" fill="#0e6b34"/><circle cx="0" cy="-16" r="4.5" fill="#0e6b34"/><circle cx="16" cy="-16" r="4.5" fill="#0e6b34"/>',
  pencil:'<g transform="rotate(-35)"><rect x="-7" y="-46" width="14" height="60" fill="#d6312a" '+INK+'/><path d="M-7 14 L0 30 L7 14 Z" fill="#f3d9a4" '+INK+'/><path d="M-2.5 25 L0 30 L2.5 25 Z" fill="#1d1a16"/><rect x="-7" y="-54" width="14" height="9" fill="#f29bb0" '+INK+'/></g>',
  brick:'<rect x="-11" y="-38" width="9" height="6" rx="1.5" fill="#ffd000" '+INK+'/><rect x="4" y="-38" width="9" height="6" rx="1.5" fill="#ffd000" '+INK+'/><rect x="-22" y="-33" width="46" height="26" rx="3" fill="#ffd000" '+INK+'/>',
  wrench:'<g transform="rotate(-40)"><rect x="-5" y="-30" width="10" height="44" rx="4" fill="#b8bcc2" '+INK+'/><path d="M-13 -30 Q-14 -48 0 -50 L0 -40 L6 -40 L6 -50 Q14 -48 13 -30 Q8 -22 0 -24 Q-8 -22 -13 -30 Z" fill="#b8bcc2" '+INK+'/></g>',
  dumbbell:'<rect x="-34" y="-4" width="68" height="8" rx="3" fill="#8b8f96" '+INK+'/><rect x="-40" y="-20" width="14" height="40" rx="4" fill="#1d1a16"/><rect x="26" y="-20" width="14" height="40" rx="4" fill="#1d1a16"/><rect x="-30" y="-15" width="8" height="30" rx="3" fill="#0e6b34"/><rect x="22" y="-15" width="8" height="30" rx="3" fill="#0e6b34"/>',
  roll:'<g transform="rotate(-25)"><rect x="-8" y="-44" width="16" height="64" rx="7" fill="#3a74c4" '+INK+'/><ellipse cx="0" cy="-44" rx="8" ry="4" fill="#cfe0f7" '+INK+'/><path d="M-8 -20 H8 M-8 -6 H8" stroke="#cfe0f7" stroke-width="2"/></g>',
  none:''
};


/* ===== the shared 3D WU Wildcat (pictures rendered from wildcat-3d/) =====
   catSprites(g, names, o): stacks the pictures img/<name>.webp in SVG group g, all loaded up front so switching never flickers.
   o.sc = scale, o.fx/o.fy = the point between the feet in the picture (it lands on g's origin). Returns show(name). */
var SVGNS0="http://www.w3.org/2000/svg";
function catSprites(g,names,o){
  var w=o.w*o.sc, h=o.h*o.sc, imgs={}, ready={}, cur=null, dir=o.dir||"img/";
  function add(k){
    if(imgs[k]) return;
    var url=dir+k+".webp", im=document.createElementNS(SVGNS0,"image");
    im.setAttribute("href",url);
    im.setAttribute("x",n(-o.fx*o.sc)); im.setAttribute("y",n(-o.fy*o.sc));
    im.setAttribute("width",n(w)); im.setAttribute("height",n(h));
    im.setAttribute("preserveAspectRatio","none");
    im.setAttribute("visibility","hidden"); g.appendChild(im); imgs[k]=im;
    var pre=new Image(); pre.onload=function(){ready[k]=true}; pre.src=url;
  }
  names.forEach(add);
  function show(k){
    if(!imgs[k]||!ready[k]) return false;
    if(k===cur) return true;
    if(cur) imgs[cur].setAttribute("visibility","hidden");
    imgs[k].setAttribute("visibility","visible"); cur=k; return true;
  }
  /* show(name, fallback): the fallback is used until a picture has finished loading */
  var api=function(k,fb){ if(!show(k)&&fb) show(fb); };
  api.add=add; return api;
}
/* picks a frame: cheer when celebrating, mouth open while talking, a quick blink every few seconds */
function catFrame(base,o){
  if(o.cheer) return o.cheerName||"cat-cheer";
  if(o.alt) return base+"-"+o.alt;
  if(o.talk>.35) return base+"-talk";
  if(!o.still&&(o.t%3700)<150) return base+"-blink";
  return base+"-idle";
}
/* Makes the Wildcat feel alive: while the pointer moves over the page his head and eyes turn to follow it
   (a 5 x 3 set of pictures, loaded the first time the pointer moves), and pointing at the Wildcat himself is
   reported as "over" so the page can make him react. o: svg, sprites, base, head [x,y] and box [x1,y1,x2,y2] in
   SVG units, cols (SVG units per head-turn step). */
function catLife(o){
  var L={active:false,over:false,c:2,r:1,tc:2,tr:1,last:-1e9,loaded:false,x:0,y:0}, pt=o.svg.createSVGPoint(), step=0;
  function load(){ if(L.loaded) return; L.loaded=true; for(var c=0;c<5;c++)for(var r=0;r<3;r++) o.sprites.add(o.base+"-look-"+c+r); }
  function move(e){
    if(reduce) return;
    load(); pt.x=e.clientX; pt.y=e.clientY;
    var m=o.svg.getScreenCTM(); if(!m) return;
    var p=pt.matrixTransform(m.inverse()); L.x=p.x; L.y=p.y; L.last=performance.now();
    var b=o.box; L.over=p.x>b[0]&&p.x<b[2]&&p.y>b[1]&&p.y<b[3];
    var dx=p.x-o.head[0], dy=p.y-o.head[1], s=o.cols||70;
    L.tc=Math.max(0,Math.min(4,Math.round(dx/s)+2));
    L.tr=dy<-(o.rows||45)?0:dy>(o.rows||45)?2:1;
  }
  document.addEventListener("pointermove",move,{passive:true});
  /* a click or tap on the Wildcat himself: he growls (o.onCat lets the page make him react too) */
  L.growlUntil=0;
  o.svg.addEventListener("click",function(e){
    pt.x=e.clientX; pt.y=e.clientY; var m=o.svg.getScreenCTM(); if(!m) return;
    var p=pt.matrixTransform(m.inverse()), b=o.box;
    if(p.x>b[0]&&p.x<b[2]&&p.y>b[1]&&p.y<b[3]){
      if(window.wildcatGrowl) wildcatGrowl();
      L.growlUntil=performance.now()+1300; if(o.onCat) o.onCat(e);
    }
  });
  o.svg.style.cursor="";
  document.addEventListener("pointerdown",move,{passive:true});
  document.documentElement.addEventListener("pointerleave",function(){L.last=-1e9;L.over=false});
  /* call every frame; returns the look picture to show, or "" when he should get on with his own animation */
  L.tick=function(now){
    L.active=now-L.last<2600;
    if(!L.active){L.over=false;L.tc=2;L.tr=1}
    /* the head turns through the in-between pictures instead of jumping */
    if(now-step>70){step=now; if(L.c!==L.tc)L.c+=L.c<L.tc?1:-1; else if(L.r!==L.tr)L.r+=L.r<L.tr?1:-1;}
    return (L.active||L.c!==2||L.r!==1)?o.base+"-look-"+L.c+L.r:"";
  };
  return L;
}
/* a slow breath: the picture swells a touch around the feet */
function breath(t){return reduce?"":" scale(1 "+(1+Math.sin(t/650)*.006).toFixed(4)+")"}

/* ===== the older drawn Wildcat (kept for reference; the banners now use the 3D pictures above): fierce face, green WU sweater, big fists =====
   Drawn with feet at (0,0). o = {armR:[upper,fore], armL:[upper,fore] (degrees, 0 = straight out, 90 = down),
   talk 0..1 (jaw), look [-1..1, -1..1], prop name, propA, t (ms)} */
var WU_HEAD=(function(){
  var I='stroke="#1d1a16"';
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
       '<g stroke="#3a2a10" stroke-width="1.6" stroke-linecap="round"><path d="M112 114 L40 98 M112 120 L36 122 M114 126 L44 144"/><path d="M188 114 L260 98 M188 120 L264 122 M186 126 L256 144"/></g>'
  };
})();
var WU_THUMB=(function(){
  var I='stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"', f='';
  f+='<path d="M-13 5 Q-10 17 2 18.5 Q13 19.5 17 15 Q18.5 11.5 15 10.5 Q6 11.5 -1 8 Q-6 5 -8 2 Z" fill="url(#fur)" '+I+'/>';
  f+='<path d="M13.5 12.6 Q16.6 13.2 16 15.4" fill="none" stroke="#c98a06" stroke-width="1.5" stroke-linecap="round"/>';
  f+='<path d="M17 13.6 Q21 14.6 22 17.4 Q19 16.6 16.6 16.8 Z" fill="#fff6dc" stroke="#1d1a16" stroke-width="1.6" stroke-linejoin="round"/>';
  return f;
})();
var WU_FIST=(function(){
  var I='stroke="#1d1a16" stroke-width="3" stroke-linejoin="round"', f='';
  f+='<path d="M-15 -13 Q-4 -18 8 -15 L8 15 Q-4 18 -15 13 Z" fill="url(#fur)" '+I+'/>';
  [-11.3,-3.8,3.8,11.3].forEach(function(y,i){
    f+='<path d="M16 '+(y-1.5)+' Q23 '+(y-1)+' 25 '+(y+2.2)+' Q22 '+(y+1.6)+' 17 '+(y+2.6)+' Z" fill="#fff6dc" stroke="#1d1a16" stroke-width="1.8" stroke-linejoin="round"/>';
    f+='<rect x="2" y="'+(y-4.4)+'" width="17" height="8.8" rx="4.4" fill="url(#fur)" '+I+'/>';
    f+='<path d="M9 '+(y-2.4)+' Q11 '+y+' 9 '+(y+2.4)+'" fill="none" stroke="#c98a06" stroke-width="1.6" stroke-linecap="round"/>';
  });
  f+='<path d="M-12 -6 Q-8 -8 -4 -6" fill="none" stroke="#c98a06" stroke-width="1.6" stroke-linecap="round"/>';
  /* thumb: folded over the outside of the index finger, tip near the knuckles, like a real fist */
  f+=WU_THUMB;
  return f;
})();
function wuCat(o){
  var t=o.t||0, ink="#1d1a16", out='', hand=null, thumbTop='', n=function(v){return Math.round(v*10)/10};
  var SW='fill="url(#sweater)"';
  /* tail */
  var tw=o.still?0:Math.sin(t/420)*10;
  var tail='M-30 -96 Q-92 -84 -96 '+n(-130+tw)+' Q-98 '+n(-150+tw)+' -84 '+n(-158+tw);
  out+='<path d="'+tail+'" fill="none" stroke="'+ink+'" stroke-width="22" stroke-linecap="round"/><path d="'+tail+'" fill="none" stroke="#f6c21e" stroke-width="15" stroke-linecap="round"/>';
  /* legs and feet */
  var L={i:'',f:''};
  [-1,1].forEach(function(s){
    var d='x1="'+(s*22)+'" y1="-84" x2="'+(s*26)+'" y2="-16" stroke-linecap="round"';
    L.i+='<line '+d+' stroke="'+ink+'" stroke-width="45"/>'; L.f+='<line '+d+' stroke="#f6c21e" stroke-width="38"/>';
    var e='cx="'+(s*32)+'" cy="-10" rx="29" ry="13"';
    L.i+='<ellipse '+e+' fill="'+ink+'" stroke="'+ink+'" stroke-width="7"/>'; L.f+='<ellipse '+e+' fill="url(#fur)"/>';
    L.f+='<path d="M'+(s*30+s*12)+' -14 v8 M'+(s*30+s*2)+' -16 v8" stroke="'+ink+'" stroke-width="2" stroke-linecap="round"/>';
  });
  out+=L.i+L.f;
  /* sweater body */
  out+='<path d="M-48 -78 L48 -78 Q62 -130 66 -160 Q64 -184 38 -188 L-38 -188 Q-64 -184 -66 -160 Q-62 -130 -48 -78 Z" '+SW+' stroke="'+ink+'" stroke-width="4" stroke-linejoin="round"/>';
  out+='<path d="M-50 -94 L50 -94 L48 -78 L-48 -78 Z" fill="#0b5a2b" stroke="'+ink+'" stroke-width="3.5" stroke-linejoin="round"/>';
  var rib='';for(var x=-42;x<=42;x+=7)rib+='M'+x+' -92 V-80 ';
  out+='<path d="'+rib+'" stroke="#074a22" stroke-width="2"/>';
  out+='<path d="M-30 -150 Q-24 -120 -36 -100 M30 -150 Q24 -120 36 -100" stroke="#0b5a2b" stroke-width="3" fill="none" opacity=".6"/>';
  out+='<text x="0" y="-118" text-anchor="middle" transform="skewX(-8) translate(-16 0)" font-family="Anton,Impact,sans-serif" font-size="40" letter-spacing="-1" fill="#fff" stroke="'+ink+'" stroke-width="5" paint-order="stroke">WU</text>';
  /* arms in sleeves with ribbed cuffs and fists */
  var A={i:'',f:'',d:''};
  [[1,o.armR||[78,96]],[-1,o.armL||[78,96]]].forEach(function(pr){
    var s=pr[0], a1=pr[1][0]*Math.PI/180, a2=pr[1][1]*Math.PI/180;
    var Sx=s*56, Sy=-168, up=50, fo=44;
    var Ex=Sx+s*Math.cos(a1)*up, Ey=Sy+Math.sin(a1)*up, Wx=Ex+s*Math.cos(a2)*fo, Wy=Ey+Math.sin(a2)*fo;
    var Cx=Ex+(Wx-Ex)*.78, Cy=Ey+(Wy-Ey)*.78;
    if((s>0)!==(o.propHand==="l")) hand=[Wx,Wy];
    function ln(x1,y1,x2,y2,w,col){A.i+='<line x1="'+n(x1)+'" y1="'+n(y1)+'" x2="'+n(x2)+'" y2="'+n(y2)+'" stroke="'+ink+'" stroke-width="'+(w+7)+'" stroke-linecap="round"/>';A.f+='<line x1="'+n(x1)+'" y1="'+n(y1)+'" x2="'+n(x2)+'" y2="'+n(y2)+'" stroke="'+col+'" stroke-width="'+w+'" stroke-linecap="round"/>'}
    A.i+='<circle cx="'+Sx+'" cy="'+Sy+'" r="'+(22+3.5)+'" fill="'+ink+'"/>'; A.f+='<circle cx="'+Sx+'" cy="'+Sy+'" r="22" fill="#14833f"/>';
    ln(Sx,Sy,Ex,Ey,34,"#14833f"); ln(Ex,Ey,Cx,Cy,31,"#14833f");
    /* cuff */
    var Dx=Ex+(Wx-Ex)*.92, Dy=Ey+(Wy-Ey)*.92;
    A.d+='<line x1="'+n(Cx)+'" y1="'+n(Cy)+'" x2="'+n(Dx)+'" y2="'+n(Dy)+'" stroke="'+ink+'" stroke-width="35" />'+
         '<line x1="'+n(Cx)+'" y1="'+n(Cy)+'" x2="'+n(Dx)+'" y2="'+n(Dy)+'" stroke="#0b5a2b" stroke-width="28" stroke-dasharray="2 3"/>';
    /* fist: palm, four curled fingers with knuckles, a wrapped thumb and little claws */
    var deg=Math.atan2(Wy-Ey,Wx-Ex)*180/Math.PI;
    /* the thumb goes on the side of the fist that faces up, or toward the body when the arm hangs down */
    var fl=Math.hypot(Wx-Ex,Wy-Ey)||1, tnx=-(Wy-Ey)/fl, tny=(Wx-Ex)/fl, tf=(-tny-.8*s*tnx)>=0?1:-1;
    A.d+='<g transform="translate('+n(Wx)+' '+n(Wy)+') rotate('+n(deg)+') scale(1.12 '+(tf*1.12)+')">'+WU_FIST+'</g>';
    if((s>0)!==(o.propHand==="l")) thumbTop='<g transform="translate('+n(Wx)+' '+n(Wy)+') rotate('+n(deg)+') scale(1.12 '+(tf*1.12)+')">'+WU_THUMB+'</g>';
    /* sleeve fold lines */
    A.d+='<path d="M'+n((Sx+Ex)/2-6)+' '+n((Sy+Ey)/2-4)+' q6 4 12 0" stroke="#0b5a2b" stroke-width="3" fill="none" stroke-linecap="round"/>';
  });
  out+=A.i+A.f+A.d;
  /* prop */
  if(o.prop&&o.propA>.02&&typeof PROPS!=="undefined"&&PROPS[o.prop]&&hand)
    out+='<g opacity="'+n(o.propA)+'" transform="translate('+n(hand[0])+' '+n(hand[1]-6)+') scale(1.3)">'+PROPS[o.prop]+'</g>'+thumbTop;
  /* head (scale .62 of the 300-wide drawing), then the turtleneck in front */
  var hs=.62, bob=o.still?0:Math.sin(t/600)*1.5;
  out+='<g transform="translate('+n(-150*hs)+' '+n(-180-156*hs+bob)+') scale('+hs+')">';
  out+=WU_HEAD.back;
  var blink=!o.still&&(t%4300)<140;
  if(blink) out+=WU_HEAD.shut; else {
    var lx=(o.look?o.look[0]:0)*4, ly=(o.look?o.look[1]:0)*3;
    out+=WU_HEAD.eyes+'<g transform="translate('+n(lx)+' '+n(ly)+')"><circle cx="122" cy="83" r="9" fill="url(#iris)"/><circle cx="123" cy="83" r="4.5" fill="#000"/><circle cx="119" cy="79.5" r="2.4" fill="#fff"/><circle cx="178" cy="83" r="9" fill="url(#iris)"/><circle cx="177" cy="83" r="4.5" fill="#000"/><circle cx="174" cy="79.5" r="2.4" fill="#fff"/></g>';
  }
  out+=WU_HEAD.muzzle;
  var jy=.7+.55*(o.talk||0);
  out+='<g transform="translate(0 120) scale(1 '+n(jy)+') translate(0 -120)">'+WU_HEAD.jaw+'</g>'+WU_HEAD.nose+'</g>';
  out+='<path d="M-40 -186 Q0 -170 40 -186 L44 -172 Q0 -154 -44 -172 Z" fill="#14833f" stroke="'+ink+'" stroke-width="4" stroke-linejoin="round"/>';
  out+='<path d="M-32 -180 l-1 9 M-20 -176 l-1 9 M-8 -174 v9 M4 -174 v9 M16 -176 l1 9 M28 -179 l1 9" stroke="#0b5a2b" stroke-width="2.5" stroke-linecap="round"/>';
  return {svg:out, hand:hand, mouth:[0,-180-156*hs+125*hs], chest:[0,-140], top:-180-156*hs};
}

PROPS.pointer='<g transform="rotate(86)"><rect x="-3" y="-64" width="6" height="74" rx="3" fill="#a26b36" stroke="#1d1a16" stroke-width="2.5"/><circle cx="0" cy="-64" r="5" fill="#f9c31d" stroke="#1d1a16" stroke-width="2.5"/></g>';
PROPS.magnifier='<g transform="rotate(-30)"><rect x="-4" y="-6" width="8" height="34" rx="3" fill="#a26b36" stroke="#1d1a16" stroke-width="2.5"/><circle cx="0" cy="-22" r="17" fill="#cfe8ff" fill-opacity=".55" stroke="#1d1a16" stroke-width="5"/><circle cx="0" cy="-22" r="17" fill="none" stroke="#f9c31d" stroke-width="2.5"/></g>';

/* ===== frames: the panel each banner's story plays on ===== */
var FRAMES={
  chalk:{C:"#f4f1e6",G:"#ffe07a",tx:"#f4f1e6",tf:"'Kaushan Script',cursive",ts:23,tw:.42,
    draw:'<rect x="440" y="38" width="330" height="222" rx="8" fill="#7a4b22" stroke="#1d1a16" stroke-width="4"/><rect x="452" y="50" width="306" height="190" rx="3" fill="url(#slate)"/><rect x="470" y="238" width="270" height="7" rx="2" fill="#a26b36" stroke="#1d1a16" stroke-width="2"/><rect x="690" y="233" width="20" height="6" rx="2" fill="#fffbe9"/>'},
  monitor:{C:"#dfe9f5",G:"#ffd84f",tx:"#dfe9f5",tf:"'Atkinson Hyperlegible',sans-serif",ts:19,tw:.55,
    draw:'<rect x="580" y="246" width="50" height="16" fill="#555b66" stroke="#1d1a16" stroke-width="3"/><rect x="552" y="258" width="106" height="9" rx="4" fill="#6b717c" stroke="#1d1a16" stroke-width="3"/><rect x="440" y="38" width="330" height="212" rx="12" fill="#2b2f36" stroke="#1d1a16" stroke-width="4"/><rect x="452" y="50" width="306" height="190" rx="4" fill="url(#screen)"/><g fill="#55606e"><circle cx="738" cy="58" r="3"/><circle cx="728" cy="58" r="3"/><circle cx="718" cy="58" r="3"/></g><circle cx="605" cy="245" r="2" fill="#7fe0a0"/>'},
  paper:{C:"#1d3557",G:"#0e6b34",tx:"#1d3557",tf:"'Kaushan Script',cursive",ts:23,tw:.42,
    draw:'<rect x="440" y="38" width="330" height="222" rx="10" fill="#c9a46a" stroke="#1d1a16" stroke-width="4"/><rect x="452" y="50" width="306" height="196" rx="3" fill="#fffdf3"/><g stroke="#a9c4e8" stroke-width="1.2"><path d="M452 118 H758 M452 137 H758 M452 156 H758 M452 175 H758 M452 194 H758 M452 213 H758 M452 232 H758"/></g><path d="M466 50 V246" stroke="#e58c8c" stroke-width="1.6"/><rect x="560" y="30" width="90" height="22" rx="6" fill="#b8bcc2" stroke="#1d1a16" stroke-width="3"/>'},
  forum:{C:"#1d1a16",G:"#0e6b34",tx:"#1d1a16",tf:"'Atkinson Hyperlegible',sans-serif",ts:19,tw:.55,
    draw:'<rect x="440" y="38" width="330" height="222" rx="12" fill="#dfe8df" stroke="#1d1a16" stroke-width="4"/><path d="M440 50 Q440 38 452 38 H758 Q770 38 770 50 V62 H440 Z" fill="#0e6b34"/><path d="M440 62 H770" stroke="#1d1a16" stroke-width="3"/><text x="456" y="55" font-family="\'Atkinson Hyperlegible\',sans-serif" font-weight="700" font-size="12" fill="#fff8e6">CLASS DISCUSSION BOARD</text><rect x="452" y="68" width="306" height="182" rx="6" fill="#fbfdfb"/>'}
};

var K={};
function mkK(F){
  K.C='stroke="'+F.C+'" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  K.G='stroke="'+F.G+'" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"';
  K.c=F.C; K.g=F.G; K.bg=F.bg;
  K.T=function(x,y,s,txt,fill,anchor){return '<text x="'+x+'" y="'+y+'" font-family="\'Atkinson Hyperlegible\',sans-serif" font-weight="700" font-size="'+s+'" fill="'+(fill||F.tx)+'"'+(anchor?' text-anchor="'+anchor+'"':'')+'>'+txt+'</text>'};
  K.arrow=function(x1,y,x2){var d=x2>x1?1:-1;return '<path d="M'+x1+' '+y+' H'+x2+' M'+(x2-7*d)+' '+(y-6)+' L'+x2+' '+y+' L'+(x2-7*d)+' '+(y+6)+'" '+K.G+'/>'};
  K.doc=function(x,y,w,h,lines,acc){var s='<path d="M'+x+' '+y+' H'+(x+w-10)+' L'+(x+w)+' '+(y+10)+' V'+(y+h)+' H'+x+' Z" '+(acc?K.G:K.C)+'/>';for(var i=0;i<(lines||0);i++)s+='<path d="M'+(x+7)+' '+(y+14+i*9)+' H'+(x+w-(i%3===2?20:8))+'" stroke="'+F.C+'" stroke-width="2" opacity=".7"/>';return s};
  K.bubble=function(x,y,w,h,right){var tx=right?x+w-22:x+16;return '<path d="M'+(x+8)+' '+y+' H'+(x+w-8)+' Q'+(x+w)+' '+y+' '+(x+w)+' '+(y+8)+' V'+(y+h-8)+' Q'+(x+w)+' '+(y+h)+' '+(x+w-8)+' '+(y+h)+' H'+(tx+10)+' L'+(tx+(right?14:-4))+' '+(y+h+10)+' L'+tx+' '+(y+h)+' H'+(x+8)+' Q'+x+' '+(y+h)+' '+x+' '+(y+h-8)+' V'+(y+8)+' Q'+x+' '+y+' '+(x+8)+' '+y+' Z" '+K.C+'/>'};
  K.check=function(x,y,s){s=s||1;return '<path d="M'+(x-8*s)+' '+y+' L'+(x-2*s)+' '+(y+7*s)+' L'+(x+9*s)+' '+(y-7*s)+'" stroke="#2fae5a" stroke-width="'+(4*s)+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'};
  K.cross=function(x,y,s){s=s||1;return '<path d="M'+(x-7*s)+' '+(y-7*s)+' L'+(x+7*s)+' '+(y+7*s)+' M'+(x+7*s)+' '+(y-7*s)+' L'+(x-7*s)+' '+(y+7*s)+'" stroke="#e5322d" stroke-width="'+(4*s)+'" stroke-linecap="round"/>'};
  K.box=function(x,y,w,h,label,acc,size){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="6" '+(acc?K.G:K.C)+'/>'+K.T(x+w/2,y+h/2+(size||12)*.36,size||12,label,acc?F.G:F.tx,"middle")};
  K.tag=function(x,y,label,col,w){w=w||label.length*7+16;return '<rect x="'+x+'" y="'+(y-11)+'" width="'+w+'" height="20" rx="10" fill="'+col+'"/>'+K.T(x+w/2,y+3.5,11,label,"#fff","middle")};
  K.person=function(x,y,col,s){s=s||1;col=col||F.C;return '<circle cx="'+x+'" cy="'+(y-14*s)+'" r="'+(8*s)+'" stroke="'+col+'" stroke-width="3" fill="none"/><path d="M'+(x-13*s)+' '+(y+12*s)+' Q'+(x-13*s)+' '+(y-3*s)+' '+x+' '+(y-3*s)+' Q'+(x+13*s)+' '+(y-3*s)+' '+(x+13*s)+' '+(y+12*s)+'" stroke="'+col+'" stroke-width="3" fill="none" stroke-linecap="round"/>'};
  K.star=function(x,y,r,fill){var p='';for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p+=(i?'L':'M')+(x+Math.cos(a)*rr).toFixed(1)+' '+(y+Math.sin(a)*rr).toFixed(1)+' '}return '<path d="'+p+'Z" fill="'+(fill||'none')+'" '+K.G.replace('fill="none"','')+'/>'};
  K.clock=function(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+K.C+'/><path d="M'+x+' '+(y-r*.6)+' V'+y+' L'+(x+r*.45)+' '+(y+r*.3)+'" '+K.G+'/>'};
  K.lock=function(x,y){return '<rect x="'+(x-14)+'" y="'+y+'" width="28" height="22" rx="4" '+K.C+'/><path d="M'+(x-9)+' '+y+' V'+(y-7)+' Q'+x+' '+(y-20)+' '+(x+9)+' '+(y-7)+' V'+y+'" '+K.C+'/><circle cx="'+x+'" cy="'+(y+10)+'" r="3" fill="'+F.G+'"/>'};
  K.mag=function(x,y,r){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" '+K.G+'/><path d="M'+(x+r*.7)+' '+(y+r*.7)+' L'+(x+r*1.5)+' '+(y+r*1.5)+'" stroke="'+F.G+'" stroke-width="5" stroke-linecap="round"/>'};
  K.table=function(x,y,c,r,cw,rh){var s='<rect x="'+x+'" y="'+y+'" width="'+c*cw+'" height="'+r*rh+'" '+K.C+'/><rect x="'+x+'" y="'+y+'" width="'+c*cw+'" height="'+rh+'" fill="'+F.G+'" opacity=".35"/>';for(var i=1;i<c;i++)s+='<path d="M'+(x+i*cw)+' '+y+' V'+(y+r*rh)+'" stroke="'+F.C+'" stroke-width="1.5"/>';for(var j=1;j<r;j++)s+='<path d="M'+x+' '+(y+j*rh)+' H'+(x+c*cw)+'" stroke="'+F.C+'" stroke-width="1.5"/>';return s};
  K.bars=function(x,y,vals,w){var s='<path d="M'+x+' '+(y-60)+' V'+y+' H'+(x+vals.length*(w+8)+6)+'" '+K.C+'/>';vals.forEach(function(v,i){s+='<rect x="'+(x+6+i*(w+8))+'" y="'+(y-v)+'" width="'+w+'" height="'+v+'" fill="'+F.G+'" opacity="'+(i===vals.length-1?1:.6)+'"/>'});return s};
  K.screen=function(x,y,w,h){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="4" '+K.C+'/><path d="M'+x+' '+(y+9)+' H'+(x+w)+'" stroke="'+F.C+'" stroke-width="1.5"/><circle cx="'+(x+6)+'" cy="'+(y+4.5)+'" r="1.8" fill="'+F.G+'"/>'};
  K.face=function(x,y,mood){var m=mood==="happy"?'M'+(x-7)+' '+(y+4)+' Q'+x+' '+(y+11)+' '+(x+7)+' '+(y+4):mood==="sad"?'M'+(x-7)+' '+(y+9)+' Q'+x+' '+(y+2)+' '+(x+7)+' '+(y+9):'M'+(x-5)+' '+(y+6)+' a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0';
    return '<circle cx="'+x+'" cy="'+y+'" r="16" '+K.C+'/><circle cx="'+(x-6)+'" cy="'+(y-4)+'" r="2" fill="'+F.C+'"/><circle cx="'+(x+6)+'" cy="'+(y-4)+'" r="2" fill="'+F.C+'"/><path d="'+m+'" '+K.G+'/>'};
  K.robot=function(x,y){return '<rect x="'+(x-18)+'" y="'+(y-16)+'" width="36" height="30" rx="7" '+K.C+'/><path d="M'+x+' '+(y-16)+' V'+(y-24)+'" '+K.C+'/><circle cx="'+x+'" cy="'+(y-27)+'" r="3" fill="'+F.G+'"/><circle cx="'+(x-7)+'" cy="'+(y-3)+'" r="3.5" fill="'+F.G+'"/><circle cx="'+(x+7)+'" cy="'+(y-3)+'" r="3.5" fill="'+F.G+'"/><path d="M'+(x-7)+' '+(y+7)+' H'+(x+7)+'" '+K.C+'/>'};
  K.pencil=function(x,y,rot){return '<g transform="translate('+x+' '+y+') rotate('+(rot||35)+')"><rect x="-5" y="-30" width="10" height="44" fill="'+F.G+'"/><path d="M-5 14 L0 26 L5 14 Z" fill="'+F.C+'"/></g>'};
}

/* ===== build and run a banner from a config ===== */
window.runBanner=function(cfg){
  var F=FRAMES[cfg.frame||"chalk"]; mkK(F);
  var N=cfg.chips||0, rows=N>4?2:1, slides=cfg.slides, LASTS=slides.length-1;
  function fit(txt,size,max,k){return (txt.length*size*k>max)?' textLength="'+max+'" lengthAdjust="spacingAndGlyphs"':''}
  var svg='<svg viewBox="0 0 1000 300" preserveAspectRatio="xMidYMid meet" role="img" aria-labelledby="t d"><title id="t">'+cfg.label+': '+cfg.title.join(' ')+'</title><desc id="d">'+cfg.desc+'</desc>'+
  '<defs><radialGradient id="bg" cx=".5" cy=".6" r=".75"><stop offset="0" stop-color="#16743c"/><stop offset=".65" stop-color="#0a4724"/><stop offset="1" stop-color="#052614"/></radialGradient>'+
  '<linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5a2b"/><stop offset="1" stop-color="#4a2c12"/></linearGradient>'+
  '<linearGradient id="fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84f"/><stop offset="1" stop-color="#f1b414"/></linearGradient>'+
  '<linearGradient id="sweater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c9a4c"/><stop offset="1" stop-color="#0b5a2b"/></linearGradient>'+
  '<radialGradient id="iris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8ff0b0"/><stop offset=".5" stop-color="#1fae57"/><stop offset="1" stop-color="#0a5e2c"/></radialGradient>'+
  '<linearGradient id="slate" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#21352b"/><stop offset="1" stop-color="#14231b"/></linearGradient>'+
  '<linearGradient id="screen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16314a"/><stop offset="1" stop-color="#0d1d2d"/></linearGradient>'+
  '<clipPath id="wipe"><rect id="wipeR" x="-4" y="-4" width="0" height="210"/></clipPath>'+
  '<filter id="drop" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#000" flood-opacity=".35"/></filter></defs>'+
  '<rect width="1000" height="300" fill="url(#bg)"/><rect y="270" width="1000" height="30" fill="url(#floor)"/><rect y="266" width="1000" height="6" fill="#f9c31d"/>'+
  '<path d="M0 0 H1000 V14 Q750 36 500 20 Q250 36 0 14 Z" fill="#0c6a33"/><path d="M0 14 Q250 36 500 20 Q750 36 1000 14" stroke="#f9c31d" stroke-width="4" fill="none"/>'+
  '<g filter="url(#drop)"><text x="30" y="70" font-family="Anton,Impact,sans-serif" font-size="18" letter-spacing="2" fill="#f9c31d">'+cfg.label+'</text>'+
  '<text x="30" y="110" font-family="Anton,Impact,sans-serif" font-size="30" letter-spacing="1" fill="#fff8e6" stroke="#07421f" stroke-width="5" paint-order="stroke"'+fit(cfg.title[0],30,250,.5)+'>'+cfg.title[0]+'</text>'+
  '<text x="30" y="154" font-family="Anton,Impact,sans-serif" font-size="42" letter-spacing="2" fill="#f9c31d" stroke="#07421f" stroke-width="6" paint-order="stroke"'+fit(cfg.title[1],42,250,.5)+'>'+cfg.title[1]+'</text></g>'+
  '<g font-family="\'Atkinson Hyperlegible\',sans-serif" font-size="15" fill="#fff8e6">'+cfg.bullets.map(function(b,i){return '<text x="30" y="'+(186+i*22)+'"'+(i?'':' font-weight="700"')+fit(b,15,262,.52)+'>'+b+'</text>'}).join('')+'</g>'+
  '<g filter="url(#drop)">'+F.draw+'</g>';
  if(cfg.rec) svg+='<g transform="translate(690 24)"><rect width="92" height="26" rx="13" fill="#1d1a16" stroke="#f9c31d" stroke-width="2"/><circle id="recdot" cx="15" cy="13" r="6" fill="#e5322d"/><text id="clock" x="27" y="18" font-family="Anton,Impact,sans-serif" font-size="14" letter-spacing="1" fill="#fff8e6">REC 0:00</text></g>';
  else if(cfg.badge) svg+='<g transform="translate('+(782-cfg.badge.length*8-30)+' 24)"><rect width="'+(cfg.badge.length*8+30)+'" height="26" rx="13" fill="#1d1a16" stroke="#f9c31d" stroke-width="2"/><text x="'+(cfg.badge.length*4+15)+'" y="18" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="14" letter-spacing="1" fill="#ffe07a">'+cfg.badge+'</text></g>';
  svg+='<g transform="'+((cfg.prop&&cfg.prop!=="pointer")?'translate(482 53) scale(.9)':'translate(452 50)')+'"><g clip-path="url(#wipe)"><g id="board"></g></g></g>'+
  '<g transform="translate(792 0)"><text x="94" y="70" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="19" letter-spacing="1.5" fill="#f9c31d"'+fit(cfg.chipsTitle,19,186,.5)+'>'+cfg.chipsTitle+'</text><g id="chips"></g>'+
  (cfg.extra?'<g transform="translate(94 '+(rows===2?214:184)+')"><rect id="exBox" x="-80" y="-16" width="160" height="32" rx="16" fill="#07421f" stroke="#f9c31d" stroke-width="3"/><text id="exTx" y="6" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="16" letter-spacing="1.2" fill="#ffe07a"'+fit(cfg.extra,16,140,.5)+'>'+cfg.extra+'</text></g>':'')+'</g>'+
  '<g id="stamp" opacity="0"><rect x="-120" y="-25" width="240" height="50" rx="8" fill="#fff8e6" stroke="#b3261e" stroke-width="5"/><text x="0" y="12" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="30" letter-spacing="2" fill="#b3261e"'+fit(cfg.stamp,30,220,.5)+'>'+cfg.stamp+'</text></g>'+
  '<g id="cat"></g></svg>';
  document.body.insertAdjacentHTML("beforeend",svg);

  var SVGNS="http://www.w3.org/2000/svg";
  function el(tag,attrs,parent){var e=document.createElementNS(SVGNS,tag);for(var k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e}
  var chipsG=document.getElementById("chips"), chips=[], chipP=[];
  for(var i=1;i<=N;i++){
    var inRow=rows===2?Math.ceil(N/2):N, r=rows===2&&i>inRow?1:0, idx=r?i-inRow-1:i-1, cnt=r?N-inRow:inRow;
    var x=94+(idx-(cnt-1)/2)*44, y=rows===2?116+r*46:126;
    var g=el("g",{transform:"translate("+x+" "+y+")"},chipsG);
    var c=el("circle",{r:18,fill:"#07421f",stroke:"#f9c31d","stroke-width":3},g);
    var tx=el("text",{y:7,"text-anchor":"middle","font-family":"Anton,Impact,sans-serif","font-size":19,fill:"#ffe07a"},g); tx.textContent=i;
    var ck=el("path",{d:"M-8 0 L-2 7 L9 -7",fill:"none",stroke:"#07421f","stroke-width":5,"stroke-linecap":"round","stroke-linejoin":"round","stroke-dasharray":30,"stroke-dashoffset":30},g);
    chips.push({c:c,tx:tx,ck:ck}); chipP[i]=0;
  }
  chipP[0]=0; var exP={v:0};
  var S={f:0,talk:0,hop:0,wipe:0,stamp:0,propA:1};
  var catG=document.getElementById("cat"), board=document.getElementById("board"), wipeR=document.getElementById("wipeR");
  var stampG=document.getElementById("stamp"), recdot=document.getElementById("recdot"), clock=document.getElementById("clock");
  var exBox=document.getElementById("exBox"), exTx=document.getElementById("exTx");
  var catBase="cat-"+(cfg.prop||"pointer");
  var showCat=catSprites(catG,[catBase+"-idle",catBase+"-talk",catBase+"-blink","cat-cheer"],{w:520,h:600,fx:211,fy:544,sc:.46});
  var CX=(cfg.prop&&cfg.prop!=="pointer")?366:350;
  var life=catLife({svg:document.querySelector("svg"),sprites:showCat,base:catBase,head:[CX+10,105],box:[CX-75,50,CX+60,272],cols:80});
  var slide=0, secs=0, pose=(cfg.prop&&cfg.prop!=="pointer")?{r:[16,4],l:[78,-62]}:{r:[16,4],l:[50,128]};
  function n1(v){return Math.round(v*10)/10}
  function boardSvg(k,t){
    var sl=slides[k], tw=F.tf.indexOf("Kaushan")>=0;
    return '<text x="14" y="'+(cfg.frame==="forum"?38:34)+'" font-family="'+F.tf+'" font-weight="700" font-size="'+F.ts+'" fill="'+F.G+'"'+fit(sl.t,F.ts,280,F.tw)+'>'+sl.t+'</text>'+
      K.T(14,cfg.frame==="forum"?60:58,13.5,sl.a||"").replace("<text ","<text"+fit(sl.a||"",13.5,280,.53)+" ")+K.T(14,cfg.frame==="forum"?78:77,13.5,sl.b||"").replace("<text ","<text"+fit(sl.b||"",13.5,280,.53)+" ")+(sl.icon?sl.icon(K,t):"");
  }
  function frame(t){
    var talk=S.talk*(reduce?0:Math.max(0,Math.sin(t/95)));
    var look=life.tick(t), idle=catFrame(catBase,{t:t,still:reduce,talk:talk});
    if(S.f>.5||life.over||t<life.growlUntil) showCat("cat-cheer",idle);
    else if(look) showCat(look,idle);
    else showCat(idle);
    var hop=-Math.sin(Math.min(1,S.hop)*Math.PI)*8;
    if(life.over&&!reduce) hop-=Math.abs(Math.sin(t/140))*6;
    catG.setAttribute("transform","translate("+CX+" "+n1(271+hop)+")"+breath(t));
    board.innerHTML=boardSvg(slide,t);
    wipeR.setAttribute("width",n1(320*S.wipe));
    for(var i=1;i<=N;i++){
      var p=chipP[i], ch=chips[i-1];
      ch.c.setAttribute("fill",p>.3?"#f9c31d":"#07421f");
      ch.c.setAttribute("r",n1(18+Math.sin(Math.min(1,p)*Math.PI)*5));
      ch.ck.setAttribute("stroke-dashoffset",n1(30*(1-p)));
      ch.tx.setAttribute("opacity",n1(1-Math.min(1,p*1.6)));
    }
    if(exBox){exBox.setAttribute("fill",exP.v>.3?"#f9c31d":"#07421f");exTx.setAttribute("fill",exP.v>.3?"#07421f":"#ffe07a")}
    if(recdot){recdot.setAttribute("opacity",reduce||(t%1000)<600?1:.2);var m=Math.floor(secs/60),s=Math.floor(secs%60);clock.textContent="REC "+m+":"+(s<10?"0":"")+s}
    stampG.setAttribute("opacity",n1(S.stamp));
    stampG.setAttribute("transform","translate(605 206) rotate(-6) scale("+n1(1+(1-S.stamp)*1.2)+")");
    requestAnimationFrame(frame);
  }
  function setStatic(k){
    slide=k; S.wipe=1; S.stamp=k===LASTS?1:0; S.talk=0; S.f=k===LASTS&&reduce?1:0; S.propA=S.f?0:1;
    var done=0, ex=0; for(var j=0;j<=k;j++){if(slides[j].chip)done=Math.max(done,slides[j].chip);if(slides[j].extra)ex=1}
    if(k===LASTS){done=N;ex=1}
    for(var i=1;i<=N;i++) chipP[i]=i<=done?1:0; exP.v=ex;
    secs=k===LASTS?(cfg.recEnd||574):0;
  }
  async function show(k,tk,hold){
    await tween(S,"wipe",0,250,"inOut",tk);
    if(tk!==token) return;
    slide=k; S.hop=0; tween(S,"hop",1,450,"out",tk); S.talk=1;
    var sl=slides[k];
    if(sl.chip) tween(chipP,sl.chip,1,700,"inOut",tk);
    if(sl.extra) tween(exP,"v",1,500,"inOut",tk);
    await tween(S,"wipe",1,900,"lin",tk);
    await wait(hold,tk); S.talk=0;
  }
  async function loop(){
    var tk=token, hold=cfg.hold||2300, recEnd=cfg.recEnd||574;
    while(tk===token){
      setStatic(0); S.wipe=0; S.stamp=0; for(var i=1;i<=N;i++) chipP[i]=0; exP.v=0; secs=0;
      var perSec=recEnd/((LASTS-1)*(hold+1150)/1000);
      var ct=setInterval(function(){if(slide>0&&slide<LASTS)secs=Math.min(recEnd,secs+perSec*.3)},300);
      await show(0,tk,1500);
      for(var k=1;k<LASTS;k++) await show(k,tk,hold);
      clearInterval(ct); secs=Math.max(secs,recEnd-14);
      await show(LASTS,tk,300);
      tween(S,"f",1,450,"out",tk); tween(S,"propA",0,300,"out",tk);
      await tween(S,"stamp",1,450,"back",tk);
      await wait(3800,tk);
      await tween(S,"stamp",0,400,"inOut",tk);
      tween(S,"propA",1,400,"inOut",tk);
      await tween(S,"f",0,500,"inOut",tk);
    }
  }
  setStatic(reduce?LASTS:0);
  requestAnimationFrame(frame);
  if(!reduce){
    var started=false, go=function(){if(!started){started=true;loop()}};
    if("IntersectionObserver" in window) new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)go()})},{threshold:[.3]}).observe(document.querySelector("svg"));
    else go();
  }
  window.__ban={S:S,setStatic:setStatic,count:slides.length,go:function(k){token++;setStatic(k)},cheer:function(){S.f=1;S.propA=0}};
};
window.wuCat=wuCat; window.catSprites=catSprites; window.catFrame=catFrame; window.catLife=catLife; window.catBreath=breath;
})();
