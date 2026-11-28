// Turkey Trot — The Great Escape: the game loop and the wiring between the
// world, the renderer, the input and the sound. A `?shot=<scene>` query
// stages one screenshot scene instead of starting the title screen.
import { CANVAS, STEP } from './config.js';
import { createWorld, resetWorld, stepWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED, EVENT_STUMBLE, EVENT_CAUGHT, EVENT_ESCAPED, EVENT_COLLECT, EVENT_HEAL } from './world.js';
import { render } from './render.js';
import { createInput } from './input.js';
import { createSound } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const sound = createSound();
let world = shot ? stageShot(shot, seed) : createWorld(seed);
let paused = false;
let best = 0;
try {
  best = Number(window.localStorage.getItem('turkey-trot-best') || 0) || 0;
} catch {
  best = 0;
}
world.best = best;

function saveBest() {
  if (world.score > best) {
    best = world.score;
    try {
      window.localStorage.setItem('turkey-trot-best', String(best));
    } catch {
      // Best score is a nicety; the game plays fine without storage.
    }
  }
  world.best = best;
}

function startRun() {
  sound.unlock();
  resetWorld(world, best);
  paused = false;
}

function onAction(action) {
  if (action === 'jump') {
    sound.unlock();
    if (world.screen === SCREEN_TITLE) startRun();
    else if (world.screen === SCREEN_CAUGHT || world.screen === SCREEN_ESCAPED) startRun();
  } else if (action === 'start') {
    if (world.screen === SCREEN_TITLE) startRun();
    else if (world.screen === SCREEN_CAUGHT || world.screen === SCREEN_ESCAPED) startRun();
  } else if (action === 'restart') {
    startRun();
  } else if (action === 'pause') {
    if (world.screen === SCREEN_PLAY) paused = !paused;
  } else if (action === 'mute') {
    sound.toggleMute();
  }
}

const input = createInput(canvas, onAction);

let last = performance.now();
let accumulator = 0;

function frame(now) {
  requestAnimationFrame(frame);
  const elapsed = Math.min(0.25, (now - last) / 1000);
  last = now;
  if (shot) {
    // A staged screenshot: one still frame, no loop.
    render(ctx, world);
    return;
  }
  if (world.screen === SCREEN_TITLE) world.time += elapsed;
  if (!paused && world.screen === SCREEN_PLAY) {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      accumulator -= STEP;
      const wasAirborne = !world.turkey.onGround;
      const jumpsBefore = world.turkey.jumps;
      const events = stepWorld(world, input.poll());
      if (events & EVENT_STUMBLE) sound.stumble();
      if (events & EVENT_COLLECT) sound.collect();
      if (events & EVENT_HEAL) sound.heal();
      if (events & EVENT_CAUGHT) {
        sound.caught();
        saveBest();
      }
      if (events & EVENT_ESCAPED) {
        sound.escaped();
        saveBest();
      }
      if (wasAirborne && jumpsBefore === 1 && world.turkey.jumps === 2) sound.doubleJump();
    }
  }
  if (paused) {
    render(ctx, world);
    ctx.fillStyle = 'rgba(32,20,10,0.6)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fff';
    ctx.fillText('PAUSED — press P to run on', CANVAS.width / 2, CANVAS.height / 2);
    return;
  }
  render(ctx, world);
}

// The jump chirp: input.poll() consumes the edge inside stepWorld, so the
// loop above cannot hear it; listen for the key/pointer press directly.
window.addEventListener('keydown', (event) => {
  if (event.repeat) return;
  if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
    if (world.screen === SCREEN_PLAY && !paused) sound.jump();
  }
});
canvas.addEventListener('pointerdown', () => {
  if (world.screen === SCREEN_PLAY && !paused) sound.jump();
});

render(ctx, world);
requestAnimationFrame(frame);
