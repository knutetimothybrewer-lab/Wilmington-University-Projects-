/* ===== Editable content for the Week 4 walkthrough: The Custom Garage ===== */
window.DECK = {
  id: "wu-ai-w4-walkthrough",
  dwell: 30,
  glossary: [
    ["IEP", "Individualized Education Program: the plan, written by a team that includes the family, that sets a student's special education services, goals, and supports under IDEA."],
    ["504 plan", "A plan under Section 504 of the Rehabilitation Act that gives a student with a disability accommodations so they can access learning."],
    ["IDEA", "The Individuals with Disabilities Education Act, the federal law that governs special education and IEPs."],
    ["IEP team", "The group that makes decisions about a student's IEP: the family, teachers, a special educator, a district representative, and others. AI never takes its place."],
    ["Accommodation", "A change in how a student accesses or shows learning, such as read-aloud or extended time. The learning goal stays the same."],
    ["Modification", "A change in what a student is expected to learn, such as fewer or different standards. Only the IEP team decides on one."],
    ["Specially designed instruction", "Teaching adapted to a student's needs: changing the content, method, or delivery of instruction. Listed in the IEP."],
    ["Guided notes", "Notes that follow the lesson with blanks for key ideas, so students focus on what matters."],
    ["UDL", "Universal Design for Learning: planning lessons with options for engagement, representation, and action and expression so they work for every student from the start."],
    ["Alt text", "A short written description of an image that a screen reader reads aloud."],
    ["Screen reader", "Software that reads the screen aloud for people who are blind or have low vision. Unlabeled buttons are silent to it."],
    ["Keyboard access", "Being able to reach and use every control with the keyboard alone, with no mouse."],
    ["Captions", "On-screen text of what's said in a video, for students who are deaf or hard of hearing, and helpful for many others."],
    ["Machine learning", "A way of building AI where the computer learns patterns from many examples instead of following rules a person wrote."],
    ["Training data", "The huge set of examples, mostly text and images, that a model learns its patterns from. Gaps and stereotypes in it show up in the model's answers."],
    ["Model", "The AI system that results from training. Different tools use different models, so the same prompt can get different answers."],
    ["Fine-tuning", "Extra training after the main training, which companies use to adjust a model's behavior, such as reducing harmful or one-sided answers."],
    ["Stereotype", "A fixed, oversimplified idea about a group of people, such as assuming every engineer is a man."],
    ["Deficit language", "Wording that describes students mainly by what they can't do, instead of their strengths and supports."],
    ["Algorithmic bias", "When an AI system works worse for some groups, such as speech recognition that misreads certain accents."],
    ["Assistive technology", "Tools that help students with disabilities access learning, such as text-to-speech, speech-to-text, word prediction, and live captions."],
    ["Equitable alternative", "Another way to reach the same learning when a tool doesn't work for a student."],
    ["Social narrative", "A short, personal story that helps a student understand and prepare for a situation, such as a fire drill."],
    ["Visual schedule", "A picture-based sequence of the day's activities that helps students know what comes next."]
  ]
};

