// Turkey Trot — the renderer: title, play HUD, caught and escaped screens,
// all drawn on the canvas so a screenshot shows exactly what a player sees.
import { CANVAS, GROUND_Y, RUN, STAGES } from './config.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_CAUGHT, SCREEN_ESCAPED } from './world.js';
import { drawBackground, drawTurkey, drawFarmer, drawObstacle, drawPickup } from './art.js';

function text(ctx, str, x, y, size, color, align = 'center', weight = 'bold') {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(32,20,10,0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,160,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function heart(ctx, x, y, filled) {
  ctx.fillStyle = filled ? '#e8452e' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.bezierCurveTo(x - 12, y - 2, x - 6, y - 12, x, y - 5);
  ctx.bezierCurveTo(x + 6, y - 12, x + 12, y - 2, x, y + 8);
  ctx.closePath();
  ctx.fill();
}

function drawHud(ctx, world) {
  // top bar
  ctx.fillStyle = 'rgba(32,20,10,0.55)';
  ctx.fillRect(0, 0, CANVAS.width, 46);
  text(ctx, `SCORE ${world.score}`, 16, 24, 22, '#ffe9a0', 'left');
  text(ctx, `${Math.floor(world.distance)} m / ${RUN.escapeDistance} m`, CANVAS.width / 2, 24, 22, '#ffffff');
  for (let i = 0; i < 3; i += 1) heart(ctx, CANVAS.width - 96 + i * 30, 24, i < world.hearts);
  // stage tag
  text(ctx, STAGES[world.stage].name, 16, 66, 16, '#fff3c9', 'left');
  // distance progress bar
  const barW = 220;
  const bx = CANVAS.width - barW - 16;
  ctx.fillStyle = 'rgba(32,20,10,0.55)';
  ctx.beginPath();
  ctx.roundRect(bx, 56, barW, 12, 6);
  ctx.fill();
  ctx.fillStyle = '#7fae4c';
  ctx.beginPath();
  ctx.roundRect(bx, 56, barW * Math.min(1, world.distance / RUN.escapeDistance), 12, 6);
  ctx.fill();
  text(ctx, 'FOREST GATE', bx + barW / 2, 62, 9, '#fff', 'center');
  // farmer warning
  if (world.farmerGap < RUN.dangerGap && world.screen === SCREEN_PLAY) {
    const blink = Math.floor(world.time * 6) % 2 === 0;
    if (blink) text(ctx, "HE'S RIGHT BEHIND YOU!", CANVAS.width / 2, 96, 24, '#ff5a3d');
  }
  // transient message
  if (world.messageTime > 0) {
    text(ctx, world.message, CANVAS.width / 2, 130, 20, '#ffe9a0');
  }
}

function drawTitle(ctx, world) {
  drawBackground(ctx, 0, 0, world.time);
  drawTurkey(ctx, 300, GROUND_Y, world.time, false, 0, world.time);
  drawFarmer(ctx, 180, GROUND_Y, world.time, 0.4);
  panel(ctx, 180, 60, 600, 210);
  text(ctx, 'TURKEY TROT', 480, 110, 58, '#ffd9a0');
  text(ctx, '— The Great Escape —', 480, 158, 24, '#ffffff');
  text(ctx, 'Thanksgiving is coming. The farmer is coming faster.', 480, 196, 18, '#ffe9a0');
  text(ctx, 'Run 1000 m to the forest gate. Dodge fences, hay and the oven.', 480, 226, 18, '#ffffff');
  text(ctx, 'Duck the carving knife. Grab the corn. Do not get caught.', 480, 250, 18, '#ffffff');
  const pulse = 0.7 + Math.sin(world.time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE OR TAP TO RUN', 480, 320, 26, '#ffffff');
  ctx.globalAlpha = 1;
  text(ctx, 'SPACE / ↑ jump (twice for a double jump) · ↓ duck · P pause · M mute', 480, 360, 16, '#ffe9a0');
  if (world.best > 0) text(ctx, `Best score: ${world.best}`, 480, 396, 18, '#ffffff');
  text(ctx, 'A turkey escape game — farmyard, barn, kitchen', 480, 500, 14, 'rgba(255,255,255,0.75)');
}

function drawEnd(ctx, world, escaped) {
  drawBackground(ctx, escaped ? 0 : world.stage, world.distance, world.time);
  panel(ctx, 180, 80, 600, 270);
  if (escaped) {
    text(ctx, 'ESCAPED!', 480, 122, 56, '#8fe06a');
    text(ctx, 'The turkey made it to the forest. Thanksgiving is cancelled.', 480, 170, 20, '#ffffff');
  } else {
    text(ctx, 'CAUGHT!', 480, 122, 56, '#ff5a3d');
    text(ctx, world.caughtBy === 'tumbled'
      ? 'Too many tumbles — the farmer finally grabbed the turkey.'
      : 'The farmer caught up. Dinner is served… almost.', 480, 170, 20, '#ffffff');
  }
  text(ctx, `Score: ${world.score}   ·   Distance: ${Math.floor(world.distance)} m`, 480, 222, 22, '#ffe9a0');
  text(ctx, `Best: ${Math.max(world.best, world.score)}`, 480, 256, 18, '#ffffff');
  const pulse = 0.7 + Math.sin(world.time * 4) * 0.3;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS R OR CLICK TO RUN AGAIN', 480, 306, 24, '#ffffff');
  ctx.globalAlpha = 1;
  // The turkey (and the farmer, when caught) stand on the ground below
  // the panel, clear of the text.
  if (escaped) {
    drawTurkey(ctx, 480, GROUND_Y, world.time, false, 0, world.time);
  } else {
    drawFarmer(ctx, 400, GROUND_Y, world.time, 1);
    drawTurkey(ctx, 560, GROUND_Y, world.time, false, 0, world.time);
  }
}

export function render(ctx, world) {
  ctx.clearRect(0, 0, CANVAS.width, CANVAS.height);
  if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world);
    return;
  }
  drawBackground(ctx, world.stage, world.distance, world.time);
  for (const pk of world.pickups) {
    if (!pk.taken) drawPickup(ctx, pk, world.time);
  }
  for (const ob of world.obstacles) drawObstacle(ctx, ob, world.time);
  drawFarmer(ctx, world.farmer.x, GROUND_Y, world.farmer.runPhase, world.farmer.reach);
  drawTurkey(ctx, world.turkey.x, world.turkey.y, world.turkey.runPhase, world.turkey.ducking, world.invulnerable, world.time);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255,40,20,${Math.min(0.35, world.flash)})`;
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  }
  drawHud(ctx, world);
  if (world.screen === SCREEN_CAUGHT) drawEnd(ctx, world, false);
  else if (world.screen === SCREEN_ESCAPED) drawEnd(ctx, world, true);
  else if (world.screen === SCREEN_PLAY && world.time < 3) {
    text(ctx, 'SPACE to jump · ↓ to duck', CANVAS.width / 2, 170, 18, 'rgba(255,255,255,0.9)');
  }
}
