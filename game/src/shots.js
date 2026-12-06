// Screenshot presets: `?shot=cover` (and chest, tea, door) put the game in a
// fixed story moment so the maker's screenshots are real renders of the
// game's own code, taken in a browser. A shot never changes how the game
// plays — it only sets the same state a player could reach by playing.

import { giveItem, say } from './puzzle.js';

export function shotFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get('shot');
}

export function applyShot(state, name, time) {
  switch (name) {
    case 'cover': {
      // arrival: the heron is mid-sentence, the satchel holds two things.
      state.wren.x = 560;
      state.wren.facing = 1;
      state.flags.lanternLit = true;
      state.flags.metHeron = true;
      say(state, 'Master Alder', 'The lanterns are dark, little courier. Brew the moon tea and I will open the painted door.');
      state.dialogue.shownAt = time - 2;
      break;
    }
    case 'chest': {
      // the key is spent, the chest stands open, leaves in hand.
      state.wren.x = 420;
      state.wren.facing = 1;
      state.flags.key = true;
      state.flags.chestOpen = true;
      state.flags.leaves = true;
      giveItem(state, 'key');
      giveItem(state, 'leaves');
      state.flags.lanternLit = true;
      say(state, 'Wren', 'The crane key turns. Inside: moon tea leaves, silver as frost.');
      state.dialogue.shownAt = time - 2;
      break;
    }
    case 'tea': {
      // the kettle sings and the cup steams; the heron waits.
      state.wren.x = 730;
      state.wren.facing = -1;
      state.flags.key = true;
      state.flags.chestOpen = true;
      state.flags.teaBrewed = true;
      state.flags.lanternLit = true;
      giveItem(state, 'key');
      giveItem(state, 'cup');
      say(state, 'Master Alder', 'That steam smells of silver rain. Hand it here, and the door is yours.');
      state.dialogue.shownAt = time - 2;
      break;
    }
    case 'door': {
      // the ending: the painted door stands open on golden light.
      state.wren.x = 300;
      state.wren.facing = -1;
      state.flags.key = true;
      state.flags.chestOpen = true;
      state.flags.teaBrewed = true;
      state.flags.teaGiven = true;
      state.flags.doorOpen = true;
      state.flags.ending = true;
      state.flags.lanternLit = true;
      giveItem(state, 'key');
      state.objective = 'The way home is open.';
      break;
    }
    default:
      break;
  }
}
