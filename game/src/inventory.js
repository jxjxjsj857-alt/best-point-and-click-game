// The inventory strip: a wooden bar along the bottom of the screen with a
// slot for each thing Wren carries. Click an item to pick it up in her hand
// (it glows); click it again to put it down. Every item is drawn, never
// loaded from a file.

import { ITEMS } from './puzzle.js';

export const STRIP = { x: 0, y: 640, w: 1280, h: 80 };
export const SLOT = 56;

function itemIcon(ctx, id, cx, cy, s) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  switch (id) {
    case 'watch': {
      ctx.strokeStyle = '#d8a54a';
      ctx.fillStyle = '#f5ead0';
      ctx.beginPath();
      ctx.arc(0, 2, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -s * 0.42, s * 0.08, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#241407';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(0, 2 - s * 0.26);
      ctx.moveTo(0, 2);
      ctx.lineTo(s * 0.18, 2);
      ctx.stroke();
      break;
    }
    case 'crane': {
      ctx.strokeStyle = '#f5ead0';
      ctx.fillStyle = '#e8ecf5';
      ctx.beginPath();
      ctx.moveTo(-s * 0.4, s * 0.2);
      ctx.lineTo(0, -s * 0.3);
      ctx.lineTo(s * 0.42, s * 0.1);
      ctx.lineTo(s * 0.1, s * 0.28);
      ctx.lineTo(-s * 0.2, s * 0.34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.3);
      ctx.lineTo(s * 0.1, s * 0.28);
      ctx.stroke();
      break;
    }
    case 'key': {
      ctx.strokeStyle = '#d8a54a';
      ctx.fillStyle = '#d8a54a';
      ctx.beginPath();
      ctx.arc(-s * 0.2, 0, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-s * 0.05, -s * 0.06, s * 0.55, s * 0.12);
      ctx.fillRect(s * 0.32, -s * 0.06, s * 0.1, s * 0.24);
      ctx.fillRect(s * 0.45, -s * 0.06, s * 0.1, s * 0.18);
      break;
    }
    case 'leaves': {
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate(-0.5 + i * 0.5);
        ctx.fillStyle = i % 2 ? '#c8d8c8' : '#a8b8d8';
        ctx.beginPath();
        ctx.ellipse((i - 1) * s * 0.26, 0, s * 0.24, s * 0.1, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'cup': {
      ctx.fillStyle = '#c8d8e8';
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, -s * 0.1);
      ctx.lineTo(s * 0.3, -s * 0.1);
      ctx.lineTo(s * 0.2, s * 0.32);
      ctx.lineTo(-s * 0.2, s * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#c8d8e8';
      ctx.beginPath();
      ctx.arc(s * 0.34, s * 0.08, s * 0.14, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(232, 236, 245, 0.8)';
      ctx.beginPath();
      ctx.moveTo(-s * 0.1, -s * 0.2);
      ctx.quadraticCurveTo(-s * 0.2, -s * 0.4, -s * 0.08, -s * 0.5);
      ctx.moveTo(s * 0.1, -s * 0.2);
      ctx.quadraticCurveTo(s * 0.2, -s * 0.4, s * 0.08, -s * 0.5);
      ctx.stroke();
      break;
    }
    default:
      break;
  }
  ctx.restore();
}

export function slotRect(index) {
  const x = 24 + index * (SLOT + 12);
  return { x, y: STRIP.y + 12, w: SLOT, h: SLOT };
}

export function itemAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      return state.inventory[i];
    }
  }
  return null;
}

export function drawInventory(ctx, state) {
  ctx.save();
  // wooden bar
  const wood = ctx.createLinearGradient(0, STRIP.y, 0, STRIP.y + STRIP.h);
  wood.addColorStop(0, '#4a2c1a');
  wood.addColorStop(1, '#2e1c12');
  ctx.fillStyle = wood;
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, STRIP.h);
  ctx.fillStyle = '#d8a54a';
  ctx.fillRect(STRIP.x, STRIP.y, STRIP.w, 3);

  for (let i = 0; i < state.inventory.length; i++) {
    const id = state.inventory[i];
    const r = slotRect(i);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(242, 178, 92, 0.35)' : 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b25c' : '#8a6a4a';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    itemIcon(ctx, id, r.x + r.w / 2, r.y + r.h / 2, 20);
  }

  // the name of the item under the cursor, or of the one in hand
  const label = state.selected
    ? `${ITEMS[state.selected].name} — in hand. Click something to use it.`
    : state.hoverItem
      ? `${ITEMS[state.hoverItem].name} — ${ITEMS[state.hoverItem].blurb}`
      : 'Click an item to pick it up, then click something in the scene to use it.';
  ctx.fillStyle = '#d8c8a8';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText(label, 24 + state.inventory.length * (SLOT + 12) + 8, STRIP.y + 46);
  ctx.restore();
}
