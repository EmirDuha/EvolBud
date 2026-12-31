const test = require('node:test');
const assert = require('node:assert');
const { Engine, familyOf } = require('../src/engine');

// Fixed numbers, so changing src/config.js never breaks these tests
const config = { crack: 2, hatch: 5, evolve: 15, evolveAgain: 30, levelXp: 20 };
const xpFor = (level) => 20 * (level - 1) ** 2;
const HATCH_XP = xpFor(5);
const EVOLVE_XP = xpFor(15);
const MEGA_XP = xpFor(30);

function setup(saved, hour = 14) {
  const clock = { t: 1e9 };
  const engine = new Engine(saved, { now: () => clock.t, random: () => 0, hour: () => hour, config });
  return { clock, engine };
}

const feed = (engine, lang, xp) => { for (let i = 0; i < xp; i++) engine.typed(lang, 1, 0); };

test('the egg hatches, then evolves by the language it ate most', () => {
  const { engine } = setup();
  feed(engine, 'c', HATCH_XP - 1);
  assert.equal(engine.state.form, 'egg');
  feed(engine, 'c', 1);
  assert.equal(engine.state.form, 'baby');
  feed(engine, 'python', EVOLVE_XP - HATCH_XP);
  assert.equal(engine.state.form, 'moss');
});

test('form changes only when a new language leads by 25%', () => {
  const { engine } = setup({ xp: 2000, form: 'iron', food: { iron: 2000 } });
  feed(engine, 'python', 2499);
  assert.equal(engine.state.form, 'iron');
  feed(engine, 'python', 1);
  assert.equal(engine.state.form, 'moss');
  feed(engine, 'c', 600);
  assert.equal(engine.state.form, 'moss');
});

test('old food fades, so a huge old project can still switch', () => {
  const { engine } = setup({ xp: 1400, form: 'baby' });
  feed(engine, 'javascript', 50000);
  assert.equal(engine.state.form, 'spark');
  feed(engine, 'python', 8000);
  assert.equal(engine.state.form, 'moss');
});

test('cheers on commit, nags after an hour of uncommitted work', () => {
  const { engine, clock } = setup({ form: 'baby' });
  engine.gitChanged(true);
  clock.t += 61 * 60 * 1000;
  engine.typed('c', 1, 0);
  engine.tick();
  const nag = engine.speech.text;
  assert.ok(require('../src/lines').nag.includes(nag));
  engine.committed();
  assert.equal(engine.mood, 'happy');
  assert.equal(engine.dirtySince, null);
});

test('big changes earn less per character, up to 200 XP', () => {
  const gain = (inserted, replaced) => {
    const { engine } = setup();
    engine.typed('c', inserted, 0, replaced);
    return engine.state.xp;
  };
  assert.equal(gain(1), 1);
  assert.equal(gain(10), 10);
  assert.equal(gain(110), 20);
  assert.equal(gain(13000), 200);
  assert.equal(gain(13000, 13000), 10); // reformatted, nothing new
});

test('panics on errors, cheers up when they are gone', () => {
  const { engine, clock } = setup({ form: 'baby' });
  engine.errorsChanged(5);
  assert.equal(engine.mood, 'panic');
  engine.errorsChanged(0);
  assert.equal(engine.mood, 'happy');
  clock.t += 7000;
  assert.equal(engine.mood, 'calm');
});

test('gets sad when many lines are deleted', () => {
  const { engine } = setup({ form: 'baby' });
  engine.typed('c', 0, 50);
  assert.equal(engine.mood, 'sad');
});

test('sleeps when idle, wakes up on typing', () => {
  const { engine, clock } = setup({ form: 'baby' });
  clock.t += 6 * 60 * 1000;
  engine.tick();
  assert.equal(engine.mood, 'sleepy');
  engine.typed('c', 1, 0);
  assert.equal(engine.mood, 'calm');
});

test('complains at night, stays silent in quiet mode', () => {
  const night = setup({ form: 'baby' }, 3).engine;
  night.typed('c', 1, 0);
  assert.ok(night.speech);
  const quiet = setup({ form: 'baby' }, 3).engine;
  quiet.muted = true;
  quiet.typed('c', 1, 0);
  assert.equal(quiet.speech, null);
});

test('reset turns it back into an egg', () => {
  const { engine } = setup({ xp: 2000, form: 'iron', food: { iron: 2000 } });
  engine.reset();
  assert.deepEqual(engine.state, { name: 'Bud', xp: 0, food: {}, form: 'egg', mega: false });
  feed(engine, 'c', 1);
  assert.deepEqual(engine.state.food, { iron: 1 });
});

test('math languages evolve into theorem', () => {
  const { engine } = setup();
  feed(engine, 'matlab', EVOLVE_XP);
  assert.equal(engine.state.form, 'theorem');
});