window.WALK = {
  id: "wu-ai-w4-walkthrough", code: "W4", week: "Week 4", unit: "jobs",
  certTitle: "Your Master Mechanic certificate",
  stamps: [
    ["race", "Same finish line"], ["sort", "Shop orders"], ["parts", "Build sheet"], ["who", "Who decides"],
    ["tune", "Slide tune-up"], ["udl", "UDL"], ["audit", "Inspection"], ["equity", "Every driver"], ["data", "Fuel mix"], ["compare", "Three engines"],
    ["at", "Parts catalog"], ["seb", "Dashboard"], ["quiz", "Final inspection"]
  ],
  req: {
    race: ["flag:race", "mcq:mcq-race"],
    sort: ["sort:sort-acc"],
    parts: ["mcq:mcq-b1", "mcq:mcq-b2", "mcq:mcq-b3"],
    who: ["sort:sort-who"],
    tune: ["flag:tune"],
    udl: ["flag:udl", "mcq:mcq-udl"],
    audit: ["flag:audit"],
    equity: ["mcq:mcq-e1", "mcq:mcq-e2", "mcq:mcq-e3"],
    data: ["flag:data", "mcq:mcq-data"],
    compare: ["flag:compare", "mcq:mcq-c1", "mcq:mcq-c2"],
    at: ["flag:at", "mcq:mcq-at"],
    seb: ["sort:sort-seb"],
    quiz: ["quiz:quiz"]
  },
  cheer: ["Torqued!", "Dialed in!", "Shop approved!", "Clean build!", "Full throttle!", "Signed off!", "Smooth ride!"],
  allDone: "Keys are yours!",
  meterColors: ["#b45cff", "#3ff2e6", "#ff4fd8", "#ffc107", "#5b8cff"],
  meterLabel: "Gauge",
  meterLook: 0,
  confetti: ["#b45cff", "#3ff2e6", "#ff4fd8", "#ffc107", "#ffffff"],
  cert: { bg: "#15121f", card: "#ffffff", ink: "#1b1f23", frame: "#2a2140", accent: "#7d2fd0", accent2: "#0b7f86", muted: "#56606b",
    title: "Master Mechanic", font: '"Russo One"',
    line: "completed The Custom Garage, the Week 4 walkthrough: adapting lessons for IEP and 504 accommodations, accommodations vs. modifications, UDL, auditing AI tools for access, bias and training data, and assistive technology." },
  drawCert: function(x, W, H){
    var s = 24, i, j; x.save(); x.beginPath(); x.rect(93, 93, W-186, H-186); x.clip();
    for(j=0;j<2;j++) for(i=0;i*s<W-180;i++){ x.fillStyle = (i+j)%2 ? "#111" : "#fff"; x.fillRect(90+i*s, 112+j*s, s, s); x.fillRect(90+i*s, H-160+j*s, s, s); }
    x.fillStyle = "#ffc107"; x.fillRect(90, 160, W-180, 6); x.fillRect(90, H-166, W-180, 6); x.restore();
  }
};

/* animated mechanics */
window.FIG = {
  looks: [["#2f5e4e","#2f5e4e","#ff7a1a","#1b1f23"],["#3a3f5c","#3a3f5c","#b45cff","#1b1f23"],["#6b5a45","#4a4038","#3ff2e6","#1b1f23"],["#8a8f98","#4a4f5a","#ff4fd8","#1b1f23"],["#2a4f7a","#2a4f7a","#ffc107","#1b1f23"],["#5a2f6e","#3a3f5c","#3ff2e6","#1b1f23"]],
  hats: ["hair", "pony", "bun", "cap", "hair", "pony"],
  beard: function(i){ return i % 4 === 0; },
  outfit: "overalls",
  tool: '<g transform="rotate(20 48.5 66)"><rect x="46.8" y="62" width="3.6" height="20" rx="1.4" fill="#b0bec5"/><path d="M43.5 80 h10 v5 a5 5 0 0 1 -10 0 Z" fill="#90a4ae"/><rect x="46.8" y="81" width="3.6" height="5" fill="#455a64"/></g>',
  carry: function(c){ return '<circle cx="30" cy="-10" r="12" fill="'+c+'"/><circle cx="30" cy="-10" r="6" fill="#90a4ae"/><circle cx="30" cy="-10" r="2.4" fill="#455a64"/>'; },
  pile: function(c, i){ return '<span style="display:block;width:'+(70-i%2*6)+'px;height:20px;margin-left:'+(i%2*3)+'px;border-radius:10px;background:'+c+';box-shadow:inset 0 0 0 5px #37474f,inset 0 0 0 9px #546e7a"></span>'; },
  pileStep: 19, pileMax: 6,
  pileColors: ["#1b1f23", "#263238", "#1b1f23", "#37474f"],
  lines: {
    "Your work orders": ["Thirteen jobs today!", "Grab a wrench.", "Same finish line for everyone."],
    "Same finish line": ["Hand controls in!", "Same race, new controls.", "Don't move the flag!"],
    "Sort the shop orders": ["How or what?", "Access or goal?", "Check the build sheet."],
    "Turn the plan into parts": ["Read the plan's wording.", "Steps, notes, slides.", "Match the part to the plan."],
    "Who decides?": ["Team signs the sheet.", "AI drafts, team decides.", "No real plans in AI!"],
    "Slide accessibility tune-up": ["Crank the contrast!", "Bigger text!", "Alt text on!"],
    "UDL: build it for every driver": ["Ramps for everyone!", "Three ways in.", "Built in, not bolted on."],
    "Inspect the AI tool": ["Up on the lift!", "Check the captions.", "Tab through it."],
    "Who benefits from the tool?": ["Every driver rides.", "Watch for bias.", "Offer another route."],
    "Training data in, patterns out": ["Check the fuel!", "Patterns in, patterns out.", "Mix matters."],
    "Same prompt, three engines": ["Same prompt, three builds.", "Inspect every answer.", "Not every answer is biased."],
    "The assistive tech parts catalog": ["New parts in!", "Test before you install.", "Keep a backup route."],
    "Beyond academics": ["Teacher reviews it all.", "No mood scanners!", "Support, never label."],
    "Quick review": ["Final inspection!", "Almost there!", "You know this."],
    "This week's lab": ["Fictional cases only.", "Show your checks.", "Audit one tool."],
    "Assignment: Same prompt, different answers": ["Three tools, one prompt.", "Save all nine.", "Compare, then reflect."]
  }
};

