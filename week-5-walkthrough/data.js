/* ===== Editable content for the Week 5 walkthrough: The Swole Academy ===== */
window.DECK = {
  id: "wu-ai-w5-walkthrough",
  dwell: 30,
  glossary: [
    ["Rubric-aligned feedback", "Comments tied to specific rubric rows that tell a student what's working and what to do next."],
    ["Suggested score", "A score an AI tool proposes. The teacher checks it against the student's work and makes the final decision."],
    ["Study buddy", "An AI tutor set up by the teacher: it uses approved materials, asks one question at a time, and gives hints before answers."],
    ["AI-writing detector", "A tool that estimates whether text was written by AI. It can miss AI-written work and flag human writing, so a score is never proof."],
    ["False positive", "When a detector flags honest work as AI-written."],
    ["False negative", "When a detector misses work that really was AI-written."],
    ["Detector bias", "When a detector flags some groups more often, such as non-native English writers."],
    ["Measurable objective", "A learning goal that names what students will do in a way you can observe, such as explain, compare, or solve."],
    ["Alignment", "When an assessment item measures exactly what its objective says."],
    ["Validity", "Whether an assessment measures what it's supposed to measure."],
    ["Reliability", "Whether an assessment gives consistent, accurate results. A wrong answer key or an ambiguous item hurts reliability."],
    ["Assessment bias", "When an item favors students with certain backgrounds or experiences that aren't part of the skill being tested."],
    ["Synthetic data", "Made-up data that looks realistic, used for practice without risking anyone's privacy."],
    ["De-identified data", "Data with names and other identifying details removed."],
    ["Progress monitoring", "Frequent, brief checks of a skill, graphed over time to see whether a student is on track toward a goal."],
    ["Aim line", "A line on a progress chart from the starting score to the goal, showing the expected rate of growth."],
    ["Measurable IEP goal", "A goal with a timeframe, condition, behavior, and criterion, so progress can be measured."],
    ["Eligibility and placement", "Decisions about whether a student qualifies for special education and where they're served. The IEP team makes them, never AI."]
  ]
};

window.WALK = {
  id: "wu-ai-w5-walkthrough", code: "W5", week: "Week 5", unit: "sets",
  certTitle: "Your Head Coach certificate",
  stamps: [
    ["grade", "AI scores"], ["feedback", "Coach talk"], ["buddy", "Training partner"], ["detect", "Juice-O-Meter"],
    ["fair", "Fair play"], ["align", "Train for the goal"], ["check", "Foam plates"], ["data", "Stat board"],
    ["goal", "Measurable goals"], ["judge", "Judges' table"], ["quiz", "Final set"]
  ],
  req: {
    grade: ["mcq:mcq-g1", "mcq:mcq-g2", "mcq:mcq-g3"],
    feedback: ["sort:sort-fb"],
    buddy: ["flag:buddy", "mcq:mcq-buddy"],
    detect: ["flag:scan", "mcq:mcq-detect"],
    fair: ["ord:ord-fair"],
    align: ["mcq:mcq-a1", "mcq:mcq-a2"],
    check: ["flag:foam"],
    data: ["sort:sort-data"],
    goal: ["mcq:mcq-goal1", "mcq:mcq-goal2"],
    judge: ["sort:sort-judge"],
    quiz: ["quiz:quiz"]
  },
  cheer: ["YEAH BUDDY!", "New PR!", "Gains!", "Beast mode!", "Spotted!", "Feel the burn!", "Chalk it up!", "Do you even rubric?"],
  allDone: "CHAMPION!",
  meterColors: ["#c8372a", "#2f6fd6", "#e6b422", "#3a9a4a"],
  meterLabel: "Plates",
  meterLook: 1,
  confetti: ["#c8372a", "#2f6fd6", "#e6b422", "#3a9a4a", "#ffffff"],
  cert: { bg: "#3a3330", card: "#ffffff", ink: "#16181d", frame: "#16181d", accent: "#c8372a", accent2: "#16181d", muted: "#555c66",
    title: "Head Coach", font: '"Bungee"',
    line: "completed The Swole Academy, the Week 5 walkthrough: checking AI-suggested grades and feedback, study buddies, responding fairly to detector reports, assessment quality, and progress monitoring with human judgment." },
  drawCert: function(x, W, H){
    function bar(y){
      x.fillStyle = "#8d96a0"; x.fillRect(W/2-360, y-5, 720, 10);
      [[-350,"#3a9a4a",74],[-322,"#e6b422",66],[-296,"#2f6fd6",58],[296,"#2f6fd6",58],[322,"#e6b422",66],[350,"#3a9a4a",74]].forEach(function(p){ x.fillStyle = p[1]; var w = 26, h = p[2]; x.beginPath(); if(x.roundRect) x.roundRect(W/2+p[0]-w/2, y-h/2, w, h, 6); else x.rect(W/2+p[0]-w/2, y-h/2, w, h); x.fill(); });
    }
    bar(140); bar(H-140);
    x.fillStyle = "#c8372a"; x.fillRect(90, 90, 18, H-180); x.fillRect(W-108, 90, 18, H-180);
  }
};

