/* ===== Editable content for the Week 6 walkthrough: The Skyline Job ===== */
window.DECK = {
  id: "wu-ai-w6-walkthrough",
  dwell: 30,
  glossary: [
    ["Verify", "Check an AI claim against a reliable source before using it. AI can state myths, outdated facts, and made-up citations with total confidence."],
    ["Fabricated citation", "A source an AI tool invents: real-looking author, title, and journal that don't exist. Always look a source up."],
    ["Disclosure", "A note saying which AI tool was used, what it did, and what the student checked or changed."],
    ["Attribution", "Giving credit for work you didn't create yourself, including AI output and openly licensed material."],
    ["AI as a crutch", "When AI does the thinking a student is supposed to be practicing, so the student doesn't learn the skill."],
    ["AI-resistant assignment", "A design that collects evidence of each student's own reasoning, such as annotations, drafts, or an explanation of decisions. The goal is better evidence of learning, not a cheat-proof task."],
    ["AI-supported assignment", "A design where AI is intentionally part of the task, and students verify claims, make decisions, and explain what they kept, changed, or rejected."],
    ["Kept, changed, rejected log", "A short record of what a student did with each piece of AI output and why."],
    ["Student-facing AI rules", "Clear rules for an assignment: what AI use is allowed, what isn't, how to disclose it, and what to do without an approved tool."],
    ["Copyright", "Legal protection for original creative work. You need the right to copy or upload someone else's protected work."],
    ["Public domain", "Work no longer under copyright (or never protected), free for anyone to use, such as the U.S. Constitution."],
    ["Creative Commons (CC BY)", "An open license that lets you reuse work if you give credit."],
    ["Human authorship", "The human creative contribution that copyright requires. The U.S. Copyright Office has concluded that material generated entirely by AI isn't protected."]
  ]
};

window.WALK = {
  id: "wu-ai-w6-walkthrough", code: "W6", week: "Week 6", unit: "inspections",
  certTitle: "Your Master Builder's License",
  stamps: [
    ["tool", "Tools and thinking"], ["verify", "Red-tag it"], ["permit", "File the permit"], ["blueprints", "Two blueprints"],
    ["redesign", "Redesign"], ["rules", "Site rules"], ["own", "Blueprint rights"], ["copyright", "Copyright"], ["quiz", "Final walk-through"]
  ],
  req: {
    tool: ["flag:frame", "sort:sort-crutch"],
    verify: ["flag:redtag"],
    permit: ["mcq:mcq-disc", "mcq:mcq-cite"],
    blueprints: ["flag:bps", "mcq:mcq-bp"],
    redesign: ["sort:sort-redesign"],
    rules: ["sort:sort-rules"],
    own: ["sort:sort-own"],
    copyright: ["mcq:mcq-cr1", "mcq:mcq-cr2"],
    quiz: ["quiz:quiz"]
  },
  cheer: ["Passed inspection!", "Signed off!", "Plumb and level!", "Topping out!", "Up to code!", "Solid work!"],
  allDone: "Topped out!",
  meterColors: ["#ef7d00", "#f2b705", "#ef7d00", "#f2b705"],
  meterLabel: "Floors",
  meterLook: 0,
  confetti: ["#ffcc00", "#1f2428", "#e65100", "#0b4f8a", "#ffffff"],
  cert: { bg: "#4a5560", card: "#ffffff", ink: "#1f2428", frame: "#1f2428", accent: "#1f2428", accent2: "#e65100", muted: "#565d64",
    title: "Master Builder's License", font: '"Oswald"',
    line: "completed The Skyline Job, the Week 6 walkthrough: teaching students to verify and disclose AI use, AI-resistant and AI-supported assignment design, student AI rules, and copyright and attribution." },
  drawCert: function(x, W, H){
    x.save(); x.beginPath(); x.rect(93, 93, W-186, H-186); x.clip();
    [110, H-150].forEach(function(y){
      x.fillStyle = "#ffcc00"; x.fillRect(90, y, W-180, 40);
      x.fillStyle = "#1f2428"; for(var i=-40; i<W; i+=56){ x.beginPath(); x.moveTo(i, y+40); x.lineTo(i+28, y+40); x.lineTo(i+68, y); x.lineTo(i+40, y); x.closePath(); x.fill(); }
    });
    x.restore();
  }
};