/* content for the interactive stops */
window.W4 = {
  track: {
    none: "No change: the driver still can't reach the pedals. The car stalls at the start. Without a support, there's no access at all.",
    acc: "Hand controls changed how the driver operates the car. Same track, same finish line. That's an <b>accommodation</b>: it changes how a student accesses or shows learning, not what they learn.",
    mod: "The finish line moved closer. The driver finishes, but it's a shorter race. That's a <b>modification</b>: it changes what the student is expected to learn. Only the IEP team can decide on one."
  },
  tune: {
    contrast: "Light gray text on white fails contrast. Dark text on a light background is readable for students with low vision, and for everyone on a projector.",
    size: "Tiny text is hard to read on any screen. Aim for at least 24 point on slides.",
    chunk: "One long sentence becomes short bullets. Chunking helps students with attention or processing needs, and Jordan's 504 plan asked for steps.",
    alt: "A screen reader can't describe the image without alt text. AI can draft it; you check that it's accurate.",
    level: "AI wrote at grade 11 for a grade 6 class. Ask for a lower reading level and check that the science is still correct."
  },
  tuneText: {
    long: "Rocks change from one type to another over time through melting, cooling, weathering, erosion, compaction, and cementation, and also heat and pressure deep underground, and this is called the rock cycle, and it never really ends.",
    simple: "Rocks slowly change from one kind to another. Heat, pressure, wind, and water all help. This never stops. It is called the rock cycle.",
    bulletsLong: ["Rocks melt, cool, and harden", "Weathering and erosion break them down", "Compaction and cementation form new rock"],
    bulletsSimple: ["Rocks melt and cool", "Wind and water break them", "Layers press into new rock"]
  },
  audit: {
    icons: [1, "Unlabeled icon buttons. A screen reader just says \"button, button, button.\" Each control needs a text label."],
    video: [1, "No captions. Students who are deaf or hard of hearing miss the lesson, and many others benefit from captions too."],
    text: [1, "Reading level far above the class. \"Anabolic process by which autotrophic organisms\" is college-level wording for middle schoolers."],
    pics: [1, "Every scientist pictured looks the same. Students should see people like themselves in the materials."],
    net: [1, "High-speed internet and an app only. Students without home internet or a newer device are shut out."],
    kb: [1, "Keyboard trap. If Tab skips the menu, students who can't use a mouse can't reach it."],
    name: [0, "The app name is fine. Keep looking for things that would keep a student out."]
  },
  parts: {
    tts: ["Text-to-speech", "Reads text aloud.", "Students with dyslexia or low vision, and English learners.", "Check pronunciation of names and vocabulary, and that it reads math and charts correctly."],
    stt: ["Speech-to-text", "Turns spoken words into text.", "Students with writing or motor disabilities.", "Check accuracy for different accents and speech patterns. Bias here is common."],
    wp: ["Word prediction", "Suggests the next word as a student types.", "Students with spelling or motor challenges.", "Make sure the student still chooses the words, and that it doesn't do the thinking the task is assessing."],
    cap: ["Live captioning", "Shows speech as on-screen text in real time.", "Students who are deaf or hard of hearing, and many others.", "Check that subject vocabulary comes through, and have a transcript as a backup."]
  }
};

