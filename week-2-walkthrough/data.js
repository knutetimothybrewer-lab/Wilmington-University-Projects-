/* ===== Editable content for the Week 2 walkthrough ===== */
window.DECK = {
  id: "wu-ai-w2-walkthrough",
  dwell: 30,
  glossary: [
    ["Prompt", "The instructions, question, or material you give an AI tool."],
    ["CRAFT", "The course's prompt formula: Context, Role, Ask, Format, Test."],
    ["Context", "Background the model needs: who your students are, what they've learned, what you're working from."],
    ["Role", "The expertise you ask the model to use, such as \"Act as a 5th-grade math teacher.\""],
    ["Ask", "The specific task you want done."],
    ["Format", "The shape of the answer: a table, a list, a length limit, a reading level."],
    ["Test", "Checking the draft, then revising the prompt and running it again."],
    ["Example (few-shot)", "A sample you include in the prompt to show the style or level you want."],
    ["Constraint", "A limit in the prompt, such as a number of items, a word count, or a reading level."],
    ["Token", "A piece of text, such as a word or part of a word, that a model reads and writes."],
    ["Context window", "The most tokens a model can see at once: the chat so far, any files, and your new message."],
    ["Lost in the middle", "A pattern researchers found: models use information at the start and end of a long input more reliably than information in the middle."],
    ["Grounding", "Telling a model to answer from material you supply, rather than from what it learned in training."],
    ["Guardrail", "An instruction in the prompt that limits what the model may do, such as \"Use only the attached reading.\""],
    ["Citation", "A pointer to the place in a source that supports a claim."],
    ["Verification", "Checking each claim in an AI answer against a reliable source before you use it."],
    ["Confabulation (hallucination)", "False or made-up content an AI states with confidence. NIST uses the term confabulation."],
    ["NIST", "The U.S. National Institute of Standards and Technology. Its Generative AI Profile (NIST AI 600-1) lists confabulation as a risk."]
  ]
};

