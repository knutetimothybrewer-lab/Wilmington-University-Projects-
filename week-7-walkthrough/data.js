/* ===== Editable content for the Week 7 walkthrough: Opening Night ===== */
window.DECK = {
  id: "wu-ai-w7-walkthrough",
  dwell: 30,
  glossary: [
    ["Capstone lesson package", "The final submission: objectives, a timed sequence, slides or materials, a student-agency activity, accessibility supports, an assessment with a key or rubric, a prompt-and-revision log, and a short walkthrough."],
    ["First draft", "The complete lesson AI generates from your prompts. You verify it, revise it, and make the final decisions."],
    ["Prompt-and-revision log", "A short record of your prompts and what you kept, changed, or rejected from AI, and how you checked it."],
    ["Measurable objective", "A learning target that names what students will do in a way you can observe, such as explain, compare, or model, rather than understand."],
    ["Timed lesson sequence", "The run sheet of the lesson: each part with its minutes, adding up to the class period."],
    ["Student agency", "Real choice and voice for students: picking questions, sources, or how to show what they learned."],
    ["Accessibility supports", "Supports built into the lesson so every student can take part, such as captions, readable slides, and more than one way to respond."],
    ["Walkthrough", "A short written or recorded explanation of why you designed the lesson this way and how you'll know students learned."],
    ["Asynchronous peer feedback", "Colleagues review your lesson package on their own time and leave notes you use to revise."],
    ["Advocacy plan", "The Responsible AI Implementation and Advocacy Plan: a family letter, protected collaboration, policy recommendations, and a professional learning plan."],
    ["Protected collaboration", "Sharing lessons, prompts, and tool reviews with colleagues without sharing student data."],
    ["Capstone rubric", "Grades alignment, evidence of student thinking, verification and revision, and accessibility and responsible AI: the finished lesson and your judgment, not how much AI wrote."]
  ]
};

window.WALK = {
  id: "wu-ai-w7-walkthrough", code: "W7", week: "Week 7", unit: "scenes",
  certTitle: "Your Standing Ovation certificate",
  stamps: [
    ["draft", "Read-through"], ["pack", "Pack the show"], ["log", "Rehearsal notes"], ["voice", "Every voice"],
    ["peer", "Preview night"], ["speech", "Curtain speech"], ["policy", "Recommendations"], ["encore", "Encore"],
    ["critics", "Critics' review"], ["quiz", "Final bow"]
  ],
  req: {
    draft: ["flag:notes"],
    pack: ["sort:sort-pack"],
    log: ["sort:sort-log"],
    voice: ["mcq:mcq-agency", "mcq:mcq-access"],
    peer: ["ord:ord-peer"],
    speech: ["flag:adv", "mcq:mcq-letter"],
    policy: ["sort:sort-policy"],
    encore: ["mcq:mcq-pl", "mcq:mcq-collab"],
    critics: ["sort:sort-rubric"],
    quiz: ["quiz:quiz"]
  },
  cheer: ["Bravo!", "Encore!", "Brilliant!", "Curtain call!", "What a scene!", "Standing room only!", "Five stars!"],
  allDone: "Standing ovation!",
  meterColors: ["#c9971c", "#8e1023"],
  meterLabel: "Applause",
  meterLook: 1,
  confetti: ["#8e1023", "#c9971c", "#f2d27a", "#ffffff", "#5c0a16"],
  cert: { bg: "#121014", card: "#fffdf8", ink: "#1d1418", frame: "#c9971c", accent: "#8e1023", accent2: "#8a6510", muted: "#5e5055",
    title: "Standing Ovation", font: '"Abril Fatface"',
    line: "completed Opening Night, the Week 7 capstone walkthrough: generating a complete lesson with AI, verifying and revising it, keeping a prompt-and-revision log, using peer feedback, and planning responsible AI leadership and advocacy." },
  drawCert: function(x, W, H){
    x.strokeStyle = "#8e1023"; x.lineWidth = 10; x.strokeRect(112, 112, W-224, H-224);
    x.fillStyle = "#f2d27a";
    for(var i=130; i<W-120; i+=34){ [126, H-126].forEach(function(y){ x.beginPath(); x.arc(i, y, 6, 0, Math.PI*2); x.fill(); }); }
    for(var j=160; j<H-140; j+=34){ [126, W-126].forEach(function(xx){ x.beginPath(); x.arc(xx, j, 6, 0, Math.PI*2); x.fill(); }); }
  }
};

