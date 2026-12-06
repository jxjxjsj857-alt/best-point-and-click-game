// The things Wren can touch: where they are on the painted scene, what
// they are called, and what happens when she reaches them. A hotspot is
// only offered while it can still do something.

import { giveItem, hasItem, heronLine, say, takeItem } from './puzzle.js';

// Each hotspot: a rectangle on the scene, the x Wren walks to, a label for
// the cursor tooltip, and whether it is usable right now.
export function hotspotsFor(state) {
  const f = state.flags;
  const list = [];
  if (!f.key) {
    list.push({
      id: 'key', label: 'Brass key', x: 1078, y: 402, w: 62, h: 44,
      approachX: 1060, verb: 'Take the brass key',
    });
  }
  list.push({
    id: 'chest', label: f.chestOpen ? 'Open tea chest' : 'Painted tea chest',
    x: 238, y: 498, w: 132, h: 108, approachX: 304, verb: f.chestOpen ? 'Look in the chest' : 'Open the tea chest',
  });
  list.push({
    id: 'kettle', label: 'Kettle on the brazier',
    x: 596, y: 470, w: 122, h: 136, approachX: 656, verb: 'Use the kettle',
  });
  list.push({
    id: 'heron', label: 'Master Alder',
    x: 848, y: 440, w: 130, h: 176, approachX: 800, verb: 'Talk to Master Alder',
  });
  list.push({
    id: 'door', label: f.doorOpen ? 'The open door' : 'The painted door',
    x: 58, y: 280, w: 144, h: 280, approachX: 250, verb: f.doorOpen ? 'Step through the door' : 'Try the painted door',
  });
  list.push({
    id: 'lantern', label: f.lanternLit ? 'Lit paper lantern' : 'Paper lantern',
    x: 440, y: 474, w: 92, h: 128, approachX: 486, verb: f.lanternLit ? 'Blow out the lantern' : 'Light the lantern',
  });
  return list;
}

export function hotspotAt(state, x, y) {
  const list = hotspotsFor(state);
  for (let i = list.length - 1; i >= 0; i--) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

// Run a hotspot's effect once Wren has walked up to it. Returns true when
// the click was fully handled (so the walk-to point is not also a plain move).
export function useHotspot(state, hotspot, playSound) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'key': {
      f.key = true;
      giveItem(state, 'key');
      say(state, 'Wren', 'A brass key, warm from the last of the sun — and shaped like a crane.');
      state.objective = 'Unlock the painted tea chest.';
      playSound('pickup');
      return true;
    }
    case 'chest': {
      if (!f.chestOpen) {
        if (hasItem(state, 'key')) {
          f.chestOpen = true;
          f.leaves = true;
          giveItem(state, 'leaves');
          say(state, 'Wren', 'The crane key turns. Inside: moon tea leaves, silver as frost.');
          state.objective = 'Brew the leaves in the kettle.';
          playSound('open');
        } else {
          say(state, 'Wren', 'Locked. The keyhole is shaped like a tiny crane.');
          playSound('locked');
        }
        return true;
      }
      say(state, 'Wren', 'Empty now, but for the smell of rain and sleep.');
      return true;
    }
    case 'kettle': {
      if (f.teaBrewed) {
        say(state, 'Wren', 'The kettle hums, content. The tea is already brewed.');
        return true;
      }
      if (!f.leaves) {
        say(state, 'Wren', 'The kettle is cold. It needs moon tea leaves first.');
        playSound('locked');
        return true;
      }
      f.teaBrewed = true;
      takeItem(state, 'leaves');
      giveItem(state, 'cup');
      say(state, 'Wren', 'The kettle sings! Moon tea, brewed silver-blue.');
      state.objective = 'Carry the moon tea to Master Alder.';
      playSound('brew');
      return true;
    }
    case 'heron': {
      f.metHeron = true;
      if (hasItem(state, 'cup')) {
        takeItem(state, 'cup');
        f.teaGiven = true;
        f.doorOpen = true;
        say(state, 'Master Alder', 'Ahh… silver rain, just as my mother brewed it. The door is yours, little courier.');
        state.objective = 'Step through the painted door.';
        playSound('door');
      } else {
        say(state, 'Master Alder', heronLine(state));
        playSound('talk');
      }
      return true;
    }
    case 'door': {
      if (!f.teaGiven) {
        say(state, 'Wren', 'The painted door is shut fast. Master Alder holds the only way through.');
        playSound('locked');
        return true;
      }
      f.doorOpen = true;
      f.ending = true;
      state.objective = 'The way home is open.';
      playSound('door');
      return true;
    }
    case 'lantern': {
      f.lanternLit = !f.lanternLit;
      say(state, 'Wren', f.lanternLit
        ? 'The lantern wakes, warm as honey. The whole veranda leans in to listen.'
        : 'The lantern sighs out. Dusk settles back over the water.');
      playSound('lantern');
      return true;
    }
    default:
      return false;
  }
}
