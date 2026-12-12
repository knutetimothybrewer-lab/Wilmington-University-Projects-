/* ===== Editable content for the Week 3 walkthrough ===== */
window.DECK = {
  id: "wu-ai-w3-walkthrough",
  dwell: 30,
  glossary: [
    ["Teaching brief", "The prompt that describes the material you want: topic, grade, format, length, and checks. In this walkthrough, it's the instruction booklet."],
    ["Model", "The AI system that generates the response, such as a GPT model, a Claude model, or a Gemini model. Different models produce different results from the same brief."],
    ["Company, model, app", "The company builds the model (OpenAI, Anthropic, Google), and you use it through an app (ChatGPT, Claude, Gemini)."],
    ["Answer key", "The correct answers for a worksheet or quiz. AI-made keys can contain errors, so check every answer."],
    ["Draft slide content", "Slide titles, bullets, and notes written as text in the chat. You still have to build them into slides."],
    [".pptx file", "A PowerPoint file. It opens in PowerPoint, Keynote, or Google Slides. Some AI tools can export one; others only write text."],
    ["Export", "Saving AI output as a file, such as .pptx, .docx, .pdf, or .html. Always open an export to check it."],
    ["Standalone HTML activity", "A single web-page file, such as a matching game or quiz, that runs in a browser without a website or account."],
    ["Responsive design", "Layout that adjusts to different screen sizes, so an activity works on phones, tablets, and laptops."],
    ["Project brief", "Student-facing directions for a project: the goal, milestones, deliverables, and a rubric."],
    ["Milestone", "A checkpoint in a project with something to turn in, such as a plan, a draft, or a presentation."],
    ["Rubric", "A scoring guide that describes levels of quality for each criterion. Good rows are observable, so two teachers would score them the same."],
    ["Project workspace", "A space in an AI app that keeps related chats, files, and standing instructions together, such as ChatGPT Projects, Claude Projects, or Gemini Gems."],
    ["Project instructions", "Standing rules in a workspace that apply to every chat, such as a reading level or a rubric format."],
    ["Contrast", "How much text stands out from its background. Low contrast, like yellow on white, is hard to read. WCAG sets minimum contrast levels."],
    ["Accessibility", "Designing materials so every student can perceive, use, and understand them, including students who use assistive technology."]
  ]
};

