# Week 1 · LLM Vocabulary Lab

An animated, hands-on lab for **first-time AI chat users** in *AI Literacy for Educators* (Wilmington University). A practice chat screen acts out 20 words students will meet in any AI assistant, while a card beside it explains each word, gives a classroom example, sometimes asks the student to click part of the screen, and ends with one quick check.

- **Live link (after merge):** https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-vocab-lab/
- **File:** `week-1-vocab-lab/index.html`. One self-contained file, no backend, no tracking. Progress is saved only in the student's browser. The only outside request is the optional Google Fonts stylesheet.
- **Length:** about 20 to 30 minutes.

## Why it looks like ChatGPT and Claude

The practice screen copies the layout the big assistants share (sidebar with New chat and Recents, centered greeting and message box, model picker, + for uploads, Search, microphone, send/stop button, copy / thumbs / try-again buttons under each answer, "AI can make mistakes" note, Settings with Personalization and Memory, temporary chat). Two looks are offered at the top:

- **Look A:** cream background, serif greeting, model picker inside the message box (similar to Claude)
- **Look B:** white background, model picker at the top, round black send button (similar to ChatGPT)

The screen is drawn in HTML: no logos, product names on screen, or real AI. Replies are pre-written. Real products are named only in the explanatory text.

## The 20 words

| # | Group | Word | What the screen shows |
|---|---|---|---|
| 1 | The screen | Chat assistant | Tour of sidebar, message box, model picker, account, conversation |
| 2 | | Prompt | A specific prompt is typed; student clicks Send |
| 3 | | Response | Answer streams in; Stop button; response buttons |
| 4 | How it works | LLM and generative AI | Next-word guess bars pick each word |
| 5 | | Token | Prompt sliced into colored tokens; student types their own sentence |
| 6 | | Training data | Pages flow into the model, then it is frozen |
| 7 | | Knowledge cutoff | Question about last week; model says it can't know |
| 8 | Using it wisely | Web search and sources | Search toggle, "Searched the web," source chips |
| 9 | | Hallucination | Confident made-up study is flagged |
| 10 | | Regenerate | Try again gives version 2 / 2; student makes version 3 |
| 11 | | Follow-up prompt | "Make it shorter, for 2nd graders" refines a hard answer |
| 12 | Inside a chat | Context window | Meter fills; the first rule fades out; long-chat warning |
| 13 | | New chat | Student clicks New chat; "Make it shorter" now has no context |
| 14 | | Memory | Settings, Personalization, Memory switch, saved memories |
| 15 | | Custom instructions | Typed into Settings, then followed in a reply |
| 16 | Choosing tools | Model picker | Fast / Advanced / Thinking menu; thinking reply |
| 17 | | Uploads (multimodal) | + menu, PDF attached, microphone |
| 18 | | Temporary chat | Ghost button; still not OK for student data |
| 19 | Using it wisely | Bias | Gender stereotype appears, then a rewrite |
| 20 | | Student privacy (FERPA) | Identifiable prompt stopped and rewritten safely |

Quick checks follow the course rule: no scores and no answer reveal. A wrong pick gets a clue; a second miss adds a stronger hint. Motion is calm and turns down for "reduce motion." Every click-the-screen step also has a keyboard-friendly button on the card.

## Embed in a Canvas page (HTML editor)

```html
<p><iframe src="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-vocab-lab/" width="100%" height="780" style="border: 0; max-width: 100%;" title="LLM Vocabulary Lab: learn the words of AI chat" loading="lazy" allow="fullscreen" allowfullscreen></iframe></p>
<p><a href="https://knutetimothybrewer-lab.github.io/Wilmington-University-Projects-/week-1-vocab-lab/" target="_blank" rel="noopener">Open the LLM Vocabulary Lab in a new tab (bigger screen)</a></p>
```

Canvas strips scripts and animation from page HTML, so the lab runs on GitHub Pages and Canvas shows it in an iframe. A **Full screen** button in the lab's top bar fills the whole monitor (the `allowfullscreen` attribute lets it work inside the Canvas iframe; if a browser blocks it, the button opens the lab in a new tab instead). Inside Canvas there is also a "New tab" button.
