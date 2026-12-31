// EvolBud's brain. It knows nothing about VS Code, so it can be tested on its own.
const LINES = require('./lines');
const CONFIG = require('./config');

const SWITCH_RATIO = 1.25; // a new language must lead by 25% to change the form
const FOOD_LIMIT = 6000; // past this all food is halved, so recent code counts more
// Pasted and generated code counts too, but far less than typing
const FULL_XP = 10; // characters per change that count in full
const BULK_RATE = 0.1; // what the rest is worth
const MAX_XP_PER_CHANGE = 200;
const PANIC_ERRORS = 5;
const MOURN_LINES = 50;
const MINUTE = 60 * 1000;
const SLEEP_AFTER = 5 * MINUTE;
const SPEECH_TIME = 7 * 1000; // a line older than this is not shown again when the panel reopens
const TALK_COOLDOWN = 20 * 1000;
const NIGHT_COOLDOWN = 30 * MINUTE;
const IDLE_TALK_EVERY = 4 * MINUTE;
const NAG_AFTER = 60 * MINUTE;
const STREAK = 3; // this many failed runs in a row get a special comment
const OWN_LINES = 0.75; // how often an evolved form speaks in its own voice

const FAMILIES = {
  iron: ['c', 'cpp', 'rust', 'go', 'zig'],
  coffee: ['java', 'csharp', 'vb', 'scala', 'groovy'],
  charge: ['kotlin', 'swift', 'dart'],
  spark: ['javascript', 'typescript', 'javascriptreact', 'typescriptreact', 'html', 'css', 'scss', 'vue', 'svelte'],
  moss: ['python', 'jupyter', 'ruby'],
  theorem: ['matlab', 'octave', 'scilab', 'r', 'julia', 'wolfram', 'mathematica', 'maple', 'sas', 'stata', 'latex', 'tex', 'lean', 'lean4', 'coq']
};

function familyOf(languageId) {
  for (const [family, ids] of Object.entries(FAMILIES)) {
    if (ids.includes(languageId)) return family;
  }
  return 'shadow';
}

// First and second evolution. media/pet.js lists the same names for the EvolDex.
const NAMES = {
  iron: ['Iron', 'Titan'],
  coffee: ['Coffee', 'Executive'],
  charge: ['Charge', 'Fold'],
  spark: ['Spark', 'Inferno'],
  moss: ['Moss', 'Grove'],
  theorem: ['Theorem', 'Paradox'],
  shadow: ['Shadow', 'Eclipse']
};
const DEFAULT_NAME = 'Bud'; // also means "not renamed by the user"

function freshState() {
  return { name: DEFAULT_NAME, xp: 0, food: {}, form: 'egg', mega: false };
}

class Engine {
  constructor(saved, { now = Date.now, random = Math.random, hour = () => new Date().getHours(), config = CONFIG } = {}) {
    this.config = config;
    this.now = now;
    this.random = random;
    this.hour = hour;
    this.muted = false;
    this.speechId = 0;
    this.cueId = 0;
    this.errors = 0;
    this.dirtySince = null; // when uncommitted changes first showed up
    this.lastNag = -Infinity;
    this.load({ ...freshState(), ...saved });
  }

  load(state) {
    this.state = state;
    this.lastTyped = this.now();
    this.lastTalk = -Infinity;
    this.lastNight = -Infinity;
    this.asleep = false;
    this.fails = { test: 0, build: 0 }; // failed runs in a row
    this.flash = null; // temporary mood: { mood, until }
    this.speech = null; // { id, text }
    this.cue = null; // { id, kind }, a sound effect
  }

  reset() {
    this.load(freshState());
  }

  get level() {
    return Math.floor(Math.sqrt(this.state.xp / this.config.levelXp)) + 1;
  }

  // Total XP needed to reach a level
  xpFor(level) {
    return this.config.levelXp * (level - 1) ** 2;
  }

  get evolved() {
    return this.state.form !== 'egg' && this.state.form !== 'baby';
  }

  get formName() {
    const { form, mega } = this.state;
    return NAMES[form] ? NAMES[form][mega ? 1 : 0] : DEFAULT_NAME;
  }

  // Which block of src/lines.js this form speaks from
  get ownLines() {
    const blocks = [this.formName.toLowerCase(), this.state.form];
    return blocks.find((name) => LINES[name] && LINES[name].length) || 'idle';
  }

  get renamed() {
    return this.state.name !== DEFAULT_NAME;
  }

  // An empty name goes back to following the form
  rename(name) {
    this.state.name = name.trim().slice(0, 20) || DEFAULT_NAME;
  }

  get mood() {
    if (this.flash && this.now() < this.flash.until) return this.flash.mood;
    if (this.asleep) return 'sleepy';
    if (this.errors >= PANIC_ERRORS) return 'panic';
    return 'calm';
  }

  say(kind, important = false) {
    const t = this.now();
    if (this.muted && kind !== 'pet') return false;
    if (!important && t - this.lastTalk < TALK_COOLDOWN) return false;
    let list = LINES[this.state.form === 'egg' ? 'egg' : kind];
    if (kind === 'mega') list = LINES.mega[this.formName.toLowerCase()] || [];
    const own = this.evolved && (LINES.reactions[this.state.form] || {})[kind];
    if (own && own.length && this.random() < OWN_LINES) list = own;
    if (!list.length) return false;
    let text = list[Math.floor(this.random() * list.length)];
    if (this.speech && text === this.speech.text) text = list[(list.indexOf(text) + 1) % list.length];
    this.speech = { id: ++this.speechId, text };
    this.lastTalk = t;
    return true;
  }

  sound(kind) {
    this.cue = { id: ++this.cueId, kind };
  }

