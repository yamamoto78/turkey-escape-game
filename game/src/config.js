// Turkey Trot — The Great Escape: tuning constants and stage plan.
// One file, one job: every number the world and the art agree on lives here.
export const CANVAS = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const STEP = 1 / 60;

export const TURKEY = {
  x: 260,
  width: 58,
  height: 56,
  duckHeight: 36,
  jumpVelocity: -820,
  doubleJumpVelocity: -700,
  gravity: 2300,
};

export const FARMER = { width: 64, height: 96, startGap: 110 };

export const RUN = {
  baseSpeed: 300, // px per second at the farmyard gate
  speedPerStage: 55,
  escapeDistance: 1000, // metres to the forest gate
  pxPerMetre: 40,
  stumbleGapLoss: 45, // farmer closes in by this much per stumble
  dangerGap: 90, // under this, the farmer is breathing down the turkey's neck
  invulnerableSeconds: 1.2,
};

export const STAGES = [
  {
    name: 'Farmyard',
    from: 0,
    to: 300,
    sky: ['#ffd9a0', '#ff9e5e'],
    ground: '#c98a3d',
    grass: '#7fae4c',
    hint: 'Jump the fences, dodge the farmer!',
  },
  {
    name: 'The Barn',
    from: 300,
    to: 600,
    sky: ['#e8b06a', '#b45a2e'],
    ground: '#8a5a2e',
    grass: '#a88a3a',
    hint: 'Hay bales and crates — keep running!',
  },
  {
    name: 'The Kitchen',
    from: 600,
    to: 1000,
    sky: ['#f2c98a', '#c96a3a'],
    ground: '#7a4a28',
    grass: '#8a6a3a',
    hint: 'The oven! The carving knife! Duck and jump!',
  },
];

// Obstacle shapes: height is what the turkey must clear by jumping,
// or (for the knife) what it must duck under.
export const OBSTACLES = {
  fence: { width: 34, height: 56, jump: true },
  hay: { width: 56, height: 48, jump: true },
  crate: { width: 52, height: 78, jump: true },
  pumpkin: { width: 46, height: 40, jump: true, rolls: true },
  oven: { width: 74, height: 92, jump: true },
  knife: { width: 26, height: 0, duck: true }, // hangs from the top; duck under it
  puddle: { width: 90, height: 10, slow: true },
};

export const PICKUPS = {
  corn: { width: 26, height: 26, points: 10 },
  pumpkinPie: { width: 30, height: 26, points: 25 },
  feather: { width: 26, height: 30, points: 50, heals: 1 },
};

export const EVENT_NONE = 0;
export const EVENT_STUMBLE = 1;
export const EVENT_CAUGHT = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_COLLECT = 8;
export const EVENT_HEAL = 16;
export const EVENT_OVER = EVENT_CAUGHT | EVENT_ESCAPED;
