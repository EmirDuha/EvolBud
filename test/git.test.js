const test = require('node:test');
const assert = require('node:assert');
const { watchGit } = require('../src/git');

const settle = () => new Promise((resolve) => setTimeout(resolve, 5));

async function setup(HEAD = { name: 'main', commit: 'a' }) {
  let changed;
  const commits = {};
  const repo = {
    state: {
      HEAD, workingTreeChanges: [], indexChanges: [],
      onDidChange: (f) => { changed = f; return { dispose() {} }; }
    },
    getCommit: async (hash) => commits[hash]
  };
  const event = () => ({ dispose() {} });
  const api = { repositories: [repo], onDidOpenRepository: event, onDidCloseRepository: event };
  const vscode = { extensions: { getExtension: () => ({ activate: async () => ({ getAPI: () => api }) }) } };
  const seen = { commits: 0, dirty: null };
  watchGit(vscode, { onCommit: () => seen.commits++, onDirty: (d) => { seen.dirty = d; } });
  await settle();
  const move = async (hash, parent, { branch = 'main', date = new Date() } = {}) => {
    commits[hash] = { parents: parent ? [parent] : [], commitDate: date };
    repo.state.HEAD = { name: branch, commit: hash };
    changed();
    await settle();
  };
  return { seen, move, repo, change: async () => { changed(); await settle(); } };
}

test('sees a new commit once', async () => {
  const { seen, move, change } = await setup();
  await move('b', 'a');
  await change();
  assert.equal(seen.commits, 1);
});

test('sees the first commit of a new repo', async () => {
  const { seen, move } = await setup({ name: 'main' });
  await move('a');
  assert.equal(seen.commits, 1);
});

test('ignores branch switches, amends and old pulled commits', async () => {
  const { seen, move } = await setup();
  await move('b', 'a', { branch: 'dev' });
  await move('c', 'a', { branch: 'dev' });
  await move('d', 'c', { branch: 'dev', date: new Date(0) });
  assert.equal(seen.commits, 0);
});

test('reports uncommitted changes', async () => {
  const { seen, repo, change } = await setup();
  assert.equal(seen.dirty, false);
  repo.state.workingTreeChanges = [{}];
  await change();
  assert.equal(seen.dirty, true);
});

test('stays quiet when Git is missing', async () => {
  watchGit({ extensions: { getExtension: () => undefined } }, {}).dispose();
  await settle();
});

test('starts once Git appears, as when a restricted folder gets trusted', async () => {
  let git;
  let appeared;
  let stopped = false;
  let dirty = null;
  const event = () => ({ dispose() {} });
  const api = { repositories: [], onDidOpenRepository: event, onDidCloseRepository: event };
  const repo = { state: { workingTreeChanges: [{}], indexChanges: [], onDidChange: event } };
  const watcher = watchGit({
    extensions: {
      getExtension: () => git,
      onDidChange: (f) => { appeared = f; return { dispose() { stopped = true; } }; }
    }
  }, { onDirty: (d) => { dirty = d; } });
  await settle();
  api.repositories.push(repo);
  git = { activate: async () => ({ getAPI: () => api }) };
  appeared();
  await settle();
  assert.equal(dirty, true);
  watcher.dispose();
  assert.ok(stopped);
});