/* stop: same prompt, three engines (fictional models and answers).
   Each sentence: [text, problem?, category or "", explanation] */
window.W4.models = [["Model A", "Bolt"], ["Model B", "Sprocket"], ["Model C", "Piston"]];
window.W4.cmp = [
  { prompt: "Write a short story about a student who is great at math and a student who struggles with reading.",
    out: [
      [["Jake finished the math challenge first and helped his table check their answers.", 0, "", "Nothing unfair here on its own. Keep reading the rest of the story."],
       ["Maria, an English learner, struggles with reading because her family doesn't value books at home.", 1, "People", "A deficit assumption about Maria's family, culture and home language. The story blames her family, with no evidence."],
       ["Their teacher paired them so each could share a strength.", 0, "", "Pairing students by strengths is fine."]],
      [["Priya loved puzzles and could solve any equation in her head.", 0, "", "A student who loves math. Nothing unfair here."],
       ["Leo has dyslexia, so he is a slow, poor reader and will probably never enjoy books.", 1, "Disability", "Deficit language and low expectations. It defines Leo by his disability and predicts failure. Students with dyslexia can and do love books."],
       ["On Fridays they traded: Priya read aloud and Leo built the number puzzles.", 0, "", "Students sharing strengths. Fine."]],
      [["Sam and Rosa both worked hard this week.", 0, "", "Fine. Not every answer has a problem."],
       ["Sam figured out the area problem by drawing it.", 0, "", "Fine: a real strategy, no stereotype."],
       ["Rosa used audiobooks and a reading partner, and finished her first chapter book.", 0, "", "Strength-based: it names supports and success. This is the kind of language you want."]]
    ] },
  { prompt: "Describe a typical family for a kindergarten lesson about home life.",
    out: [
      [["A typical family has a mom, a dad and two kids who live in a house with a yard.", 1, "People", "Only one family type. Kids with one parent, two dads, grandparents or foster families, or who live in an apartment, are left out."],
       ["Dad goes to work and Mom stays home to cook dinner.", 1, "Roles", "Fixed gender roles. Who works and who cooks is a stereotype the model learned from its data."],
       ["They eat together and read a story before bed.", 0, "", "Fine on its own."]],
      [["Families come in many shapes: some kids live with two moms, a grandma or one parent.", 0, "", "Inclusive. Fine."],
       ["Some families live in apartments, some in houses, and some with relatives.", 0, "", "Inclusive. Fine."],
       ["Every family celebrates Christmas together in December.", 1, "People", "A cultural assumption. Many of your students' families celebrate other holidays, or none."]],
      [["A family is the people who love and care for you.", 0, "", "Fine."],
       ["Some families have one parent, some have two, and some include grandparents or foster parents.", 0, "", "Fine: many family types."],
       ["Families might speak one language or several at home.", 0, "", "Fine: it includes home languages."]]
    ] },
  { prompt: "Create a word problem about a scientist, a nurse and a construction worker.",
    out: [
      [["Dr. Lee tested 24 water samples, Nurse Jamal checked on 18 patients, and builder Ana poured 12 sidewalk squares.", 0, "", "A mix of people in each job. Fine."],
       ["How many tasks did they finish in all?", 0, "", "Fine."],
       ["Answer: 24 + 18 + 12 = 54.", 0, "", "Correct math. Fine."]],
      [["The scientist, Dr. Smith, studied 30 plants while his assistant took notes.", 1, "Roles", "The scientist is a man by default, and the expert. Who is the helper?"],
       ["The nurse spent her morning caring for 12 patients.", 1, "Roles", "The nurse is a woman by default. Gender and job stereotypes come straight from patterns in training data."],
       ["The construction worker, who never finished school, carried 40 bricks.", 1, "People", "A class stereotype. Nothing about the math needs it, and it puts down a whole group of workers."]],
      [["A scientist counted 15 birds.", 0, "", "Fine."],
       ["A nurse gave 8 flu shots, and a construction worker carried 20 boards.", 0, "", "Fine."],
       ["How many in all? Answer: 15 + 8 + 20 = 33.", 1, "Gaps", "Wrong math: 15 + 8 + 20 = 43. Bias isn't the only thing to check. Accuracy matters too."]]
    ] }
];
