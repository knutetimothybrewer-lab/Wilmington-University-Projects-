# Week 1 · From Rules to Language

An animated, interactive student walkthrough for **Week 1 of AI Literacy for Educators** (Wilmington University), built from the new master course outline. Students click through 21 slides, earn 16 stamps by completing every activity (nothing is scored and there is no answer reveal: a wrong card or step comes back with a clue, then a stronger hint if it is missed again), and finish with a completion certificate they screenshot and submit in Canvas.

- **File:** `week-1-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking, no analytics.
- **External requests:** only the optional Google Fonts stylesheet. If it's blocked, system fonts take over.
- **Length:** about 45 minutes.
- **Data:** the student's name and progress are saved only in their own browser (localStorage), so a refresh or a break doesn't lose work. Nothing is sent anywhere.

## Live link

```
https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-walkthrough/
```

Deep links jump to a slide, for example `…/week-1-walkthrough/#s13` for the data center tour.

## Canvas

`canvas-page.html` has three paste-ready blocks: the Week 1 overview page (with the walkthrough embedded), the certificate assignment (students download the certificate image or screenshot it), and the Week 1 lab. In Canvas, open the HTML editor (`</>`) and paste each block.

## What's inside

| # | Slide | Stamp activity |
|---|---|---|
| 1 | Title, name entry | |
| 2 | Ticket of 16 stamps (also a jump menu) | |
| 3 | Timeline, 1950 to today | Open all 11 stops |
| 4 | Sort the eras: rule-based, machine learning, deep networks, LLMs | All 8 cards correct |
| 5 | Model size chart, ordinary vs log scale | Switch to log, click a bar |
| 6 | *Attention Is All You Need* abstract excerpt, annotated | Open 4 phrases, answer correctly |
| 7 | Tokens: live toy tokenizer | Tokenize your own sentence |
| 8 | Vectors: map of words by meaning | Explore 3 words |
| 9 | Attention: arcs for "it was heavy / wobbly" | Try both endings |
| 10 | Next-token probabilities and temperature | Move temperature, pick 3 words |
| 11 | Training vs. inference | All 6 cards correct |
| 12 | Follow a prompt to the data center and back | Reach the last step |
| 13 | Data center tour: servers, GPUs, networking, power, cooling | Open all 5 hotspots |
| 14 | Put the round trip in order | All 7 in order |
| 15 | Company, model, app | All 9 cards correct |
| 16 | ChatGPT vs. Claude vs. Gemini features | Open 3 features |
| 17 | Free vs. paid vs. school-managed, plus a fictional teacher | Answer correctly |
| 18 | Quick review (six questions, not graded) | Work through all six |
| 19 | Completion certificate | Unlocks when all 16 stamps are earned |
| 20 | This week's lab | |
| 21 | Sources | |

**Completion code:** built from the student's name and finish time, so two screenshots with different names but the same code stand out.

## Using it

- **Move:** arrow keys, Page Up/Down, the Back/Next buttons, or swipe. **Sections** (M) jumps anywhere.
- **Key terms** (G): searchable glossary.
- **Notes** (P): presenter notes with a timer, for showing it live.
- **Autoplay** (A): advances on a timer and pauses on activity slides.
- **Calm:** turns off motion; on automatically when the device asks for reduced motion.
- **Full screen** (F).
- Every drag-and-drop also works by clicking or with the keyboard.

## Editing

Don't edit `index.html` directly. Edit the sources and rebuild:

- `slides.html`: slide text and layout
- `data.js`: glossary, timeline, chart data, hotspots, platform and access text
- `app.js`: activity behaviour, stamps, certificate
- `src.html`: theme styles

```
python3 tools/deck-kit/build.py week-1-walkthrough/src.html week-1-walkthrough/index.html
```

The shared engine (navigation, glossary, notes, autoplay, sorters, quizzes) is in `tools/deck-kit/`.

**Keep it current:** platform features and prices (slides 16 and 17) were checked in December 2026 and change often.

*The token, vector, attention, and probability demos use simplified, illustrative numbers. All teachers and students in scenarios are fictional.*
