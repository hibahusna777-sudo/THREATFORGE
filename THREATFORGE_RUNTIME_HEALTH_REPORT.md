# THREATFORGE Runtime Health Report

**Audit date:** 2026-12-01
**Scope:** Desktop Pygame runtime, its tests and dependency manifest, plus the separate co-op server/mobile client where relevant to multiplayer readiness.
**Environment:** `G:\THREATFORGE\.venv\Scripts\python.exe` — Python 3.14.6, pygame-ce 2.5.8, SDL 2.32.10, websockets 17.4.

**Follow-up update (2026-12-03):** `app.py` now validates the shape and types of
loaded save data, writes saves through a flushed temporary file followed by an
atomic replacement, and applies upward mouse-wheel events in the expected
direction. These fixes have not yet been run through the desktop regression
suite.

**Follow-up update (2026-12-04):** The desktop regression suite was replaced
with checks for the current app APIs after the old suite was confirmed to be
stale and to contaminate shared state. A transition-fade alpha edge case was
fixed. Save failures now produce a visible warning and prevent confirmed quit;
store purchase state is rolled back if it cannot be persisted. The current
desktop/mobile-port suite passes 15 tests, the co-op server suite passes 3,
and mobile TypeScript/lint checks pass. See
[`THREATFORGE_15_REVIEW_AUDIT.md`](./THREATFORGE_15_REVIEW_AUDIT.md) for the
full current findings and remaining release blockers.

## Overall assessment

The desktop game imports, starts and shuts down in a headless Pygame run. The embedded Nova art decoded and rendered, all 13 current pages rendered, all seven top-navigation routes responded, and focused mission, audio, and temporary-save checks passed. No syntax errors or broken installed requirements were found.

This is **not yet a clean release-health result**: the checked-in desktop test suite is incompatible with the current app and all 11 tests failed in the 2026-12-01 run (3 failures, 8 errors). The desktop app has no online client integration. The separate mobile co-op/server prototype is explicitly not production-ready.

**Critical issues:** none observed in the checks performed.
**High-priority issues:** 2. **Medium:** 4. **Low:** 2.

## Priority findings

### High

