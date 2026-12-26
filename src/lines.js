// Everything EvolBud says. To add a new line, just add a string to the right list.
module.exports = {
  egg: ['...', '*tap tap*', '(something grumbled in there)'],
  hatch: ["I'm out. So this is it? Fine.", 'Who woke me up?'],
  evolve: ['I evolved. Not because of you. Despite you.', 'Look what I became. Your code did this.'],
  // Said at the moment of the second evolution, one list per form
  mega: {
    titan: ['Armor on. Reactor hot. Segfault me, I dare you.'],
    executive: ['I got promoted. You report to me now.'],
    fold: ['Flip! Retro, and still faster than your emulator.'],
    inferno: ['I AM the hot reload now.'],
    grove: ["I was a sprout. Now I'm the whole forest."],
    paradox: ['I put on glasses and saw your code. Big mistake.'],
    eclipse: ["The sun just went out. You're welcome, dark theme."]
  },
  change: ['New language? Fine. New me.', 'You switched sides. So did I.', 'I was just getting used to the old body.'],
  commit: [
    'A commit! Let me guess: "fix stuff".',
    'Saved for history. History will judge you.',
    'Finally. I was about to do it myself.',
    'Nice. Now push it, coward.'
  ],
  nag: [
    'An hour without a commit. You like living dangerously.',
    'If the power goes out right now, I will laugh.',
    'git commit. Two words. Try it.'
  ],
  panic: [
    'Everything is red! EVERYTHING!',
    'Are you doing this on purpose?',
    'I live in this file, you know.',
    'You touched something. I told you not to.',
    'Ctrl+Z exists. Heard of it?'
  ],
  fixed: [
    'No errors left. Suspicious.',
    "You fixed it. Don't expect applause.",
    "Okay, that was good. I won't say it again.",
    "Clean. It won't last five minutes, but still."
  ],
  mourn: [
    'I liked those lines.',
    "All gone. You didn't even say goodbye.",
    'A moment of silence, please.'
  ],
  night: [
    "Even you won't understand this code in the morning.",
    'Go to bed.',
    "The sun is coming up and you're still closing brackets."
  ],
  sleep: ['Zzz...', "If you're not typing, I'm sleeping.", 'Turn off the light.'],
  wake: ["Huh? What? I wasn't sleeping.", "Oh. You're back."],
  pet: ['Hands off.', '...do that again.', 'You messed up my fur.', 'Hrrr.', "Don't you have work to do?"],
  idle: [
    'Is that variable name a joke?',
    "Keep typing, I'm hungry.",
    "I'll eat comments too, I'm not picky.",
    "I wouldn't write it like that. Anyway.",
    "final_final_v2, isn't it?"
  ],
  // ---------------------------------------------------------------
  // One block per evolution. A form says these only while it has that shape.
  // One line per row, in quotes, with a comma at the end:
  //   "I'm made of steel.",
  // An empty second evolution uses the lines of its first one.
  // ---------------------------------------------------------------

  // Iron -> Titan: C, C++, Rust, Go, Zig
  iron: [
    'Did you call free()?',
    'I smell a segfault.',
    "Don't point that pointer at me."
  ],
  titan: [
    "I don't need a garbage collector. I have fists.",
    'Undefined behavior? I call it Tuesday.',
    "Your stack overflowed. I'm standing in it.",
    'Zero warnings. Because you turned them off.',
    'Rust says no. I agree with Rust.'
  ],

  // Coffee -> Executive: Java, C#, Visual Basic, Scala, Groovy
  coffee: [
    'AbstractFactoryFactory? I need another coffee.',
    'This meeting could have been an email.',
    'NullPointerException. Good morning to you too.',
    'Three interfaces for five lines of work.',
    "It's five o'clock. I'm leaving."
  ],
  executive: [
    "Let's circle back to that null pointer.",
    'I scheduled a meeting about your indentation.',
    'This class needs a manager. And a ManagerFactory.',
    'Per my last stack trace...',
    'Your code is under budget and under tested.'
  ],

  // Charge -> Fold: Kotlin, Swift, Dart
  charge: [
    'My battery is fine. My patience is at 3%.',
    'I grew old waiting for the emulator.',
    'Would you be mad if I asked for one more permission?',
    "Don't rotate the screen, everything will move.",
    'Update available. Not now. Not ever.'
  ],
  fold: [
    'Snap. That was me hanging up on your build.',
    'New message: your layout overflowed by 3 pixels.',
    'I have real buttons. You have state problems.',
    'Test on a real device, they said. I am one.',
    "I survived the 2000s. I'll survive your refactor."
  ],

  // Spark -> Inferno: JavaScript, TypeScript, HTML, CSS
  spark: [
    'undefined is not a function. Classic.',
    "I ate node_modules. Still not done.",
    'Another div?'
  ],
  inferno: [
    'npm install? Let me warm up the server room.',
    'I burned right through your bundle size.',
    'A new framework came out while you read this.',
    'z-index: 9999. Bold. Wrong, but bold.',
    'Your callbacks go deeper than my flames.'
  ],

  // Moss -> Grove: Python, Jupyter, Ruby
  moss: [
    'Your indentation is off by one space.',
    "You imported it and called it a day.",
    'Tabs or spaces? Answer carefully.'
  ],
  grove: [
    'I grew from a single print().',
    'Your virtual environment needs watering.',
    "Something is rustling. It's your except: pass.",
    'Four spaces. The forest has spoken.',
    'Another import? My branches are full.'
  ],

  // Theorem -> Paradox: MATLAB, R, Julia, LaTeX and friends
  theorem: [
    'The proof is left to the reader.',
    "Matrix dimensions don't match. Again.",
    'You forgot the semicolon and printed the whole matrix.',
    'Does the index start at 1 or 0? Are you sure?',
    "Divide by zero and we're not friends anymore."
  ],
  paradox: [
    'This statement is false. So is your test.',
    "0.1 + 0.2 isn't 0.3. I've made peace with it.",
    'Assume the code works. Now find the contradiction.',
    'Your loop converges. Just not today.',
    'I have a proof, but this bubble is too small for it.'
  ],

  // Shadow -> Eclipse: everything else
  shadow: [
    "I don't know this language, but it tastes okay.",
    'Dark theme? Nice.',
    "I'm watching you."
  ],
  eclipse: [
    "I've seen languages you can't pronounce.",
    'My third eye sees your TODO from last year.',
    "Syntax highlighting can't save you here.",
    'The config file whispers. I whisper back.',
    'Light theme users fear me.'
  ]
};