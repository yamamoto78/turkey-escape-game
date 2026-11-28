// Turkey Trot — the art: every sprite is drawn with canvas paths, no image
// files. The turkey, the farmer, the farm and the kitchen are all original.
import { CANVAS, GROUND_Y, STAGES, TURKEY, FARMER } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fill();
}

/** The hero: a plump brown turkey mid-run, tail fanned, wattle bouncing. */
export function drawTurkey(ctx, x, feetY, phase, ducking, invulnerable, time) {
  const blink = invulnerable > 0 && Math.floor(time * 14) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.45;
  const legSwing = Math.sin(phase * 6) * 7;
  const bob = Math.abs(Math.sin(phase * 6)) * 2;
  const bodyY = feetY - (ducking ? 20 : 30) - bob;
  const squash = ducking ? 0.72 : 1;

  // legs
  ctx.strokeStyle = '#e8862e';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 6, feetY - 8);
  ctx.lineTo(x - 10 + legSwing, feetY);
  ctx.moveTo(x + 8, feetY - 8);
  ctx.lineTo(x + 12 - legSwing, feetY);
  ctx.stroke();

  // tail fan
  ctx.save();
  ctx.translate(x - 24, bodyY - 4);
  const feathers = ['#8a4b1f', '#b5651d', '#d98e32', '#b5651d', '#8a4b1f'];
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.save();
    ctx.rotate(angle);
    ctx.fillStyle = feathers[i];
    ctx.beginPath();
    ctx.ellipse(-16, 0, 18, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2d06b';
    ctx.beginPath();
    ctx.ellipse(-30, 0, 5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // body
  ctx.fillStyle = '#9c5a24';
  ctx.save();
  ctx.translate(x, bodyY);
  ctx.scale(1, squash);
  ellipse(ctx, 0, 0, 26, 22);
  ctx.fillStyle = '#7a4218';
  ellipse(ctx, -6, 6, 16, 12);
  ctx.restore();

  // wing
  ctx.fillStyle = '#6e3c14';
  ctx.save();
  ctx.translate(x - 2, bodyY - 2);
  ctx.rotate(Math.sin(phase * 6) * 0.25 - 0.3);
  ellipse(ctx, 0, 0, 14, 8);
  ctx.restore();

  // neck and head
  const headX = x + 22;
  const headY = bodyY - 26 * squash;
  ctx.strokeStyle = '#9c5a24';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x + 12, bodyY - 12);
  ctx.lineTo(headX, headY + 6);
  ctx.stroke();
  ctx.fillStyle = '#e8b06a';
  ellipse(ctx, headX, headY, 11, 10);
  // beak
  ctx.fillStyle = '#f2a007';
  ctx.beginPath();
  ctx.moveTo(headX + 8, headY - 2);
  ctx.lineTo(headX + 20, headY + 2);
  ctx.lineTo(headX + 8, headY + 6);
  ctx.closePath();
  ctx.fill();
  // wattle
  ctx.fillStyle = '#d9382b';
  ellipse(ctx, headX + 8, headY + 9, 4, 6);
  // eye
  ctx.fillStyle = '#201410';
  ellipse(ctx, headX + 3, headY - 3, 2.4, 2.4);
  ctx.fillStyle = '#fff';
  ellipse(ctx, headX + 4, headY - 4, 1, 1);
  ctx.restore();
}