/* animated builders (original characters) */
window.FIG = {
  looks: [["#455a64","#37474f","#ffcc00","#e65100"],["#1565c0","#263238","#ffffff","#e65100"],["#6d4c41","#37474f","#ffcc00","#e65100"],["#2e7d32","#263238","#e65100","#e65100"],["#37474f","#455a64","#ffcc00","#e65100"],["#0b4f8a","#263238","#ff8f00","#e65100"]],
  hats: ["hard"],
  outfit: "vest", vest: "#ff6d00",
  beard: function(i){ return i % 3 === 1; },
  tool: '<rect x="44" y="60" width="16" height="9" rx="2" fill="#ffcc00" stroke="#1f2428" stroke-width="1.2"/><rect x="46" y="68" width="6" height="11" rx="1.5" fill="#1f2428"/><rect x="59" y="63" width="8" height="2.4" fill="#9e9e9e"/>',
  carry: function(c){ return '<rect x="-8" y="-18" width="76" height="4" fill="'+c+'"/><rect x="-8" y="-6" width="76" height="4" fill="'+c+'"/><rect x="-8" y="-15" width="76" height="10" fill="'+c+'" opacity=".75"/>'; },
  pile: function(c, i){ return i % 2 ? '<span style="display:block;width:88px;height:14px;background:#d6d2c9;border:2px solid #8d8579"></span>' : '<span style="display:block;width:88px;height:14px;background:#e65100;border-top:3px solid #8a3200;border-bottom:3px solid #8a3200"></span>'; },
  pileStep: 15, pileMax: 7,
  pileColors: ["#e65100", "#e65100"],
  lines: {
    "The job board": ["Bigger jobs, better tools!", "Hard hats on.", "Safety first, then speed."],
    "The tool can't build alone": ["Tools need a builder!", "Practice the hammer first.", "Who's doing the thinking?"],
    "Red-tag it: verify AI output": ["Inspect before you build!", "Look up every source.", "Confident isn't correct."],
    "File the permit: disclose AI use": ["Paperwork matters!", "Name the tool.", "What did you change?"],
    "Two blueprints": ["Two ways to build.", "Show your reasoning.", "Use the tool on purpose."],
    "Redesign the job both ways": ["Raise the tower!", "Drafts are evidence.", "Kept, changed, rejected."],
    "Post the site rules": ["Rules at the gate!", "Clear beats clever.", "Sample output for everyone."],
    "Who owns the blueprints?": ["Check the rights!", "Follow the policy.", "Credit the creator."],
    "Can AI-made work be copyrighted?": ["Human authorship!", "Prompts alone aren't enough.", "Your choices count."],
    "Quick review": ["Final walk-through!", "Almost topped out!", "Check every floor."],
    "This week's lab": ["Two blueprints!", "Post your rules.", "Inspect every source."]
  }
};

/* content for the interactive stops */
window.W6 = {
  frame: {
    tool: "The nail gun fires with no one guiding it. Nails everywhere, studs crooked. A tool with no skilled builder makes a mess fast. AI output with no one checking it is the same.",
    hand: "The apprentice frames it by hand: slow, but every stud is straight, and the apprentice is learning the skill. When the goal is learning, students sometimes need the hammer, not the nail gun.",
    both: "A skilled builder with a nail gun frames it fast and straight. The tool multiplies skill; it doesn't replace it. That's AI used well: by someone who knows the job and checks the work."
  },
  claims: {
    ok1: [0, "Checks out. A biology text confirms that leaves are the main site of photosynthesis."],
    myth: [1, "Red tag: <b>a popular myth</b>. Astronauts report the Great Wall isn't visible to the naked eye from the Moon. AI repeats myths because they appear often in its training text."],
    old: [1, "Red tag: <b>outdated</b>. Pluto was reclassified as a dwarf planet in 2006. AI can mix old and current information."],
    ok2: [0, "Checks out. That's the freezing point of water at sea level."],
    cite: [1, "Red tag: <b>a fabricated citation</b>. Search for it and you won't find this article or journal. AI can invent sources that look real. Look up every one."]
  }
};
