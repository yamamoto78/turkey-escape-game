// Turkey Trot — the world: the turkey, the chasing farmer, the obstacles,
// the pickups and the three stages from farmyard to kitchen. Pure logic,
// no drawing and no DOM: given a fixed step and a seeded random source the
// same inputs always play the same run.
import {
  CANVAS, GROUND_Y, TURKEY, FARMER, RUN, STAGES, OBSTACLES, PICKUPS,
  EVENT_NONE, EVENT_STUMBLE, EVENT_CAUGHT, EVENT_ESCAPED, EVENT_COLLECT,
  EVENT_HEAL, EVENT_OVER, STEP,
} from './config.js';
import { mulberry32, pick, between } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_CAUGHT = 'caught';
export const SCREEN_ESCAPED = 'escaped';

const FARM_OBSTACLES = ['fence', 'fence', 'hay', 'puddle', 'pumpkin'];
const BARN_OBSTACLES = ['fence', 'hay', 'crate', 'puddle', 'pumpkin'];
const KITCHEN_OBSTACLES = ['oven', 'knife', 'oven', 'knife', 'fence', 'pumpkin'];

function stageFor(distance) {
  for (let i = STAGES.length - 1; i >= 0; i -= 1) {
    if (distance >= STAGES[i].from) return i;
  }
  return 0;
}

function stageObstacles(stage) {
  if (stage === 0) return FARM_OBSTACLES;
  if (stage === 1) return BARN_OBSTACLES;
  return KITCHEN_OBSTACLES;
}

export function createWorld(seed = 1) {
  const random = mulberry32(seed);
  return {
    random,
    seed,
    screen: SCREEN_TITLE,
    time: 0,
    distance: 0, // metres run
    score: 0,
    scoreBonus: 0, // points from corn, pie and feathers
    best: 0,
    hearts: 3,
    stage: 0,
    speed: RUN.baseSpeed,
    farmerGap: FARMER.startGap,
    turkey: {
      x: TURKEY.x, y: GROUND_Y, vy: 0,
      onGround: true, jumps: 0, ducking: false, runPhase: 0,
    },
    farmer: { x: TURKEY.x - FARMER.startGap - FARMER.width, runPhase: 0, reach: 0 },
    obstacles: [],
    pickups: [],
    spawnIn: 1.1, // seconds until the next obstacle
    pickupIn: 0.6,
    invulnerable: 0,
    flash: 0, // red flash timer after a stumble
    message: '',
    messageTime: 0,
    caughtBy: '',
    runId: 0,
  };
}

export function resetWorld(world, best = 0) {
  const fresh = createWorld(world.seed);
  fresh.best = best;
  Object.assign(world, fresh);
  world.screen = SCREEN_PLAY;
  world.runId += 1;
  return world;
}

function turkeyBox(world) {
  const t = world.turkey;
  const height = t.ducking ? TURKEY.duckHeight : TURKEY.height;
  return { x: t.x, y: t.y - height, width: TURKEY.width, height };
}

function obstacleBox(ob) {
  if (ob.type === 'knife') {
    // The blade hangs from the top: its bottom edge sits just above a
    // ducking turkey's head and below a standing one's.
    const bottom = GROUND_Y - TURKEY.duckHeight - 8;
    return { x: ob.x, y: 0, width: ob.width, height: bottom };
  }
  if (ob.type === 'puddle') return { x: ob.x, y: GROUND_Y - 6, width: ob.width, height: 12 };
  return { x: ob.x, y: GROUND_Y - ob.height, width: ob.width, height: ob.height };
}

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

function spawnObstacle(world) {
  // Keep a fair gap between obstacles: the turkey needs room to land from
  // one jump before the next obstacle arrives, or a run becomes unwinnable.
  const crowded = world.obstacles.some((ob) => ob.x > CANVAS.width - 420);
  if (crowded) {
    world.spawnIn = 0.15;
    return;
  }
  const stage = world.stage;
  let type = pick(world.random, stageObstacles(stage));
  const def = OBSTACLES[type];
  // A knife needs a clean run-up: the turkey must be on the ground to duck
  // under it, so never hang one right behind another obstacle.
  if (type === 'knife') {
    const near = world.obstacles.some((ob) => ob.x > CANVAS.width - 420);
    if (near) type = 'fence';
  }
  const ob = {
    type, x: CANVAS.width + 40, width: def.width, height: def.height,
    passed: false, rollPhase: world.random() * Math.PI * 2,
  };
  if (type === 'puddle') ob.y = GROUND_Y;
  world.obstacles.push(ob);
  // A knife never arrives alone: a corn trail tempts the turkey to duck.
  if (type === 'knife') {
    for (let i = 0; i < 3; i += 1) {
      world.pickups.push({
        type: 'corn', x: ob.x + 60 + i * 34, y: GROUND_Y - 18,
        width: PICKUPS.corn.width, height: PICKUPS.corn.height, taken: false,
      });
    }
  }
}

function spawnPickup(world) {
  const roll = world.random();
  const type = roll < 0.72 ? 'corn' : roll < 0.92 ? 'pumpkinPie' : 'feather';
  const def = PICKUPS[type];
  const y = type === 'corn' && world.random() < 0.5
    ? GROUND_Y - 130 // a high kernel, worth a jump
    : GROUND_Y - 26;
  world.pickups.push({
    type, x: CANVAS.width + 40, y,
    width: def.width, height: def.height, taken: false,
    bob: world.random() * Math.PI * 2,
  });
}

function say(world, message) {
  world.message = message;
  world.messageTime = 1.6;
}

