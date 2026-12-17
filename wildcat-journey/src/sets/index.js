export const ENV = (o = {}) => ({
  sky: [0x6fb7f0, 0xdff1ff, 0x9bbf8a], fog: [0xdff1ff, 60, 300], hemi: [0xdbeeff, 0x6a7a55, .6],
  key: [0xfff1d6, 2.0, .5, .9, .6], rim: [0xbfe0ff, 1.0, -.6, .5, -.7], env: .25, exposure: 1, bloom: .3, shadow: 12, center: [0, 0, 0], ...o,
});
/* name = the week's Digital Learning Module (small corner label); learn = what students learn that week (the week card) */
export const WEEKS = [
  { n: 1, name: 'FROM RULES TO LANGUAGE', learn: 'HOW LARGE LANGUAGE MODELS WORK', col: 0x2aa6c9, line: 'First, how AI really works: a language model predicts the next word.' },
  { n: 2, name: 'THE GAME PLAN', learn: 'WRITING STRONG PROMPTS AND GROUNDING THEM', col: 0x2fae5a, line: 'A great coach never calls random plays. Plan the prompt, then check the answer.' },
  { n: 3, name: 'THE BUILD YARD', learn: 'BUILDING CLASSROOM MATERIALS WITH AI', col: 0xf2b300, line: 'Brick by brick: build classroom materials with AI, then make them yours.' },
  { n: 4, name: 'THE CUSTOM GARAGE', learn: 'ADAPTING LESSONS FOR EVERY LEARNER', col: 0x9b4dff, line: 'Tune one lesson so every learner can drive it: accommodate and modify.' },
  { n: 5, name: 'THE SWOLE ACADEMY', learn: 'FEEDBACK, GRADING AND AI DETECTORS', col: 0xff6a3a, line: 'Coach with real feedback, and never trust an AI detector blindly.' },
  { n: 6, name: 'THE SKYLINE JOB', learn: 'AI-RESISTANT AND AI-SUPPORTED ASSIGNMENTS', col: 0xff9a1a, line: 'AI is a power tool. Teach students to use it while the thinking stays theirs.' },
  { n: 7, name: 'GO FOR LAUNCH', learn: 'YOUR CAPSTONE LESSON, READY TO LAUNCH', col: 0x3d7bff, line: 'The capstone: one redesigned lesson, checked and cleared for launch.' },
];
/* a scene's clock from its parts: clock([story time the part ends, how many times slower it plays], ...).
   A number in front is a pause in seconds before the story starts, spent hidden under the wipe that brings the scene in
   (kept beside the keys as clock.lead, not as a key: a flat key would make the curve ease the whole first part in from a standstill). */
export const clock = (...parts) => { const k = [[0, 0]]; let r = 0, a = 0; k.lead = typeof parts[0] === 'number' ? parts.shift() : 0; for (const [to, pace] of parts) { r += (to - a) * pace; a = to; k.push([+r.toFixed(3), a]); } return k; };
export const wk = (n, extra) => ({ week: n, label: `WEEK ${n}<b>·</b>${WEEKS[n - 1].name}`, line: WEEKS[n - 1].line, wipe: 'WEEK ' + n, wipeSub: WEEKS[n - 1].learn, ...extra });
import { SETS } from '../kit.js';
import arrival from './arrival.js';
import hall from './hall.js';
import w1 from './w1.js';
import w2 from './w2.js';
import w3 from './w3.js';
import w4 from './w4.js';
import w5 from './w5.js';
import w6 from './w6.js';
import w7 from './w7.js';
import grad from './grad.js';
import start from './start.js';

export function buildScenes(ctx) {
  const only = new URLSearchParams(location.search).get('only');
  /* ?only=start is not part of the film: it is the looping scene behind the homepage start page ("Click me to start our journey"), filmed from this page */
  if (only === 'start') { SETS.auto = true; const s = start(ctx); SETS.auto = false; return [s]; }
  const all = [arrival, hall, w1, w2, w3, w4, w5, w6, w7, grad];
  SETS.auto = true;                               /* from here on, plain matte surfaces get a fine grain; the Wildcat was built before, so he keeps his own materials */
  const list = all.map(f => f(ctx));
  SETS.auto = false;
  return only ? list.filter(s => only.split(',').includes(s.id)) : list;
}
