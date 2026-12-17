# Week 1 · LLM Fundamentals: The Story Tree Classroom

A calm, hands-on primer for **Week 1 of AI Literacy for Educators** (Wilmington University), written for educators who have never used an AI chat tool. It's a "start here" piece before the main Week 1 walkthrough. The look is a warm, sunlit classroom (reading tree, wood tables, cubbies, map wall), and the backdrop stays still. Motion is limited to short fades that respond to what the student does.

Nothing is scored and nothing is revealed. A wrong answer gets a clue, then a stronger hint if it's missed again. Students finish 14 stops in three parts and download (or screenshot) a completion certificate to submit in Canvas.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-fundamentals/
- **File:** `week-1-fundamentals/index.html`. One self-contained file with no backend and no tracking. The only external request is the optional Google Fonts stylesheet.
- **Can't skip ahead:** Next (and the section list, keyboard, and links) stays locked on a page with an activity until that stop is finished. Pages before the first unfinished stop stay open for review.
- **Length:** about 45 minutes. Name and progress are saved only in the student's browser.

## Stops

| # | Part | Stop | Activity |
|---|---|---|---|
| 1 | Meet the model | What an LLM is | Finish-the-sentence game, word-by-word writing with likelihood bars, flip cards, question |
| 2 | | How it learned | Sort seven statements: true or myth |
| 3 | | The model vs. the app | Sort seven items |
| 4 | | Your prompt | Build a prompt from cards, then a question |
| 5 | | Its output | Ask the same prompt again (three versions), two questions |
| 6 | Inside the conversation | Tokens | Type a sentence and see it sliced into tokens, then estimate |
| 7 | | The context window | Fill a pretend whiteboard and watch the first note fall off, then a question |
| 8 | | Memory and a new chat | Scripted chat showing exactly what the model receives each turn, plus a new chat, then two questions |
| 9 | Using it wisely | Knowledge cutoff | Sort six requests, then a question about web search |
| 10 | | Made-up answers | Flag the sentences to verify, then a question |
| 11 | | Tour of the chat screen | Find nine controls in a generic chat-app mockup |
| 12 | | What never to paste | Three-way sort on student privacy (FERPA) |
| 13 | | Practice chat | Simulated chat (pre-written replies, not a real AI) with four goals |
| 14 | | Review | Six "name that idea" questions |

**Desktop screen views.** Seven stops (3, 4, 5, 7, 8, 9, 12) include a step-through view of a generic chat app on a desktop monitor: the first look at the screen, sending a prompt, getting another version, a long-chat warning, starting a new chat, web search with sources, and privacy and memory settings. Each step highlights one part of the screen with a numbered marker and a pointer. The screens are drawn in HTML, not real product screenshots, so no brands appear.

The token slicer is a simplified classroom version, and the word percentages are illustrative. No brands or product names are used.

## Editing

Edit `part1.html`, `part2.html`, `part3.html`, `app.js`, `style.css`, `room.html` (the backdrop), or `desk.js` / `desk.css` (the desktop screen views), then rebuild:

```
python3 tools/deck-kit/build.py week-1-fundamentals/src.html week-1-fundamentals/index.html
```