test('enterprise and mobile languages go to separate forms', () => {
  for (const id of ['java', 'csharp']) assert.equal(familyOf(id), 'coffee');
  for (const id of ['kotlin', 'swift', 'dart']) assert.equal(familyOf(id), 'charge');
  const { engine } = setup();
  feed(engine, 'dart', EVOLVE_XP);
  assert.equal(engine.state.form, 'charge');
});

test('important moments make a sound, and ids survive a reset', () => {
  const { engine } = setup();
  feed(engine, 'c', HATCH_XP);
  assert.equal(engine.view().cue.kind, 'hatch');
  engine.committed();
  assert.equal(engine.view().cue.kind, 'commit');
  const { id } = engine.view().cue;
  engine.reset();
  assert.equal(engine.view().cue, null);
  engine.petted();
  assert.ok(engine.view().cue.id > id);
});

test('second evolution comes at level 30 and survives a language change', () => {
  const { engine } = setup();
  feed(engine, 'c', MEGA_XP - 1);
  assert.equal(engine.view().mega, false);
  feed(engine, 'c', 1);
  assert.equal(engine.view().mega, true);
  assert.equal(engine.view().cue.kind, 'mega');
  feed(engine, 'python', 9000);
  assert.deepEqual([engine.state.form, engine.state.mega], ['moss', true]);
});

test('saves from before the second evolution still work', () => {
  const { engine } = setup({ xp: MEGA_XP + 50, form: 'iron', food: { iron: 5000 } });
  assert.equal(engine.view().mega, false);
  feed(engine, 'c', 1);
  assert.equal(engine.view().mega, true);
});

test('stages follow the levels in the config', () => {
  for (const custom of [config, { crack: 3, hatch: 4, evolve: 7, evolveAgain: 12, levelXp: 5 }]) {
    const engine = new Engine(undefined, { config: custom });
    const seen = {};
    while (!engine.state.mega) {
      engine.typed('python', 1, 0);
      const { form, mega, cracks, level } = engine.view();
      const stage = mega ? 'evolveAgain' : form === 'moss' ? 'evolve' : form === 'baby' ? 'hatch' : cracks ? 'crack' : 'start';
      seen[stage] = seen[stage] || level;
    }
    const { levelXp, ...levels } = custom;
    assert.deepEqual(seen, { start: 1, ...levels });
  }
});

test('leveling up makes one sound', () => {
  const { engine } = setup();
  feed(engine, 'c', xpFor(3));
  assert.equal(engine.level, 3);
  const { id, kind } = engine.view().cue;
  assert.equal(kind, 'level');
  feed(engine, 'c', 10);
  assert.equal(engine.view().cue.id, id);
});

test('name follows the form until the user picks one', () => {
  const { engine } = setup();
  assert.equal(engine.view().name, 'Bud');
  feed(engine, 'python', EVOLVE_XP);
  assert.equal(engine.view().name, 'Moss');
  feed(engine, 'python', MEGA_XP - EVOLVE_XP);
  assert.equal(engine.view().name, 'Grove');
  engine.rename('  Groot ');
  assert.equal(engine.view().name, 'Groot');
  assert.equal(engine.view().formName, 'Grove');
  engine.rename('');
  assert.equal(engine.view().name, 'Grove');
});

test('EvolDex uses the same names as the engine', () => {
  const pet = require('fs').readFileSync(require.resolve('../media/pet.js'), 'utf8');
  for (const form of ['iron', 'coffee', 'charge', 'spark', 'moss', 'theorem', 'shadow']) {
    const names = [false, true].map((mega) => new Engine({ form, mega }).view().name);
    assert.ok(pet.includes(`${form}: ['${names.join("', '")}'`), form);
  }
});

test('each second evolution has its own line for the big moment', () => {
  const lines = require('../src/lines');
  const foods = { titan: 'c', executive: 'java', fold: 'dart', inferno: 'javascript', grove: 'python', paradox: 'matlab', eclipse: 'sql' };
  for (const [name, language] of Object.entries(foods)) {
    const { engine } = setup();
    feed(engine, language, MEGA_XP);
    assert.equal(engine.formName.toLowerCase(), name);
    assert.ok(lines.mega[name].includes(engine.speech.text), name);
    assert.ok(lines[name].length > 0, name);
  }
});

test('every evolution has a block, and an empty one falls back', () => {
  const lines = require('../src/lines');
  const { engine } = setup({ form: 'iron', mega: true });
  const original = lines.titan;
  lines.titan = [];
  assert.equal(engine.ownLines, 'iron');
  lines.titan = ['I am steel.'];
  assert.equal(engine.ownLines, 'titan');
  lines.titan = original;
  for (const form of ['iron', 'coffee', 'charge', 'spark', 'moss', 'theorem', 'shadow']) {
    for (const mega of [false, true]) {
      const { engine: e } = setup({ form, mega });
      assert.ok(Array.isArray(lines[e.formName.toLowerCase()]), e.formName);
    }
  }
});

