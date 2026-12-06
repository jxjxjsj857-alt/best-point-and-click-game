// The dialogue box: a parchment panel above the inventory strip, with the
// speaker's name and a typewriter line. Click or Enter finishes the line,
// another click closes it.

export const DIALOGUE_BOX = { x: 190, y: 96, w: 900, h: 112 };

export function dialogueShownLength(state, time) {
  if (!state.dialogue) return 0;
  const total = state.dialogue.text.length;
  const elapsed = time - (state.dialogue.shownAt ?? time);
  return Math.min(total, Math.floor(elapsed * 42));
}

export function dialogueComplete(state, time) {
  if (!state.dialogue) return true;
  return dialogueShownLength(state, time) >= state.dialogue.text.length;
}

export function openDialogue(state, speaker, text, time) {
  state.dialogue = { speaker, text, shownAt: time };
}

export function closeDialogue(state) {
  state.dialogue = null;
}

// Advance the typewriter, or close a finished line. Returns true if the
// click was consumed by the dialogue box.
export function clickDialogue(state, time) {
  if (!state.dialogue) return false;
  if (!dialogueComplete(state, time)) {
    state.dialogue.shownAt = time - state.dialogue.text.length / 42;
    return true;
  }
  closeDialogue(state);
  return true;
}

export function drawDialogue(ctx, state, time) {
  if (!state.dialogue) return;
  const { x, y, w, h } = DIALOGUE_BOX;
  const shown = dialogueShownLength(state, time);
  const text = state.dialogue.text.slice(0, shown);

  ctx.save();
  // parchment panel
  ctx.fillStyle = 'rgba(24, 14, 8, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#d8a54a';
  ctx.lineWidth = 2;
  ctx.stroke();
  // speaker name
  ctx.fillStyle = '#f2b25c';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.speaker, x + 24, y + 32);
  // the line, wrapped
  ctx.fillStyle = '#f5ead0';
  ctx.font = '19px Georgia, serif';
  const words = text.split(' ');
  let line = '';
  let ly = y + 64;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 48 && line) {
      ctx.fillText(line, x + 24, ly);
      line = word;
      ly += 26;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x + 24, ly);
  // blinking "click to continue" hint once the line is done
  if (dialogueComplete(state, time) && Math.floor(time * 2) % 2 === 0) {
    ctx.fillStyle = '#d8a54a';
    ctx.font = '14px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('click to continue ▸', x + w - 20, y + h - 12);
  }
  ctx.restore();
}
