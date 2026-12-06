// The story state of The Teahouse at Dusk: what Wren carries, what she has
// done, and what Master Alder remembers. The puzzle is one short chain —
// key, chest, leaves, kettle, tea, door — with the heron remembering every
// step, so his lines change as the story moves.

export const ITEMS = {
  watch: { name: 'Pocket watch', blurb: 'It stopped at dusk, the hour you left home.' },
  crane: { name: 'Paper crane', blurb: 'Folded from your ticket home. It never flies.' },
  key: { name: 'Brass key', blurb: 'Warm from the last of the sun. Shaped like a crane.' },
  leaves: { name: 'Moon tea leaves', blurb: 'Silver as frost. They smell of rain and sleep.' },
  cup: { name: 'Cup of moon tea', blurb: 'Brewed silver-blue. Still steaming.' },
};

export function freshState() {
  return {
    wren: { x: 330, y: 612, targetX: null, facing: 1, walkPhase: 0, walking: false },
    flags: {
      key: false,
      chestOpen: false,
      leaves: false,
      teaBrewed: false,
      teaGiven: false,
      doorOpen: false,
      lanternLit: false,
      metHeron: false,
      ending: false,
    },
    inventory: ['watch', 'crane'],
    selected: null,
    dialogue: null, // { speaker, text } shown in the dialogue box
    objective: 'Find a way through the painted door.',
    hint: '',
    time: 0,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item !== id);
  if (state.selected === id) state.selected = null;
}

export function say(state, speaker, text) {
  state.dialogue = { speaker, text, shownAt: state.time };
}

export function objectiveFor(state) {
  const f = state.flags;
  if (f.ending) return 'The way home is open.';
  if (f.teaGiven) return 'Step through the painted door.';
  if (f.teaBrewed) return 'Carry the moon tea to Master Alder.';
  if (f.leaves) return 'Brew the leaves in the kettle.';
  if (f.chestOpen) return 'Take the moon tea leaves from the chest.';
  if (f.key) return 'Unlock the painted tea chest.';
  return 'Something here can open the way home.';
}

// What Master Alder says depends on what he has seen you do: he remembers.
export function heronLine(state) {
  const f = state.flags;
  if (f.teaGiven) return 'Go on, little courier. The tide keeps your hour. Tell the moon I kept my word.';
  if (f.teaBrewed) return 'That steam smells of silver rain. Hand it here, and the door is yours.';
  if (f.leaves) return 'The kettle on the brazier still remembers fire. Brew them there — gently, now.';
  if (f.chestOpen) return 'Take the leaves, child. They were cut for a night exactly like this one.';
  if (f.key) return 'Ah — the crane key. The tea chest has waited a hundred dusks for it.';
  if (f.metHeron) return 'The lanterns are dark, little courier. Brew the moon tea and I will open the painted door.';
  return 'Evening, little courier. You carry dusk on your shoulders. The painted door opens only for moon tea — and my kettle has none left.';
}