/* animated cast (original characters) */
window.FIG = {
  looks: [["#8e1023","#1d1418","#1d1418","#c9971c"],["#1d1418","#3a2b30","#8e1023","#c9971c"],["#c9971c","#1d1418","#1d1418","#8e1023"],["#2f4f7f","#1d1418","#8e1023","#c9971c"],["#5c0a16","#1d1418","#c9971c","#c9971c"],["#3e6b48","#1d1418","#1d1418","#8e1023"]],
  hats: ["top", "beret", "hair", "bun", "top", "hair"],
  outfit: "suit",
  tool: '<rect x="45" y="58" width="14" height="18" rx="1.5" fill="#fffdf8" stroke="#1d1418" stroke-width="1.2"/><rect x="47" y="62" width="10" height="1.4" fill="#1d1418"/><rect x="47" y="66" width="10" height="1.4" fill="#1d1418"/><rect x="47" y="70" width="7" height="1.4" fill="#1d1418"/>',
  carry: function(c){ return '<path d="M30 -20 L34 -10 L45 -10 L36 -4 L40 7 L30 0 L20 7 L24 -4 L15 -10 L26 -10 Z" fill="'+c+'" stroke="#5c0a16" stroke-width="1.5"/>'; },
  pile: function(c, i){ return '<span style="display:block;width:30px;height:16px;margin-left:'+((i%3)*22)+'px;border-radius:50% 50% 40% 40%;background:'+(i%2 ? '#8e1023' : '#c2185b')+';box-shadow:0 6px 0 -2px #2e6b34"></span>'; },
  pileStep: 9, pileMax: 8,
  pileColors: ["#c9971c", "#f2d27a"],
  lines: {
    "Tonight's program": ["Places, everyone!", "Ten scenes tonight!", "Break a leg!"],
    "The first read-through": ["From the top!", "Check every line.", "AI drafts, you direct."],
    "Pack the show": ["Don't forget the log!", "Pack the rubric.", "No pilot needed!"],
    "Rehearsal notes: the revision log": ["Kept, changed, rejected!", "How did you check it?", "Notes make the show."],
    "Give the cast a voice": ["Everyone gets a part!", "Choice and voice!", "Captions on!"],
    "Preview night: peer feedback": ["Notes from the preview!", "One strength, one idea.", "Revise and log it."],
    "The curtain speech: your advocacy plan": ["Speech time!", "Families first.", "Check that translation."],
    "Recommendations for the house": ["Be specific!", "Protect student data.", "Make it doable."],
    "The encore: keep learning": ["Encore! Encore!", "Dates and next steps.", "Share, never student data."],
    "The critics' review: the capstone rubric": ["Five stars for judgment!", "Not how much AI wrote.", "Alignment matters."],
    "Quick review": ["Final bow!", "Take it home!", "Curtain call!"],
    "Your capstone": ["Opening night is yours!", "Break a leg!", "Bravo, director!"]
  }
};

/* content for the interactive stops */
window.W7 = {
  lines: {
    obj: [1, "<b>Note: make the objective measurable.</b> \"Understand\" can't be observed. Try \"Students will model how water moves through evaporation, condensation, and precipitation.\""],
    ok1: [0, "This line works: a quick, low-stakes warm-up that connects to students' own experience."],
    fact: [1, "<b>Note: fix the science.</b> Evaporation happens at any temperature, not only at boiling. AI states errors confidently. Check every fact."],
    ok2: [0, "This line works: pairs build a model and choose how to present it, which builds student agency."],
    time: [1, "<b>Note: check the timing.</b> 5 + 15 + 20 + 25 + 10 = 75 minutes in a 50-minute class. Cut or move the lab."]
  },
  reviews: [
    ["The Daily Lesson", "★★★★★", "Objectives, activities, and the exit ticket fit together like a well-rehearsed cast."],
    ["Classroom Critic", "★★★★★", "The revision log shows real judgment: facts checked, timing fixed, one scene cut."],
    ["The Access Review", "★★★★★", "Captions, readable slides, and choices for every student. Nobody left in the wings."]
  ]
};