test('evolved forms react in their own voice, Bud and the egg do not', () => {
  const lines = require('../src/lines');
  const react = {
    commit: (e) => e.committed(),
    panic: (e) => e.errorsChanged(5),
    fixed: (e) => { e.errors = 1; e.errorsChanged(0); },
    pet: (e) => e.petted(),
    testPass: (e) => e.finished('test', true),
    testFail: (e) => e.finished('test', false),
    buildPass: (e) => e.finished('build', true),
    buildFail: (e) => e.finished('build', false),
    streak: (e) => { for (let i = 0; i < 3; i++) e.finished('test', false); },
    relief: (e) => { for (let i = 0; i < 4; i++) e.finished('test', i === 3); },
    mourn: (e) => e.typed('c', 0, 50),
    night: (e) => { e.hour = () => 3; e.typed('c', 0, 0); },
    wake: (e) => { e.asleep = true; e.typed('c', 0, 0); },
    nag: (e, clock) => { e.gitChanged(true); clock.t += 61 * 60 * 1000; e.typed('c', 0, 0); e.tick(); },
    sleep: (e, clock) => { clock.t += 6 * 60 * 1000; e.tick(); }
  };
  const said = (saved, kind, random = 0) => {
    const { engine, clock } = setup(saved);
    engine.random = () => random;
    react[kind](engine, clock);
    return engine.speech.text;
  };
  for (const kind of Object.keys(react)) {
    for (const form of ['iron', 'coffee', 'charge', 'spark', 'moss', 'theorem', 'shadow']) {
      for (const mega of [false, true]) {
        assert.ok(lines.reactions[form][kind].includes(said({ form, mega }, kind)), `${form} ${kind}`);
        assert.ok(lines[kind].includes(said({ form, mega }, kind, 0.9)), 'shared lines still come up');
      }
    }
    assert.ok(lines[kind].includes(said({ form: 'baby' }, kind)));
    assert.ok(lines.egg.includes(said({ form: 'egg' }, kind)));
  }
});

test('test and build results change the mood and wake it up', () => {
  const { engine, clock } = setup({ form: 'baby' });
  clock.t += 6 * 60 * 1000;
  engine.tick();
  engine.finished('test', false);
  assert.deepEqual([engine.mood, engine.view().cue.kind], ['panic', 'fail']);
  engine.finished('test', true);
  assert.deepEqual([engine.mood, engine.view().cue.kind], ['happy', 'pass']);
  clock.t += 7000;
  assert.equal(engine.mood, 'calm');
});

test('counts failed runs in a row, tests and builds apart', () => {
  const lines = require('../src/lines');
  const { engine } = setup({ form: 'baby' });
  const run = (kind, passed) => {
    engine.finished(kind, passed);
    return Object.keys(lines).find((key) => Array.isArray(lines[key]) && lines[key].includes(engine.speech.text));
  };
  const fails = (n) => Array.from({ length: n }, () => run('test', false));
  assert.deepEqual(fails(2), ['testFail', 'testFail']);
  assert.equal(run('build', true), 'buildPass'); // does not touch the test streak
  assert.deepEqual(fails(4), ['streak', 'testFail', 'testFail', 'streak']);
  assert.equal(run('test', true), 'relief');
  assert.equal(run('test', true), 'testPass');
  fails(2);
  assert.equal(run('test', true), 'testPass');
});

test('a form that switches language speaks as the new form', () => {
  const lines = require('../src/lines');
  const { engine } = setup({ xp: 5000, form: 'iron', food: { iron: 1 } });
  feed(engine, 'python', 2);
  assert.equal(engine.state.form, 'moss');
  assert.ok(lines.reactions.moss.change.includes(engine.speech.text));
});

test('every sound the engine asks for exists', () => {
  const read = (file) => require('fs').readFileSync(require.resolve(file), 'utf8');
  const cues = read('../media/sound.js').split('const CUES = {')[1];
  for (const [, call] of read('../src/engine.js').matchAll(/this\.sound\((.+)\);/g)) {
    for (const [, kind] of call.matchAll(/'(\w+)'/g)) assert.match(cues, new RegExp(`^    ${kind}: `, 'm'), kind);
  }
});

test('every line fits the speech bubble', () => {
  const check = (value) => {
    if (typeof value === 'string') assert.ok(value.length <= 60, value);
    else Object.values(value).forEach(check);
  };
  check(require('../src/lines'));
});

test('unknown languages go to shadow', () => {
  assert.equal(familyOf('brainfuck'), 'shadow');
});

test('an old line is not shown again when the panel reopens', () => {
  const { engine, clock } = setup();
  engine.petted();
  clock.t += 6000;
  assert.ok(engine.view().speech);
  clock.t += 1000;
  assert.equal(engine.view().speech, null);
});