/** The farmer: overalls, straw hat, pitchfork, running hard and reaching. */
export function drawFarmer(ctx, x, feetY, phase, reach) {
  const legSwing = Math.sin(phase * 6) * 9;
  const bob = Math.abs(Math.sin(phase * 6)) * 2;
  ctx.save();
  // legs
  ctx.strokeStyle = '#3a4a6b';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 4, feetY - 34);
  ctx.lineTo(x - 12 + legSwing, feetY);
  ctx.moveTo(x + 6, feetY - 34);
  ctx.lineTo(x + 14 - legSwing, feetY);
  ctx.stroke();
  // overalls
  ctx.fillStyle = '#3a5a8c';
  roundRect(ctx, x - 14, feetY - 62 - bob, 30, 34, 6);
  ctx.fillStyle = '#c94f2e';
  ctx.fillRect(x - 12, feetY - 62 - bob, 26, 8);
  // shirt arms, one reaching forward when close
  ctx.strokeStyle = '#c94f2e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(x + 8, feetY - 56 - bob);
  ctx.lineTo(x + 26 + reach * 26, feetY - 48 - bob + reach * 6);
  ctx.moveTo(x - 8, feetY - 56 - bob);
  ctx.lineTo(x - 18, feetY - 40 - bob);
  ctx.stroke();
  // head
  ctx.fillStyle = '#e8b06a';
  ellipse(ctx, x + 2, feetY - 74 - bob, 12, 12);
  // straw hat
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x + 2, feetY - 82 - bob, 20, 6);
  ctx.fillStyle = '#d9b23a';
  ellipse(ctx, x + 2, feetY - 88 - bob, 11, 8);
  // moustache and angry eye
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(x + 4, feetY - 70 - bob, 10, 3);
  ctx.fillStyle = '#201410';
  ellipse(ctx, x + 8, feetY - 78 - bob, 2, 2);
  // pitchfork in the back hand
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x - 18, feetY - 44 - bob);
  ctx.lineTo(x - 30, feetY - 96 - bob);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 30 + i * 5, feetY - 96 - bob);
    ctx.lineTo(x - 30 + i * 5, feetY - 108 - bob);
    ctx.stroke();
  }
  ctx.restore();
}

function drawFence(ctx, x, y, w, h) {
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(x, y + h * 0.35, w, 8);
  ctx.fillRect(x, y + h * 0.7, w, 8);
  ctx.fillStyle = '#6e4520';
  ctx.fillRect(x + 2, y, 7, h);
  ctx.fillRect(x + w - 9, y, 7, h);
}

