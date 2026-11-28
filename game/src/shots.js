// Turkey Trot — screenshot scenes. Each one plays the real rules forward
// from a fresh world for a fixed number of steps, steered by a simple
// autopilot, so the frame is what a short game really looks like and the
// same seed always gives the same frame. No scene is faked or composited.
import { STEP, RUN, TURKEY, GROUND_Y } from './config.js';
import { createWorld, resetWorld, stepWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED, EVENT_OVER } from './world.js';

const START_SECONDS = 4;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 78; // long enough to reach the kitchen stage
const ESCAPE_LIMIT_SECONDS = 400;
const SAMPLE = STEP;

function nearestThreat(world) {
  let best = null;
  for (const ob of world.obstacles) {
    if (ob.passed || ob.x + ob.width < world.turkey.x) continue;
    if (best === null || ob.x < best.x) best = ob;
  }
  return best;
}

/** Jump over fences and ovens, duck under knives, chase the low corn.
 * Timing matters: the turkey stands still while the world scrolls, so an
 * obstacle must travel the whole turkey span plus its own width while the
 * turkey is airborne above its top — the pilot jumps late (gap under 60)
 * and double-jumps over tall obstacles on the way down. */
function autopilot(world) {
  const t = world.turkey;
  const threat = nearestThreat(world);
  if (!threat) return { jump: false, duck: false };
  const gap = threat.x - (t.x + TURKEY.width);
  if (threat.type === 'knife') {
    if (gap < 190) return { jump: false, duck: true };
    return { jump: false, duck: false };
  }
  if (threat.type === 'puddle') return { jump: false, duck: false };
  // Tall obstacles need the jump earlier, so the double jump has room.
  const jumpGap = threat.height >= 70 ? 90 : 60;
  if (t.onGround && gap < jumpGap && gap > -20) return { jump: true, duck: false };
  if (!t.onGround && t.jumps === 1 && t.vy > 0 && threat.height >= 70 && gap < 110) {
    return { jump: true, duck: false };
  }
  return { jump: false, duck: false };
}

/** Run the world forward; the pilot steers unless `pilot` is null. */
function simulate(world, seconds, pilot) {
  const steps = Math.floor(seconds / SAMPLE);
  for (let i = 0; i < steps; i += 1) {
    const events = stepWorld(world, pilot ? pilot(world) : { jump: false, duck: false });
    if (events & EVENT_OVER) break;
  }
  return world;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Scenes: title, play (farmyard run), kitchen (a run deep in the kitchen
 * stage), escaped (a full escape to the forest gate), caught (a careless
 * run that gets caught).
 */
export function stageShot(name, seed = 7) {
  const world = createWorld(seed);
  if (name === 'title' || !name) {
    simulate(world, START_SECONDS, null);
    world.screen = SCREEN_TITLE;
    return world;
  }
  resetWorld(world, 0);
  if (name === 'play') {
    simulate(world, PLAY_SECONDS, autopilot);
    world.screen = SCREEN_PLAY;
    return world;
  }
  if (name === 'kitchen') {
    simulate(world, KITCHEN_SECONDS, autopilot);
    if (world.screen === SCREEN_PLAY) world.screen = SCREEN_PLAY;
    return world;
  }
  if (name === 'escaped') {
    simulate(world, ESCAPE_LIMIT_SECONDS, autopilot);
    return world;
  }
  if (name === 'caught') {
    simulate(world, 60, null); // no steering: the farmer catches up fast
    return world;
  }
  simulate(world, PLAY_SECONDS, autopilot);
  return world;
}

export { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED };
