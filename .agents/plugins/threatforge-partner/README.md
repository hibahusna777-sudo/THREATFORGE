# THREATFORGE Development Partner

A project-scoped Antigravity plugin for working safely on the THREATFORGE game.

## Install
1. Extract this folder into `G:\THREATFORGE\.agents\plugins\threatforge-partner\`.
2. Open `G:\THREATFORGE` as the workspace in Antigravity.
3. Restart/reload the Antigravity workspace if the plugin is not discovered.
4. Use the starter prompts or invoke `/threatforge-workflow`, `/browser-build`, or `/release-check`.

If your Antigravity version supports local plugin validation, run:
`agy plugin validate --strict G:\THREATFORGE\.agents\plugins\threatforge-partner`

## Safety
The plugin deliberately does not include automatic file-editing hooks or shell commands. It instructs the agent to inspect first, preserve backups, make narrow changes only after approval, and verify results.
