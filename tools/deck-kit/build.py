#!/usr/bin/env python3
"""Inline the deck-kit engine into a piece so it ships as ONE self-contained HTML file.

Usage:  python3 tools/deck-kit/build.py week-1-walkthrough/src.html week-1-walkthrough/index.html

Markers in the source file:
  <!--KIT:CSS-->                         engine stylesheet
  <!--KIT:TOPBAR title="..." sub="..."-->  top bar (wordmark, title, tool buttons)
  <!--KIT:CHROME-->                      bottom bar, drawers (sections, glossary, notes), live region
  <!--KIT:JS-->                          engine script (place after window.DECK is defined)
  <!--INCLUDE:file-->                    contents of a file next to the source (slides, data, app code)
"""
import re
import sys
from html import escape
from pathlib import Path

KIT = Path(__file__).resolve().parent

LOGO = ('<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2 2 7l10 5 10-5-10-5Zm-6 8.2V15c0 '
        '1.9 2.7 3.5 6 3.5s6-1.6 6-3.5v-4.8l-6 3-6-3Z"/></svg>')


def topbar(title, sub):
    return f'''<a class="skip" href="#stage">Skip to the slide</a>
<header class="topbar">
  <span class="wordmark">{LOGO}<span>Wilmington University</span></span>
  <div class="deck-title">{escape(title)}<small>{escape(sub)}</small></div>
  <div class="tools">
    <button class="tbtn" id="b-toc" aria-expanded="false" aria-controls="d-toc" title="Sections (M)">&#9776; <span class="lbl">Sections</span></button>
    <button class="tbtn" id="b-gloss" aria-expanded="false" aria-controls="d-gloss" title="Key terms (G)">Aa <span class="lbl">Key terms</span></button>
    <button class="tbtn" id="b-notes" aria-pressed="false" aria-expanded="false" aria-controls="d-notes" title="Presenter notes (P)">&#9998; <span class="lbl">Notes</span></button>
    <button class="tbtn" id="b-auto" aria-pressed="false" title="Autoplay (A)">&#9654; <span class="lbl">Autoplay</span></button>
    <button class="tbtn" id="b-calm" aria-pressed="false" title="Calm mode: less motion"><span class="lbl">Calm</span><span aria-hidden="true" class="ico-calm">~</span></button>
    <button class="tbtn" id="b-fs" aria-pressed="false" title="Full screen (F)">&#x26F6; <span class="lbl">Full screen</span></button>
  </div>
</header>'''


CHROME = '''<nav class="botbar" aria-label="Slide navigation">
  <button class="navbtn" id="prev">&larr; Back</button>
  <div class="progress" aria-hidden="true"><i id="bar"></i></div>
  <span class="autostatus" id="autostatus" aria-live="off"></span>
  <span class="counter" id="count">1 / 1</span>
  <button class="navbtn next" id="next">Next &rarr;</button>
</nav>
<aside class="drawer left" id="d-toc" aria-label="Sections" aria-hidden="true">
  <header><h2>Sections</h2><button class="xbtn" data-close="toc" aria-label="Close sections">&times;</button></header>
  <div class="body"><nav class="toc" id="toc"></nav></div>
</aside>
<aside class="drawer right" id="d-gloss" aria-label="Key terms" aria-hidden="true">
  <header><h2>Key terms</h2><button class="xbtn" data-close="gloss" aria-label="Close key terms">&times;</button></header>
  <div class="body"><label class="sr-only" for="gl-q">Search key terms</label><input class="gl-search" id="gl-q" type="search" placeholder="Search terms"><dl class="gl" id="gl"></dl></div>
</aside>
<aside class="drawer right" id="d-notes" aria-label="Presenter notes" aria-hidden="true">
  <header><h2>Presenter notes</h2><button class="xbtn" data-close="notes" aria-label="Close presenter notes">&times;</button></header>
  <div class="body notes-body">
    <div class="notes-meta"><span id="notes-slide"></span><span><span id="notes-timer">Elapsed 0:00</span> <button class="binbtn" id="notes-reset" type="button">Reset</button></span></div>
    <div class="nt" id="notes-text"></div>
    <div class="notes-next" id="notes-next"></div>
  </div>
</aside>
<div class="sr-only" id="live" aria-live="polite"></div>'''


def build(src, out):
    s = Path(src).read_text(encoding="utf-8")
    base = Path(src).resolve().parent
    s = re.sub(r"<!--INCLUDE:([\w.\-/]+)-->", lambda m: (base / m.group(1)).read_text(encoding="utf-8"), s)
    s = s.replace("<!--KIT:CSS-->", "<style>\n" + (KIT / "engine.css").read_text(encoding="utf-8") + "</style>")
    s = s.replace("<!--KIT:JS-->", "<script>\n" + (KIT / "engine.js").read_text(encoding="utf-8") + "</script>")
    s = s.replace("<!--KIT:CHROME-->", CHROME)
    s = re.sub(r'<!--KIT:TOPBAR title="([^"]*)" sub="([^"]*)"-->', lambda m: topbar(m.group(1), m.group(2)), s)
    left = re.findall(r"<!--KIT:[A-Z]+", s)
    if left:
        sys.exit(f"Unreplaced markers: {left}")
    Path(out).write_text(s, encoding="utf-8")
    print(f"Wrote {out} ({len(s.encode('utf-8')):,} bytes)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    build(sys.argv[1], sys.argv[2])
