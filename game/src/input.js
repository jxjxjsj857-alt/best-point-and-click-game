// Mouse and keyboard: click to walk, click a glowing thing to use it, Tab
// cycles the hotspots, arrow keys walk, Enter uses the focused hotspot,
// Esc closes a dialogue, M mutes, R restarts after the ending.

import { hotspotAt, hotspotsFor } from './hotspots.js';
import { itemAt } from './inventory.js';
import { clickDialogue, DIALOGUE_BOX } from './dialogue.js';
import { FLOOR_Y, VIEW_W } from './scene.js';

export function makeInput(canvas, state, actions) {
  const input = {
    mouse: { x: 0, y: 0, inside: false },
    focusIndex: -1,
    hover: null,
  };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / 1280, rect.height / 720);
    const ox = (rect.width - 1280 * scale) / 2;
    const oy = (rect.height - 720 * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function updateHover(point) {
    input.mouse = { ...point, inside: true };
    const item = itemAt(state, point.x, point.y);
    state.hoverItem = item;
    if (item) {
      input.hover = null;
      return;
    }
    input.hover = hotspotAt(state, point.x, point.y);
  }

  canvas.addEventListener('pointermove', (event) => {
    updateHover(toLogical(event));
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
    input.hover = null;
    state.hoverItem = null;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const point = toLogical(event);
    actions.onFirstGesture();
    // a dialogue line eats the click first
    if (state.dialogue) {
      clickDialogue(state, state.time);
      return;
    }
    // an inventory item: pick it up or put it down
    const item = itemAt(state, point.x, point.y);
    if (item) {
      state.selected = state.selected === item ? null : item;
      actions.onSelectItem(state.selected);
      return;
    }
    // a hotspot: walk to it, then use it
    const hotspot = hotspotAt(state, point.x, point.y);
    if (hotspot) {
      actions.onWalkToHotspot(hotspot);
      return;
    }
    // open floor: just walk there
    if (point.y > 470 && point.y < 640) {
      const x = Math.max(120, Math.min(VIEW_W - 80, point.x));
      actions.onWalkTo(x);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      const list = hotspotsFor(state);
      if (list.length === 0) return;
      input.focusIndex = (input.focusIndex + (event.shiftKey ? list.length - 1 : 1)) % list.length;
      input.hover = list[input.focusIndex];
      actions.onFocusHotspot(list[input.focusIndex]);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (state.dialogue) {
        clickDialogue(state, state.time);
        event.preventDefault();
        return;
      }
      const list = hotspotsFor(state);
      const hotspot = input.focusIndex >= 0 ? list[input.focusIndex] : null;
      if (hotspot) {
        actions.onWalkToHotspot(hotspot);
        event.preventDefault();
      }
      return;
    }
    if (event.key === 'Escape') {
      if (state.dialogue) {
        clickDialogue(state, state.time);
      } else {
        state.selected = null;
      }
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      const x = Math.max(120, Math.min(VIEW_W - 80, state.wren.x + dir * 60));
      actions.onWalkTo(x);
      event.preventDefault();
      return;
    }
    if (event.key === 'm' || event.key === 'M') {
      actions.onToggleMute();
      return;
    }
    if ((event.key === 'r' || event.key === 'R') && state.flags.ending) {
      actions.onRestart();
    }
  });

  return input;
}

// The cursor and its tooltip: a hand over anything usable, and a small label
// naming it, so a hotspot always looks usable before it is clicked.
export function drawCursor(ctx, state, input, time) {
  if (!input.mouse.inside) return;
  const { x, y } = input.mouse;
  const hotspot = input.hover;
  const focused = input.focusIndex >= 0 ? hotspotsFor(state)[input.focusIndex] : null;

  // a soft ring around the focused hotspot, for keyboard players
  if (focused) {
    const pulse = 0.5 + Math.sin(time * 3) * 0.2;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.strokeStyle = '#f2b25c';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(focused.x - 6, focused.y - 6, focused.w + 12, focused.h + 12);
    ctx.restore();
  }

  // sparkles on the hotspots that can still do something
  for (const h of hotspotsFor(state)) {
    const twinkle = 0.4 + Math.sin(time * 2.4 + h.x) * 0.25;
    ctx.save();
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y - 10, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // tooltip naming the thing under the cursor
  if (hotspot) {
    const label = state.selected ? `${hotspot.verb} with ${hotspot.label}` : hotspot.verb;
    ctx.save();
    ctx.font = '15px Georgia, serif';
    const tw = ctx.measureText(label).width;
    const bx = Math.max(8, Math.min(1280 - tw - 28, x + 16));
    const by = Math.max(8, y - 34);
    ctx.fillStyle = 'rgba(24, 14, 8, 0.9)';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw + 20, 26, 7);
    ctx.fill();
    ctx.strokeStyle = '#d8a54a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f5ead0';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, bx + 10, by + 18);
    ctx.restore();
  }
}

export function cursorFor(input) {
  return input.hover || input.focusIndex >= 0 ? 'pointer' : 'default';
}
