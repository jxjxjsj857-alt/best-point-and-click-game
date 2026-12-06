// The two characters, drawn with canvas shapes: Wren, the young courier in
// her teal cloak, and Master Alder, the old grey heron who keeps the teahouse.

import { FLOOR_Y } from './scene.js';

// Wren walks with a gentle bob and a swinging cloak. `phase` advances with
// distance walked; `facing` is 1 (right) or -1 (left).
export function drawWren(ctx, x, phase, facing, walking) {
  const bob = walking ? Math.sin(phase * 2) * 3 : Math.sin(phase * 0.6) * 1;
  const sway = walking ? Math.sin(phase * 2) * 4 : 0;
  ctx.save();
  ctx.translate(x, FLOOR_Y - bob);
  ctx.scale(facing, 1);

  // shadow
  ctx.fillStyle = 'rgba(10, 6, 4, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, bob, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // legs, stepping while she walks
  const step = walking ? Math.sin(phase * 2) * 8 : 0;
  ctx.strokeStyle = '#3a2a1e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + step, 0);
  ctx.moveTo(4, -34);
  ctx.lineTo(4 - step, 0);
  ctx.stroke();

  // cloak, teal with a warm hem
  ctx.fillStyle = '#2a6a6a';
  ctx.beginPath();
  ctx.moveTo(0, -96);
  ctx.quadraticCurveTo(18 + sway * 0.4, -70, 20, -30);
  ctx.quadraticCurveTo(10, -26, 0, -28);
  ctx.quadraticCurveTo(-10, -26, -20, -30);
  ctx.quadraticCurveTo(-18 - sway * 0.4, -70, 0, -96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#d8a54a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-19, -32);
  ctx.quadraticCurveTo(0, -26, 19, -32);
  ctx.stroke();

  // satchel on her hip
  ctx.fillStyle = '#8a5a2a';
  ctx.fillRect(-24, -58, 12, 14);
  ctx.fillStyle = '#d8a54a';
  ctx.fillRect(-24, -58, 12, 3);

  // scarf, amber, fluttering
  ctx.fillStyle = '#e08a3a';
  ctx.beginPath();
  ctx.moveTo(-8, -88);
  ctx.quadraticCurveTo(-22 - sway, -84, -30 - sway, -76);
  ctx.quadraticCurveTo(-18, -72, -8, -80);
  ctx.closePath();
  ctx.fill();

  // hood and face
  ctx.fillStyle = '#2a6a6a';
  ctx.beginPath();
  ctx.arc(0, -98, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(5, -97, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241407';
  ctx.beginPath();
  ctx.arc(8, -99, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // hair tuft
  ctx.strokeStyle = '#5a3418';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-6, -110);
  ctx.quadraticCurveTo(-2, -116, 4, -112);
  ctx.stroke();

  ctx.restore();
}

// Master Alder: a tall grey heron with a long neck, a crest of white
// feathers and a walking stick, standing by the brazier.
export function drawHeron(ctx, x, time, teaGiven) {
  const breathe = Math.sin(time * 1.2) * 1.5;
  ctx.save();
  ctx.translate(x, FLOOR_Y);

  // shadow
  ctx.fillStyle = 'rgba(10, 6, 4, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // one long leg, folded the other
  ctx.strokeStyle = '#3a2a22';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -52);
  ctx.lineTo(-3, 0);
  ctx.moveTo(-3, 0);
  ctx.lineTo(-12, 0);
  ctx.moveTo(-3, 0);
  ctx.lineTo(6, 0);
  ctx.stroke();

  // body: soft grey-blue, tail feathers sweeping back
  ctx.fillStyle = '#8a9ab0';
  ctx.beginPath();
  ctx.moveTo(-6, -118);
  ctx.quadraticCurveTo(30, -110, 34, -72);
  ctx.quadraticCurveTo(20, -52, 0, -52);
  ctx.quadraticCurveTo(-22, -58, -24, -92);
  ctx.quadraticCurveTo(-20, -112, -6, -118);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6a7a90';
  ctx.beginPath();
  ctx.moveTo(20, -84);
  ctx.quadraticCurveTo(48, -78, 52, -60);
  ctx.quadraticCurveTo(34, -62, 22, -70);
  ctx.closePath();
  ctx.fill();
  // wing
  ctx.fillStyle = '#5a6a80';
  ctx.beginPath();
  ctx.moveTo(-8, -104);
  ctx.quadraticCurveTo(18, -96, 22, -70);
  ctx.quadraticCurveTo(2, -66, -12, -82);
  ctx.quadraticCurveTo(-14, -96, -8, -104);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(240, 240, 250, 0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-4, -96);
  ctx.quadraticCurveTo(10, -88, 16, -74);
  ctx.stroke();

  // neck, rising in an S, and the head
  ctx.strokeStyle = '#8a9ab0';
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(-2, -112);
  ctx.quadraticCurveTo(-14, -140, -4, -158 + breathe);
  ctx.quadraticCurveTo(4, -168, 12, -166 + breathe);
  ctx.stroke();
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath();
  ctx.ellipse(16, -168 + breathe, 16, 10, -0.25, 0, Math.PI * 2);
  ctx.fill();
  // crest feathers, swept back
  ctx.strokeStyle = '#e8ecf2';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, -174 + breathe);
  ctx.quadraticCurveTo(-6, -184, -14, -186);
  ctx.moveTo(8, -176 + breathe);
  ctx.quadraticCurveTo(2, -188, -6, -190);
  ctx.stroke();
  // long amber beak
  ctx.fillStyle = '#e0a53a';
  ctx.beginPath();
  ctx.moveTo(28, -170 + breathe);
  ctx.lineTo(52, -164 + breathe);
  ctx.lineTo(28, -161 + breathe);
  ctx.closePath();
  ctx.fill();
  // eye, half-lidded and kind
  ctx.fillStyle = '#241407';
  ctx.beginPath();
  ctx.arc(20, -170 + breathe, 2.6, 0, Math.PI * 2);
  ctx.fill();

  // walking stick in his wing
  ctx.strokeStyle = '#5a3a22';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-26, -150);
  ctx.lineTo(-30, -20);
  ctx.stroke();
  ctx.fillStyle = '#d8a54a';
  ctx.beginPath();
  ctx.arc(-26, -150, 5, 0, Math.PI * 2);
  ctx.fill();

  // when the tea is given, he bows his head a little and his eyes close
  if (teaGiven) {
    ctx.strokeStyle = '#8a9ab0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(20, -170 + breathe, 5, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();
}

// The brass key glinting on the windowsill, before Wren takes it.
export function drawKeyOnSill(ctx, time) {
  const glint = 0.5 + Math.sin(time * 2.6) * 0.5;
  ctx.save();
  ctx.translate(1100, 426);
  ctx.rotate(-0.15);
  ctx.fillStyle = '#d8a54a';
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(6, -2, 22, 4);
  ctx.fillRect(22, -2, 4, 9);
  ctx.fillRect(28, -2, 4, 7);
  ctx.fillStyle = `rgba(255, 244, 200, ${0.4 + glint * 0.6})`;
  ctx.beginPath();
  ctx.arc(-2, -2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // sparkle above the key so it reads as usable
  ctx.save();
  ctx.globalAlpha = 0.35 + glint * 0.5;
  ctx.strokeStyle = '#ffe9a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(1100, 396);
  ctx.lineTo(1100, 408);
  ctx.moveTo(1094, 402);
  ctx.lineTo(1106, 402);
  ctx.stroke();
  ctx.restore();
}

// Silver leaves spilling from the open tea chest.
export function drawLeavesInChest(ctx, time) {
  for (let i = 0; i < 7; i++) {
    const lx = 258 + i * 15;
    const ly = 506 + Math.sin(time * 1.8 + i) * 2;
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(-0.5 + i * 0.18);
    ctx.fillStyle = i % 2 ? '#c8d8c8' : '#a8b8d8';
    ctx.beginPath();
    ctx.ellipse(0, 0, 8, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}
