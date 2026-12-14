/* ===== Desktop screen views =====
   Each .desk[data-scene] becomes a monitor showing a generic chat app (no real brand),
   with Previous/Next steps. Each step highlights one part of the screen and explains it. */
(function(){
"use strict";
function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
var I = {
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16Z"/></svg>',
  gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  ghost:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2.5"><path d="M4 5h16v11H9l-5 4Z"/></svg>',
  clip:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="m20 11-8.5 8.5a5 5 0 0 1-7-7L13 4a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-3-3L14 7"/></svg>',
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  stop:'<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor"/></svg>',
  copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>',
  regen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.7M20 4v5h-5"/></svg>',
  up2:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 11v9H4v-9Zm0 0 4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/></svg>',
  down:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" style="transform:scaleY(-1)"><path d="M7 11v9H4v-9Zm0 0 4-7a2 2 0 0 1 3 2l-1 4h5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 16.8 20H7"/></svg>',
  leaf:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 19c0-8 5-14 15-15-1 10-7 15-15 15Zm0 0 7-7" stroke="#fff" stroke-width="1.5"/></svg>',
  lock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  globe:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" width="14" height="14"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  ptr:'<svg viewBox="0 0 24 24" class="dk-ptr"><path d="M5 2l14 11-6.5 1 3.8 7.4-2.6 1.3-3.8-7.4L5 20Z" fill="#fff" stroke="#111" stroke-width="1.4" stroke-linejoin="round"/></svg>'
};
function K(k){ return ' data-k="' + k + '"'; }

/* render one screen from a state object */
function screen(s){
  var h = '<div class="scr">';
  h += '<div class="bw-tabs"><span class="bw-dots"><i></i><i></i><i></i></span><span class="bw-tab"><span style="color:#3f7f4a">' + I.leaf.replace('<svg','<svg width="13" height="13"') + '</span><b>' + esc(s.tab || "AI Chat") + '</b><span class="x">×</span></span></div>';
  h += '<div class="bw-url">‹ › ↻<span class="bar">' + I.lock + 'chat.example.com</span></div>';
  h += '<div class="ap">';
  // sidebar
  h += '<div class="ap-side"><span class="ap-newbtn"' + K("new") + '>' + I.edit + 'New chat</span>';
  h += '<div' + K("hist") + '><div class="ap-h">Recent</div>';
  (s.hist || ["Fraction practice ideas","Parent newsletter draft","Butterfly unit vocab","Field trip permission slip"]).forEach(function(t, i){ h += '<div class="ap-item' + (i === s.histOn ? " on" : "") + '"' + K("hist-" + i) + '>' + esc(t) + '</div>'; });
  h += '</div><div class="ap-user"' + K("user") + '><span class="ap-av">JR</span>Your account<span class="gear"' + K("settings") + '>' + I.gear + '</span></div></div>';
  // main
  h += '<div class="ap-main"><div class="ap-top"><span class="ap-model"' + K("model") + '>Model <small>Standard</small> ▾</span><span class="ap-ic"' + K("temp") + '>' + I.ghost + '</span></div>';
  if(s.empty){
    h += '<div class="ap-feed"><div class="ap-empty"><h3>How can I help you today?</h3></div>' + comp(s) + '</div>';
  } else {
    h += '<div class="ap-feed"' + K("feed") + '><div class="ap-col">';
    if(s.banner) h += '<div class="ap-banner"' + K("banner") + '>⚠ <span><b>This conversation is getting long.</b> Start a new chat for best results.</span></div>';
    (s.msgs || []).forEach(function(m){
      if(m.you){ h += '<div class="m-you"' + (m.k ? K(m.k) : "") + '>' + esc(m.you) + '</div>'; return; }
      if(m.searched) h += '<div class="m-src"' + K("searched") + '>' + I.globe + 'Searched the web · 4 sources</div>';
      h += '<div class="m-ai"' + (m.k ? K(m.k) : "") + '><span class="lg">' + I.leaf + '</span><div class="tx">' + esc(m.ai) + (m.typing ? '<span class="cur"></span>' : '') + '</div></div>';
      if(m.chips) h += '<div class="m-chips"' + K("chips") + '>' + m.chips.map(function(c, i){ return '<span class="m-chip">' + (i+1) + ' · ' + esc(c) + '</span>'; }).join("") + '</div>';
      if(m.acts) h += '<div class="m-acts"' + K("acts") + '>' + (m.ver ? '<span class="m-ver"' + K("ver") + '>‹ ' + m.ver + ' ›</span>' : '') + '<span class="ap-ic"' + K("copy") + '>' + I.copy + '</span><span class="ap-ic"' + K("regen") + '>' + I.regen + '</span><span class="ap-ic">' + I.up2 + '</span><span class="ap-ic">' + I.down + '</span></div>';
    });
    h += '</div></div>' + comp(s);
  }
  h += '<div class="ap-foot"' + K("foot") + '>AI can make mistakes. Check important information.</div>';
  if(s.dialog) h += dialog(s.dialog);
  h += '</div></div></div>';
  return h;
}
function comp(s){
  var t = s.typed;
  var h = '<div class="ap-comp"' + K("comp") + '><div class="in' + (t ? '' : ' ph') + '">' + (t ? esc(t) + '<span class="caret"></span>' : 'Message the assistant…') + '</div>';
  h += '<div class="row2"><span class="ap-ic"' + K("attach") + '>' + I.clip + '</span>';
  h += '<span class="ap-send' + (t || s.busy ? ' on' : '') + '"' + K("send") + '>' + (s.busy ? I.stop : I.up) + '</span></div></div>';
  return h;
}
function dialog(d){
  var tabs = ["General","Personalization","Data controls"];
  var h = '<div class="ap-dim"><div class="ap-dlg"><div class="tabs"><b>Settings</b>' + tabs.map(function(t){ return '<span class="' + (t === d.tab ? "on" : "") + '"' + K("tab-" + t.split(" ")[0].toLowerCase()) + '>' + t + '</span>'; }).join("") + '</div><div class="pane">';
  if(d.tab === "Data controls"){
    h += '<h4>Data controls</h4>';
    h += '<div class="ap-set"' + K("train") + '><span class="lb">Use my chats to improve the model<small>When on, your conversations may be used to train future models.</small></span><span class="tg' + (d.train ? " on" : "") + '"></span></div>';
    h += '<div class="ap-set"' + K("history") + '><span class="lb">Chat history<small>Delete all of your saved conversations.</small></span><span class="ap-btnline red">Delete all</span></div>';
    h += '<div class="ap-set"><span class="lb">Export data<small>Download a copy of your chats.</small></span><span class="ap-btnline">Export</span></div>';
  } else {
    h += '<h4>Personalization</h4>';
    h += '<div class="ap-set"' + K("memory") + '><span class="lb">Saved memory<small>Lets the app remember details across chats.</small></span><span class="tg' + (d.memory ? " on" : "") + '"></span></div>';
    h += '<div class="ap-set"' + K("manage") + '><span class="lb">What it remembers<small>"Teaches 2nd grade" · "Prefers short lists"</small></span><span class="ap-btnline">Manage</span></div>';
    h += '<div class="ap-set"' + K("custom") + '><span class="lb">Custom instructions<small>Notes the app adds to every new chat.</small></span><span class="ap-btnline">Edit</span></div>';
  }
  return h + '</div></div></div>';
}

/* ---------- scenes ---------- */
var A = function(o){ var r = {}; for(var k in base) r[k] = base[k]; for(var j in o) r[j] = o[j]; return r; };
var base = {histOn:0, msgs:[{you:"Give me 3 warm-up questions about fractions for 4th grade."},{ai:"Here are three warm-up questions:\n1. Which is bigger, 1/2 or 1/4? How do you know?\n2. If a pizza has 8 slices and you eat 2, what fraction is left?\n3. Draw a picture that shows 3/4.", acts:true}]};
var fracPrompt = "Write 6 practice questions on equivalent fractions for my 4th graders, several of whom are still building reading skills. Number them and put an answer key at the end.";
var fracAns = "Here are 6 practice questions on equivalent fractions:\n\n1. Shade 1/2 of the fraction strip. Now shade 2/4. What do you notice?\n2. Fill in the blank: 1/3 = ?/6\n3. Is 2/8 the same as 1/4? Draw it to show.\n4. Fill in the blank: 3/4 = 6/?\n5. Circle the fraction equal to 1/2: 2/3, 3/6, 1/4\n6. Maya ate 2/6 of a pizza. Write another fraction for the same amount.\n\nAnswer key: 1. They cover the same amount. 2. 2   3. Yes   4. 8   5. 3/6   6. 1/3";
var insects = [{you:"My class is 2nd grade and we're studying insects."},{ai:"Sounds fun! How can I help with your insect unit?"},{you:"Give me 3 fun facts for my class."},{ai:"Here are 3 facts for 2nd graders:\n1. Insects have six legs.\n2. Ants can carry many times their own weight.\n3. Butterflies taste with their feet!", acts:true}];
var SCENES = {
  "first-look": {title:"What it looks like on your screen", steps:[
    [A({}), "new", "This is a typical AI chat app in a web browser. Most look a lot like this. In the top-left corner is <b>New chat</b>, which starts a fresh conversation with a clean board."],
    [A({}), "hist", "Under <b>Recent</b> is your chat history. The app saves each conversation here so you can reopen it later."],
    [A({}), "model", "At the top is the <b>model picker</b>. Some apps let you choose which model answers. If you aren't sure, leave it on the default."],
    [A({}), "feed", "The middle is the <b>conversation</b>. Your messages are on the right, and the replies are on the left. Everything in the replies is written by the model."],
    [A({}), "comp", "At the bottom is the <b>message box</b>. This is where you type your prompt."],
    [A({}), "attach", "The <b>paperclip</b> attaches a file or picture to your message. Check your district's rules before you upload anything."],
    [A({}), "foot", "Notice the small print: <b>AI can make mistakes</b>. Most apps show a reminder like this, and you'll learn why in Part 3."]
  ]},
  "prompting": {title:"Sending a prompt, step by step", steps:[
    [{empty:true, histOn:-1}, "comp", "Click <b>New chat</b> and you'll see an empty screen and a message box. Click inside the box."],
    [{empty:true, histOn:-1, typed:fracPrompt}, "comp", "Type your prompt the way you'd explain the job to a colleague. To start a new line without sending, press <b>Shift + Enter</b>."],
    [{empty:true, histOn:-1, typed:fracPrompt}, "send", "When you're ready, press <b>Enter</b> or click the <b>arrow</b> to send."],
    [{histOn:-1, busy:true, msgs:[{you:fracPrompt},{ai:"Here are 6 practice questions on equivalent fractions:\n\n1. Shade 1/2 of the fraction strip. Now shade 2/4. What do you", typing:true}]}, "send", "The reply appears a few words at a time. While it's writing, the arrow turns into a <b>Stop</b> button, which you can use if it's heading the wrong way."],
    [{histOn:-1, msgs:[{you:fracPrompt},{ai:fracAns, acts:true, k:"reply"}]}, "reply", "When it finishes, read it like a first draft. Is it right? Does it fit your students? You can always reply with a follow-up, like \"Make the wording simpler.\""]
  ]},
  "output": {title:"Getting another version", steps:[
    [{msgs:[{you:"Give me a one-sentence way to explain what a noun is to 2nd graders."},{ai:"A noun is a word that names a person, place, or thing, like \"teacher,\" \"park,\" or \"ball.\"", acts:true}]}, "acts", "Under each reply is a small row of buttons. In some apps they only show up when you move your mouse over the reply."],
    [{msgs:[{you:"Give me a one-sentence way to explain what a noun is to 2nd graders."},{ai:"A noun is a word that names a person, place, or thing, like \"teacher,\" \"park,\" or \"ball.\"", acts:true}]}, "regen", "Click the circular arrow (<b>regenerate</b>, sometimes called \"retry\") to have it write the answer again."],
    [{msgs:[{you:"Give me a one-sentence way to explain what a noun is to 2nd graders."},{ai:"A noun is a naming word. It tells us who or what, like \"dog,\" \"school,\" or \"mom.\"", acts:true, ver:"2 / 2"}]}, "ver", "You get a new version. Use the little arrows to flip between versions and keep the one you like."],
    [{msgs:[{you:"Give me a one-sentence way to explain what a noun is to 2nd graders."},{ai:"A noun is a naming word. It tells us who or what, like \"dog,\" \"school,\" or \"mom.\"", acts:true, ver:"2 / 2"}]}, "copy", "Click <b>copy</b>, then paste it into your document. Edit it there like any draft."]
  ]},
  "longchat": {title:"What a long chat can look like", steps:[
    [{banner:true, msgs:[{you:"Now write a reading passage about hurricanes."},{ai:"Hurricanes are cyclonic systems that derive their energy from warm ocean water. As moist air rises and condenses, it releases latent heat…", acts:true}]}, "banner", "Some apps warn you when a conversation gets very long. Even without a warning, if replies start drifting (like this one, written far above 3rd grade), restate the key details or start a new chat with a short summary."]
  ]},
  "newchat": {title:"Starting a new chat", steps:[
    [{msgs:insects}, "feed", "You've been chatting about your insect unit. Everything here is on the model's \"whiteboard.\""],
    [{msgs:insects}, "new", "Click <b>New chat</b>."],
    [{empty:true, histOn:-1, hist:["Insect unit ideas","Fraction practice ideas","Parent newsletter draft","Butterfly unit vocab"]}, "hist-0", "You get a clean screen. The old conversation is still saved under <b>Recent</b>, and you can click it to go back. But this new chat can't see it."],
    [{histOn:-1, hist:["New chat","Insect unit ideas","Fraction practice ideas","Parent newsletter draft"], msgs:[{you:"Give me 3 fun facts for my class."},{ai:"Happy to! What grade do you teach, and what topic are you studying?", acts:true, k:"reply"}]}, "reply", "Ask the same question here and it has to ask you for the grade and topic again. Unless saved memory is on, each new chat starts from nothing."]
  ]},
  "search": {title:"When the app searches the web", steps:[
    [{msgs:[{you:"When is this year's state science test for 5th grade?"},{ai:"According to the state education department's testing calendar, the 5th-grade science test window opens in early May.[1] Schools choose dates within that window.[2]", searched:true, chips:["state-ed.example.gov","district.example.org"], acts:true}]}, "searched", "Some apps show when they've searched the web. Without a search, an answer about \"this year\" comes only from training, and it may be out of date."],
    [{msgs:[{you:"When is this year's state science test for 5th grade?"},{ai:"According to the state education department's testing calendar, the 5th-grade science test window opens in early May.[1] Schools choose dates within that window.[2]", searched:true, chips:["state-ed.example.gov","district.example.org"], acts:true}]}, "chips", "The numbered <b>sources</b> are links. Click each one and make sure the page really says what the answer claims."]
  ]},
  "privacy": {title:"Finding the privacy settings", steps:[
    [A({}), "settings", "Settings are usually behind your name or a <b>gear</b> in a corner of the screen."],
    [A({dialog:{tab:"Data controls", train:true}}), "train", "Look for a data or privacy section. Many apps have a switch like <b>\"Use my chats to improve the model.\"</b> The exact name is different in every app."],
    [A({dialog:{tab:"Data controls", train:false}}), "train", "Turn it off if your district asks you to. This switch doesn't make it OK to paste student records. Those still stay out."],
    [A({dialog:{tab:"Data controls", train:false}}), "history", "You can usually delete your saved conversations here too."],
    [A({dialog:{tab:"Personalization", memory:true}}), "manage", "Saved memory usually lives here. Click <b>Manage</b> to see what it has remembered about you, and delete anything you don't want carried into new chats."]
  ]}
};

/* ---------- build each figure ---------- */
function fit(box){
  var fitEl = box.querySelector(".desk-fit"), mon = box.querySelector(".desk-mon");
  var w = fitEl.clientWidth || 600, sc = Math.min(1, w / 1040);
  mon.style.transform = "scale(" + sc + ")";
  fitEl.style.height = Math.ceil(mon.offsetHeight * sc) + "px";
}
function place(box){
  var scr = box.querySelector(".scr"), hl = scr.querySelector(".hl");
  scr.querySelectorAll(".dk-badge,.dk-ptr").forEach(function(n){ n.remove(); });
  if(!hl) return;
  var r = hl.getBoundingClientRect(), b = scr.getBoundingClientRect(), sc = b.width / 1004 || 1;
  var x = (r.left - b.left) / sc, y = (r.top - b.top) / sc, w = r.width / sc, h = r.height / sc;
  var badge = document.createElement("span"); badge.className = "dk-badge"; badge.textContent = box._i + 1;
  badge.style.left = Math.max(2, Math.min(1004 - 30, x - 14)) + "px"; badge.style.top = Math.max(2, y - 14) + "px";
  scr.appendChild(badge);
  var tmp = document.createElement("div"); tmp.innerHTML = I.ptr; var p = tmp.firstChild;
  var px = x + Math.min(w * 0.6, w - 6), py = y + Math.min(h * 0.6, h - 4);
  if(w > 400 || h > 200){ px = x + w * 0.5; py = y + Math.min(h * 0.4, 120); }
  else if(w > 220 && h < 80){ px = x + w - 34; py = y + h * 0.55; }
  p.style.left = Math.min(1004 - 26, px) + "px"; p.style.top = Math.min(600 - 26, py) + "px";
  scr.appendChild(p);
}
document.querySelectorAll(".desk[data-scene]").forEach(function(box){
  var sc = SCENES[box.dataset.scene]; if(!sc) return;
  box.setAttribute("role", "group"); box.setAttribute("aria-label", sc.title);
  box.innerHTML = '<p class="dt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>' + esc(sc.title) + '</p>' +
    '<div class="desk-fit"><div class="desk-mon"><div class="desk-bezel"><div class="scr-host"></div></div><div class="desk-stand"></div><div class="desk-base"></div></div></div>' +
    '<div class="dk-cap"><span class="n"></span><p aria-live="polite"></p></div>' +
    '<div class="dk-nav"><button class="btn alt dk-prev" type="button">← Previous step</button><span class="dk-dots"></span><button class="btn teal dk-next" type="button">Next step →</button></div>' +
    '<p class="small">This is a generic example screen, not a real product. Your school\'s tool will look a little different, but you\'ll find the same parts.</p>';
  box._i = 0;
  var host = box.querySelector(".scr-host"), cap = box.querySelector(".dk-cap p"), n = box.querySelector(".dk-cap .n"), dots = box.querySelector(".dk-dots");
  var prev = box.querySelector(".dk-prev"), next = box.querySelector(".dk-next");
  sc.steps.forEach(function(){ dots.appendChild(document.createElement("i")); });
  if(sc.steps.length < 2){ prev.hidden = next.hidden = true; dots.hidden = true; }
  function show(){
    var st = sc.steps[box._i];
    host.innerHTML = screen(st[0]);
    var t = host.querySelector('[data-k="' + st[1] + '"]'); if(t) t.classList.add("hl");
    host.querySelector(".scr").setAttribute("aria-hidden", "true");
    cap.innerHTML = st[2];
    n.textContent = sc.steps.length > 1 ? "Step " + (box._i + 1) + " of " + sc.steps.length : "Look";
    [].forEach.call(dots.children, function(d, i){ d.classList.toggle("on", i === box._i); });
    prev.disabled = box._i === 0; next.disabled = box._i === sc.steps.length - 1;
    fit(box);
    requestAnimationFrame(function(){ place(box); });
  }
  prev.addEventListener("click", function(){ if(box._i > 0){ box._i--; show(); } });
  next.addEventListener("click", function(){ if(box._i < sc.steps.length - 1){ box._i++; show(); } });
  box._show = show;
  show();
});
function refit(){ document.querySelectorAll(".desk[data-scene]").forEach(function(b){ if(b._show && b.offsetParent){ fit(b); place(b); } }); }
window.addEventListener("resize", refit);
document.addEventListener("click", function(e){ if(e.target.closest("[data-go]")) setTimeout(refit, 30); });
window.addEventListener("popstate", function(){ setTimeout(refit, 30); });
window.DeskRefit = refit;
})();