function drawHay(ctx, x, y, w, h) {
  ctx.fillStyle = '#e8c85a';
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2);
  ctx.strokeStyle = '#c9a83a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i += 1) {
    ctx.beginPath();
    ctx.ellipse(x + w / 2, y + h / 2, w / 2 - 4 - i * 3, h / 2 - 4 - i * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawOven(ctx, x, y, w, h) {
  ctx.fillStyle = '#5a5a66';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fillStyle = '#2e2e36';
  roundRect(ctx, x + 8, y + 14, w - 16, h - 30, 4);
  ctx.fillStyle = '#ff9e3d';
  roundRect(ctx, x + 12, y + 18, w - 24, h - 38, 3);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.moveTo(x + 16, y + h - 24);
  ctx.quadraticCurveTo(x + w / 2, y + h - 44, x + w - 16, y + h - 24);
  ctx.quadraticCurveTo(x + w / 2, y + h - 8, x + 16, y + h - 24);
  ctx.fill();
  ctx.fillStyle = '#c9c9c9';
  for (let i = 0; i < 3; i += 1) ellipse(ctx, x + 18 + i * 14, y + 8, 4, 4);
  ctx.fillStyle = '#d9382b';
  ctx.fillRect(x + w - 14, y + 4, 8, 8);
}

function drawKnife(ctx, x, swing) {
  // A carving knife swinging from a hook above the kitchen counter.
  const pivotY = 0;
  const length = GROUND_Y - TURKEY.duckHeight - 8;
  const angle = Math.sin(swing) * 0.12; // a gentle sway: the blade stays over its hook
  ctx.save();
  ctx.translate(x + 13, pivotY);
  ctx.rotate(angle);
  ctx.strokeStyle = '#8a6a3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 26);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(-6, 22, 12, 30);
  // a broad steel blade, tapering to a point
  ctx.fillStyle = '#c9ced6';
  ctx.beginPath();
  ctx.moveTo(-8, 52);
  ctx.lineTo(8, 52);
  ctx.lineTo(2, length);
  ctx.lineTo(-2, length);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eef1f5';
  ctx.beginPath();
  ctx.moveTo(-4, 56);
  ctx.lineTo(0, 56);
  ctx.lineTo(0, length - 30);
  ctx.lineTo(-4, length - 30);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** One obstacle, by type. `time` swings the knife. */
export function drawObstacle(ctx, ob, time) {
  const y = GROUND_Y - ob.height;
  if (ob.type === 'fence') drawFence(ctx, ob.x, y, ob.width, ob.height);
  else if (ob.type === 'hay') drawHay(ctx, ob.x, y, ob.width, ob.height);
  else if (ob.type === 'crate') {
    ctx.fillStyle = '#a8763a';
    ctx.fillRect(ob.x, y, ob.width, ob.height);
    ctx.strokeStyle = '#7a5522';
    ctx.lineWidth = 3;
    ctx.strokeRect(ob.x + 2, y + 2, ob.width - 4, ob.height - 4);
    ctx.beginPath();
    ctx.moveTo(ob.x, y);
    ctx.lineTo(ob.x + ob.width, y + ob.height);
    ctx.moveTo(ob.x + ob.width, y);
    ctx.lineTo(ob.x, y + ob.height);
    ctx.stroke();
  } else if (ob.type === 'pumpkin') {
    ctx.save();
    ctx.translate(ob.x + ob.width / 2, GROUND_Y - ob.height / 2);
    ctx.rotate(ob.rollPhase || 0);
    ctx.fillStyle = '#e8862e';
    ellipse(ctx, 0, 0, ob.width / 2, ob.height / 2);
    ctx.strokeStyle = '#c96a1a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, ob.width / 4, ob.height / 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#5a7a2e';
    ctx.fillRect(-2, -ob.height / 2 - 6, 5, 8);
    ctx.restore();
  } else if (ob.type === 'oven') drawOven(ctx, ob.x, y, ob.width, ob.height);
  else if (ob.type === 'knife') drawKnife(ctx, ob.x, time * 2.2);
  else if (ob.type === 'puddle') {
    ctx.fillStyle = '#7ab5d9';
    ellipse(ctx, ob.x + ob.width / 2, GROUND_Y + 2, ob.width / 2, 7);
    ctx.fillStyle = '#a8d4ea';
    ellipse(ctx, ob.x + ob.width / 2 - 12, GROUND_Y, ob.width / 5, 3);
  }
}

export function drawPickup(ctx, pk, time) {
  const bob = Math.sin(pk.bob + time) * 3;
  const y = pk.y + bob;
  if (pk.type === 'corn') {
    ctx.fillStyle = '#f2c531';
    ellipse(ctx, pk.x + 13, y + 6, 8, 12);
    ctx.strokeStyle = '#d9a51a';
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(pk.x + 13 + i * 4, y - 4);
      ctx.lineTo(pk.x + 13 + i * 4, y + 16);
      ctx.stroke();
    }
    ctx.fillStyle = '#7fae4c';
    ctx.beginPath();
    ctx.moveTo(pk.x + 13, y - 4);
    ctx.lineTo(pk.x + 5, y - 12);
    ctx.lineTo(pk.x + 21, y - 12);
    ctx.closePath();
    ctx.fill();
  } else if (pk.type === 'pumpkinPie') {
    ctx.fillStyle = '#e8862e';
    ctx.beginPath();
    ctx.moveTo(pk.x, y + 18);
    ctx.lineTo(pk.x + 30, y + 18);
    ctx.lineTo(pk.x + 24, y + 2);
    ctx.lineTo(pk.x + 6, y + 2);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2d06b';
    ellipse(ctx, pk.x + 15, y + 18, 15, 4);
  } else {
    // golden feather
    ctx.fillStyle = '#f2c531';
    ctx.beginPath();
    ctx.ellipse(pk.x + 13, y + 10, 7, 14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#d9a51a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pk.x + 13, y - 4);
    ctx.lineTo(pk.x + 13, y + 24);
    ctx.stroke();
  }
}

/** Parallax backdrop: sky, sun, hills, barn or kitchen wall, fence, ground. */
export function drawBackground(ctx, stage, distance, time) {
  const st = STAGES[stage];
  const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
  grad.addColorStop(0, st.sky[0]);
  grad.addColorStop(1, st.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS.width, GROUND_Y + 2);

  // sun
  ctx.fillStyle = '#fff3c9';
  ellipse(ctx, 830, 70, 34, 34);
  ctx.fillStyle = '#ffe9a0';
  ellipse(ctx, 830, 70, 26, 26);

  // drifting clouds
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((i * 340 + 120 - distance * 6) % 1100 + 1100) % 1100 - 80;
    ellipse(ctx, cx, 60 + i * 26, 42, 14);
    ellipse(ctx, cx + 26, 66 + i * 26, 30, 11);
  }

  // distant hills and the barn
  const hillOff = (distance * 12) % 480;
  ctx.fillStyle = '#a8763a';
  ctx.beginPath();
  ctx.moveTo(-hillOff, GROUND_Y);
  ctx.quadraticCurveTo(160 - hillOff, GROUND_Y - 90, 320 - hillOff, GROUND_Y);
  ctx.quadraticCurveTo(480 - hillOff, GROUND_Y - 70, 640 - hillOff, GROUND_Y);
  ctx.quadraticCurveTo(800 - hillOff, GROUND_Y - 100, 960 - hillOff + 320, GROUND_Y);
  ctx.lineTo(960, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  if (stage < 2) {
    // the red barn, sliding by slowly
    const barnX = 700 - ((distance * 20) % 1400);
    ctx.fillStyle = '#a83a2a';
    ctx.fillRect(barnX, GROUND_Y - 130, 130, 130);
    ctx.fillStyle = '#7a2a1e';
    ctx.beginPath();
    ctx.moveTo(barnX - 10, GROUND_Y - 130);
    ctx.lineTo(barnX + 65, GROUND_Y - 185);
    ctx.lineTo(barnX + 140, GROUND_Y - 130);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2f2f2';
    ctx.beginPath();
    ctx.moveTo(barnX + 65, GROUND_Y - 185);
    ctx.lineTo(barnX + 65, GROUND_Y - 130);
    ctx.lineTo(barnX + 55, GROUND_Y - 130);
    ctx.lineTo(barnX + 55, GROUND_Y - 172);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5a2a1a';
    ctx.fillRect(barnX + 45, GROUND_Y - 70, 40, 70);
  } else {
    // the kitchen: tiled wall, a window with the farm outside, hanging pans
    ctx.fillStyle = '#e8d9b8';
    ctx.fillRect(0, 0, CANVAS.width, GROUND_Y);
    ctx.strokeStyle = '#d9c9a0';
    ctx.lineWidth = 1;
    for (let y = 24; y < GROUND_Y; y += 48) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS.width, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#bfe0f2';
    ctx.fillRect(90, 60, 150, 120);
    ctx.fillStyle = '#7fae4c';
    ctx.fillRect(90, 150, 150, 30);
    ctx.strokeStyle = '#8a5a2e';
    ctx.lineWidth = 6;
    ctx.strokeRect(90, 60, 150, 120);
    ctx.beginPath();
    ctx.moveTo(165, 60);
    ctx.lineTo(165, 180);
    ctx.moveTo(90, 120);
    ctx.lineTo(240, 120);
    ctx.stroke();
    // hanging pans: a round pan body with a handle
    ctx.fillStyle = '#4a4a55';
    for (let i = 0; i < 3; i += 1) {
      ellipse(ctx, 420 + i * 90, 78, 20, 20);
      ctx.fillRect(418 + i * 90, 96, 4, 24);
    }
  }

  // fence posts scrolling past
  ctx.fillStyle = '#6e4520';
  const postOff = (distance * 40) % 120;
  for (let x = -postOff; x < CANVAS.width; x += 120) {
    ctx.fillRect(x, GROUND_Y - 44, 8, 44);
  }
  ctx.fillRect(0, GROUND_Y - 34, CANVAS.width, 6);

  // ground
  ctx.fillStyle = st.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, CANVAS.height - GROUND_Y);
  ctx.fillStyle = st.grass;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, 8);
  // tufts of grass and fallen leaves
  ctx.fillStyle = '#5a7a2e';
  const tuftOff = (distance * 40) % 90;
  for (let x = -tuftOff; x < CANVAS.width; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y + 8);
    ctx.lineTo(x + 4, GROUND_Y - 2);
    ctx.lineTo(x + 8, GROUND_Y + 8);
    ctx.closePath();
    ctx.fill();
  }
}
