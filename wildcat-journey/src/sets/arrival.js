import { THREE, PI, ss, seg, lerp, key, eOut, eIO, win, clamp, path } from '../kit.js';
import { walk, stand, mix, ARM, stroll, jump } from '../cat.js';
import { buildSchool } from './school.js';
import { ENV, clock } from './index.js';

export default function arrival({ cat }) {
  const S = buildSchool({ bus: true });
  return {
    id: 'arrive', dur: 11.7, clock: clock([3.7, 1.55], [7.5, 1.2], [11.7, 1.15]), group: S.g, track: false,
    label: 'DAY ONE', line: 'A new Wildcat shows up, ready to learn about AI.',
    wipe: 'WELCOME', wipeSub: 'AI LITERACY FOR EDUCATORS',
    env: ENV({ sky: [0x3f97e8, 0xffe6c4, 0x8fbf80], sun: [0xffd9a0, .55, .32, -.75], fog: [0xf3e6d2, 70, 330], hemi: [0xcfe6ff, 0x6f8a55, .6], key: [0xffe2b4, 2.1, .55, .5, .62], rim: [0xbfe0ff, .8, -.6, .5, -.7], shadow: 22, center: [0, 0, 4], bloom: .25, env: .22 }),
    update(t, f) {
      S.wave(t);
      S.clouds.forEach((c, i) => { c.position.x += 0; c.position.x = [-22, 16, 40, -48, 2][i] + t * (.5 + i * .12); });
      S.bus.position.x = lerp(3.2, -42, Math.pow(seg(t, .4, 5.2), 2));
      const open = ss(t, 8.3, 9.2);
      S.doors.forEach(d => { d.rotation.y = d.userData.s * open * 1.5; });
      cat.wear(['backpack']);
      let p;
      if (t < 3.7) {            /* wide: the bus pulls away, the Wildcat heads up the path */
        p = stroll(t, -.4, 4.2, [.5, 0, 13.4], [0, 0, 5.8]);
        p.head = [-.12, Math.sin(t * 1.3) * .25, 0]; p.mood = -.6; p.jaw = .5;
        f.coat = [1.16, 1.84, .76];
        f.pos = path(t, [[0, [9, 7, 31]], [3.7, [5.2, 2.6, 17.5]]]); f.look = path(t, [[0, [0, 2.6, 3]], [3.7, [0, 2.6, 0]]]); f.fov = 38;
        f.title = win(t, .35, 3.55, .45);
      } else if (t < 7.5) {     /* reverse angle: walks up, stops, big wave */
        const stop = 5.0;
        const w = stroll(t, 3.0, stop, [.1, 0, 8.0], [0, 0, 4.9]); w.mood = -.7; w.jaw = .6;
        const k = ss(t, stop - .1, stop + .3);
        const wave = { ...stand(t), face: PI, pos: [0, 0, 4.9], armL: ARM.wave(1, t), armR: ARM.hip(-1), jaw: .9, mood: -.9, head: [-.1, 0, Math.sin(t * 9) * .05], lean: [0, 0, Math.sin(t * 9) * .03], bob: Math.sin(t * 9) * .012 };
        const J = jump(t, 6.6, { h: .26 });
        const pump = { ...stand(t), face: PI, pos: [0, 0, 4.9], armL: ARM.cheer(1, t), armR: ARM.cheer(-1, t + .3), jaw: 1, mood: -1, bob: J.bob, legL: J.legL, legR: J.legR };
        p = mix(w, mix(wave, pump, ss(t, 6.55, 6.8)), k);
        p.pos = w.pos; p.pos[1] = J.y;
        /* the cat walks toward -Z, so turning to face the camera (which is at -Z) needs no turn at all */
        p.face = PI;
        f.coat = [2.29, 2.77, 1.49];          /* seen from the front he is in his own shade, so the coat is lifted more */
        f.pos = path(t, [[3.7, [-2.2, 1.5, -.6]], [7.5, [-1.2, 1.35, .9]]]); f.look = path(t, [[3.7, [0, 1.15, 6]], [5.3, [0, 1.25, 4.9]], [7.5, [0, 1.25, 4.9]]]); f.fov = 34;
      } else {                  /* from behind: up the steps, in through the doors and on down the lobby */
        p = stroll(t, 7.3, 11.16, [0, 0, 4.6], [0, 0, -6.5], { stride: 1.45, amp: 1.2 });
        p.pos[1] = S.groundY(p.pos[2]); p.mood = -.6; p.jaw = .5; p.wag = 2.2; p.tail = [Math.sin(t * 3.4) * .6, -.5];      /* seen from behind: a low tail that swishes from side to side reads as a tail */
        f.coat = path(t, [[10.0, [1.16, 1.86, .75]], [11.1, [.8, 1.3, .52]]]);      /* less lift once he is under the bright lobby lights */
        f.pos = path(t, [[7.5, [1.9, 1.5, 7.6]], [10.4, [.7, 2.0, 2.6]], [11.4, [.55, 2.0, 2.0]]]); f.look = path(t, [[7.5, [0, 1.6, -2]], [10.4, [0, 2.2, -3.3]], [11.4, [0, 2.1, -4.2]]]); f.fov = 36;
        f.bloom = lerp(.25, .5, open);
      }
      f.lower = ss(t, 3.75, 4.1);      /* the caption waits until the title has gone */
      cat.pose({ ...p, t });
    },
  };
}
