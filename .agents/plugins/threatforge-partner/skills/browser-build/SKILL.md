---
name: browser-build
description: Use when building, debugging, packaging, or testing the THREATFORGE Pygame browser version with Pygbag.
---

# THREATFORGE browser build workflow

1. Inspect `browser-build/build_web.py`, `browser-build/main.py`, asset paths, and the current Git diff before running a build.
2. Confirm the build source and runtime versions from the repository; do not assume an old build output is current.
3. Preserve the local vendored runtime strategy if present. Do not silently switch runtime/CDN behavior.
4. Check required assets and generated files. Distinguish source files from generated build output.
5. Run Python compilation on the relevant source files and the relevant unit tests before building.
6. Run the project's documented browser build command only after confirming it will not overwrite user-authored source or saves.
7. Verify the generated output exists and inspect the build summary. If practical, start a local HTTP server and test the browser game in a real browser.
8. Specifically check startup, player/profile input, navigation/buttons, mission start/completion, refresh persistence, and mobile viewport/touch behavior when those areas are in scope.
9. Do not claim mobile compatibility from desktop-only testing. Do not claim online co-op works based only on local UI or a single client.
10. Report build duration, warnings, output location, checks actually performed, and unresolved issues.
