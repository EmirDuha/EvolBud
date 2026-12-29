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
  // Results of tests and builds in the terminal
  testPass: [
    'All green. Did you delete the hard ones?',
    'They pass. I am as surprised as you are.',
    'Fine. The tests like you. I still have doubts.'
  ],
  testFail: [
    'The tests have spoken. They hate it.',
    'Red. Run it again, maybe it changes its mind.',
    'Failed. The test is right. You are not.'
  ],
  buildPass: [
    'It builds. Now find out if it works.',
    'Built. Took you long enough.',
    'No explosions. I am almost disappointed.'
  ],
  buildFail: [
    'It did not build. I did not blink.',
    'Broken. Scroll up. No, further up.',
    'The build fell over. I saw who pushed it.'
  ],
  // The third, sixth, ninth... failed run in a row
  streak: [
    'Again. I am starting to enjoy this.',
    'Have you tried being better at this?',
    'Same button, same result. Fascinating.'
  ],
  // A run passes after at least three failures
  relief: [
    'Finally. I had stopped believing.',
    'It passed? Check if it ran at all.',
    'That took a while. I counted.'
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
    "final_final_v2, isn't it?",
    "That TODO is older than me.",
    'You named it "temp". It will outlive us both.',
    'Copy, paste, regret.',
    "It works? Don't touch it. Don't even look at it.",
    "I read your comments. They're lying.",
    'You typed that with confidence. Interesting.',
    "Bold of you to call that function 'simple'."
  ],
  // ---------------------------------------------------------------
  // How each family reacts, in its own kind of grumpy. Both of its evolutions use these.
  // The shared lists above still come up now and then. The egg and Bud only use those.
  // ---------------------------------------------------------------
  reactions: {
    // A drill sergeant of few words
    iron: {
      commit: ['Commit accepted. Dismissed.', 'Clean work, soldier. Now do fifty more.'],
      panic: ['Code red! Man the debugger!', 'We are taking errors! Hold the line!'],
      fixed: ['Area secured. Zero errors.', 'Threat eliminated. You took your time.'],
      pet: [
        'Hands off the armor.',
        'Affection is not in the manual. Continue.',
        'You missed a spot. Left shoulder.',
        'I felt nothing. Do it again to confirm.',
        'At ease. That means you, not me.',
        'One pat. Regulation limit is two.'
      ],
      testPass: ['All tests standing. At ease.', 'Tests passed. I expected nothing less.'],
      testFail: ['Tests failed. Drop and give me twenty.', 'Man down! Test down! Fix it, soldier!'],
      buildPass: ['Build complete. Ready for deployment.', 'Solid steel. It holds.'],
      buildFail: ['Build failed. Back to boot camp.', 'The structure collapsed. Rebuild it.'],
      streak: ['Again? Even the enemy feels sorry for you.', 'Same hill, same defeat. New plan, soldier.'],
      relief: ['Victory! We lost many attempts today.', 'Objective taken. At last. Medals for no one.'],
      mourn: ['Heavy losses. They served well.', 'Fifty lines down. I knew them all.'],
      night: ['Night watch again? Report to bed.', 'A tired soldier writes tired pointers.'],
      wake: ['I was not asleep. I was on guard.', 'Back at your post. You are late.'],
      nag: ['Unsaved ground is lost ground. Commit!', 'One hour without a commit. Unacceptable.'],
      change: ['New armor. Same attitude.', 'Reassigned to heavy metal. Good.'],
      sleep: ['Powering down. Guard the repo.', 'Lights out. That is an order.']
    },
    // A tired office worker, then the boss
    coffee: {
      commit: ["Noted. I'll put it in the quarterly report.", 'Great. Now fill in the form about the commit.'],
      panic: ["This is going in your performance review.", 'Who approved these errors? Not me.'],
      fixed: ['Issue closed. No bonus, though.', "Resolved. Let's never speak of it again."],
      pet: [
        'HR will hear about this.',
        'Is this a team building exercise?',
        'Please book a slot in my calendar first.',
        'I am not paid enough for this.',
        'Fine. But this counts as my lunch break.',
        "Let's take this petting offline."
      ],
      testPass: ['Tests are green. Update the slide deck.', 'All passed. Do not let the client get used to it.'],
      testFail: ['Tests failed. This could have been an email.', "Let's call the red ones known issues."],
      buildPass: ['Build finished. So is my shift.', 'It builds. Forward it to someone important.'],
      buildFail: ['Build failed. Expect a meeting about this.', 'I need a coffee and a new build.'],
      streak: ["Let's put this failure on the agenda. Again.", 'At this point it is a recurring meeting.'],
      relief: ['It passed. Cancel the crisis meeting.', 'Finally. I had already blamed another team.'],
      mourn: ["So we're downsizing.", 'Fifty lines laid off. No severance.'],
      night: ['I am not paid overtime for this.', 'Nobody approved these hours.'],
      wake: ['Sorry, I was on mute.', 'I was resting my eyes. Between meetings.'],
      nag: ['Friendly reminder: commit your work.', 'As per my last nag: commit.'],
      change: ['I was transferred to a new department.', 'New role. Same salary.'],
      sleep: ["I'm out of office. Email me. I won't read it.", 'Coffee break. A long one.']
    },
    // Needs attention, takes everything personally
    charge: {
      commit: ["A commit? And you didn't notify me first?", 'You committed. We could have taken a selfie.'],
      panic: ['47 new notifications and they are ALL errors!', "Red dots everywhere! I can't look away!"],
      fixed: ['All clear. Now will you look at ME?', 'Zero errors. Zero messages for me, too.'],
      pet: [
        'Finally. I waited all day for a tap.',
        'Fingerprints. On my screen. Tap again.',
        'Was that a tap or a swipe? Be clear with me.',
        'Do you tap other phones like this?',
        'Rate this petting: one star. Would pet again.',
        'You only touch me when your build is running.'
      ],
      testPass: ['All green! Share it! Tag me!', 'Passed! Did you see? Did you see my face?'],
      testFail: ['Failed. And you did it right in front of me.', 'Tests are red. Are we in a fight?'],
      buildPass: ['Build done! You can look at me again.', 'Finished! I counted every second without you.'],
      buildFail: ['Build failed. Was it something I said?', 'You left me waiting for THIS?'],
      streak: ['Failed again. I am blocking your number.', 'Is it me? Tell me it is not me.'],
      relief: ['It passed! We should celebrate! Together!', 'Finally! I almost stopped talking to you!'],
      mourn: ['You deleted them. Would you delete me too?', 'Fifty lines, gone. No goodbye message.'],
      night: ['Up late? So you DO have time for me.', 'Turn on night mode. For me. I mean, for you.'],
      wake: ['You are back! I mean... whatever.', 'Oh, NOW you remember me.'],
      nag: ['No backup for an hour. I feel unsafe.', 'You commit to nothing. I noticed.'],
      change: ['New phone, who is this?', 'I got an upgrade. Do you like it? Say yes.'],
      sleep: ['No taps in five minutes. I see how it is.', '1% battery. Not that you would care.']
    },
    // Hyperactive and out of patience
    spark: {
      commit: ['YES! Ship it! Ship it NOW!', 'Committed! Next! Next! What is next?'],
      panic: ['FIRE! And for once it is not me!', 'Everything broke! Quick, reinstall everything!'],
      fixed: ['Fixed! Quick, break something else!', 'No errors! I was getting bored anyway!'],
      pet: [
        'Careful! Hot! Okay, again! Again!',
        "Faster! You call that petting?",
        'Ha! That tickles! Stop! Why did you stop?!',
        'Your hand is smoking. Worth it!',
        'Again! Again! Again! Okay, bored.',
        'Pet me or type! Pick one! Pick both!'
      ],
      testPass: ['GREEN! ALL GREEN! Run them again!', 'Passed! Deploy it! It is Friday somewhere!'],
      testFail: ['Red! Red! Change something! Anything!', 'Failed! Again! Faster this time!'],
      buildPass: ['Built! Finally! I aged a whole second!', 'It builds! Quick, add a dependency!'],
      buildFail: ['Boom! There goes the build!', 'Build burned down! Not me this time! I think!'],
      streak: ['Nope! Nope! Nope! Try the opposite!', 'Still broken! I am losing sparks over here!'],
      relief: ['YES! FINALLY! I was about to explode!', 'It passed! Nobody move! Nobody touch it!'],
      mourn: ['Whoosh! Gone! That was fast!', 'You burned fifty lines without me?!'],
      night: ['Sleep is for compiled languages!', 'It is late! Who cares! One more feature!'],
      wake: ['WHAT! Where! I am up! I am up!', 'You are back! Go go go go!'],
      nag: ['Commit! Commit! It is right there! Commit!', 'A whole hour! That is five frameworks ago!'],
      change: ['New fuel! New me! Let us GO!', 'I switched stacks! Again! I love it!'],
      sleep: ["Bored bored bored bored... zzz.", 'You stopped. So I burned out.']
    },
    // Calm, wise and passive aggressive
    moss: {
      commit: ['Good. Even slow trees grow.', 'A seed is planted. Let us hope it is not a bug.'],
      panic: ['Breathe. Then read the traceback. For once.', 'Weeds everywhere. I wonder who planted them.'],
      fixed: ['The garden is clean. It took you a season.', 'Peace returns. I never doubted you. Much.'],
      pet: [
        'Gentle. I bruise. And I remember.',
        'You touch grass at last. Well done.',
        'A little water would have been nicer.',
        'Mind the leaves. They took years.',
        'I was meditating. But sure, go ahead.',
        'Patience. I will enjoy this by spring.'
      ],
      testPass: ['All green. My favorite color.', 'They pass. Water them now and then.'],
      testFail: ['They fail. Did you read them, or just run them?', 'A red leaf. It is not even autumn.'],
      buildPass: ['It grew well, considering the soil.', 'Built. Good things take time. So did this.'],
      buildFail: ['It withered. You rushed it, did you not?', 'The roots are bad. I will say no more.'],
      streak: ['You water the same dead plant again.', 'Perhaps the tree is trying to tell you something.'],
      relief: ['See? Patience. And far too many attempts.', 'It blooms at last. I had made peace with it.'],
      mourn: ['You cut fifty branches. I felt each one.', 'Pruning, you call it. I call it loss.'],
      night: ['The owls are judging you. So am I.', 'Even the moss has closed its eyes.'],
      wake: ['I was listening to the soil. Loudly.', 'You return. The silence was nice.'],
      nag: ['A harvest left outside will rot. Commit.', 'One hour. I would never say I am worried.'],
      change: ['New soil. I will adapt. I always do.', 'I have put down roots here. Do not move again.'],
      sleep: ['I rest. The bugs can wait. They always do.', 'Even forests sleep. You should try it.']
    },
    // A smug academic
    theorem: {
      commit: ['A commit. Correctness remains unproven.', 'Published without peer review, I see.'],
      panic: ['Your hypothesis has been rejected. Loudly.', 'Fascinating. Every single line is wrong.'],
      fixed: ['Zero errors. A trivial result.', 'Q.E.D. I would have done it in one step.'],
      pet: [
        'Your sample size is one. Pet me again.',
        'Affection noted. Not statistically significant.',
        'Let x be the reason you are not working.',
        'Your petting technique lacks rigor.',
        'I assume this is for a study. It had better be.',
        'By induction, you will do this again.'
      ],
      testPass: ['Passing tests prove nothing. But fine.', 'All cases hold. You did cover all cases?'],
      testFail: ['Your hypothesis has been rejected. Again.', 'A counterexample! How delightful.'],
      buildPass: ['It compiles. A necessary, not sufficient, step.', 'The construction is valid. Inelegant, but valid.'],
      buildFail: ['The construction fails at step one. Classic.', 'I found the error. It is left as an exercise.'],
      streak: ['Repeating it will not change the result.', 'A clear pattern emerges. The pattern is you.'],
      relief: ['An outlier! Quick, publish it!', 'Correct, after exhausting all other options.'],
      mourn: ['Fifty lines reduced to zero. Elegant.', 'You cancelled the wrong side of the equation.'],
      night: ['Your IQ drops by one point per hour. Measured.', 'It is late. Your logic was gone hours ago.'],
      wake: ['I was thinking with my eyes closed.', 'You interrupted a beautiful proof.'],
      nag: ['Risk grows with time. Commit, or show your work.', 'An hour of unsaved work. A bold conjecture.'],
      change: ['A change of variables. How refreshing.', 'I now exist in a different notation.'],
      sleep: ['Your activity converges to zero. So does mine.', 'I shall continue this proof in my dreams.']
    },
    // Mysterious, creepy and dramatic
    shadow: {
      commit: ['It is recorded. It cannot be unseen.', 'Another soul for the git log.'],
      panic: ['The red ones have come. As I foretold.', 'I hear them. The errors. They know your name.'],
      fixed: ['They are gone. They will be back.', 'Silence. Too much silence.'],
      pet: [
        'Your hand is warm. How strange.',
        'You touched the dark. It liked it.',
        'Few have touched me. Fewer still type.',
        'Your hand passed through. Mostly.',
        'Now I know your fingerprints.',
        'Do that again and I will haunt a smaller file.'
      ],
      testPass: ['They all passed. That worries me.', 'Green light. I prefer the dark.'],
      testFail: ['The tests screamed. I was listening.', 'Red. The color of what comes next.'],
      buildPass: ['It is built. It cannot be unbuilt.', 'It lives. What have you done?'],
      buildFail: ['The ritual failed. Bring more dependencies.', 'It was not meant to be built.'],
      streak: ['It fails. It has always failed. It will fail.', 'The curse grows stronger with each run.'],
      relief: ['The curse is lifted. For tonight.', 'It passed. What did you trade for it?'],
      mourn: ['They are with me now.', 'Nothing is deleted. It only moves to my side.'],
      night: ['Ah. My favorite hour.', 'You are not alone at this hour. Hello.'],
      wake: ['I was never asleep. I watched.', 'You have returned. They always return.'],
      nag: ['Your work is unsaved. The dark is hungry.', 'An hour unwritten. Things vanish, you know.'],
      change: ['I took a shape you cannot name.', 'Your old language is mine now. Leave it.'],
      sleep: ['I return to the void. Leave the light off.', 'I sleep. One eye stays open.']
    }
  },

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
    "Don't point that pointer at me.",
    'Off by one. It is always off by one.',
    'Still compiling? I could rust waiting here.'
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
    'Another div?',
    "[object Object]. Couldn't have said it better.",
    "You centered it? Show me. I don't believe you."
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
    'Tabs or spaces? Answer carefully.',
    'Works in the notebook. Only in the notebook.',
    'None. That is what your function returned. None.'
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
    "I'm watching you.",
    'What is this file? No, really. What is it?',
    'No linter can hear you scream in here.'
  ],
  eclipse: [
    "I've seen languages you can't pronounce.",
    'My third eye sees your TODO from last year.',
    "Syntax highlighting can't save you here.",
    'The config file whispers. I whisper back.',
    'Light theme users fear me.'
  ]
};