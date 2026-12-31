const test = require('node:test');
const assert = require('node:assert');
const { watchTerminal, classify } = require('../src/terminal');

const all = (kind, passed, commands) => {
  for (const command of commands) assert.equal(classify(command, passed), kind, command);
};

test('knows test commands', () => all('test', true, [
  'npm test', 'npm t', 'npm run test:unit', 'yarn test', 'node --test', 'npx jest src', 'npx vitest run',
  'pytest -q', 'python -m pytest', 'py -3.12 -m unittest', '& "C:\\My Tools\\python.exe" -m pytest',
  'cargo test', 'go test ./...', 'dotnet test', './gradlew clean test', '.\\mvnw.cmd -q test', 'make test', 'CI=1 npm test',
  'npm test -w packages/app', 'npm -w packages/app test', 'npm run -w web test', 'npm run test-unit', 'npm --prefix app test',
  'npm --prefix "my app" test', 'pnpm -w test', 'pnpm --filter web test', 'pnpm -r test', 'yarn workspace app test',
  'cargo +nightly test', 'python manage.py test', 'py -3 -m pytest', './manage.py test shop', 'php artisan test',
  './run_tests.sh', 'bash scripts/run-tests.sh', '.\\run_tests.ps1', 'python run_tests.py', './test.sh', 'npx jest -w 4'
]));

test('knows build commands', () => all('build', true, [
  'npm run build', 'pnpm build', 'npx tsc -p .', 'cargo build --release', 'go build', 'dotnet build', 'make', 'make -j8 all',
  'cmake --build build', 'g++ main.cpp -o main', 'gradlew.bat assemble', 'mvn package', 'javac Main.java', 'pdflatex paper.tex',
  'gcc -w main.c', 'npm run build -w web', 'npm run build-docs', 'pnpm -w build', './build.sh', 'cargo +nightly build'
]));

test('leaves everything else alone', () => all(null, true, [
  '', 'ls', 'git commit -m "npm test"', 'echo npm test', 'npm install', 'npm start', 'make clean', 'cat test.txt',
  'npx jest --watch', 'tsc -w', 'tsc --version', 'npm run testdata', 'go run .', 'cd build',
  'npm run test:watch', 'npm run build-watch', 'npm test -- -w', 'yarn test -w', 'pnpm build -w', 'npx vitest -w', 'vite build -w',
  'npm -w build install', 'npm -w test', 'npm', 'npm --version', 'test -f a.txt', 'python manage.py migrate', 'cat run_tests.sh', 'vim build.sh'
]));

test('reads chained commands without guessing', () => {
  all('test', true, ['cd app && npm test', 'cd app; npm test', 'npm run build && npm test', 'npm test -- -t "a; b | c"']);
  all('test', false, ['cd app && npm test']);
  all(null, false, ['npm run build && npm test']);
  all(null, true, ['npm test | tail', 'npm test; echo done', 'npm test || true']);
});

test('reports results from the terminal and from tasks', (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: 1e9 });
  let ended;
  let task;
  let disposed = 0;
  const on = (set) => (f) => { set(f); return { dispose: () => disposed++ }; };
  const seen = [];
  const watcher = watchTerminal({
    window: { onDidEndTerminalShellExecution: on((f) => { ended = f; }) },
    tasks: { onDidEndTaskProcess: on((f) => { task = f; }) }
  }, (...result) => seen.push(result));

  const run = (value, exitCode) => ended({ execution: { commandLine: { value } }, exitCode });
  run('npm test', 0);
  run('npm test', 1);
  run('npm test', undefined); // the shell didn't say
  run('npm test', 130); // Ctrl+C
  run('ls', 1);
  const end = (id, exitCode, isBackground = false) => task({ execution: { task: { group: id && { id }, isBackground } }, exitCode });
  assert.deepEqual(seen.splice(0), [['test', true], ['test', false]]);

  t.mock.timers.tick(5000);
  end('build', 2);
  run('npm run build', 2); // the same run, seen from its terminal
  assert.deepEqual(seen.splice(0), [['build', false]]);

  t.mock.timers.tick(5000);
  end('build', 1, true);
  end(undefined, 0);
  assert.deepEqual(seen, []);
  watcher.dispose();
  assert.equal(disposed, 2);
});