1. **Desktop regression suite does not test the current app.**
   `python -m unittest discover -s tests -v` ran 11 tests and returned **FAILED (failures=3, errors=8)**. The suite calls `deploy_mission()` without the mission argument required by the current implementation, sets `player_level` to an integer even though the app calls it as a function, and expects old page names/routes and old navigation behavior. These failures do not by themselves prove the live game is broken, but they leave the current behavior without a reliable regression suite. See [test_gameplay.py](./tests/test_gameplay.py) and [app.py](./app.py#L608), [app.py](./app.py#L850).

2. **Online multiplayer is not ready for desktop or public release.**
   The desktop app is a local Pygame application with in-memory game state and a local save file; it has no WebSocket/network client or server-authoritative game flow. The existing co-op path is separate: the Expo client connects to the WebSocket service, and desktop/mobile state is not shared. The server stores rooms only in memory and the project documents missing authentication, rate limiting, persistence, reconnect handling, and a required hosted TLS (`wss://`) endpoint. Treat these as blockers before public online play, not as failures of the current offline desktop game. See [online-server README](./online-server/README.md), [server.py](./online-server/server.py), [coop.tsx](./mobile-app/app/coop.tsx), and [root README](./README.md#L50).

### Medium

1. **FIXED 2026-12-03: Save loading could crash on structurally corrupted JSON.**
   Invalid JSON syntax is caught and ignored, but valid JSON with an unexpected shape is not validated. Using a temporary save file (not the user's save), `{"xp":"not-an-integer"}` raised `ValueError`; a JSON list raised `AttributeError` at `.get`. See [app.py](./app.py#L665).

2. **FIXED 2026-12-03: Gameplay mouse-wheel log scrolling moved in the wrong direction.**
   The main event loop subtracts `event.y * 3` from the scroll target. In Pygame, an upward wheel event has positive `y`; at the bottom of the log this clamps the target to zero and restores follow-tail, so upward scrolling cannot reach older entries. A headless main-loop event check confirmed that a wheel-up event left the target at `0.0` and follow-tail enabled. Page Up/Down keyboard scrolling is implemented separately. See [app.py](./app.py#L3892) and [app.py](./app.py#L2440).

3. **PARTIALLY FIXED 2026-12-03: Save writes are atomic; save failures remain silent.**
   `save_progress()` overwrites the destination directly and suppresses `OSError`; a failed or interrupted write can leave stale or incomplete progress without notifying the player. Loading invalid JSON also silently returns to defaults. A normal round-trip passed with a temporary path, but actual disk-full/permission/interruption behavior was not induced. See [app.py](./app.py#L653).

4. **Home-page frame time can exceed the 60 FPS budget in the headless measurement.**
   A 40-frame 1600×900 headless render-plus-scale sample measured home at **14.05 ms p50 / 20.74 ms p95** and gameplay at **5.54 ms p50 / 7.47 ms p95**. The target frame budget is 16.67 ms at 60 FPS. This is a CPU/dummy-driver measurement, not a representative measurement of the user's display hardware, so it indicates a performance risk rather than proving visible stutter. The main loop smooth-scales the full canvas every frame. See [app.py](./app.py#L3864).

### Low

1. **README persistence description is stale.**
   It says XP, customization, and currency reset on exit, while the desktop code saves completed missions, XP, credits, owned items, equipment, settings, and stats to `threatforge_save.json`. See [root README](./README.md#L50) and [app.py](./app.py#L653).

2. **Pylance reports 18 unused-variable warnings in `app.py`.**
   These are severity-4 unused-variable notices, not syntax/type errors, and did not prevent runtime checks.

## Tests performed and actual results

| Area | Check performed | Result |
|---|---|---|
| Environment/dependencies | Used the specified `.venv`; checked installed versions and `pip check` | **Pass.** Python 3.14.6, pygame-ce 2.5.8, SDL 2.32.10, websockets 17.4; no broken requirements. `pygame` is provided by pygame-ce; no separate `pygame` package was found. |
| Syntax/import | `py_compile` on `app.py`, desktop test, server and server test; Pylance syntax/diagnostics | **Pass.** No syntax errors; imports exercised. Pylance showed no errors, only the 18 unused-variable warnings in `app.py`. |
| Desktop test suite | `python -m unittest discover -s tests -v` | **Fail.** 11 run; 3 failed and 8 errored due to stale assumptions/API mismatches described above. |
| Startup/shutdown | Called `main()` with SDL dummy video/audio drivers; injected window-close and confirmation events; patched load/save off | **Pass.** Main rendered and exited cleanly. This does not test a real Windows window or actual hardware. |
| Page rendering/Nova | Decoded the embedded 1024×1536 Nova image and rendered all 13 current pages | **Pass.** No rendering exception in this headless check. The optional external `assets\nova.png` was not present in the root inventory; the embedded image is the fallback used. |
| Navigation/input | Clicked every current top-nav hitbox (7/7) and checked mission-list Down selection; tested one scaled mouse click at 1280×720 | **Pass** for these routes and checks. All side controls and every keyboard/text-entry path were not exhaustively exercised. |
| Mission success/rewards | Completed L01 using the in-memory hidden word and its listed steps; save function patched off | **Pass.** Completion page, 250 XP and 40 credits awarded. |
| Mission failure | Set a mission deadline to the past and called the timer check | **Pass.** Failure page reached and no rewards were added. |
| Save/load | Round-tripped representative progress through a temporary save path | **Pass.** Completed IDs, XP, credits, owned item, equipment, option, and stat restored. The actual project save was not used for this test. |
| Corrupted save | Tested invalid JSON syntax, wrong XP type, and JSON list using a temporary file | Invalid JSON syntax was ignored; wrong XP type raised **ValueError**; list-shaped JSON raised **AttributeError**. |
| Audio | Initialized mixer with SDL dummy audio; checked effects on/off gate | **Pass** in the dummy environment. No physical speaker/headphone output was assessed. |
| Resize/fullscreen | Injected resize to 1280×720 and F11 enter/exit events into the headless main loop | **Pass** in the dummy driver. Real display modes and monitor-specific behavior remain manual checks. |
| Performance/cache | Timed 40 warmed render-plus-scale frames per page at 1600×900; checked cache size during sample | Home p50/p95 **14.05/20.74 ms**; gameplay **5.54/7.47 ms**. ART_CACHE grew during initial animated home frames, then stayed stable for the sampled frames; this is not a long-duration memory/leak test. |
| Co-op server | `python -m unittest -v test_server` from `online-server` | **Pass.** 3 tests passed over local loopback. This is not a deployment, TLS, load, or public-readiness test. |

## Manual checks still required

Run the app on the target Windows machine with its normal display and audio devices:

1. Launch with `.\.venv\Scripts\python.exe app.py`; visit Home, Missions, Academy, Teams, Achievements, Store, and Settings using both mouse and keyboard. Try the profile/loadout/exit controls and cancel/confirm exit.
2. Start Hidden Signal (L01), use `hint` if needed, finish its listed steps, exit and restart the game, then confirm saved XP/credits/equipment/settings persist. Do not edit or replace the current save during this check.
3. Generate enough terminal output to scroll; compare mouse wheel up/down with Page Up/Page Down and End. The current mouse-wheel direction issue is already reproduced in code and headless event handling.
4. Toggle Music and Sound FX with actual audio output. Resize to 1280×720 and a non-16:9 window, then enter and leave fullscreen with F11; verify layout, hitboxes, and mission state.
5. Inspect Nova at normal display scale and during animation; check for clipping, flicker, or slowdowns over a longer session.
6. If pursuing online play, test the mobile co-op client against a controlled TLS endpoint separately. Do not treat the three local server unit tests as an internet deployment test.

## Files inspected and modification record

Inspected: [app.py](./app.py), [requirements.txt](./requirements.txt), [README.md](./README.md), [test_gameplay.py](./tests/test_gameplay.py), [online-server/server.py](./online-server/server.py), [online-server/test_server.py](./online-server/test_server.py), [online-server/README.md](./online-server/README.md), [online-server/requirements.txt](./online-server/requirements.txt), [mobile-app/app/coop.tsx](./mobile-app/app/coop.tsx), [mobile-app/features/co-op/protocol.ts](./mobile-app/features/co-op/protocol.ts), and [mobile-app/package.json](./mobile-app/package.json).

No source, dependency manifest, UI, or gameplay code was intentionally edited. This requested report is the only intentional project-file addition.

**Audit caveats / unexpected filesystem changes:**

- `threatforge_save.json` was not read or intentionally targeted by the focused save tests; those used temporary paths, and the headless `main()` checks had load/save patched off. Its observed timestamp changed from **09:54:24 AM** at the start of the audit to **12:50:50 PM** later in the audit. The cause cannot be attributed from the available evidence, particularly in a potentially shared environment. The save contents were not inspected, restored, or overwritten by this report-writing step.
- The syntax-compilation command refreshed or created generated bytecode at `__pycache__\app.cpython-314.pyc`, `tests\__pycache__\test_gameplay.cpython-314.pyc`, and `online-server\__pycache__\server.cpython-314.pyc` / `test_server.cpython-314.pyc` (timestamps observed at 12:50:11 PM). Their prior contents were not recorded, so they were not removed or restored.

## Recommended repair order

1. Replace or update the stale desktop tests so they exercise the current mission and navigation API; make the suite pass before feature work.
2. Validate the save document's root type, field types, and ranges; surface load/save errors and use a safe atomic-save strategy.
3. Correct and test the gameplay wheel-scroll direction, including boundary and follow-tail behavior.
4. Profile the home screen on the target Windows hardware; optimize only if the real display shows missed frame deadlines.
5. Before online multiplayer, define a shared protocol and authoritative session model for desktop/mobile, then address authentication, abuse controls, persistence, reconnects, TLS deployment, and integration tests.
6. Update the README persistence description and clear the Pylance unused-variable warnings when convenient.
