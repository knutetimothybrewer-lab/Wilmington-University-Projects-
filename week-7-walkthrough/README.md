# Week 7 · Go for Launch

An animated, interactive Digital Learning Module for **Week 7 of AI Literacy for Educators** (Wilmington University): the capstone, generating and refining a complete lesson with AI. The theme is a shuttle launch run from Mission Control. The student is the Flight Director, AI is the boosters (a lot of lift for the first draft, then it falls away), the lesson is the orbiter, the lesson package is the payload, the prompt-and-revision log is the flight log, peer feedback is the simulator run, the advocacy plan is the message home, and the rubric is the Flight Readiness Review.

A live "pad camera" shows the launch pad the whole way through. Each finished flight check turns a station on the GO / NO-GO board green, moves the countdown clock, brings another pad system online (floodlights, the service structure rolling back, the tracking dish, the crew van, fueling, the access arm) and brings the sky closer to sunrise. When all ten stations are GO, the student presses the launch button and watches the countdown, liftoff, booster separation and orbit, then collects a Mission Accomplished certificate to download and submit in Canvas.

Nothing is scored and there is no answer reveal. A wrong answer comes back with a clue, then a stronger hint if it's missed again.

- **Live link (unchanged):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-7-walkthrough/
- **File:** `week-7-walkthrough/index.html`. One self-contained file with inline CSS and JS, no backend, no tracking.
- **External requests:** only the optional Google Fonts stylesheet.
- **Length:** about 50 minutes. Name and progress are saved only in the student's browser.
- **No skipping:** a page with a flight check stays locked until its activity is finished, and the certificate page stays locked until the launch has played (or been skipped to orbit).
- **Certificate:** shows "10 of 10 flight checks completed". A pop-up at the start and at the end reminds students to download it and submit it in Canvas.
- **Calm mode** (top bar) removes the motion; the launch then goes straight to orbit.
- The mission (WU-7), the orbiter (Wildcat), the pad and the patch are original designs. No real agency names, logos or insignia are used.

## Flight checks

| # | Station | Flight check | Activity |
|---|---|---|---|
| 1 | INSPECT | Preflight inspection (the teacher must use AI; verify the draft) | Generate a draft, find the three no-go lines |
| 2 | PAYLOAD | Load the payload bay (the lesson package; no live presentation or pilot) | Sort eleven items |
| 3 | LOG | The flight log: the prompt-and-revision log | Sort six entries: kept, changed, rejected |
| 4 | CREW | Seat the crew (student agency and accessibility) | Two choices |
| 5 | SIM | Simulator run (asynchronous peer feedback) | Order five steps |
| 6 | COMMS | Message home (the four-part advocacy plan; translations checked by a fluent speaker) | Open four channels, then answer |
| 7 | RULES | Mission rules (policy recommendations) | Sort seven recommendations |
| 8 | NEXT | The next mission (professional learning plan, protected collaboration) | Two choices |
| 9 | REVIEW | Flight Readiness Review (capstone rubric) | Sort six criteria |
| 10 | POLL | Final go / no-go poll | Answer six questions |

Then: the launch page, the certificate, the capstone assignment summary, and sources. Lessons, students and AI drafts are fictional.

## Files

| File | What it is |
|---|---|
| `slides.html` | The pages: title, flight plan, ten flight checks, launch, certificate, capstone, sources |
| `data.js` | Glossary, station names, what each check requires, feedback text, the launch timeline |
| `engine.js` | Navigation with page locking, activities (choices, sorters, ordering, flip cards, quiz), the GO board, the certificate |
| `app.js` | The pad camera director, the countdown clock, smoke and flame effects, the launch sequence |
| `mission.css` | The Mission Control look and layout |
| `scene.py` | Draws the launch pad scene and writes `scene.html` |
| `scene.html`, `scene.css` | The scene and its animation. **Shared with the Week 7 micro-lecture** (`week-7-lecture/`) |
| `src.html` | The shell that pulls it all together |

The certificate reminders come from the shared `tools/deck-kit/remind.js` and `remind.css`.

## Editing

Edit the files above, then rebuild:

```
python3 week-7-walkthrough/scene.py          # only if scene.py changed
python3 tools/deck-kit/build.py week-7-walkthrough/src.html week-7-walkthrough/index.html
python3 tools/lecture-kit/build.py week-7-lecture/src.html week-7-lecture/index.html   # if the scene changed
```
