<h1 align="center">EvolBud</h1>

<p align="center">
  A grumpy pixel creature that lives in VS Code.<br>
  It feeds on your code and evolves with the language you use most.
</p>

<p align="center">
  <img src="docs/demo.gif" alt="EvolBud growing from an egg to its second evolution" width="320">
</p>

<p align="center">
  <a href="https://marketplace.visualstudio.com/items?itemName=EmirDuha.evolbud"><b>Install from the Marketplace</b></a>
  &nbsp;·&nbsp;
  <a href="https://github.com/EmirDuha/EvolBud/issues">Report a bug</a>
</p>

<p align="center"><i>It does nothing useful. It just judges you.</i></p>

## Install

Search for **EvolBud** in the Extensions view, get it from the [Marketplace](https://marketplace.visualstudio.com/items?itemName=EmirDuha.evolbud), or run:

```
code --install-extension EmirDuha.evolbud
```

Then open the **EvolBud** view in the Explorer. There is an egg waiting for you.

## How it grows

Just start typing. Every character is food.

| Level | What happens |
| --- | --- |
| 1 | An egg |
| 5 | It hatches into Bud |
| 10 | First evolution, based on the language you typed most |
| 25 | Second evolution, and this one is permanent |

Pasted and generated code counts too, but far less: at most 200 XP at a time. It can tell who did the typing.

## What it eats

| | Form | Food |
| :---: | --- | --- |
| <img src="docs/forms/iron.png" width="48" alt="Iron"> | **Iron** | C, C++, Rust, Go, Zig |
| <img src="docs/forms/coffee.png" width="48" alt="Coffee"> | **Coffee** | Java, C#, Visual Basic, Scala, Groovy |
| <img src="docs/forms/charge.png" width="48" alt="Charge"> | **Charge** | Kotlin, Swift, Dart |
| <img src="docs/forms/spark.png" width="48" alt="Spark"> | **Spark** | JavaScript, TypeScript, HTML, CSS, Vue, Svelte |
| <img src="docs/forms/moss.png" width="48" alt="Moss"> | **Moss** | Python, Jupyter, Ruby |
| <img src="docs/forms/theorem.png" width="48" alt="Theorem"> | **Theorem** | MATLAB, R, Julia, LaTeX and friends |
| <img src="docs/forms/shadow.png" width="48" alt="Shadow"> | **Shadow** | Everything else |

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

## Feedback

Found a bug, or have a line Bud should say? [Open an issue](https://github.com/EmirDuha/EvolBud/issues). If Bud insulted you in a way you enjoyed, a [review](https://marketplace.visualstudio.com/items?itemName=EmirDuha.evolbud&ssr=false#review-details) is welcome too.

## License

[MIT](LICENSE)
