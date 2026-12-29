// Watches test and build commands in the terminal, and test and build tasks.
// Only the command and its exit code are looked at, never the output.

// Things that come before the real command: npx, sudo, VAR=1, python -m ...
const PREFIX = /^(?:&\s*|sudo\s+|time\s+|\w+=\S*\s+|npx\s+(?:--yes\s+|-y\s+)?|bunx\s+|(?:pnpm|yarn|npm)\s+exec\s+(?:--\s+)?|(?:poetry|uv|pipenv)\s+run\s+|bundle\s+exec\s+|(?:python[\d.]*|py)\s+(?:-[\d.]+\s+)?-m\s+)/i;

const TEST = [
  /^(npm|pnpm|yarn|bun)\s+(run\s+)?(t|test)(:\S+)?(\s|$)/,
  /^(jest|vitest|mocha|ava|pytest|unittest|tox|nox|ctest|rspec|phpunit)(\s|$)/,
  /^node\s+(\S+\s+)*--test(\s|$)/,
  /^(playwright|cargo|go|dotnet|swift|flutter|dart|zig|deno|mix|rails|sbt)\s+test(\s|$)/,
  /^(cargo\s+nextest\s+run|cypress\s+run|zig\s+build\s+test|r\s+cmd\s+check)(\s|$)/,
  /^(mvnw?|gradlew?|make|rake|xcodebuild)\s+(\S+\s+)*(test|check|verify|spec)(\s|$)/
];
const BUILD = [
  /^(npm|pnpm|yarn|bun)\s+(run\s+)?(build|compile)(:\S+)?(\s|$)/,
  /^(tsc|webpack|rollup|esbuild|msbuild|ninja|gcc|g\+\+|cc|c\+\+|clang|clang\+\+|cl|rustc|javac|kotlinc|csc|latexmk|pdflatex|xelatex|lualatex)(\s|$)/,
  /^(cargo|go|dotnet|swift|flutter|zig|vite|next|ng|docker)\s+build(\s|$)/,
  /^cmake\s+--build(\s|$)/,
  /^(mvnw?|gradlew?|sbt)\s+(\S+\s+)*(build|assemble|compile|package|install)(\s|$)/,
  /^make(\s+(-c\s+\S+|-\S+|\d+|all|build|\w+=\S*))*$/ // but not "make clean" and such
];
const IGNORE = /\s(--watch\S*|-w|--version|--help)(\s|$)/; // no real result to talk about

function kindOf(command) {
  let text = command.trim();
  for (let before; before !== text;) {
    before = text;
    text = text.replace(PREFIX, '');
  }
  // "C:\tools\pytest.exe" -> pytest
  text = text.replace(/^(?:"([^"]+)"|'([^']+)'|(\S+))/, (_, a, b, c) =>
    (a || b || c).replace(/^.*[\\/]/, '').replace(/\.(exe|cmd|bat|ps1)$/i, '')).toLowerCase();
  text = text.replace(/^(?:python[\d.]*|py)\s+(?:-[\d.]+\s+)?-m\s+/, '');
  if (IGNORE.test(text)) return null;
  if (TEST.some((r) => r.test(text))) return 'test';
  if (BUILD.some((r) => r.test(text))) return 'build';
  return null;
}

// Which kind of command does this exit code belong to? null when it is not clear.
function classify(commandLine, passed) {
  // Separators inside quotes don't count
  const line = commandLine.replace(/"[^"]*"|'[^']*'/g, (quoted) => quoted.replace(/[;&|\n]/g, ' '));
  const last = line.split(/[;\n]/).filter((part) => part.trim()).pop() || '';
  if (last.includes('|')) return null; // the code comes from the other side of the pipe
  const kinds = last.split('&&').map(kindOf).filter(Boolean);
  if (!passed && new Set(kinds).size > 1) return null; // no way to know which one failed
  return kinds.pop() || null;
}

// Ctrl+C and closed terminals
const STOPPED = [130, 137, 143, 3221225786, -1073741510];

function watchTerminal(vscode, onResult) {
  let last = { source: '', at: 0 };
  const report = (source, kind, exitCode) => {
    if (!kind || exitCode === undefined || STOPPED.includes(exitCode)) return;
    // A task runs in a terminal too, so the same result can arrive from both sides
    const twice = last.source !== source && Date.now() - last.at < 1500;
    last = { source, at: twice ? 0 : Date.now() };
    if (!twice) onResult(kind, exitCode === 0);
  };
  const disposables = [
    vscode.window.onDidEndTerminalShellExecution(({ execution, exitCode }) =>
      report('shell', classify(execution.commandLine.value, exitCode === 0), exitCode)),
    vscode.tasks.onDidEndTaskProcess(({ execution: { task }, exitCode }) => {
      const group = task.group && task.group.id;
      if (!task.isBackground && (group === 'test' || group === 'build')) report('task', group, exitCode);
    })
  ];
  return { dispose: () => disposables.forEach((d) => d.dispose()) };
}

module.exports = { watchTerminal, classify };
