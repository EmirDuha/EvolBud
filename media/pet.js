// EvolBud's drawing code. No image files: every frame is drawn on a 24x24 pixel canvas.
(() => {
  const vscode = acquireVsCodeApi();
  const $ = (id) => document.getElementById(id);
  let ctx = $('canvas').getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  // [body, outline, highlight, accent]
  const COLORS = {
    egg: ['#e9dcc0', '#8a7657', '#fff8e6', '#b98f5e'],
    baby: ['#a78bda', '#4d3a78', '#cdb9f2', '#f2b6c6'],
    iron: ['#8fa3b5', '#33434f', '#c6d5e0', '#f08a3c'],
    spark: ['#f5c542', '#7a4a10', '#ffe694', '#f0562f'],
    moss: ['#7cb868', '#2c5030', '#b2dd9c', '#f28fb0'],
    theorem: ['#e58a7b', '#6b2b35', '#f9c3b6', '#f7e3a1'],
    coffee: ['#b98a63', '#5a3a26', '#e3c19d', '#d94f4f'],
    charge: ['#6fc3d8', '#2f5468', '#c9eef7', '#ff5d5d'],
    shadow: ['#8087c4', '#454a80', '#b3b9ea', '#7ce0d3']
  };

  const DEX = {
    iron: ['Iron', 'C, C++, Rust, Go, Zig'],
    coffee: ['Coffee', 'Java, C#, Visual Basic, Scala, Groovy'],
    charge: ['Charge', 'Kotlin, Swift, Dart'],
    spark: ['Spark', 'JavaScript, TypeScript, HTML, CSS'],
    moss: ['Moss', 'Python, Jupyter, Ruby'],
    theorem: ['Theorem', 'MATLAB, R, Julia, LaTeX and friends'],
    shadow: ['Shadow', 'everything else']
  };

  let pet = null;
  let frame = 0;
  let spokenId = 0;
  let heard = null; // ids of the last sounds, null until the first message
  let hideTimer;

  const px = (color, points) => {
    ctx.fillStyle = color;
    for (const [x, y, w = 1, h = 1] of points) ctx.fillRect(x, y, w, h);
  };

  function blob(cy, rx, ry, [body, dark, light]) {
    const inside = (x, y) => ((x + 0.5 - 12) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 0.97;
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 24; x++) {
        if (!inside(x, y)) continue;
        const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
        px(edge ? dark : body, [[x, y]]);
      }
    }
    const top = Math.round(cy - ry * 0.55);
    px(light, [[8, top, 2, 1], [7, top + 1, 2, 1]]);
  }

  function extras(form, y, c) {
    const [body, dark, , accent] = c;
    if (form === 'baby') px(dark, [[11, y - 2, 1, 2], [12, y - 3, 1, 2]]);
    if (form === 'iron') {
      px(dark, [[11, y - 4, 2, 4], [2, y + 6, 2, 4], [20, y + 6, 2, 4]]);
      px(accent, [[10, y - 6, 4, 2]]);
    }
    if (form === 'spark') {
      const up = frame % 2;
      px(accent, [[8, y - 2, 8, 3], [9, y - 4 - up, 2, 3], [12, y - 6 + up, 2, 5], [15, y - 3 - up, 1, 2]]);
      px(body, [[10, y - 1, 4, 2]]);
    }
    if (form === 'moss') {
      px(dark, [[11, y - 3, 2, 3], [7, y - 4, 4, 2], [13, y - 5, 4, 2]]);
      px(accent, [[11, y - 6, 2, 2]]);
    }
    if (form === 'theorem') {
      // Graduation cap with a tassel, and a pi above it
      px(dark, [[8, y - 1, 8, 2], [5, y - 3, 14, 2]]);
      px(accent, [[18, y - 2, 1, 4 + (frame >> 1) % 2]]);
      px(accent, [[9, y - 7, 6, 1], [10, y - 6, 1, 2], [13, y - 6, 1, 2]]);
    }
    if (form === 'coffee') px(dark, [[7, y, 9, 2], [6, y + 1, 3, 2]]);
    if (form === 'shadow') {
      px(dark, [[5, y - 3, 2, 5], [6, y, 3, 2], [17, y - 3, 2, 5], [15, y, 3, 2]]);
      px(accent, [[5, y - 4], [18, y - 4]]);
    }
  }

  // Coffee's collar, tie and mug sit in front of the body
  function shirt([, , light]) {
    px('#f4f1ea', [[8, 19, 3, 1], [9, 20, 2, 1], [13, 19, 3, 1], [13, 20, 2, 1]]);
    px('#2f6f9f', [[11, 20, 2, 4]]);
    px('#f4f1ea', [[18, 16, 4, 4], [22, 17, 1, 2]]);
    px('#5a3a26', [[19, 16, 2, 1]]);
    const up = (frame >> 1) % 2;
    px(light, [[19, 13 - up, 1, 2], [21, 12 + up, 1, 2]]);
  }

  // Charge's body is a phone, not a blob
  function phone(top, mood, [body, dark, , accent]) {
    px(dark, [[6, top, 12, 22 - top], [5, top + 1, 14, 20 - top]]);
    px(mood === 'sleepy' ? '#16252e' : body, [[6, top + 1, 12, 20 - top]]);
    px(dark, [[7, top + 2, 6, 3], [13, top + 3], [10, 20, 4, 1]]);
    px(mood === 'sleepy' ? '#16252e' : body, [[8, top + 3, 4, 1]]);
    // Battery is green and mostly full when awake, red and low when asleep
    if (mood === 'sleepy') px(accent, [[8, top + 3]]);
    else px('#4be06a', [[8, top + 3, 3, 1]]);
    px(accent, [[17, top - 2, 4, 4]]);
    px('#ffffff', [[18, top - 1, 2, 2]]);
  }

  function face(mood, y, c) {
    const [body, dark, , accent] = c;
    const blink = mood === 'calm' && frame % 12 === 0;
    if (mood === 'happy') {
      px(dark, [[7, y + 1], [8, y], [9, y + 1], [14, y + 1], [15, y], [16, y + 1]]);
      px(dark, [[10, y + 3], [11, y + 4, 2, 1], [13, y + 3]]);
      px(accent, [[6, y + 3, 2, 1], [16, y + 3, 2, 1]]);
    } else if (mood === 'panic') {
      px('#ffffff', [[7, y - 1, 3, 3], [14, y - 1, 3, 3]]);
      px(dark, [[8, y], [15, y], [10, y + 4, 4, 2]]);
      px('#7cc8f5', [[19, y - 3 + (frame % 3), 1, 2]]);
    } else if (mood === 'sleepy') {
      px(dark, [[7, y + 1, 3, 1], [14, y + 1, 3, 1], [11, y + 4, 2, 1]]);
      const z = frame % 4;
      px(body, [[20, 6 - z, 3, 1], [21, 7 - z], [20, 8 - z, 3, 1]]);
    } else if (mood === 'sad') {
      px(dark, [[8, y, 2, 2], [14, y, 2, 2], [11, y + 4, 2, 1], [10, y + 5], [13, y + 5]]);
      px(pet.form === 'charge' ? '#ffffff' : '#7cc8f5', [[8, y + 2 + (frame % 3), 1, 2]]);
    } else {
      // It frowns even when calm
      px(dark, [[7, y - 2], [8, y - 1, 2, 1], [16, y - 2], [14, y - 1, 2, 1]]);
      px(dark, blink ? [[8, y + 1, 2, 1], [14, y + 1, 2, 1]] : [[8, y, 2, 2], [14, y, 2, 2]]);
      px(dark, [[10, y + 4, 4, 1]]);
    }
  }

  function draw() {
    if (!pet) return;
    const c = COLORS[pet.form];
    ctx.clearRect(0, 0, 24, 24);
    ctx.save();
    if (pet.form === 'egg') {
      // Wobbles as it gets close to hatching
      if (pet.progress > 0.5) ctx.translate([0, 1, 0, -1][frame % 4], 0);
      blob(14.5, 6.5, 8, c);
      px(c[3], [[9, 12, 2, 2], [14, 15, 2, 2], [10, 18, 2, 1], [13, 9, 1, 1]]);
      if (pet.progress > 0.5) px(c[1], [[11, 7], [12, 8], [11, 9], [12, 10]]);
      if (pet.progress > 0.8) px(c[1], [[13, 11], [14, 12], [10, 10], [9, 11]]);
    } else {
      const speed = { panic: 1, happy: 2, calm: 4, sad: 6, sleepy: 6 }[pet.mood];
      const bob = Math.floor(frame / speed) % 2;
      if (pet.mood === 'panic') ctx.translate(frame % 2, 0);
      if (pet.form === 'charge') {
        const top = 5 + bob;
        phone(top, pet.mood, c);
        px(c[1], [[8, 22, 3, 1], [13, 22, 3, 1]]);
        // The screen is dark when asleep, so the face uses a light color
        face(pet.mood, top + 8, pet.mood === 'sleepy' ? [c[0], c[0], c[2], c[3]] : c);
        ctx.restore();
        return;
      }
      const small = pet.form === 'baby';
      const rx = small ? 7 : 8.5;
      const ry = (small ? 6 : 7.5) - bob * 0.5;
      const cy = 22 - ry;
      extras(pet.form, Math.round(cy - ry), c);
      blob(cy, rx, ry, c);
      px(c[1], [[8, 22, 3, 1], [13, 22, 3, 1]]);
      if (pet.form === 'coffee') shirt(c);
      face(pet.mood, Math.round(cy) - (small || pet.form === 'coffee' ? 2 : 1), c);
    }
    ctx.restore();
  }

  // Draws a form once on a small EvolDex canvas; unknown ones become silhouettes
  function portrait(target, form, found) {
    const keep = [ctx, pet, frame];
    [ctx, pet, frame] = [target, { form, mood: 'calm' }, 1];
    draw();
    if (!found) {
      ctx.globalCompositeOperation = 'source-in';
      px('#80808066', [[0, 0, 24, 24]]);
      ctx.globalCompositeOperation = 'source-over';
    }
    [ctx, pet, frame] = keep;
  }

  let dexShown = '';
  function fillDex(found) {
    const total = Object.keys(DEX).length;
    $('dexOpen').textContent = `EvolDex ${found.length}/${total}`;
    if (dexShown === found.join()) return;
    dexShown = found.join();
    $('grid').replaceChildren(...Object.entries(DEX).map(([form, [name, eats]]) => {
      const known = found.includes(form);
      const card = document.createElement('div');
      const canvas = document.createElement('canvas');
      const label = document.createElement('span');
      canvas.width = canvas.height = 24;
      portrait(canvas.getContext('2d'), form, known);
      label.textContent = known ? name : '???';
      card.title = known ? `Eats ${eats}` : 'Not found yet';
      card.append(canvas, label);
      return card;
    }));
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

  window.addEventListener('message', ({ data }) => {
    pet = data;
    $('name').textContent = pet.name;
    $('level').textContent = pet.form === 'egg' ? 'egg' : `level ${pet.level}`;
    $('fill').style.width = `${pet.progress * 100}%`;
    if (pet.speech && pet.speech.id !== spokenId) {
      spokenId = pet.speech.id;
      $('speech').textContent = pet.speech.text;
      $('speech').classList.add('on');
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => $('speech').classList.remove('on'), 7000);
    }
    listen(pet);
    fillDex(pet.dex);
    if (pet.openDex) showDex(true);
    draw();
  });

  // Biggest whole-pixel size that fits, leaving room for a three-line speech bubble
  function resize() {
    const free = Math.min(innerWidth - 24, innerHeight - 150);
    const size = Math.max(2, Math.min(10, Math.floor(free / 24))) * 24;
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
    draw();
  }, 220);
  vscode.postMessage('ready');
})();