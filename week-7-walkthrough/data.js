/* ===== Editable content for the Week 7 Digital Learning Module: Go for Launch ===== */
window.DECK = {
  id: "wu-ai-w7-mission",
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
    ["Capstone rubric", "Grades alignment, evidence of student thinking, verification and revision, and accessibility and responsible AI: the finished lesson and your judgment, not how much AI wrote."],
    ["Flight Director (in this module)", "You. The person in Mission Control who makes every final call. AI can draft, but nothing launches without your GO."],
    ["Go / No-go (in this module)", "The call each station makes before launch. GO means that check is finished. NO-GO means something needs fixing first."]
  ]
};

window.WALK = {
  id: "wu-ai-w7-mission", code: "W7", week: "Week 7", unit: "flight checks",
  certTitle: "Your Mission Accomplished certificate",
  /* [stop id, console call sign, name on the GO board] */
  stamps: [
    ["draft", "INSPECT", "Preflight inspection"], ["pack", "PAYLOAD", "Payload bay"], ["log", "LOG", "Flight log"], ["voice", "CREW", "Crew seats"],
    ["peer", "SIM", "Simulator run"], ["speech", "COMMS", "Message home"], ["policy", "RULES", "Mission rules"], ["encore", "NEXT", "Next mission"],
    ["critics", "REVIEW", "Readiness review"], ["quiz", "POLL", "Final poll"]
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
  quizDone: "All 6 stations are GO. You are go for launch!",
  confetti: ["#ffb53c", "#6fe0ff", "#3ddc84", "#ffffff", "#f08a24"],
  cert: {
    title: "Mission Accomplished",
    line: "completed Go for Launch, the Week 7 capstone Digital Learning Module: generating a complete lesson with AI, verifying and revising it, keeping a prompt-and-revision log, using peer feedback, and planning responsible AI leadership and advocacy."
  }
};

/* What Mission Control says, and what happens on the pad, as each flight check goes GO */
window.W7 = {
  loop: {
    start: "Flight Director on console. Ten flight checks to liftoff.",
    draft: "INSPECT is GO. Floodlights on at the pad.",
    pack: "PAYLOAD is GO. Bay loaded, service structure rolling back.",
    log: "LOG is GO. Tracking dish locked on, data flowing.",
    voice: "CREW is GO. The crew is walking out to the orbiter.",
    peer: "SIM is GO. Range patrol is up and the range is green.",
    speech: "COMMS is GO. The folks back home are watching.",
    policy: "RULES is GO. Tanking under way, frost on the tank.",
    encore: "NEXT is GO. Crew aboard, access arm retracting.",
    critics: "REVIEW is GO. Vent hood lifting clear of the tank.",
    quiz: "POLL is GO. All stations are GO. Sunrise at the pad.",
    ready: "All ten stations are GO. Flight Director, you are go for launch."
  },
  dawn: [0, .05, .1, .17, .25, .34, .45, .56, .68, .8, 1],
  /* the tour on the flight plan page: [button label, what it stands for, x, y on the scene] */
  tour: [
    ["The orbiter", "<b>Your lesson.</b> The orbiter Wildcat is the only part that goes all the way to orbit, and the only part your students ever meet. Everything else on the pad exists to get it there safely.", 1000, 640],
    ["Boosters and tank", "<b>AI.</b> Enormous lift in the first two minutes: a complete first draft in seconds. Then the boosters fall away. AI gets your lesson off the ground. It doesn't fly the mission.", 1067, 560],
    ["The payload bay", "<b>Your lesson package.</b> Objectives, a timed sequence, materials, a student-agency activity, accessibility supports, an assessment, your log, and your walkthrough all ride in the bay.", 1000, 540],
    ["The crew", "<b>Your students.</b> Every call you make is for the crew. A good mission gives each crew member a real job and a seat that fits.", 963, 458],
    ["The launch tower", "<b>Weeks 1 to 6.</b> Prompting, grounding, verifying, adapting, assessing, and setting AI rules: the structure that holds everything up until launch.", 782, 520],
    ["The countdown clock", "<b>You, the Flight Director.</b> The clock only moves when you say so. You inspect the draft, order the fixes, and poll every station. Nothing leaves the pad without your GO.", 760, 994]
  ],
  lines: {
    obj: [1, "<b>NO-GO: make the objective measurable.</b> \"Understand\" can't be observed. Try \"Students will model how water moves through evaporation, condensation, and precipitation.\""],
    ok1: [0, "This line is GO: a quick, low-stakes warm-up that connects to students' own experience."],
    fact: [1, "<b>NO-GO: fix the science.</b> Evaporation happens at any temperature, not only at boiling. AI states errors confidently. Check every fact."],
    ok2: [0, "This line is GO: pairs build a model and choose how to present it, which builds student agency."],
    time: [1, "<b>NO-GO: check the timing.</b> 5 + 15 + 20 + 25 + 10 = 75 minutes in a 50-minute class. Cut or move the lab."]
  },
  reviews: [
    ["Alignment desk", "Objectives, activities, and the exit ticket fit together like a checked flight plan."],
    ["Verification desk", "The flight log shows real judgment: facts checked, timing fixed, one activity scrubbed."],
    ["Access desk", "Captions, readable slides, and choices for every student. No one left on the ground."]
  ],
  /* the launch: [seconds after the button, scene classes to add, what Mission Control says] */
  launch: [
    [0, "count", "Final count. Sound suppression water is flowing."],
    [3, "sparking", "Igniters on under the main engines."],
    [4, "ignite", "Go for main engine start."],
    [7, "", "Three engines up and burning."],
    [10, "liftoff", "Booster ignition, and LIFTOFF of the orbiter Wildcat on Mission WU-7!"],
    [12.5, "ascent", "Wildcat has cleared the tower. Houston is now controlling."],
    [16.5, "", "Roll program complete. All engines look good."],
    [19, "high", "Through the clouds. The sky is turning black."],
    [21.5, "sep", "Booster separation confirmed. The boosters did their job. Now the judgment is all yours."],
    [26, "meco", "Main engine cutoff. External tank released."],
    [28.5, "orbit", "Welcome to orbit, Flight Director. Payload bay doors are opening: your lesson is ready to deliver."]
  ],
  launchEnd: 36
};
