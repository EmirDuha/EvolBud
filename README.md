# EvolBud

A grumpy pixel creature that lives in VS Code. It feeds on your code and evolves with the language you use most.

![EvolBud growing from an egg to its second evolution](docs/demo.gif)

It does nothing useful. It just judges you.

## How it grows

Open the **EvolBud** view in the Explorer and start typing. Every character is food.

| Level | What happens |
| --- | --- |
| 1 | An egg |
| 5 | It hatches into Bud |
| 10 | First evolution, based on the language you typed most |
| 25 | Second evolution, and this one is permanent |

Pasted and generated code counts too, but far less: at most 200 XP at a time. It can tell who did the typing.

## What it eats

| Form | Food |
| --- | --- |
| Iron | C, C++, Rust, Go, Zig |
| Coffee | Java, C#, Visual Basic, Scala, Groovy |
| Charge | Kotlin, Swift, Dart |
| Spark | JavaScript, TypeScript, HTML, CSS, Vue, Svelte |
| Moss | Python, Jupyter, Ruby |
| Theorem | MATLAB, R, Julia, LaTeX and friends |
| Shadow | Everything else |

Every form is grumpy in its own way. Iron barks orders, Coffee schedules meetings, Moss is disappointed in you.

Each form has a second evolution. Finding those is your job: the **EvolDex** keeps track of all 14.

If your project moves to another language, your Bud follows. Older code slowly counts for less.

## What it reacts to

- **Errors:** it panics at five or more, and grudgingly approves when they are all gone.
- **Commits:** it celebrates, and nags after an hour of uncommitted work.
- **Tests and builds:** it has opinions when they pass, and more when they fail. Works with common commands in the terminal, and with test and build tasks.
- **Big deletions:** it mourns your lines.
- **Late nights:** it tells you to go to bed.
- **Silence:** it falls asleep after five minutes.
- **Petting:** click it. It hates that. Do it again.

Every folder raises its own Bud. The EvolDex is shared between all of them.

## Commands

| Command | What it does |
| --- | --- |
| `EvolBud: Pet` | Pets it, also by clicking its face in the status bar |
| `EvolBud: Open EvolDex` | Shows the forms you have found |
| `EvolBud: Toggle Sound` | Same as the speaker button in the view |
| `EvolBud: Rename` | Gives it a name of your own |
| `EvolBud: Back to Egg` | Starts over in this folder |

## Settings

| Setting | Default | What it does |
| --- | --- | --- |
| `evolbud.sound` | `false` | Plays 8-bit sounds |
| `evolbud.volume` | `40` | Sound volume, from 0 to 100 |
| `evolbud.quiet` | `false` | Stops it from talking on its own |

## Privacy

EvolBud makes no network requests. It counts characters and never stores your code. In the terminal it only looks at the command and whether it worked, not the output.

## License

[MIT](LICENSE)
