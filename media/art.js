// EvolBud's pixel art. No image files: everything is drawn with small rectangles.
// Forms are drawn in a 24x24 space. Second evolutions use the same coordinates
// but get a 32x32 canvas, with 4 extra pixels on each side and 8 on top.
window.EvolArt = (() => {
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
  const WHITE = '#f4f1ea';
  const GOLD = '#f2c14e';
  const GREEN = '#4be06a';
  const NIGHT = '#16252e';

  // Little things Bud does when nothing is going on, with their length in frames.
  // "own" is a move that only that form has.
  const IDLES = { look: 10, yawn: 8, hop: 8, own: 12 };

  let ctx;
  let frame;
  let own; // step of the form's own idle move, or -1

  const px = (color, points) => {
    ctx.fillStyle = color;
    for (const [x, y, w = 1, h = 1] of points) ctx.fillRect(x, y, w, h);
  };
  const slow = (steps) => (frame >> 1) % steps;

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

  function steam(color, x, y) {
    const up = slow(2);
    px(color, [[x, y - up, 1, 2], [x + 2, y - 1 + up, 1, 2]]);
  }

  // Things behind the body. y is the top of the body.
  const BACK = {
    baby(y, [, dark, , accent]) {
      const lean = own >= 0 ? [-1, -1, 1, 1][own % 4] : 0;
      px(dark, [[11, y - 2, 1, 2], [12 + lean, y - 3, 1, 2]]);
      if (own > 5) px(accent, [[11 + lean, y - 5, 3, 2]]); // its sprout blooms for a moment
    },
    iron(y, [, dark, , accent]) {
      px(dark, [[11, y - 4, 2, 4], [2, y + 6, 2, 4], [20, y + 6, 2, 4]]);
      px(own >= 0 && own % 2 ? '#ffe9a8' : accent, [[10, y - 6, 4, 2]]);
      if (own >= 0 && own % 4 < 2) px(accent, [[7, y - 6, 1, 2], [16, y - 6, 1, 2]]); // sending a signal
    },
    spark(y, [body, , , accent]) {
      const up = frame % 2;
      px(accent, [[8, y - 2, 8, 3], [9, y - 4 - up, 2, 3], [12, y - 6 + up, 2, 5], [15, y - 3 - up, 1, 2]]);
      px(body, [[10, y - 1, 4, 2]]);
      if (own >= 0) {
        px(accent, [[7, y - 3, 1, 3], [16, y - 4, 1, 4], [5, y + 1 - own % 4, 1, 1], [18, y - own % 5, 1, 1]]);
        px(body, [[3, y + 4 - own % 6], [20, y + 3 - own % 7]]);
      }
    },
    moss(y, [, dark, , accent]) {
      px(dark, [[11, y - 3, 2, 3], [7, y - 4, 4, 2], [13, y - 5, 4, 2]]);
      px(accent, [[11, y - 6, 2, 2]]);
    },
    theorem(y, [, dark, , accent]) {
      // Graduation cap with a tassel, and a pi above it
      px(dark, [[8, y - 1, 8, 2], [5, y - 3, 14, 2]]);
      px(accent, [[18, y - 2, 1, 4 + slow(2)]]);
      if (own >= 0 && own < 8) px(accent, [[10, y - 7, 3, 1], [12, y - 6], [11, y - 5]]); // hmm?
      else if (own >= 8) px(accent, [[11, y - 7, 2, 2], [11, y - 4, 2, 1]]); // aha!
      else px(accent, [[9, y - 7, 6, 1], [10, y - 6, 1, 2], [13, y - 6, 1, 2]]);
    },
    coffee(y, [, dark]) {
      px(dark, [[7, y, 9, 2], [6, y + 1, 3, 2]]);
    },
    shadow(y, [, dark, , accent]) {
      px(dark, [[5, y - 3, 2, 5], [6, y, 3, 2], [17, y - 3, 2, 5], [15, y, 3, 2]]);
      px(accent, [[5, y - 4], [18, y - 4]]);
    }
  };

  // Things in front of the body
  const FRONT = {
    moss(y, c) {
      butterfly(y, c);
    },
    coffee(y, [, dark, light]) {
      px(WHITE, [[8, 19, 3, 1], [9, 20, 2, 1], [13, 19, 3, 1], [13, 20, 2, 1]]);
      px('#2f6f9f', [[11, 20, 2, 4]]);
      const [mx, my] = own >= 2 && own < 9 ? [13, 15] : [18, 16]; // takes a sip
      px(WHITE, [[mx, my, 4, 4], [mx + 4, my + 1, 1, 2]]);
      px(dark, [[mx + 1, my, 2, 1]]);
      steam(light, mx + 1, my - 3);
    }
  };

  // Moss's own move, for both of its evolutions
  function butterfly(y, [, , , accent]) {
    if (own < 0) return;
    const x = own * 2 - 1;
    const fly = y + 3 + [0, -1, -2, -1][own % 4];
    px(accent, own % 2 ? [[x, fly, 1, 2], [x + 2, fly, 1, 2]] : [[x, fly - 1, 1, 3], [x + 2, fly - 1, 1, 3]]);
    px('#ffffff', [[x + 1, fly, 1, 2]]);
  }

  const MEGA_BACK = {
    // Titan: horned helmet, shoulder armor and heavy fists
    iron(y, [body, dark, light, accent]) {
      const glow = own >= 0 && own % 2 ? '#ffe9a8' : accent;
      px(dark, [[5, y - 5, 2, 8], [17, y - 5, 2, 8], [8, y - 2, 8, 3], [11, y - 6, 2, 5]]);
      px(glow, [[4, y - 7, 4, 2], [16, y - 7, 4, 2], [11, y - 7, 2, 2]]);
      px(dark, [[-4, y + 5, 7, 5], [21, y + 5, 7, 5], [-3, y + 10, 4, 6], [23, y + 10, 4, 6]]);
      px(body, [[-3, y + 6, 5, 3], [22, y + 6, 5, 3], [-2, y + 12, 2, 3], [24, y + 12, 2, 3]]);
      px(light, [[-3, y + 6, 2, 1], [22, y + 6, 2, 1]]);
      px(accent, [[-3, y + 8, 5, 1], [22, y + 8, 5, 1]]);
    },
    // Executive: slick hair, and a briefcase with a gold lock
    coffee(y, [, dark]) {
      px(dark, [[6, y - 1, 12, 3], [4, y + 1, 5, 3], [15, y - 2, 4, 2]]);
    },
    // Inferno: a full mane of fire
    spark(y, [body, , light, accent]) {
      const flame = (color, heights, base) => heights.forEach((h, i) => {
        const x = i * 2 - 3;
        const top = base - h - (frame + i) % 2 - (own >= 0 ? (own + i) % 3 : 0);
        const low = Math.min(20, y + 15 - Math.abs(x - 11) / 2 | 0);
        px(color, [[x, Math.max(-8, top), 2, low - Math.max(-8, top)]]);
      });
      flame(accent, [-9, -4, 0, 3, 1, 6, 9, 11, 7, 9, 4, 1, 3, -4, -9], y);
      flame('#f58f32', [-13, -8, -4, -1, -2, 2, 5, 7, 4, 5, 0, -2, -1, -8, -13], y);
      px(light, [[10, y - 2, 4, 3], [11, y - 4, 2, 2]]);
      if (own >= 0) px(body, [[-3, y + 5 - own % 9], [25, y + 3 - own % 8], [2, y - own % 6], [21, y - 1 - own % 6]]);
    },
    // Grove: a whole treetop with blossoms
    moss(y, [body, dark, light, accent]) {
      px(dark, [[3, y - 7, 18, 3], [0, y - 5, 24, 5], [-2, y - 2, 6, 5], [20, y - 2, 6, 5], [7, y - 9, 9, 2]]);
      px('#4a7d44', [[4, y - 6, 15, 2], [1, y - 4, 21, 2], [-1, y - 1, 4, 2], [21, y - 1, 4, 2]]);
      px(body, [[6, y - 6, 4, 1], [13, y - 5, 5, 1], [2, y - 3, 3, 1]]);
      px(accent, [[4, y - 5, 2, 2], [11, y - 7, 2, 2], [18, y - 4, 2, 2], [-1, y, 2, 2], [23, y, 2, 2]]);
      px(light, [[8, y - 3], [15, y - 3], [21, y - 5]]);
      const fall = slow(12);
      px(accent, [[24 - (fall >> 2), y + 4 + fall]]); // a falling petal
    },
    // Paradox: gold-trimmed cap, with symbols in orbit
    theorem(y, [, dark, , accent]) {
      px(dark, [[7, y - 2, 10, 4], [2, y - 5, 20, 3]]);
      px(GOLD, [[2, y - 3, 20, 1], [11, y - 6, 2, 1], [21, y - 3, 1, 5 + slow(2)], [20, y + 2 + slow(2), 3, 2]]);
      const spin = own >= 0 ? frame : frame >> 2;
      const spots = [[-3, 2], [-3, 10], [25, 12], [25, 6]];
      const symbols = [
        [[1, 0, 1, 3], [0, 1, 3, 1]],
        [[0, 0, 3, 1], [0, 2, 3, 1]],
        [[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]],
        [[0, 1, 3, 1]]
      ];
      symbols.forEach((shape, i) => {
        const [sx, sy] = spots[(i + spin) % 4];
        px(accent, shape.map(([x, dy, w, h]) => [sx + x, y + sy + dy, w, h]));
      });
    },
    // Eclipse: curved horns, wings and a third eye
    shadow(y, [body, dark, , accent]) {
      const flap = own >= 0 ? own % 2 * 2 : slow(4) === 0 ? 1 : 0;
      px(dark, [[-4, y + 2 - flap, 3, 7], [-1, y + 4 - flap, 3, 8], [2, y + 6, 2, 7]]);
      px(dark, [[25, y + 2 - flap, 3, 7], [22, y + 4 - flap, 3, 8], [20, y + 6, 2, 7]]);
      px(body, [[-3, y + 4 - flap, 1, 4], [0, y + 6 - flap, 1, 4], [26, y + 4 - flap, 1, 4], [23, y + 6 - flap, 1, 4]]);
      px(dark, [[5, y - 1, 4, 4], [3, y - 5, 3, 6], [5, y - 7, 2, 3], [15, y - 1, 4, 4], [18, y - 5, 3, 6], [17, y - 7, 2, 3]]);
      px(accent, [[6, y - 8, 2, 2], [16, y - 8, 2, 2]]);
    }
  };

  const MEGA_FRONT = {
    iron(y, [, dark, , accent]) {
      px(dark, [[10, 19, 4, 2], [5, y + 6], [18, y + 6]]);
      px(slow(4) ? accent : '#ffe9a8', [[11, 19, 2, 2]]); // reactor
    },
    coffee(y, [, dark, light]) {
      px('#2b3244', [[5, 18, 14, 2], [6, 20, 12, 1], [8, 21, 8, 1]]);
      px(WHITE, [[9, 18, 6, 1], [10, 19, 4, 1]]);
      px(GOLD, [[11, 18, 2, 4]]);
      px('#6e4328', [[-4, 15, 7, 6]]);
      px(dark, [[-2, 13, 3, 1], [-3, 14, 1, 1], [1, 14, 1, 1], [-4, 17, 7, 1]]);
      px(GOLD, [[-1, 17, 1, 2]]);
      const [mx, my] = own >= 2 && own < 9 ? [14, 14] : [21, 14];
      px(WHITE, [[mx, my, 5, 6], [mx + 5, my + 1, 1, 3]]);
      px(dark, [[mx + 1, my, 3, 1]]);
      px(GOLD, [[mx, my + 3, 5, 1]]);
      steam(light, mx + 1, my - 3);
    },
    moss: butterfly,
    shadow(y, [, , , accent]) {
      px(accent, slow(8) ? [[11, y + 3, 2, 2]] : [[11, y + 4, 2, 1]]);
    }
  };

  // Battery is green and mostly full when awake, red and low when asleep
  function battery(x, y, asleep, screen, [, dark, , accent]) {
    px(dark, [[x, y, 6, 3], [x + 6, y + 1]]);
    px(screen, [[x + 1, y + 1, 4, 1]]);
    px(asleep ? accent : GREEN, [[x + 1, y + 1, asleep ? 1 : 3, 1]]);
  }

  // Charge's body is a phone, not a blob. A new notification makes the bubble jump.
  function phone(top, asleep, c) {
    const [body, dark, , accent] = c;
    const screen = asleep ? NIGHT : body;
    const ping = own >= 0 ? own % 2 : 0;
    px(dark, [[6, top, 12, 22 - top], [5, top + 1, 14, 20 - top]]);
    px(screen, [[6, top + 1, 12, 20 - top]]);
    px(dark, [[10, 20, 4, 1]]);
    battery(7, top + 2, asleep, screen, c);
    px(accent, [[17, top - 2 - ping, 4, 4]]);
    px('#ffffff', [[18, top - 1 - ping, 2, 2]]);
  }

  // Fold: a flip phone with the face on its lid and a keypad below
  function flipPhone(bob, asleep, c) {
    const [body, dark, light, accent] = c;
    const screen = asleep ? NIGHT : body;
    const top = bob - 5;
    // Keypad half
    px(dark, [[3, 12, 18, 10], [2, 13, 20, 8]]);
    px('#4a93a8', [[3, 13, 18, 8]]);
    for (let i = 0; i < 9; i++) {
      const color = i === 0 ? GREEN : i === 2 ? accent : light;
      const pressed = own >= 0 && own % 9 === i; // types a message
      px(asleep ? dark : pressed ? '#ffffff' : color, [[5 + i % 3 * 5, 14 + (i / 3 | 0) * 2 + (pressed ? 1 : 0), 4, 1]]);
    }
    px(dark, [[11, 20, 2, 1]]);
    // Hinge
    px(dark, [[4, 10, 16, 2]]);
    px(light, [[5, 11, 2, 1], [17, 11, 2, 1]]);
    // Lid
    px(dark, [[4, top, 16, 15], [3, top + 1, 18, 13]]);
    px(screen, [[4, top + 1, 16, 13]]);
    battery(5, top + 2, asleep, screen, c);
    px(asleep ? dark : light, [[15, top + 4], [16, top + 3, 1, 2], [17, top + 2, 1, 3]]); // signal
    px(accent, [[19, top - 2, 4, 4]]);
    px('#ffffff', [[20, top - 1, 2, 2]]);
    if (asleep) return;
    // A message and a like float around it
    const up = slow(4) < 2 ? 0 : 1;
    px(WHITE, [[-4, 1 - up, 6, 4], [-1, 5 - up, 2, 1]]);
    px(dark, [[-3, 2 - up, 4, 1], [-3, 3 - up, 2, 1]]);
    px(accent, [[22, 6 + up, 2, 2], [25, 6 + up, 2, 2], [22, 7 + up, 5, 1], [23, 8 + up, 3, 1], [24, 9 + up]]);
  }

  // Paradox's glasses: the lenses go behind the eyes, the frame in front
  function lenses(y) {
    px('#fbe3dc', [[7, y, 4, 2], [13, y, 4, 2]]);
  }
  function glasses(y) {
    px(GOLD, [[7, y - 1, 4, 1], [7, y + 2, 4, 1], [13, y - 1, 4, 1], [13, y + 2, 4, 1]]);
    px(GOLD, [[6, y, 1, 2], [11, y, 2, 1], [17, y, 1, 2], [3, y, 3, 1], [18, y, 3, 1]]);
    px(GOLD, [[11, y + 1], [12, y + 1]]);
  }

  function face(form, mood, y, c, idle) {
    const [body, dark, , accent] = c;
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
    } else if (mood === 'sad') {
      px(dark, [[8, y, 2, 2], [14, y, 2, 2], [11, y + 4, 2, 1], [10, y + 5], [13, y + 5]]);
      px(form === 'charge' ? '#ffffff' : '#7cc8f5', [[8, y + 2 + (frame % 3), 1, 2]]);
    } else if (idle && idle.kind === 'yawn' && idle.step > 0) {
      const wide = idle.step > 1 && idle.step < 7;
      px(dark, [[7, y, 3, 1], [14, y, 3, 1]]);
      px(dark, wide ? [[10, y + 3, 4, 3]] : [[11, y + 4, 2, 1]]);
      if (wide) px(accent, [[11, y + 5, 2, 1]]);
    } else {
      // It frowns even when calm
      const blink = frame % 12 === 0;
      const look = idle && idle.kind === 'look' ? [0, -1, -1, -1, -1, 0, 1, 1, 1, 1][idle.step] : 0;
      px(dark, [[7, y - 2], [8, y - 1, 2, 1], [16, y - 2], [14, y - 1, 2, 1]]);
      px(dark, blink ? [[8, y + 1, 2, 1], [14, y + 1, 2, 1]] : [[8 + look, y, 2, 2], [14 + look, y, 2, 2]]);
      px(dark, [[10, y + 4, 4, 1]]);
    }
  }

  function snore(color, x, y) {
    const z = frame % 4;
    px(color, [[x, y - z, 3, 1], [x + 1, y + 1 - z], [x, y + 2 - z, 3, 1]]);
  }

  function egg(progress, c) {
    // Wobbles as it gets close to hatching, and sometimes just because
    if (progress > 0.5 || own >= 0) ctx.translate([0, 1, 0, -1][frame % 4], 0);
    blob(14.5, 6.5, 8, c);
    px(c[3], [[9, 12, 2, 2], [14, 15, 2, 2], [10, 18, 2, 1], [13, 9, 1, 1]]);
    if (progress > 0.5) px(c[1], [[11, 7], [12, 8], [11, 9], [12, 10]]);
    if (progress > 0.8) px(c[1], [[13, 11], [14, 12], [10, 10], [9, 11]]);
  }

  function creature({ form, mega, mood }, c, idle) {
    const [body, dark, light, accent] = c;
    const asleep = mood === 'sleepy';
    const speed = { panic: 1, happy: 2, calm: 4, sad: 6, sleepy: 6 }[mood];
    const bob = Math.floor(frame / speed) % 2;
    if (mood === 'panic') ctx.translate(frame % 2, 0);
    if (idle && idle.kind === 'hop') {
      const high = mega || form === 'baby' ? 2 : 1;
      ctx.translate(0, -Math.min(high, [0, 1, 2, 1, 0, 1, 2, 1][idle.step]));
    }
    px(dark, [[8, 22, 3, 1], [13, 22, 3, 1]]);

    if (form === 'charge') {
      if (mega) flipPhone(bob, asleep, c);
      else phone(5 + bob, asleep, c);
      // The screen is dark when asleep, so the face uses a light color
      face(form, mood, mega ? bob + 3 : bob + 13, asleep ? [body, body, light, accent] : c, idle);
    } else {
      const small = form === 'baby';
      const rx = small ? 7 : mega ? 10 : 8.5;
      const ry = (small ? 6 : mega ? 8.5 : 7.5) - bob * 0.5;
      const cy = 22 - ry;
      const top = Math.round(cy - ry);
      const back = (mega ? MEGA_BACK : BACK)[form];
      const front = (mega ? MEGA_FRONT : FRONT)[form];
      // Shadow's own move: it fades until only the eyes are left
      const fade = form === 'shadow' && own >= 0 ? Math.max(0.25, Math.abs(own - 6) / 6) : 1;
      ctx.globalAlpha = fade;
      back(top, c);
      blob(cy, rx, ry, c);
      if (front && form !== 'moss') front(top, c);
      ctx.globalAlpha = 1;
      const lift = small || form === 'coffee' ? 2 : 1;
      const eyes = Math.round(cy) - lift - (mega && (form === 'coffee' || form === 'iron') ? 1 : 0);
      const reads = mega && form === 'theorem';
      if (reads) lenses(eyes);
      face(form, mood, eyes, fade < 0.6 ? [accent, accent, light, accent] : c, idle);
      if (reads) glasses(eyes);
      if (own >= 2 && own < 9 && form === 'coffee') front(top, c); // the mug covers the mouth
      if (form === 'moss') front(top, c);
    }
    if (asleep) snore(mega ? light : body, mega ? 25 : 20, mega ? -3 : 6);
  }

  // pet: { form, mega, mood, progress }, idle: { kind, step } or null
  function draw(target, pet, atFrame, idle = null) {
    ctx = target;
    frame = atFrame;
    own = idle && idle.kind === 'own' && pet.mood === 'calm' ? idle.step : -1;
    const c = COLORS[pet.form];
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.save();
    if (pet.mega) ctx.translate(4, 8);
    if (pet.form === 'egg') egg(pet.progress, c);
    else creature(pet, c, pet.mood === 'calm' ? idle : null);
    ctx.restore();
  }

  const size = (pet) => (pet.mega ? 32 : 24);

  // Draws a form on its own canvas for the EvolDex; unknown ones become silhouettes
  function portrait(form, mega, known) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size({ mega });
    draw(canvas.getContext('2d'), { form, mega, mood: 'calm' }, 1);
    if (!known) {
      ctx.globalCompositeOperation = 'source-in';
      px('#80808066', [[0, 0, 32, 32]]);
    }
    return canvas;
  }

  // A form on its own small canvas, tinted towards the glow color
  function stamp(look, glow, amount) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size(look);
    draw(canvas.getContext('2d'), { ...look, mood: 'calm', progress: 1 }, 1);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = amount;
    px(glow, [[0, 0, 32, 32]]);
    return canvas;
  }

  // The evolution scene. t goes from 0 to 1. It uses a 96x96 canvas, because both
  // the 24 and 32 pixel forms scale up to it cleanly.
  const REVEAL = 0.7;
  function evolve(target, from, to, t, glow) {
    const center = 52;
    const sparks = (count, radius, color, dot) => {
      const points = Array.from({ length: count }, (_, i) => {
        const angle = i / count * Math.PI * 2 + (i % 2) * 0.2;
        const r = radius * (i % 2 ? 1 : 0.75);
        return [48 + Math.cos(angle) * r - dot / 2, center + Math.sin(angle) * r - dot / 2].map((v) => Math.round(v / 4) * 4);
      });
      target.fillStyle = color;
      for (const [x, y] of points) target.fillRect(x, y, dot, dot);
    };

    target.clearRect(0, 0, 96, 96);
    target.imageSmoothingEnabled = false;
    let picture;
    if (t < 0.25) {
      // It starts to glow
      picture = stamp(from, glow, t / 0.25);
    } else if (t < REVEAL) {
      // Old and new shapes swap faster and faster while light gathers
      const u = (t - 0.25) / (REVEAL - 0.25);
      sparks(12, 60 * (1 - (u * 3) % 1), GOLD, 4);
      picture = stamp(Math.floor(u * u * 13) % 2 ? to : from, glow, 1);
    } else {
      // Burst, and the new form fades in
      const v = (t - REVEAL) / (1 - REVEAL);
      if (v < 0.8) {
        sparks(16, 12 + v * 60, GOLD, v < 0.4 ? 8 : 4);
        sparks(10, 4 + v * 50, COLORS[to.form][3], 4);
      }
      picture = stamp(to, glow, Math.max(0, 1 - v * 1.6));
    }
    target.drawImage(picture, 0, 0, 96, 96);
  }

  return { draw, size, portrait, evolve, IDLES, REVEAL, COLORS };
})();