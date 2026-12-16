/* Named poses for the Wildcat. Each is a function of time (seconds) that returns a pose for Wildcat.pose();
   time only adds gentle life (a wave, a bounce), so any moment makes a good still. */
import { stand, walk, ARM } from './wildcat.js';

const L = 1, R = -1;
export const POSES = {
  stand: t => ({ ...stand(t), armL: ARM.hang(L), armR: ARM.hang(R), jaw: .1, mood: -.35 }),
  wave: t => ({ ...stand(t), lean: [0, .06, -.03], head: [0, -.08, .07], armL: ARM.wave(L, t), armR: ARM.hip(R), jaw: .5, mood: -.6 }),
  cheer: t => ({ ...stand(t), bob: Math.abs(Math.sin(t * 5.5)) * .03, head: [-.1, 0, 0], armL: ARM.cheer(L, t), armR: ARM.cheer(R, t + .3), jaw: .85, mood: -.5 }),
  thumbsUp: t => ({ ...stand(t), lean: [0, -.1, 0], head: [0, .06, -.05], armL: ARM.thumbsUp(L), armR: ARM.hip(R), jaw: .35, mood: -.55 }),
  hips: t => ({ ...stand(t), lean: [-.03, 0, 0], head: [-.04, 0, 0], armL: ARM.hip(L), armR: ARM.hip(R), jaw: .12, mood: .15, legL: [0, 0, 0, .1], legR: [0, 0, 0, .1] }),
  present: t => ({ ...stand(t), lean: [0, .12, .02], head: [0, .2, 0], look: [.5, 0], armL: { to: [1.42, 1.66, .4], pole: [.5, -1, -.3], thumb: [.3, .2, 1], curl: .05 }, armR: ARM.hip(R), jaw: .4, mood: -.5 }),
  point: t => ({ ...stand(t), lean: [0, .14, .02], head: [0, .22, 0], look: [.5, .1], armL: { to: [1.42, 1.62, .3], pole: [.6, -1, -.2], thumb: [0, 1, .2], curl: .9 }, armR: ARM.hip(R), jaw: .4, mood: -.4 }),
  think: t => ({ ...stand(t), lean: [0, -.05, .03], head: [-.1, -.12, .1], look: [-.5, .6], armL: { to: [.2, 2.0, .68], pole: [1, -.8, .1], thumb: [-.6, .6, .5], curl: .8 }, armR: { to: [.3, .98, .5], pole: [-1, -.3, -.2], thumb: [0, 1, 0], curl: .9 }, jaw: .04, mood: .1 }),
  flex: t => ({ ...stand(t), lean: [-.05, 0, 0], head: [-.05, 0, 0], armL: { to: [.98, 1.92, .0], pole: [1, -1, .1], thumb: [-1, 0, .2], curl: 1 }, armR: { to: [-.98, 1.92, .0], pole: [-1, -1, .1], thumb: [1, 0, .2], curl: 1 }, jaw: .7, mood: .7, legL: [0, 0, 0, .14], legR: [0, 0, 0, .14] }),
  roar: t => ({ ...stand(t), bob: -.03, lean: [.16, 0, 0], head: [-.14, 0, 0], armL: { to: [.82, 1.72, .66], pole: [1, -.6, -.3], thumb: [-1, .3, 0], curl: .32 }, armR: { to: [-.82, 1.72, .66], pole: [-1, -.6, -.3], thumb: [1, .3, 0], curl: .32 }, jaw: 1, mood: 1, legL: [.12, .2, -.1, .16], legR: [.12, .2, -.1, .16] }),
  walk: t => ({ ...walk(t * 5.2, 1), jaw: .25, mood: -.4 }),
};
export const POSE_NAMES = Object.keys(POSES);
