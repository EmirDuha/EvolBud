// The EvolBud view: shows what the extension sends and runs the animation loop.
(() => {
  const vscode = acquireVsCodeApi();
  const $ = (id) => document.getElementById(id);
  const canvas = $('canvas');
  const ctx = canvas.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // First evolution, second evolution, food
  const DEX = {
    iron: ['Iron', 'Titan', 'C, C++, Rust, Go, Zig'],
    coffee: ['Coffee', 'Executive', 'Java, C#, Visual Basic, Scala, Groovy'],
    charge: ['Charge', 'Fold', 'Kotlin, Swift, Dart'],
    spark: ['Spark', 'Inferno', 'JavaScript, TypeScript, HTML, CSS'],
    moss: ['Moss', 'Grove', 'Python, Jupyter, Ruby'],
    theorem: ['Theorem', 'Paradox', 'MATLAB, R, Julia, LaTeX and friends'],
    shadow: ['Shadow', 'Eclipse', 'everything else']
  };

  let pet = null;
  let frame = 0;
  let spokenId = 0;
  let heard = null; // ids of the last sounds, null until the first message
  let hideTimer;

  // Every few seconds of calm, Bud does something small on its own
  let idle = null; // { kind, step }
  let nextIdle = 20;
  function fidget() {
    if (!pet || pet.mood !== 'calm') {
      idle = null;
      nextIdle = frame + 15;
    } else if (idle) {
      idle.step++;
      if (idle.step >= EvolArt.IDLES[idle.kind]) {
        idle = null;
        nextIdle = frame + 18 + Math.floor(Math.random() * 25); // 4 to 9 seconds
      }
    } else if (frame >= nextIdle) {
      const kinds = pet.form === 'egg' ? ['own'] : ['look', 'yawn', 'hop', 'own', 'own'];
      idle = { kind: kinds[Math.floor(Math.random() * kinds.length)], step: 0 };
    }
  }

  let grid = 24; // pixels per side of the current form
  function fit() {
    grid = EvolArt.size(pet);
    canvas.classList.toggle('mega', grid === 32);
    resize();
  }

  function draw() {
    if (!pet || scene) return;
    if (canvas.width !== EvolArt.size(pet)) {
      canvas.width = canvas.height = EvolArt.size(pet);
      fit();
    }
    EvolArt.draw(ctx, pet, frame, idle);
  }

  // The evolution scene. Sound and speech wait until the new form is revealed.
  const SCENE_MS = 2900;
  let scene = null; // { from, start, revealed }
  function evolve(from) {
    scene = { from, start: performance.now(), revealed: false };
    idle = null;
    canvas.width = canvas.height = 96;
    if (pet.sound) EvolSound.play({ cue: 'rise', volume: pet.volume });
    requestAnimationFrame(step);
  }

  function step(now) {
    const t = Math.min(1, Math.max(0, (now - scene.start) / SCENE_MS));
    if (t >= EvolArt.REVEAL && !scene.revealed) {
      scene.revealed = true;
      fit();
      react();
    }
    if (t === 1 || pet.form === 'egg') {
      scene = null;
      draw();
      return;
    }
    // A white glow would vanish on a light theme, so use the new form's own color there
    const light = document.body.classList.contains('vscode-light');
    EvolArt.evolve(ctx, scene.from, pet, t, light ? EvolArt.COLORS[pet.form][0] : '#ffffff');
    requestAnimationFrame(step);
  }

  let dexShown = '';
  function fillDex(found) {
    const total = Object.keys(DEX).length * 2;
    $('dexOpen').textContent = `EvolDex ${found.length}/${total}`;
    if (dexShown === found.join()) return;
    dexShown = found.join();
    $('grid').replaceChildren(...Object.entries(DEX).flatMap(([form, [first, second, eats]]) =>
      [[first, form], [second, `${form}+`]].map(([name, id]) => {
        const known = found.includes(id);
        const card = document.createElement('div');
        const label = document.createElement('span');
        label.textContent = known ? name : '???';
        card.title = known ? `Eats ${eats}` : 'Not found yet';
        card.append(EvolArt.portrait(form, id !== form, known), label);
        return card;
      })));
  }

  function showDex(on) {
    $('dex').hidden = !on;
    document.querySelector('main').hidden = on;
    $(on ? 'dexClose' : 'dexOpen').focus();
  }

  function listen({ speech, cue, sound, volume, form }) {
    const now = { speech: speech ? speech.id : 0, cue: cue ? cue.id : 0, sound };
    const before = heard;
    heard = now;
    $('sound').setAttribute('aria-pressed', sound);
    $('sound').title = sound ? 'Sound on' : 'Sound off';
    if (!sound || !before) return; // don't replay old sounds when the view reopens
    if (!before.sound) {
      EvolSound.play({ cue: 'on', volume });
      return;
    }
    const newCue = now.cue !== before.cue && cue;
    const newSpeech = now.speech !== before.speech && speech;
    if (!newCue && !newSpeech) return;
    EvolSound.play({ cue: newCue && cue.kind, text: newSpeech && speech.text, form, volume });
  }

  // Everything that has to wait for the reveal when an evolution is playing
  function react() {
    $('name').textContent = pet.name;
    $('name').title = pet.formName;
    if (pet.speech && pet.speech.id !== spokenId) {
      spokenId = pet.speech.id;
      $('speech').textContent = pet.speech.text;
      $('speech').classList.add('on');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => $('speech').classList.remove('on'), 7000);
    }
    listen(pet);
  }

  // A touched egg wobbles by one of its own pixels. This never moves the layout.
  function wobble() {
    const p = canvas.clientWidth / grid;
    const frames = [0, -p, p, -p, p, 0].map((x) => ({ transform: `translateX(${x}px)`, easing: 'step-end' }));
    canvas.animate(frames, 450);
  }

  window.addEventListener('message', ({ data }) => {
    const before = pet;
    pet = data;
    const petted = before && pet.cue && pet.cue.kind === 'pet' && (!before.cue || before.cue.id !== pet.cue.id);
    if (petted && pet.form === 'egg' && !still.matches) wobble();
    const changed = before && pet.form !== 'egg' && (before.form !== pet.form || before.mega !== pet.mega);
    $('level').textContent = `level ${pet.level}`;
    $('fill').style.width = `${pet.progress * 100}%`;
    if (changed && !scene && !still.matches) evolve({ form: before.form, mega: before.mega });
    if (!scene || scene.revealed) react();
    fillDex(pet.dex);
    if (pet.openDex) showDex(true);
    draw();
  });

  // Biggest whole-pixel size that fits, leaving room for a three-line speech bubble
  function resize() {
    const free = Math.min(innerWidth - 24, innerHeight - 150);
    const size = Math.max(48, Math.min(256, Math.floor(free / grid) * grid));
    document.documentElement.style.setProperty('--size', `${size}px`);
  }
  window.addEventListener('resize', resize);
  resize();

  $('pet').addEventListener('click', () => vscode.postMessage('pet'));
  $('sound').addEventListener('click', () => vscode.postMessage('sound'));
  // Any click unlocks audio, but only bother when sound is on or being turned on
  document.addEventListener('click', (e) => {
    if ((pet && pet.sound) || $('sound').contains(e.target)) EvolSound.unlock();
  });
  $('dexOpen').addEventListener('click', () => showDex(true));
  $('dexClose').addEventListener('click', () => showDex(false));
  setInterval(() => {
    if (still.matches) return;
    frame++;
    fidget();
    draw();
  }, 220);
  vscode.postMessage('ready');
})();