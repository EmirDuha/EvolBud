// Watches VS Code's built-in Git extension. Works for commits made in the terminal too.
const FRESH = 2 * 60 * 1000;

function watchGit(vscode, { onCommit, onDirty }) {
  const disposables = [];
  const heads = new Map(); // repo -> { branch, commit }
  let api;
  let disposed = false;

  const reportDirty = () => {
    onDirty(api.repositories.some(({ state }) =>
      state.workingTreeChanges.length + state.indexChanges.length > 0));
  };

  const check = async (repo) => {
    const head = repo.state.HEAD;
    const before = heads.get(repo);
    const now = { branch: head && head.name, commit: head && head.commit };
    heads.set(repo, now);
    // A new repo has a branch but no commit yet, so its first commit has no parent
    const known = before && (before.commit || before.branch);
    if (known && now.commit && before.commit !== now.commit && before.branch === now.branch) {
      // Pulls, resets and amends also move HEAD. A new commit sits right on top of the old one and is recent.
      try {
        const commit = await repo.getCommit(now.commit);
        const recent = !commit.commitDate || Date.now() - commit.commitDate.getTime() < FRESH;
        if (!disposed && recent && commit.parents[0] === before.commit) onCommit();
      } catch {
        // The commit may already be gone, for example after a quick reset
      }
    }
    if (!disposed) reportDirty();
  };

  const watch = (repo) => {
    check(repo);
    disposables.push(repo.state.onDidChange(() => check(repo)));
  };

  const start = async () => {
    const extension = vscode.extensions.getExtension('vscode.git');
    if (!extension) return;
    const git = await extension.activate();
    if (disposed) return;
    api = git.getAPI(1); // throws when Git is turned off in settings
    api.repositories.forEach(watch);
    disposables.push(
      api.onDidOpenRepository(watch),
      api.onDidCloseRepository((repo) => { heads.delete(repo); reportDirty(); })
    );
  };
  start().catch(() => {}); // no Git, no reactions

  return {
    dispose() {
      disposed = true;
      disposables.forEach((d) => d.dispose());
    }
  };
}

module.exports = { watchGit };