window.W2 = {
  stamps: [
    ["clarity", "Vague to clear"], ["mixer", "Prompt mixer"], ["keys", "CRAFT keys"], ["craftsort", "CRAFT sort"],
    ["desk", "Copy desk"], ["test", "Test and revise"], ["middle", "Lost in the middle"], ["habits", "Long-material habits"],
    ["rails", "Guardrails"], ["factcheck", "Fact-check desk"], ["confab", "Five kinds"], ["reduce", "Reduce, not replace"],
    ["routine", "Verification routine"], ["quiz", "Quick review"]
  ],

  /* same-topic demo (illustrative outputs) */
  twA: "Water Cycle Quiz\n1. What is the water cycle?\n2. Name the stages.\n3. Why is it important?\n4. Explain condensation.\n5. Describe how the water cycle affects weather and climate around the world.\n\n(No answer key. Unclear grade level.)",
  twB: "Water Cycle Quiz (Grade 4)\n1. When the sun heats water and it rises as vapor, this is called...\n   a) evaporation  b) condensation  c) runoff\n2. Clouds form when water vapor cools. This is...\n   a) precipitation  b) condensation  c) collection\n...\nAnswer key: 1-a, 2-b, 3-c, 4-a, 5-b\n(Each answer matches the reading.)",

  /* prompt mixer */
  mix: {
    base: "Write questions about photosynthesis.",
    add: {
      ex: " Here's an example of the style I want: \"What do plants take in through their leaves?\"",
      con: " Write exactly 5 questions, each under 15 words, with no yes/no questions.",
      aud: " They're for 3rd graders who just planted bean seeds."
    },
    note: {
      ex: "<b>Example:</b> the questions now copy the short, concrete style you showed.",
      con: "<b>Constraints:</b> exactly 5, short, and no yes/no questions. Easy to check.",
      aud: "<b>Audience:</b> simpler words, and it connects to the bean seeds your class planted."
    },
    // outputs keyed by which additions are on, in the order ex, con, aud
    out: {
      "000": "1. Explain the light-dependent reactions of photosynthesis.\n2. What is the role of chlorophyll in the thylakoid membrane?\n3. Is photosynthesis important?\n4. Compare photosynthesis and cellular respiration.\n5. What is the Calvin cycle?\n6. Do all plants photosynthesize?\n7. ...",
      "100": "1. What do plants take in through their roots?\n2. What gas do leaves give off?\n3. What do plants need from the sun?\n4. Where does a plant make its food?\n5. What gas do plants take in from the air?\n6. ...",
      "010": "1. What does chlorophyll absorb during photosynthesis?\n2. Which gas enters a leaf through its stomata?\n3. What sugar does photosynthesis produce?\n4. Where in the cell does photosynthesis happen?\n5. What gas is released as a by-product?",
      "001": "1. Why do our bean plants need sunlight?\n2. Do you think a bean plant could grow in a dark closet? Why or why not?\n3. What do you think the leaves are doing all day?\n4. Where do you think the plant gets its food?\n5. What would happen if we forgot to water our beans?\n6. ...",
      "110": "1. What do leaves take in from the air?\n2. What do roots take in from the soil?\n3. What does a plant use sunlight for?\n4. What gas do leaves give off?\n5. Where does a plant make its food?",
      "101": "1. What do our bean plants need from the sun?\n2. What do bean roots drink from the soil?\n3. What do bean leaves take in from the air?\n4. Where does our bean plant make its food?\n5. What would happen to a bean plant in the dark?\n6. ...",
      "011": "1. Why do our bean plants need sunlight?\n2. What do bean roots take from the soil?\n3. What gas do bean leaves take in?\n4. What do plants make from sunlight?\n5. Where in the plant is food made?",
      "111": "1. What do our bean leaves take in from the air?\n2. What do bean roots drink from the soil?\n3. What does our bean plant use sunlight for?\n4. What gas do bean leaves give off?\n5. Where does our bean plant make its food?"
    }
  },

  /* CRAFT keys */
  keys: [
    ["C", "Context", "Tell the model about your situation: grade, subject, what students already know, what material you're using.", "My 5th graders have learned to add fractions with like denominators."],
    ["R", "Role", "Say whose expertise to use. A role changes the vocabulary, priorities, and level of the answer.", "Act as an experienced elementary math teacher."],
    ["A", "Ask", "State the actual task, with a clear verb and a clear product.", "Write a 10-minute review activity on adding fractions."],
    ["F", "Format", "Describe the shape: list, table, length, number of items, reading level, answer key.", "Give 8 problems from easy to hard, with an answer key."],
    ["T", "Test", "Check the draft and revise. You can also ask the model to check itself, but you still check it.", "Check each answer and tell me anything you're unsure of."]
  ],

  /* copy desk: [letter, [[text, strong?, editor note], ...]] */
  desk: [
    ["C", [
      ["My students are learning fractions.", false, "Which students? What have they learned so far? Be specific."],
      ["My 5th graders can add fractions with like denominators but mix up unlike ones.", true, ""],
      ["Fractions are hard.", false, "This is an opinion, not background the model can use."]
    ]],
    ["R", [
      ["Act as an experienced 5th-grade math teacher.", true, ""],
      ["Act as a mathematician.", false, "A mathematician writes for adults. Who knows how 10-year-olds learn?"],
      ["Be helpful.", false, "Every model already tries to be helpful. Give it expertise to use."]
    ]],
    ["A", [
      ["Help with fractions.", false, "Help how? Name the product you want."],
      ["Teach fractions.", false, "Too big. What's the specific job for this lesson?"],
      ["Write a 10-minute warm-up review on adding fractions with unlike denominators.", true, ""]
    ]],
    ["F", [
      ["Make it nice.", false, "\"Nice\" can't be checked. Give a count, an order, or a structure."],
      ["8 problems, easy to hard, with an answer key, at a 4th-grade reading level.", true, ""],
      ["As long as you want.", false, "No limit means a long draft you have to cut. Set one."]
    ]],
    ["T", [
      ["Check each answer and list any problem you're unsure of.", true, ""],
      ["Make sure it's perfect.", false, "The model can't promise that. Ask for a specific check you can confirm."],
      ["(Skip the test.)", false, "Without a test, errors go straight to students."]
    ]]
  ],

  /* lost in the middle: illustrative U-curve, positions 1..20 */
  mid: function(p){ var x = (p-1)/19; return Math.round(52 + 40*Math.pow(2*x-1, 2)); },

  /* guardrails outputs: key = which of the 3 guardrails are on */
  rails: {
    "000": ["Monarchs travel up to 3,000 miles to Mexico. Their numbers dropped in 2023 mainly because of a cold snap that killed millions of butterflies in their winter forests.", "bad", "Part 2 isn't in your reading. The model filled the gap from memory and stated it as fact. That's a possible confabulation."],
    "100": ["Monarchs travel up to 3,000 miles to central Mexico. Their numbers likely dropped in 2023 because of habitat loss.", "bad", "\"Use only the reading\" helped, but the model still guessed at part 2. It needs permission to say the reading doesn't answer it."],
    "010": ["Monarchs travel up to 3,000 miles to central Mexico [¶1]. Their numbers dropped in 2023 because milkweed was scarce [¶3].", "bad", "It added citations, but ¶3 doesn't mention 2023 at all. A citation that doesn't support the claim is still a confabulation."],
    "001": ["Monarchs travel up to 3,000 miles. The reading doesn't explain why numbers dropped in 2023.", "good", "Better: it admits what's missing. But without the other guardrails it might still mix in outside facts, and you can't see where claims come from."],
    "110": ["Monarchs travel up to 3,000 miles to central Mexico [¶1]. Numbers dropped in 2023 as their habitat shrank [¶3].", "bad", "Grounded and cited, but it still guessed at part 2 and pinned the guess on ¶3. Turn on the third guardrail."],
    "101": ["Monarchs travel up to 3,000 miles to central Mexico. The reading doesn't say why their numbers dropped in 2023.", "good", "Good, but no citations, so you'd have to hunt for each claim yourself. Add the passage pointer."],
    "011": ["Monarchs travel up to 3,000 miles to central Mexico [¶1]. The reading doesn't address 2023 numbers; you may need another source.", "good", "Close. Without \"use only the reading,\" it may still add outside facts in longer answers."],
    "111": ["Monarchs travel as far as 3,000 miles to the mountains of central Mexico [¶1]. The reading doesn't say why their numbers dropped in 2023, so I can't answer that part from this source.", "good", "All three guardrails: grounded, cited, and honest about the gap. Now you check each citation, which is the next stop."]
  },

  /* fact-check desk claims: [text, cited paragraph, right stamp v|c|n, explanation, clue, hint] */
  claims: [
    ["Eastern monarchs travel as far as 3,000 miles to central Mexico.", 1, "v", "¶1 says exactly this.", "Read ¶1 word for word. Does it match?", "Distance and destination both match ¶1."],
    ["Monarch butterflies live for about two years.", 2, "c", "¶2 says two to six weeks for most adults, and up to eight or nine months for the migrating generation. Never two years.", "¶2 does talk about lifespan. Does the number match?", "The paragraph covers it but gives a different number, so it needs a correction."],
    ["Monarch caterpillars eat milkweed and several other plants.", 3, "c", "¶3 says caterpillars eat only milkweed. \"Several other plants\" contradicts it.", "Look closely at one word in ¶3.", "¶3 says \"only\" milkweed, so the claim conflicts with the source."],
    ["Monarchs use the sun's position and an internal clock to navigate.", 4, "v", "¶4 says research suggests exactly this.", "Does ¶4 mention the sun and a clock?", "¶4 supports both parts of the claim."],
    ["About 200 million monarchs reach Mexico each winter.", 1, "n", "¶1 gives a distance and a destination but no population number. The source doesn't say this.", "Search ¶1 for any number of butterflies.", "When the source is silent, it's not a correction. It's not in the source."]
  ],
  stampNames: { v: "VERIFIED", c: "CORRECTION", n: "NOT IN SOURCE" },

  /* guardrails reduce errors: illustrative % of unsupported claims */
  reduce: [30, 15, 8, 4]
};
