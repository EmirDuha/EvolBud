const vscode = require('vscode');
const crypto = require('crypto');
const { Engine } = require('./src/engine');
const { watchGit } = require('./src/git');
const { watchTerminal } = require('./src/terminal');

const KEY = 'evolbud.state';
const DEX_KEY = 'evolbud.dex';
const FACES = { calm: '(-_-)', happy: '(^_^)', panic: '(O_O)', sleepy: '(u_u)', sad: '(;_;)' };

// Real files and notebook cells. Output panels and Git views are documents too, but nobody types there.
const SCHEMES = ['file', 'untitled', 'vscode-remote', 'vscode-notebook-cell'];

// An open log file grows on its own, and that is not writing code
const isFood = ({ uri, languageId }) =>
  SCHEMES.includes(uri.scheme) && languageId !== 'log' && !/\.log$/i.test(uri.path);

let flush = () => {};

function activate(context) {
  // Every folder raises its own Bud. Windows without a folder share a stray one.
  const store = vscode.workspace.workspaceFolders ? context.workspaceState : context.globalState;
  const engine = new Engine(store.get(KEY));
  const audio = {};
  const readSettings = () => {
    const config = vscode.workspace.getConfiguration('evolbud');
    engine.muted = config.get('quiet', false);
    audio.sound = config.get('sound', false);
    audio.volume = config.get('volume', 40);
  };
  readSettings();

  let view;
  let openDex = false;
  let dirty = false;

  const status = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 0);
  status.command = 'evolbud.pet';
  status.show();

  const save = () => {
    if (!dirty) return;
    dirty = false;
    return store.update(KEY, engine.state);
  };
  flush = save;

  // The EvolDex is shared by all folders
  const discovered = () => {
    const dex = context.globalState.get(DEX_KEY, []);
    const { form, mega } = engine.state;
    const missing = [form, mega && `${form}+`].filter((id) => id && !dex.includes(id));
    if (!engine.evolved || !missing.length) return dex;
    const next = [...dex, ...missing];
    context.globalState.update(DEX_KEY, next);
    return next;
  };

  const refresh = () => {
    const v = { ...engine.view(), dex: discovered(), openDex, ...audio };
    status.text = v.form === 'egg' ? '( o )' : FACES[v.mood];
    status.tooltip = `${v.name}, level ${v.level}`;
    if (view) {
      view.webview.postMessage(v);
      openDex = false;
    }
  };

  const pet = () => {
    engine.petted();
    refresh();
  };

  const toggleSound = () => vscode.workspace.getConfiguration('evolbud')
    .update('sound', !audio.sound, vscode.ConfigurationTarget.Global);

  const provider = {
    resolveWebviewView(webviewView) {
      view = webviewView;
      const media = vscode.Uri.joinPath(context.extensionUri, 'media');
      view.webview.options = { enableScripts: true, localResourceRoots: [media] };
      view.webview.onDidReceiveMessage((msg) => {
        if (msg === 'ready') refresh();
        if (msg === 'pet') pet();
        if (msg === 'sound') toggleSound();
      });
      view.onDidDispose(() => { view = undefined; });
      view.webview.html = html(view.webview, media);
    }
  };

  // The error list keeps changing while you type; wait for it to settle
  let diagTimer;
  const countErrors = () => {
    let n = 0;
    for (const [, list] of vscode.languages.getDiagnostics()) {
      n += list.filter((d) => d.severity === vscode.DiagnosticSeverity.Error).length;
    }
    engine.errorsChanged(n);
    refresh();
  };

  const ticker = setInterval(() => {
    engine.tick();
    save();
    refresh();
  }, 5000);

  context.subscriptions.push(
    status,
    vscode.window.registerWebviewViewProvider('evolbud.view', provider),
    vscode.workspace.onDidChangeTextDocument((e) => {
      if (!isFood(e.document) || !e.contentChanges.length) return;
      let inserted = 0;
      let removed = 0;
      let replaced = 0;
      for (const c of e.contentChanges) {
        inserted += c.text.length;
        replaced += c.rangeLength;
        removed += c.range.end.line - c.range.start.line - (c.text.split('\n').length - 1);
      }
      engine.typed(e.document.languageId, inserted, removed, replaced);
      dirty = true;
      refresh();
    }),
    vscode.languages.onDidChangeDiagnostics(() => {
      clearTimeout(diagTimer);
      diagTimer = setTimeout(countErrors, 800);
    }),
    watchGit(vscode, {
      onCommit: () => { engine.committed(); refresh(); },
      onDirty: (isDirty) => engine.gitChanged(isDirty)
    }),
    watchTerminal(vscode, (kind, passed) => { engine.finished(kind, passed); refresh(); }),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (!e.affectsConfiguration('evolbud')) return;
      readSettings();
      refresh();
    }),
    vscode.commands.registerCommand('evolbud.pet', pet),
    vscode.commands.registerCommand('evolbud.toggleSound', toggleSound),
    vscode.commands.registerCommand('evolbud.dex', async () => {
      openDex = true;
      await vscode.commands.executeCommand('evolbud.view.focus');
      refresh();
    }),
    vscode.commands.registerCommand('evolbud.rename', async () => {
      const name = await vscode.window.showInputBox({
        prompt: 'What should the new name be? Leave it empty to use the form name.',
        placeHolder: engine.formName,
        value: engine.renamed ? engine.state.name : ''
      });
      if (name === undefined) return;
      engine.rename(name);
      dirty = true;
      save();
      refresh();
    }),
    vscode.commands.registerCommand('evolbud.reset', async () => {
      const ok = await vscode.window.showWarningMessage(
        `${engine.view().name} will turn back into an egg and lose all XP.`, { modal: true }, 'Back to Egg');
      if (ok !== 'Back to Egg') return;
      engine.reset();
      dirty = true;
      save();
      refresh();
    }),
    { dispose: () => { clearInterval(ticker); clearTimeout(diagTimer); } }
  );

  refresh();
}

function html(webview, media) {
  const nonce = crypto.randomBytes(16).toString('hex');
  const uri = (file) => webview.asWebviewUri(vscode.Uri.joinPath(media, file));
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource}; script-src 'nonce-${nonce}';">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="stylesheet" href="${uri('pet.css')}">
</head>
<body>
  <main>
    <p id="speech" aria-live="polite"></p>
    <button id="pet" aria-label="Pet"><canvas id="canvas" width="24" height="24"></canvas></button>
    <div id="info"><span id="name"></span><span id="level"></span></div>
    <div id="bar"><div id="fill"></div></div>
    <div id="foot">
      <button id="dexOpen" class="link"></button>
      <button id="sound" class="link" aria-label="Sound" aria-pressed="false">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.3">
          <path d="M2 6h2.5L8 3v10L4.5 10H2z" fill="currentColor"/>
          <path class="on" d="M10.5 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6.3 6.3 0 0 1 0 9"/>
          <path class="off" d="M10.5 6l4 4M14.5 6l-4 4"/>
        </svg>
      </button>
    </div>
  </main>
  <section id="dex" hidden>
    <button id="dexClose" class="link">Back</button>
    <div id="grid"></div>
  </section>
  <script nonce="${nonce}" src="${uri('sound.js')}"></script>
  <script nonce="${nonce}" src="${uri('art.js')}"></script>
  <script nonce="${nonce}" src="${uri('pet.js')}"></script>
</body>
</html>`;
}

function deactivate() {
  return flush();
}

module.exports = { activate, deactivate };