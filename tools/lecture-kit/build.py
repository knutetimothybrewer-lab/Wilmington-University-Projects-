#!/usr/bin/env python3
"""Inline the lecture-kit engine into a weekly micro-lecture so it ships as ONE self-contained HTML file.

Usage:  python3 tools/lecture-kit/build.py week-1-lecture/src.html week-1-lecture/index.html

Markers in the source file:
  <!--LK:CSS-->            engine stylesheet (put it before the theme <style>)
  <!--LK:CHROME-->         notes panel, overview, help, black screen (place right after the #deck element)
  <!--LK:JS-->             engine script (place at the end of <body>, after any theme script)
  <!--INCLUDE:file-->      contents of a file next to the source
  <!--LK:BASECSS-->        shared slide components (Weeks 2 to 7), put before the theme <style>
  <!--LK:BASEJS-->         shared helpers and progress rail, put before the theme script
  <!--DATAURI:file-->      a file next to the source as a base64 data URI (for backdrop images)
"""
import base64
import mimetypes
import re
import sys
from pathlib import Path

KIT = Path(__file__).resolve().parent

CHROME = '''<div class="lk-ctrls" id="lk-ctrls"><button type="button" class="lk-btn" id="lk-fs" title="Full screen (F)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span id="lk-fs-lbl">Full screen</span></button><button type="button" class="lk-btn" id="lk-sp" title="Speaker view (S)">Speaker view</button><button type="button" class="lk-btn" id="lk-hp" title="Presenter keys (?)">?</button></div>
<div class="lk-bar" aria-hidden="true"><i id="lk-bar"></i></div>
<div class="lk-black" id="lk-black" aria-hidden="true"></div>
<aside class="lk-notes" id="lk-notes" aria-label="Speaker notes" hidden>
  <header><b id="lk-notes-title"></b><span id="lk-notes-meta"></span></header>
  <div class="lk-notes-body" id="lk-notes-body"></div>
</aside>
<div class="lk-overview" id="lk-overview" hidden>
  <div class="lk-ov-inner"><h2>Slides</h2><ol id="lk-ov-list"></ol><p class="lk-hint">Click a slide or press its number then Enter. Esc closes.</p></div>
</div>
<div class="lk-help" id="lk-help" hidden>
  <div class="lk-help-inner">
    <h2>Presenter keys</h2>
    <dl>
      <dt>&rarr; Space Page&nbsp;Down</dt><dd>Next build or slide (works with a clicker)</dd>
      <dt>&larr; Page&nbsp;Up</dt><dd>Back</dd>
      <dt>Shift + &rarr; / &larr;</dt><dd>Skip the builds: next or previous slide</dd>
      <dt>Home / End</dt><dd>First or last slide</dd>
      <dt>3 then Enter</dt><dd>Jump to slide 3</dd>
      <dt>S</dt><dd>Open the speaker view in a second window (notes, timer, next slide). Move it to another screen; both stay in sync.</dd>
      <dt>N</dt><dd>Show or hide notes on this screen</dd>
      <dt>O</dt><dd>Slide overview</dd>
      <dt>F</dt><dd>Full screen</dd>
      <dt>B or .</dt><dd>Black screen (press again to return)</dd>
      <dt>M</dt><dd>Calm motion on or off</dd>
      <dt>?</dt><dd>This help</dd>
    </dl>
    <p class="lk-hint">Esc closes this panel.</p>
  </div>
</div>
<div class="lk-toast" id="lk-toast" role="status" aria-live="polite"></div>'''


def build(src, out):
    s = Path(src).read_text(encoding="utf-8")
    base = Path(src).resolve().parent
    s = re.sub(r"<!--INCLUDE:([\w.\-/]+)-->", lambda m: (base / m.group(1)).read_text(encoding="utf-8"), s)
    s = re.sub(r"<!--DATAURI:([\w.\-/]+)-->", lambda m: "data:" + (mimetypes.guess_type(m.group(1))[0] or "application/octet-stream") + ";base64," + base64.b64encode((base / m.group(1)).read_bytes()).decode(), s)
    s = s.replace("<!--LK:BASECSS-->", "<style>\n" + (KIT / "base.css").read_text(encoding="utf-8") + "</style>")
    s = s.replace("<!--LK:BASEJS-->", "<script>\n" + (KIT / "base.js").read_text(encoding="utf-8") + "</script>")
    s = s.replace("<!--LK:CSS-->", "<style>\n" + (KIT / "lecture.css").read_text(encoding="utf-8") + "</style>")
    s = s.replace("<!--LK:JS-->", "<script>\n" + (KIT / "lecture.js").read_text(encoding="utf-8") + "</script>")
    s = s.replace("<!--LK:CHROME-->", CHROME)
    left = re.findall(r"<!--(?:LK:[A-Z]+|INCLUDE:|DATAURI:)", s)
    if left:
        sys.exit(f"Unreplaced markers: {left}")
    Path(out).write_text(s, encoding="utf-8")
    print(f"Wrote {out} ({len(s.encode('utf-8')):,} bytes)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    build(sys.argv[1], sys.argv[2])