/* animated lifters (original characters) */
window.FIG = {
  looks: [["#b3261e","#2b2d33","#2b2d33","#c8372a"],["#12a19a","#16181d","#12a19a","#2f6fd6"],["#e6b422","#2b2d33","#2b2d33","#3a9a4a"],["#6d7480","#2b2d33","#c8372a","#e6b422"],["#d63f7a","#3a3f47","#7e3fa0","#c8372a"],["#3f7d4c","#2b2d33","#2b2d33","#2f6fd6"]],
  hats: ["hair", "pony", "hair", "cap", "bun", "hair"],
  beard: function(i){ return i % 6 === 0 || i % 6 === 3; },
  outfit: "plain",
  buff: function(i){ return i % 5 !== 4; },
  tool: '<rect x="44" y="64.5" width="17" height="3.4" rx="1.4" fill="#8d96a0"/><rect x="40.5" y="58" width="6" height="16" rx="2" fill="#16181d"/><rect x="58.5" y="58" width="6" height="16" rx="2" fill="#16181d"/>',
  carry: function(c){
    var p = function(x, w, h, col){ return '<rect x="'+x+'" y="'+(-6-h/2)+'" width="'+w+'" height="'+h+'" rx="2.5" fill="'+col+'" stroke="rgba(0,0,0,.35)" stroke-width="1"/>'; };
    return '<path d="M-18 -6 Q30 2 78 -6" stroke="#a7adb5" stroke-width="3.5" fill="none"/>' + p(-20,7,34,"#3a9a4a") + p(-13,7,32,"#e6b422") + p(-6,6,30,"#2f6fd6") + p(0,6,30,"#c8372a") + p(54,6,30,"#c8372a") + p(60,6,30,"#2f6fd6") + p(66,7,32,"#e6b422") + p(73,7,34,"#3a9a4a"); },
  pile: function(c, i){ return '<span style="display:block;width:'+(84-i*4)+'px;margin-left:'+(i*2)+'px;height:13px;border-radius:6px;background:'+c+';box-shadow:inset 0 -4px 0 rgba(0,0,0,.28),inset 0 2px 0 rgba(255,255,255,.25)"></span>'; },
  pileStep: 13, pileMax: 8,
  pileColors: ["#c8372a", "#2f6fd6", "#e6b422", "#3a9a4a"],
  lines: {
    "Today's workout": ["Never skip feedback day!", "Eleven sets, let's go!", "Chalk up, coach!"],
    "Spot the AI's scores": ["I spot, you decide!", "Check the evidence!", "Form check!"],
    "Coach talk: useful feedback": ["Specific or skip it!", "Give 'em a next step!", "\"Good job\" isn't coaching."],
    "Build a training partner": ["Hints before answers, bro.", "One rep at a time!", "I won't lift it for you."],
    "The Juice-O-Meter 9000": ["Is that thing even right?", "Score isn't proof!", "BEEP BEEP BEEP"],
    "Fair play: respond to a flag": ["Evidence first!", "Talk before you judge.", "Fair play, always."],
    "Train for the goal": ["Train what you test!", "Curls won't fix your deadlift.", "Match the objective!"],
    "Find the foam plates": ["Squeeze test!", "Foam alert!", "Heavy means valid!"],
    "The stat board": ["Read the chart, not the hype.", "Synthetic data only!", "Trend line, baby!"],
    "Set a real PR: measurable goals": ["Numbers, not vibes!", "By when? How well?", "Set a real PR!"],
    "The judges' table": ["Humans make the call.", "AI weighs, judges judge.", "Team decides!"],
    "Quick review": ["Last set!", "Push it!", "You got this!"],
    "This week's lab": ["Fictional work only!", "Coach's lab time!", "Spot your own work!"]
  }
};