  feel(mood, ms) {
    this.flash = { mood, until: this.now() + ms };
  }

  // inserted: characters added, removedLines: net lines removed, replaced: characters overwritten
  typed(languageId, inserted, removedLines, replaced = 0) {
    const t = this.now();
    this.lastTyped = t;
    if (this.asleep) {
      this.asleep = false;
      this.say('wake', true);
    }

    // Only real growth earns the bulk part, so reformatting a file is not a feast
    const bulk = Math.max(0, inserted - replaced - FULL_XP);
    const gained = Math.min(MAX_XP_PER_CHANGE, Math.min(inserted, FULL_XP) + Math.floor(bulk * BULK_RATE));
    if (gained > 0) {
      const family = familyOf(languageId);
      const before = this.level;
      this.state.xp += gained;
      this.state.food[family] = (this.state.food[family] || 0) + gained;
      this.digest();
      if (this.level > before) this.sound('level'); // growing replaces this with its own sound
      this.grow();
    }

    if (removedLines >= MOURN_LINES) {
      this.feel('sad', 12000);
      this.say('mourn', true);
    } else if (this.hour() < 5 && t - this.lastNight > NIGHT_COOLDOWN) {
      this.lastNight = t;
      this.say('night');
    }
  }

  digest() {
    const { food } = this.state;
    const total = Object.values(food).reduce((a, b) => a + b, 0);
    if (total <= FOOD_LIMIT) return;
    for (const family of Object.keys(food)) food[family] /= 2;
  }

  // Moves on to the next stage once the level is high enough
  grow() {
    const { state: s, config } = this;
    if (s.form === 'egg' && this.level >= config.hatch) {
      s.form = 'baby';
      this.feel('happy', 8000);
      this.sound('hatch');
      this.say('hatch', true);
    } else if (s.form === 'baby' && this.level >= config.evolve) {
      s.form = this.favorite;
      this.feel('happy', 10000);
      this.sound('evolve');
      this.say('evolve', true);
    } else {
      this.adapt();
    }
    // The second evolution stays, even if the language changes later
    if (this.evolved && !s.mega && this.level >= config.evolveAgain) {
      s.mega = true;
      this.feel('happy', 12000);
      this.sound('mega');
      this.say('mega', true);
    }
  }

  get favorite() {
    return Object.entries(this.state.food).sort((a, b) => b[1] - a[1])[0][0];
  }

  // Follows the project when it moves to another language
  adapt() {
    const { state: s, favorite } = this;
    if (!this.evolved || favorite === s.form) return;
    if (s.food[favorite] < (s.food[s.form] || 0) * SWITCH_RATIO) return;
    s.form = favorite;
    this.feel('happy', 10000);
    this.sound('evolve');
    this.say('change', true);
  }

  errorsChanged(count) {
    const before = this.errors;
    this.errors = count;
    if (before < PANIC_ERRORS && count >= PANIC_ERRORS) {
      this.sound('panic');
      this.say('panic');
    } else if (before > 0 && count === 0) {
      this.feel('happy', 6000);
      this.say('fixed');
    }
  }

  committed() {
    this.dirtySince = null;
    this.feel('happy', 8000);
    this.sound('commit');
    this.say('commit', true);
  }

  // A test or build run ended. kind: 'test' or 'build'
  finished(kind, passed) {
    this.asleep = false;
    this.lastTyped = this.now();
    this.feel(passed ? 'happy' : 'panic', 6000);
    this.sound(passed ? 'pass' : 'fail');
    const before = this.fails[kind];
    this.fails[kind] = passed ? 0 : before + 1;
    let line = kind + (passed ? 'Pass' : 'Fail');
    if (passed && before >= STREAK) line = 'relief';
    if (!passed && this.fails[kind] % STREAK === 0) line = 'streak'; // on the 3rd, 6th, 9th...
    this.say(line, true);
  }

  // dirty: is there anything uncommitted in the repo?
  gitChanged(dirty) {
    if (!dirty) this.dirtySince = null;
    else if (this.dirtySince === null) this.dirtySince = this.now();
  }

  petted() {
    this.asleep = false;
    this.lastTyped = this.now();
    this.feel('happy', 4000);
    this.sound('pet');
    this.say('pet', true);
  }

  // Called at regular intervals: falling asleep and grumbling
  tick() {
    const t = this.now();
    if (!this.asleep && t - this.lastTyped > SLEEP_AFTER) {
      this.asleep = true;
      this.sound('sleep');
      this.say('sleep');
      return;
    }
    if (this.asleep || t - this.lastTyped >= MINUTE) return; // only talk to someone who is typing

    if (this.dirtySince !== null && t - this.dirtySince > NAG_AFTER && t - this.lastNag > NAG_AFTER) {
      if (this.say('nag')) this.lastNag = t;
    } else if (t - this.lastTalk > IDLE_TALK_EVERY) {
      const special = this.evolved && this.random() < OWN_LINES;
      this.say(special ? this.ownLines : 'idle');
    }
  }

  view() {
    const { xp, form, mega } = this.state;
    const name = this.renamed ? this.state.name : this.formName;
    const from = this.xpFor(this.level);
    const to = this.xpFor(this.level + 1);
    return {
      name, xp, form, mega,
      formName: this.formName,
      level: this.level,
      cracks: this.level < this.config.crack ? 0 : this.level < this.config.hatch - 1 ? 1 : 2,
      mood: this.mood,
      errors: this.errors,
      progress: Math.min(1, (xp - from) / (to - from)),
      speech: this.now() - this.lastTalk < SPEECH_TIME ? this.speech : null,
      cue: this.cue
    };
  }
}

module.exports = { Engine, familyOf };