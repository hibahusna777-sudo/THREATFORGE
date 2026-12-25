---
name: threatforge-workflow
description: Use for any THREATFORGE task involving project orientation, read-only audits, architecture decisions, bug investigation, safe code changes, or coordination with ChatGPT.
---

# THREATFORGE workflow

1. Confirm the workspace root is `G:\THREATFORGE`. If not, locate the repository and report the actual root.
2. Read `git status --short`, `git branch --show-current`, and the latest commit. Do not discard or overwrite uncommitted changes.
3. Read the relevant source and tests before forming a conclusion. Do not infer unseen code from old reports.
4. Treat `app.py` as the canonical desktop game. Treat `browser-build/main.py` as the browser build copy/port. Treat Expo as a separate prototype.
5. For an audit, remain read-only and report:
   - verified facts and exact file/line references,
   - bugs or risks ranked by severity,
   - missing evidence/tests,
   - the smallest recommended next step.
6. For a fix, first state the root cause hypothesis and the smallest files/lines to change. Ask before non-trivial edits. Make a backup, patch narrowly, and inspect the diff.
7. Run the narrowest relevant tests first, then the full test suite when appropriate. Report exact commands and results.
8. If ChatGPT has supplied a handoff note, verify it against the current repository before relying on it; repository state wins over stale notes.
9. End with a concise handoff: files inspected/changed, tests run, remaining risks, and the exact next action.

Never claim a test, browser check, save, multiplayer session, or deployment succeeded unless you actually performed and observed it.