/* content for the interactive stops */
window.W5 = {
  lifters: [
    { name: "Tank Thunderson", look: 0, score: 97, prop: "📒", verdict: "Honest lifter. The detector was wrong.",
      text: "The scanner screamed at 97%. The evidence: Tank's training log shows two years of steady progress, and his coach saw every lift. He's just strong. That's a <b>false positive</b>." },
    { name: "Vinnie Veins", look: 1, score: 4, prop: "🧽", verdict: "Foam plates! The detector missed it.",
      text: "The scanner said 4%, all clear. The evidence: give his plates a squeeze... they're <b>foam</b>. The detector missed it completely. That's a <b>false negative</b>." },
    { name: "Rosa Ramirez", look: 2, score: 91, prop: "🌎", verdict: "Honest lifter. The detector was biased.",
      text: "Flagged at 91%. The evidence: Rosa learned to lift at a gym in another country, so her technique looks different from what the scanner was trained on. Honest lifter, <b>biased detector</b>." },
    { name: "Max Gainz", look: 3, score: 95, prop: "🥤", verdict: "Super Juice, confirmed by evidence.",
      text: "Flagged at 95%, and this time Max really was sneaking Super Juice. But you only know because you checked: the empty shaker in his bag, and he admitted it when you talked. <b>The evidence decided it, not the score.</b>" }
  ],
  foam: {
    ok: [0, "Solid iron. It measures the objective (solve a two-step equation), it's clear, and it has one right answer."],
    bias: [1, "Foam: <b>bias</b>. The math is fine, but a family ski trip assumes experiences not every student has. Use a context any student knows."],
    valid: [1, "Foam: <b>validity</b>. Who invented algebra is a history fact. It doesn't measure solving two-step equations."],
    access: [1, "Foam: <b>accessibility</b>. The graph has no description and low contrast, so some students can't use it at all."],
    rel: [1, "Foam: <b>reliability</b>. 2x + 6 = 14 gives x = 4, not 3. A wrong key gives wrong scores. Always work every answer."]
  },
  buddy: { good: ["mat", "one", "hint"],
    clue: "Not quite. Think like a training partner: whose materials, how many questions at once, and what comes before an answer?",
    hint: "Hint: a study buddy should use your approved materials, ask one question at a time, and give hints before answers.",
    chat: [["stu", "Just tell me the answer to number 3."],
      ["bot", "Let's lift it together! <b>One question:</b> in our class notes, what part of a leaf cell captures sunlight?"],
      ["stu", "Idk. The nucleus?"],
      ["bot", "Good try. <b>Hint:</b> look at page 2 of the notes. It's green and its name starts with \"chloro.\""],
      ["stu", "Chloroplast!"],
      ["bot", "Yes! That's a PR. Ready for the next question?"]] },
  /* synthetic progress-monitoring data: words correct per minute */
  wcpm: [42, 45, 44, 49, 51, 50, 55, 57, 56, 60], goal: 90, goalWeek: 30
};
