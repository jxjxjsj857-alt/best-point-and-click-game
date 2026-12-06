// The Teahouse at Dusk — bootstrap and game loop.
// Wren walks where you click; glowing things answer when she reaches them.
// The scene is painted once to an offscreen canvas; characters, steam,
// lantern light and the interface are drawn live each frame.

import { freshState, objectiveFor } from './puzzle.js';
import {
  VIEW_H,
  VIEW_W,
  paintBackground,
  paintDoorLight,
  paintLanternGlow,
  paintSteam,
} from './scene.js';
import { drawHeron, drawKeyOnSill, drawLeavesInChest, drawWren } from './character.js';
import { useHotspot } from './hotspots.js';
import { drawDialogue } from './dialogue.js';
import { STRIP, drawInventory } from './inventory.js';
import { cursorFor, drawCursor, makeInput } from './input.js';
import { playSound, toggleMute, unlockAudio } from './audio.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = freshState();
let pendingHotspot = null;
let background = null;

function paintStaticBackground() {
  background = document.createElement('canvas');
  background.width = VIEW_W;
  background.height = VIEW_H;
  paintBackground(background.getContext('2d'));
}

// Wren walks toward her target; when she arrives, the hotspot she was sent
// to answers. Walking speed is steady so the game never leaves you waiting.
function stepWalking(dt) {
  const wren = state.wren;
  if (wren.targetX === null) {
    wren.walking = false;
    return;
  }
  const dx = wren.targetX - wren.x;
  const speed = 230;
  if (Math.abs(dx) <= speed * dt) {
    wren.x = wren.targetX;
    wren.targetX = null;
    wren.walking = false;
    if (pendingHotspot) {
      const hotspot = pendingHotspot;
      pendingHotspot = null;
      useHotspot(state, hotspot, playSound);
    }
    return;
  }
  wren.walking = true;
  wren.facing = dx > 0 ? 1 : -1;
  wren.x += Math.sign(dx) * speed * dt;
  wren.walkPhase += dt * 9;
}

function walkTo(x) {
  state.wren.targetX = Math.max(120, Math.min(VIEW_W - 80, x));
  pendingHotspot = null;
}

function walkToHotspot(hotspot) {
  pendingHotspot = hotspot;
  state.wren.targetX = hotspot.approachX;
  state.dialogue = null;
}

const input = makeInput(canvas, state, {
  onFirstGesture: () => unlockAudio(),
  onSelectItem: () => playSound('talk'),
  onWalkTo: (x) => walkTo(x),
  onWalkToHotspot: (hotspot) => walkToHotspot(hotspot),
  onFocusHotspot: () => {},
  onToggleMute: () => {
    const muted = toggleMute();
    state.hint = muted ? 'Sound off. Press M to turn it back on.' : 'Sound on.';
  },
  onRestart: () => {
    // keep the same state object: the input handlers close over it.
    const next = freshState();
    for (const key of Object.keys(state)) delete state[key];
    Object.assign(state, next);
    pendingHotspot = null;
  },
});

// If the page was opened with ?shot=, put the game in that story moment.
const shot = shotFromUrl();
if (shot) applyShot(state, shot, 0);

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
}

window.addEventListener('resize', resize);
resize();
paintStaticBackground();

function drawTitle(ctx2d, time) {
  ctx2d.save();
  ctx2d.textAlign = 'left';
  ctx2d.textBaseline = 'alphabetic';
  ctx2d.fillStyle = 'rgba(24, 14, 8, 0.55)';
  ctx2d.beginPath();
  ctx2d.roundRect(18, 14, 330, 64, 10);
  ctx2d.fill();
  ctx2d.fillStyle = '#f5ead0';
  ctx2d.font = 'bold 24px Georgia, serif';
  ctx2d.fillText('The Teahouse at Dusk', 32, 40);
  ctx2d.fillStyle = '#f2b25c';
  ctx2d.font = 'italic 14px Georgia, serif';
  ctx2d.fillText(objectiveFor(state), 32, 62);
  ctx2d.restore();
}

function drawEnding(ctx2d, time) {
  const alpha = Math.min(0.72, (time - (state.flags.endingAt ?? time)) * 0.4 + 0.3);
  ctx2d.save();
  ctx2d.fillStyle = `rgba(20, 12, 6, ${Math.min(alpha, 0.72)})`;
  ctx2d.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx2d.textAlign = 'center';
  ctx2d.fillStyle = '#ffedbe';
  ctx2d.font = 'bold 44px Georgia, serif';
  ctx2d.fillText('The way home is open.', VIEW_W / 2, 300);
  ctx2d.fillStyle = '#f5ead0';
  ctx2d.font = 'italic 20px Georgia, serif';
  ctx2d.fillText('Wren steps through the painted door, and dusk lets her go.', VIEW_W / 2, 344);
  ctx2d.fillStyle = '#d8a54a';
  ctx2d.font = '16px Georgia, serif';
  if (Math.floor(time * 1.6) % 2 === 0) {
    ctx2d.fillText('Press R to play again  ·  M for sound', VIEW_W / 2, 392);
  }
  ctx2d.restore();
}

function render(time) {
  // fit the 1280x720 scene into the window, letterboxed
  const scale = Math.min(canvas.width / VIEW_W, canvas.height / VIEW_H);
  const ox = (canvas.width - VIEW_W * scale) / 2;
  const oy = (canvas.height - VIEW_H * scale) / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#141021';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);

  ctx.drawImage(background, 0, 0);
  paintDoorLight(ctx, time, state.flags.doorOpen);
  if (state.flags.chestOpen && state.flags.leaves) drawLeavesInChest(ctx, time);
  if (!state.flags.key) drawKeyOnSill(ctx, time);
  paintSteam(ctx, time, state.flags.teaBrewed && !state.flags.teaGiven);
  paintLanternGlow(ctx, time, state.flags.lanternLit);

  // the heron stands behind Wren when she passes him
  const heronX = 905;
  if (state.wren.x > heronX) {
    drawWren(ctx, state.wren.x, state.wren.walkPhase, state.wren.facing, state.wren.walking);
    drawHeron(ctx, heronX, time, state.flags.teaGiven);
  } else {
    drawHeron(ctx, heronX, time, state.flags.teaGiven);
    drawWren(ctx, state.wren.x, state.wren.walkPhase, state.wren.facing, state.wren.walking);
  }

  drawTitle(ctx, time);
  drawDialogue(ctx, state, time);
  drawInventory(ctx, state);
  drawCursor(ctx, state, input, time);

  if (state.flags.ending) {
    if (state.flags.endingAt === undefined) state.flags.endingAt = time;
    drawEnding(ctx, time);
  }

  // the hint line, for quiet feedback under the strip
  if (state.hint) {
    ctx.save();
    ctx.fillStyle = '#d8c8a8';
    ctx.font = 'italic 13px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(state.hint, VIEW_W - 16, STRIP.y + STRIP.h - 10);
    ctx.restore();
  }

  canvas.style.cursor = cursorFor(input);
}

let last = performance.now();
let announced = '';
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  stepWalking(dt);
  render(state.time);
  const line = `${objectiveFor(state)} ${state.dialogue ? `${state.dialogue.speaker}: ${state.dialogue.text}` : ''}`;
  if (line !== announced) {
    announced = line;
    statusEl.textContent = line;
  }
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