/** Advance the world one fixed step. `input` is { jump, duck } for this step. */
export function stepWorld(world, input) {
  if (world.screen !== SCREEN_PLAY) return EVENT_NONE;
  let events = EVENT_NONE;
  const t = world.turkey;
  world.time += STEP;

  // --- stage and speed -------------------------------------------------
  const stage = stageFor(world.distance);
  if (stage !== world.stage) {
    world.stage = stage;
    say(world, `${STAGES[stage].name} — ${STAGES[stage].hint}`);
  }
  const targetSpeed = RUN.baseSpeed + world.stage * RUN.speedPerStage;
  const inPuddle = world.obstacles.some(
    (ob) => ob.type === 'puddle' && t.x + TURKEY.width > ob.x && t.x < ob.x + ob.width,
  );
  world.speed += (targetSpeed * (inPuddle ? 0.55 : 1) - world.speed) * Math.min(1, STEP * 2);
  const dx = world.speed * STEP;
  world.distance += dx / RUN.pxPerMetre;
  world.score = Math.floor(world.distance) + world.scoreBonus;

  // --- turkey physics --------------------------------------------------
  t.ducking = !!input.duck && t.onGround;
  if (input.jump && t.onGround) {
    t.vy = TURKEY.jumpVelocity;
    t.onGround = false;
    t.jumps = 1;
  } else if (input.jump && !t.onGround && t.jumps === 1) {
    t.vy = TURKEY.doubleJumpVelocity;
    t.jumps = 2;
  }
  t.vy += TURKEY.gravity * STEP;
  t.y += t.vy * STEP;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.onGround = true;
    t.jumps = 0;
  }
  t.runPhase += (world.speed / 60) * STEP;

  // --- farmer: closes in on every stumble, drifts back on clean running
  if (world.invulnerable > 0) world.invulnerable -= STEP;
  if (world.flash > 0) world.flash -= STEP;
  if (world.messageTime > 0) world.messageTime -= STEP;
  // Clean running wins back ground from the farmer, about 6 px a second.
  world.farmerGap = Math.min(FARMER.startGap, world.farmerGap + 6 * STEP);
  world.farmer.x = t.x - world.farmerGap - FARMER.width;
  world.farmer.runPhase += (world.speed / 55) * STEP;
  world.farmer.reach = Math.max(0, 1 - world.farmerGap / RUN.dangerGap);

  // --- spawning --------------------------------------------------------
  world.spawnIn -= STEP;
  if (world.spawnIn <= 0) {
    spawnObstacle(world);
    world.spawnIn = between(world.random, 0.85, 1.5) * (RUN.baseSpeed / world.speed);
  }
  world.pickupIn -= STEP;
  if (world.pickupIn <= 0) {
    spawnPickup(world);
    world.pickupIn = between(world.random, 0.9, 2.2);
  }

  // --- move the world left ---------------------------------------------
  for (const ob of world.obstacles) {
    ob.x -= dx;
    if (ob.type === 'pumpkin') ob.rollPhase += dx / 20;
  }
  for (const pk of world.pickups) {
    pk.x -= dx;
    pk.bob += STEP * 4;
  }
  world.obstacles = world.obstacles.filter((ob) => ob.x + ob.width > -80);
  world.pickups = world.pickups.filter((pk) => pk.x + pk.width > -40 && !pk.taken);

  // --- collisions ------------------------------------------------------
  const box = turkeyBox(world);
  for (const ob of world.obstacles) {
    if (ob.passed || ob.type === 'puddle') continue;
    if (ob.x + ob.width < t.x) {
      ob.passed = true;
      continue;
    }
    if (world.invulnerable > 0) continue;
    if (overlaps(box, obstacleBox(ob))) {
      ob.passed = true;
      world.hearts -= 1;
      world.farmerGap = Math.max(0, world.farmerGap - RUN.stumbleGapLoss);
      world.invulnerable = RUN.invulnerableSeconds;
      world.flash = 0.45;
      events |= EVENT_STUMBLE;
      say(world, ob.type === 'knife' ? 'The knife! Duck under it!' : 'Ouch! The farmer is closer!');
      if (world.hearts <= 0 || world.farmerGap <= 0) {
        world.screen = SCREEN_CAUGHT;
        world.caughtBy = world.hearts <= 0 ? 'tumbled' : 'caught';
        events |= EVENT_CAUGHT;
        return events;
      }
    }
  }
  if (inPuddle && world.farmerGap > 0) {
    world.farmerGap = Math.max(0, world.farmerGap - 18 * STEP);
  }

  for (const pk of world.pickups) {
    if (pk.taken) continue;
    const pkBox = { x: pk.x, y: pk.y - 6 + Math.sin(pk.bob) * 3, width: pk.width, height: pk.height };
    if (overlaps(box, pkBox)) {
      pk.taken = true;
      const def = PICKUPS[pk.type];
      world.scoreBonus += def.points;
      events |= EVENT_COLLECT;
      if (def.heals && world.hearts < 3) {
        world.hearts += 1;
        events |= EVENT_HEAL;
        say(world, 'Golden feather! A heart back!');
      }
    }
  }

  // --- escape! ---------------------------------------------------------
  if (world.distance >= RUN.escapeDistance) {
    world.screen = SCREEN_ESCAPED;
    events |= EVENT_ESCAPED;
    return events;
  }
  return events;
}

export { EVENT_NONE, EVENT_STUMBLE, EVENT_CAUGHT, EVENT_ESCAPED, EVENT_COLLECT, EVENT_HEAL, EVENT_OVER };
