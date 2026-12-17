/* The Wildcat is the course's one shared 3D model (wildcat-3d/, modelled on the official mascot).
   This file only passes it on, so the lab's imports stay the same. The build points "three" at this
   folder's copy (see package.json), so only one copy of three.js is bundled. */
export * from '../../wildcat-3d/src/wildcat.js';
export { furView } from '../../wildcat-3d/src/fur.js';
