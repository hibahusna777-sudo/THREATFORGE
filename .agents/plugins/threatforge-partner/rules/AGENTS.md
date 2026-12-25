# THREATFORGE project rules

## Project identity and source of truth
- The canonical game is the original Python/Pygame project at `G:\THREATFORGE\app.py`.
- The browser port/build source is under `G:\THREATFORGE\browser-build\`.
- The Expo/mobile prototype is reference/prototype material only. Never replace the Python/Pygame game with Expo or launch Expo unless the user explicitly asks.
- Preserve the existing desktop design and Nova visual identity. Do not perform broad redesigns unless explicitly requested.

## Mandatory safety protocol
- Begin every unfamiliar task with a read-only inspection: `git status --short`, branch/commit, relevant file reads, and existing tests.
- Do not edit files during an audit.
- Before editing, explain the exact files and intended minimal change, and wait for user approval for non-trivial changes.
- Never overwrite user data, saves, secrets, environment files, or uncommitted work.
- Before changing a file, create a clearly named adjacent backup unless the user explicitly declines.
- Never run destructive Git commands (`reset --hard`, `clean -fd`, force push, mass checkout) or delete files without explicit approval.
- Do not commit or push unless explicitly asked.
- Do not expose secrets, tokens, private keys, or personal data in reports.

## Engineering standards
- Prefer small, isolated, reversible patches over rewrites.
- Keep desktop and browser behavior consistent where applicable.
- Treat persistence failures as real failures: never silently claim a save succeeded.
- Preserve player profiles, progress, mission rewards, and browser localStorage compatibility.
- Any change to mission completion, rewards, profile identity, or persistence requires regression tests.
- Do not claim multiplayer works without a real end-to-end test with at least two separate clients.
- Do not claim deployment is live until the deployed URL is opened and verified.

## User communication
- Explain terminal steps in beginner-friendly Roman Urdu when speaking to the user.
- Give one terminal command at a time when the user is manually operating the terminal.
- State what a command does and what output to expect.
- Be direct about uncertainty; never invent successful test, deployment, persistence, or online-play results.
