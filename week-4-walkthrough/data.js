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
    ["tune", "Slide tune-up"], ["udl", "UDL"], ["audit", "Inspection"], ["equity", "Every driver"],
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
    line: "completed The Custom Garage, the Week 4 walkthrough: adapting lessons for IEP and 504 accommodations, accommodations vs. modifications, UDL, auditing AI tools for access, and assistive technology." },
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
    "Your work orders": ["Eleven jobs today!", "Grab a wrench.", "Same finish line for everyone."],
    "Same finish line": ["Hand controls in!", "Same race, new controls.", "Don't move the flag!"],
    "Sort the shop orders": ["How or what?", "Access or goal?", "Check the build sheet."],
    "Turn the plan into parts": ["Read the plan's wording.", "Steps, notes, slides.", "Match the part to the plan."],
    "Who decides?": ["Team signs the sheet.", "AI drafts, team decides.", "No real plans in AI!"],
    "Slide accessibility tune-up": ["Crank the contrast!", "Bigger text!", "Alt text on!"],
    "UDL: build it for every driver": ["Ramps for everyone!", "Three ways in.", "Built in, not bolted on."],
    "Inspect the AI tool": ["Up on the lift!", "Check the captions.", "Tab through it."],
    "Who benefits from the tool?": ["Every driver rides.", "Watch for bias.", "Offer another route."],
    "The assistive tech parts catalog": ["New parts in!", "Test before you install.", "Keep a backup route."],
    "Beyond academics": ["Teacher reviews it all.", "No mood scanners!", "Support, never label."],
    "Quick review": ["Final inspection!", "Almost there!", "You know this."],
    "This week's lab": ["Fictional cases only.", "Show your checks.", "Audit one tool."]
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
