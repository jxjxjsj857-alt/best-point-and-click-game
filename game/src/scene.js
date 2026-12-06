// The painted scene: one dusk sky, one still lake, one floating teahouse.
// Everything is drawn with canvas gradients and soft brush strokes — no
// image files — so the game loads nothing over the network. The static part
// is painted once onto an offscreen canvas; the lantern glow and the steam
// are drawn live each frame so they can move.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 612; // where Wren's feet walk

function brush(ctx, x, y, rx, ry, color, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function strokeBrush(ctx, x, y, len, color, alpha, width) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - len / 2, y);
  ctx.quadraticCurveTo(x, y - width, x + len / 2, y);
  ctx.stroke();
  ctx.restore();
}

export function paintBackground(ctx) {
  // --- dusk sky ---
  const sky = ctx.createLinearGradient(0, 0, 0, 470);
  sky.addColorStop(0, '#1b1740');
  sky.addColorStop(0.45, '#4b2a63');
  sky.addColorStop(0.72, '#a34d68');
  sky.addColorStop(0.9, '#e08a52');
  sky.addColorStop(1, '#f2b25c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, 470);

  // stars waking up at the top
  for (let i = 0; i < 90; i++) {
    const sx = (i * 137.5) % VIEW_W;
    const sy = ((i * 89.3) % 150) + 8;
    const a = 0.25 + ((i * 7) % 10) / 18;
    brush(ctx, sx, sy, 1.6, 1.6, '#fff7e0', a);
  }

  // the low moon, half sunk behind the far hills
  const moon = ctx.createRadialGradient(880, 300, 10, 880, 300, 120);
  moon.addColorStop(0, 'rgba(255, 244, 214, 0.95)');
  moon.addColorStop(0.35, 'rgba(255, 236, 190, 0.55)');
  moon.addColorStop(1, 'rgba(255, 236, 190, 0)');
  ctx.fillStyle = moon;
  ctx.fillRect(750, 170, 260, 260);
  ctx.fillStyle = '#ffedbe';
  ctx.beginPath();
  ctx.arc(880, 300, 46, 0, Math.PI * 2);
  ctx.fill();
  brush(ctx, 866, 288, 8, 6, '#e8d39a', 0.7);
  brush(ctx, 896, 312, 5, 4, '#e8d39a', 0.6);

  // clouds: soft clusters of brushed puffs, never flat discs
  const clouds = [
    [180, 90], [420, 140], [700, 70], [150, 210],
    [560, 200], [1150, 210], [330, 290], [60, 300],
  ];
  for (const [cx, cy] of clouds) {
    brush(ctx, cx - 40, cy + 6, 62, 13, '#c96a7d', 0.2);
    brush(ctx, cx + 10, cy - 4, 78, 17, '#b45a72', 0.22);
    brush(ctx, cx + 52, cy + 8, 48, 11, '#7a4a7d', 0.2);
    brush(ctx, cx, cy - 12, 46, 10, '#e08a6a', 0.14);
    brush(ctx, cx + 30, cy + 2, 34, 8, '#f2a56b', 0.12);
  }

  // far hills, three ridges fading into the dusk
  ctx.fillStyle = '#3a2a55';
  ctx.beginPath();
  ctx.moveTo(0, 430);
  ctx.quadraticCurveTo(180, 330, 420, 410);
  ctx.quadraticCurveTo(640, 470, 900, 390);
  ctx.quadraticCurveTo(1120, 330, 1280, 400);
  ctx.lineTo(1280, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c2145';
  ctx.beginPath();
  ctx.moveTo(0, 450);
  ctx.quadraticCurveTo(260, 370, 560, 430);
  ctx.quadraticCurveTo(820, 480, 1080, 420);
  ctx.quadraticCurveTo(1200, 395, 1280, 425);
  ctx.lineTo(1280, 470);
  ctx.lineTo(0, 470);
  ctx.closePath();
  ctx.fill();

  // pine silhouettes on the far shore
  ctx.fillStyle = '#221a38';
  for (const [px, ph] of [[60, 46], [120, 60], [210, 40], [700, 52], [770, 38], [1180, 55], [1230, 42]]) {
    ctx.beginPath();
    ctx.moveTo(px, 470);
    ctx.lineTo(px - ph * 0.28, 470 - ph * 0.7);
    ctx.lineTo(px - ph * 0.12, 470 - ph * 0.7);
    ctx.lineTo(px, 470 - ph);
    ctx.lineTo(px + ph * 0.12, 470 - ph * 0.7);
    ctx.lineTo(px + ph * 0.28, 470 - ph * 0.7);
    ctx.closePath();
    ctx.fill();
  }

  // the lake, catching the sunset
  const lake = ctx.createLinearGradient(0, 430, 0, 500);
  lake.addColorStop(0, '#e08a52');
  lake.addColorStop(0.4, '#8a4a68');
  lake.addColorStop(1, '#2c2145');
  ctx.fillStyle = lake;
  ctx.fillRect(0, 430, VIEW_W, 70);
  for (let i = 0; i < 46; i++) {
    const lx = (i * 197.3) % VIEW_W;
    const ly = 438 + ((i * 53.7) % 52);
    strokeBrush(ctx, lx, ly, 40 + (i % 5) * 12, '#f2b25c', 0.16 + (i % 3) * 0.08, 3);
  }
  // the moon's road on the water
  for (let i = 0; i < 12; i++) {
    strokeBrush(ctx, 880 + ((i % 3) - 1) * 26, 440 + i * 5, 60 - i * 3, '#ffedbe', 0.35 - i * 0.02, 4);
  }

  // --- the teahouse veranda ---
  // back wall, warm timber
  const wall = ctx.createLinearGradient(0, 470, 0, 640);
  wall.addColorStop(0, '#5a3a28');
  wall.addColorStop(1, '#3a2418');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 470, VIEW_W, 170);
  // timber planks on the wall
  ctx.strokeStyle = 'rgba(20, 10, 5, 0.5)';
  ctx.lineWidth = 2;
  for (let y = 492; y < 640; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_W, y);
    ctx.stroke();
  }
  // roof beam across the top of the veranda
  ctx.fillStyle = '#2e1c12';
  ctx.fillRect(0, 452, VIEW_W, 22);
  ctx.fillStyle = '#4a2c1a';
  ctx.fillRect(0, 452, VIEW_W, 5);

  // floorboards, catching the last light
  const floor = ctx.createLinearGradient(0, 500, 0, 640);
  floor.addColorStop(0, '#7a5232');
  floor.addColorStop(1, '#4a2c1a');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 500, VIEW_W, 140);
  ctx.strokeStyle = 'rgba(30, 16, 8, 0.55)';
  ctx.lineWidth = 2;
  for (let x = 0; x < VIEW_W; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.lineTo(x - 26, 640);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 566);
  ctx.lineTo(VIEW_W, 566);
  ctx.stroke();

  // --- the painted door, far left, arched and crane-painted ---
  ctx.save();
  ctx.fillStyle = '#241407';
  ctx.beginPath();
  ctx.moveTo(58, 560);
  ctx.lineTo(58, 350);
  ctx.quadraticCurveTo(130, 268, 202, 350);
  ctx.lineTo(202, 560);
  ctx.closePath();
  ctx.fill();
  const door = ctx.createLinearGradient(58, 300, 202, 560);
  door.addColorStop(0, '#8a4a2a');
  door.addColorStop(1, '#5a2c18');
  ctx.fillStyle = door;
  ctx.beginPath();
  ctx.moveTo(66, 556);
  ctx.lineTo(66, 352);
  ctx.quadraticCurveTo(130, 280, 194, 352);
  ctx.lineTo(194, 556);
  ctx.closePath();
  ctx.fill();
  // a white crane painted on the door
  ctx.strokeStyle = '#f5ead0';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 470);
  ctx.quadraticCurveTo(130, 420, 168, 452);
  ctx.quadraticCurveTo(150, 470, 130, 462);
  ctx.quadraticCurveTo(112, 452, 96, 470);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(130, 462);
  ctx.quadraticCurveTo(140, 430, 162, 408);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(162, 408);
  ctx.lineTo(174, 402);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(96, 470);
  ctx.quadraticCurveTo(84, 500, 96, 522);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(130, 462);
  ctx.quadraticCurveTo(118, 500, 128, 528);
  ctx.stroke();
  // door studs and ring handle
  ctx.fillStyle = '#d8a54a';
  for (const [sx, sy] of [[86, 380], [174, 380], [86, 520], [174, 520]]) {
    ctx.beginPath();
    ctx.arc(sx, sy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#d8a54a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(130, 470, 12, 0, Math.PI * 2);
  ctx.stroke();

  // --- the window, far right, moonlight coming through ---
  ctx.fillStyle = '#241407';
  ctx.fillRect(1004, 250, 196, 190);
  const win = ctx.createLinearGradient(1012, 258, 1192, 432);
  win.addColorStop(0, '#2c3a6e');
  win.addColorStop(0.6, '#7a5a8a');
  win.addColorStop(1, '#e08a52');
  ctx.fillStyle = win;
  ctx.fillRect(1012, 258, 180, 174);
  // a star or two caught in the glass
  brush(ctx, 1060, 300, 2, 2, '#fff7e0', 0.8);
  brush(ctx, 1150, 390, 2.5, 2.5, '#fff7e0', 0.7);
  brush(ctx, 1120, 280, 1.6, 1.6, '#fff7e0', 0.6);
  ctx.strokeStyle = '#241407';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(1102, 258);
  ctx.lineTo(1102, 432);
  ctx.moveTo(1012, 345);
  ctx.lineTo(1192, 345);
  ctx.stroke();
  // the brass key rests on the windowsill
  ctx.fillStyle = '#3a2418';
  ctx.fillRect(1000, 432, 204, 12);
  ctx.fillStyle = '#8a6a3a';
  ctx.fillRect(1000, 432, 204, 4);

  // --- the painted tea chest, left of centre ---
  ctx.fillStyle = '#241407';
  ctx.fillRect(238, 498, 132, 108);
  const chest = ctx.createLinearGradient(244, 504, 364, 600);
  chest.addColorStop(0, '#7a3a2a');
  chest.addColorStop(1, '#4a2018');
  ctx.fillStyle = chest;
  ctx.fillRect(244, 504, 120, 96);
  ctx.strokeStyle = '#d8a54a';
  ctx.lineWidth = 3;
  ctx.strokeRect(244, 504, 120, 96);
  ctx.beginPath();
  ctx.moveTo(244, 552);
  ctx.lineTo(364, 552);
  ctx.stroke();
  // cranes painted on the chest lid
  ctx.strokeStyle = '#f5ead0';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(268, 530);
  ctx.quadraticCurveTo(292, 512, 318, 528);
  ctx.quadraticCurveTo(300, 536, 286, 530);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(330, 528);
  ctx.quadraticCurveTo(346, 514, 356, 526);
  ctx.stroke();
  // brass lock
  ctx.fillStyle = '#d8a54a';
  ctx.fillRect(298, 544, 14, 18);
  ctx.beginPath();
  ctx.arc(305, 544, 7, Math.PI, 0);
  ctx.stroke();

  // --- the brazier and kettle, centre ---
  ctx.fillStyle = '#1c1210';
  ctx.beginPath();
  ctx.moveTo(596, 600);
  ctx.lineTo(716, 600);
  ctx.lineTo(692, 556);
  ctx.lineTo(620, 556);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#3a2a20';
  ctx.fillRect(612, 548, 88, 12);
  // kettle: a squat copper pot with a curved spout
  const kettle = ctx.createLinearGradient(628, 470, 684, 552);
  kettle.addColorStop(0, '#c98a4a');
  kettle.addColorStop(1, '#7a4a22');
  ctx.fillStyle = kettle;
  ctx.beginPath();
  ctx.moveTo(632, 552);
  ctx.quadraticCurveTo(624, 500, 656, 488);
  ctx.quadraticCurveTo(688, 500, 680, 552);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5a3418';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(680, 510);
  ctx.quadraticCurveTo(706, 500, 700, 528);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(636, 492);
  ctx.quadraticCurveTo(656, 470, 676, 492);
  ctx.stroke();
  ctx.fillStyle = '#2e1c12';
  ctx.beginPath();
  ctx.arc(656, 488, 6, 0, Math.PI * 2);
  ctx.fill();

  // --- paper lantern, hanging from the beam ---
  ctx.strokeStyle = '#2e1c12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(486, 474);
  ctx.lineTo(486, 520);
  ctx.stroke();
  ctx.restore();
}

// The warm lantern glow, drawn live so it can breathe.
export function paintLanternGlow(ctx, time, lit) {
  const cx = 486;
  const cy = 556;
  const breathe = lit ? 1 + Math.sin(time * 2.1) * 0.06 : 1;
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, (lit ? 150 : 60) * breathe);
  glow.addColorStop(0, lit ? 'rgba(255, 196, 110, 0.55)' : 'rgba(255, 196, 110, 0.10)');
  glow.addColorStop(1, 'rgba(255, 196, 110, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 170, cy - 170, 340, 340);

  // the lantern body itself: a paper globe with soft ribs and a tassel
  ctx.save();
  const body = ctx.createLinearGradient(cx - 34, cy, cx + 34, cy);
  body.addColorStop(0, lit ? '#e8b25e' : '#b8a888');
  body.addColorStop(0.5, lit ? '#ffdf9e' : '#d8c8a8');
  body.addColorStop(1, lit ? '#e8b25e' : '#b8a888');
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 34, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  // ribs: short arcs that stay inside the globe, never full rings
  ctx.strokeStyle = lit ? 'rgba(180, 90, 30, 0.55)' : 'rgba(120, 100, 70, 0.55)';
  ctx.lineWidth = 2;
  for (const ry of [-26, -9, 9, 26]) {
    const half = 30 * Math.sqrt(Math.max(0, 1 - (ry / 44) ** 2));
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry, half, 7, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  ctx.fillStyle = '#2e1c12';
  ctx.fillRect(cx - 10, cy - 52, 20, 10);
  ctx.fillRect(cx - 10, cy + 42, 20, 8);
  // tassel
  ctx.strokeStyle = '#c96a2a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx, cy + 50);
  ctx.lineTo(cx - 3, cy + 66);
  ctx.moveTo(cx, cy + 50);
  ctx.lineTo(cx + 3, cy + 66);
  ctx.stroke();
  ctx.restore();
}

// Steam curling from the kettle, drawn live.
export function paintSteam(ctx, time, brewing) {
  if (!brewing) return;
  for (let i = 0; i < 5; i++) {
    const t = (time * 0.55 + i * 0.2) % 1;
    const x = 656 + Math.sin((time + i) * 2.4) * 9 * t;
    const y = 482 - t * 74;
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - t);
    ctx.fillStyle = '#e8ecf5';
    ctx.beginPath();
    ctx.ellipse(x, y, 7 + t * 8, 5 + t * 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// Golden light spilling from the open painted door.
export function paintDoorLight(ctx, time, open) {
  if (!open) return;
  const g = ctx.createLinearGradient(60, 300, 320, 560);
  g.addColorStop(0, 'rgba(255, 226, 150, 0.95)');
  g.addColorStop(1, 'rgba(255, 226, 150, 0)');
  ctx.save();
  ctx.globalAlpha = 0.75 + Math.sin(time * 1.4) * 0.1;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(66, 556);
  ctx.lineTo(66, 352);
  ctx.quadraticCurveTo(130, 280, 194, 352);
  ctx.lineTo(194, 556);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  const spill = ctx.createLinearGradient(130, 560, 130, 640);
  spill.addColorStop(0, 'rgba(255, 226, 150, 0.5)');
  spill.addColorStop(1, 'rgba(255, 226, 150, 0)');
  ctx.fillStyle = spill;
  ctx.beginPath();
  ctx.moveTo(60, 560);
  ctx.lineTo(200, 560);
  ctx.lineTo(260, 640);
  ctx.lineTo(0, 640);
  ctx.closePath();
  ctx.fill();
}
