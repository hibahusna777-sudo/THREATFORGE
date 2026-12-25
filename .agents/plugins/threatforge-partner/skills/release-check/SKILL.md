---
name: release-check
description: Use before publishing or sharing a THREATFORGE browser build, preparing a teacher demo, or deciding whether a release is ready.
---

# THREATFORGE release readiness

Perform a read-only release audit first.

## Required checks
- Git branch, commit, dirty working tree, and untracked files.
- Python syntax/compile check for changed Python files.
- Full relevant unit test suite, including persistence and mission reward regression tests.
- Browser build succeeds from the current source.
- Required runtime files and game assets are present.
- Browser smoke test: launch, navigation, account/player input, mission flow, save/refresh persistence, and error visibility.
- Mobile smoke test on an actual Android browser if mobile readiness is claimed.
- Two-client end-to-end test if online multiplayer is claimed.
- Deployment URL tested from a clean browser session and, if possible, a second device/network.

## Release decision
Classify each item as PASS, FAIL, or NOT TESTED. Do not convert NOT TESTED into PASS.
Do not publish, push, or change deployment settings without explicit user authorization.
Provide a short go/no-go recommendation and list blockers in priority order.