window.W3 = {
  stamps: [
    ["kits", "Four kits"], ["crews", "Different crews"], ["blueprint", "Blueprint changes"], ["compare", "Compare builds"],
    ["key", "Answer key check"], ["slidesort", "Text vs. file"], ["export", "Open the export"],
    ["devices", "Device test"], ["brief", "Project brief"], ["workspace", "Workspace"], ["polish", "Polish routine"], ["quiz", "Quick review"]
  ],

  /* 1. kits: [title, mock HTML, AI is good at, you must check] */
  kits: {
    ws: ["Worksheet + answer key",
      '<div class="mock"><h4>Fractions on a Number Line · Grade 3</h4><ol><li>Mark 1/4 on the number line.</li><li>Which is larger, 2/3 or 2/6?</li><li>Shade 3/8 of the bar.</li></ol><div class="key">Answer key: 1) one quarter of the way from 0 to 1 · 2) 2/3 · 3) 3 of 8 parts shaded</div></div>',
      "Fast drafts at a set level, many versions (easier, harder, different numbers), and a matching key.",
      "Work every answer in the key yourself. Check that the problems match your standard and your students."],
    ppt: ["Slide deck",
      '<div class="mock slide-mock"><h4>The Water Cycle</h4><p style="margin:14px 0 4px"><span class="pill">Evaporation</span><span class="pill">Condensation</span><span class="pill">Precipitation</span><span class="pill">Collection</span></p><div class="bar" style="width:80%"></div><div class="bar" style="width:60%"></div></div>',
      "Outlines, slide titles, bullet text, speaker notes, and image ideas. Some tools can export a real .pptx file.",
      "Whether you got slide text or a usable file, and what the file looks like when you open it."],
    html: ["HTML activity",
      '<div class="mock"><h4>Drag each animal to its habitat</h4><p style="margin:4px 0"><span class="pill">frog</span><span class="pill">camel</span><span class="pill">polar bear</span></p><div class="grid g3" style="gap:6px;margin-top:6px"><div class="bar" style="height:40px"></div><div class="bar" style="height:40px"></div><div class="bar" style="height:40px"></div></div></div>',
      "Interactive practice in one file: matching, sorting, flashcards, quick quizzes. No website needed.",
      "That it runs on the devices and browsers students use, and that your school doesn't block it."],
    brief: ["Project brief",
      '<div class="mock"><h4>Project: Design a Pollinator Garden</h4><p style="margin:2px 0"><b>Goal:</b> propose a garden that supports local pollinators.</p><p style="margin:2px 0"><b>Milestones:</b> research · plan · budget · feedback · present</p><p style="margin:2px 0"><b>Rubric:</b> 4 criteria × 4 levels</p></div>',
      "Student-friendly directions, milestone schedules, and a first-draft rubric.",
      "That milestones are in a sensible order, the timeline is realistic, and rubric rows can be scored fairly."]
  },

  /* 2. crews: [name, color class, hat color, brick layout, output HTML] */
  crews: [
    ["Crew Red", "b-red", "#d7261e", "tower",
      "<b>10 problems</b>, numbers only, plus an answer key.<ul><li>Clear and quick to print</li><li>No word problems or pictures</li></ul><span class='tag good'>Key correct</span><span class='tag bad'>Little real-world use</span>"],
    ["Crew Blue", "b-blue", "#1565c0", "wall",
      "<b>8 word problems</b> with drawings, plus an answer key.<ul><li>Engaging, real-life situations</li><li>Only 8 problems, 3 pages long</li></ul><span class='tag good'>Rich problems</span><span class='tag bad'>1 key error</span>"],
    ["Crew Yellow", "b-yellow", "#e0a800", "stairs",
      "<b>10 problems</b> from easy to hard, plus a bonus challenge.<ul><li>Nice difficulty ramp</li><li>Uses \"square units\" and \"sq. cm\" inconsistently</li></ul><span class='tag good'>Good ramp</span><span class='tag bad'>Mixed units</span>"]
  ],

  /* 3. blueprint */
  bp: {
    base: { grade: "Grade 4", key: false, page: false },
    note: {
      grade: "<b>Grade level:</b> bigger numbers, decimals, and composite shapes. Same crew, very different worksheet.",
      key: "<b>Answer key:</b> the crew added a key. Now you have one more thing to verify.",
      page: "<b>Page limit:</b> fewer problems, tighter layout, so it prints on one page."
    }
  },

  /* 5. answer key: [problem, key answer, correct?, check note, clue if wrongly flagged] */
  key: [
    ["Area of a rectangle 6 cm by 4 cm", "24 sq cm", true, "6 × 4 = 24. Correct."],
    ["Perimeter of a rectangle 6 cm by 4 cm", "20 cm", true, "6 + 4 + 6 + 4 = 20. Correct."],
    ["Area of a rectangle 7 m by 3 m", "21 sq m", true, "7 × 3 = 21. Correct."],
    ["Perimeter of a square with 5 cm sides", "25 cm", false, "A square has 4 sides: 5 + 5 + 5 + 5 = 20 cm. The key multiplied 5 × 5, which is the area."],
    ["Area of a rectangle 8 ft by 2 ft", "16 sq ft", true, "8 × 2 = 16. Correct."],
    ["Perimeter of a rectangle 9 in by 3 in", "24 in", true, "9 + 3 + 9 + 3 = 24. Correct."],
    ["Area of a rectangle 4 yd by 9 yd", "32 sq yd", false, "4 × 9 = 36 sq yd, not 32."],
    ["Fence around a garden 10 ft by 3 ft", "26 ft", true, "10 + 3 + 10 + 3 = 26. Correct."]
  ],
  keyClues: [
    "Keep checking. Work each problem yourself and compare with the key.",
    "Hint: one error mixes up area and perimeter on a square. The other is a multiplication slip in an area problem."
  ],

  /* 7. export: [found?, message] */
  hots: {
    overflow: [true, "<b>Text overflow:</b> the last bullet spills past the bottom of its box. Shorten the text, or split it across two slides."],
    image: [true, "<b>Missing image:</b> the picture didn't come through in the export. Add the image yourself, with alt text."],
    tiny: [true, "<b>Tiny text:</b> the source line is far too small to read from the back of the room. Use at least 18-point text on slides."],
    contrast: [true, "<b>Low contrast:</b> pale yellow on white is nearly invisible, and it fails WCAG contrast guidelines. Use a dark color."],
    title: [false, "The title is clear and fits its box. Keep looking."],
    num: [false, "The slide number is fine. Keep looking."]
  },

  /* 8. devices: [width px, height px, note, issues [[text, left%, top%]]] */
  devs: {
    laptop: [560, 300, "<b>Teacher laptop:</b> everything works. That's why testing only here is risky.", []],
    chromebook: [520, 230, "<b>Chromebook:</b> the short screen pushes the Check button below the bottom edge, so students have to scroll to find it.", [["Check button cut off", 4, 78]]],
    tablet: [400, 300, "<b>Tablet:</b> the cards can only be dragged with a mouse. Touching them does nothing.", [["Touch doesn't drag", 8, 22]]],
    phone: [230, 360, "<b>Phone:</b> the word cards run off the right edge, and students have to scroll sideways.", [["Cards cut off", 18, 26]]]
  }
};
