# THREATFORGE Cross-Platform Implementation Report

## Summary

THREATFORGE 2030 remains a Pygame game. The selected mobile route is the existing
Pygame browser runtime (Pygbag), because it preserves the canonical mission engine,
NOVA, dashboard, progression, assets, and desktop input model more completely than
the separate Expo prototype.

The canonical `app.py` was not overwritten or edited. A timestamped backup was
created before work began.

## Files Changed

- `app.py.backup-20261212-072940.py` - backup of the canonical game.
- `browser-build/main.py` - added Pygbag mouse/finger dispatch handling for mobile touch.
- `browser-build/main.py.backup-20261212-073004` - backup of the browser-copy source.
- `browser-build/requirements.txt` - declared pygame-ce and Pygbag build dependencies.
- `browser-build/build/web/index.html` - Pygbag generated browser entry point; an unavailable
  external BrowserFS script was removed from this generated test build.
- `browser-build/build/web/*` - Pygbag build artifacts regenerated successfully.
- `THREATFORGE_CROSS_PLATFORM_IMPLEMENTATION_REPORT.md` - this report.
- `app.py.backup-music-<timestamp>.py` - backup created before light ambient music was added.
- `tests/test_gameplay.py` - added a focused ambient-music amplitude test.

No original assets were deleted or replaced. Nova remains the existing embedded Nova
artwork and the desktop `app.py` implementation remains unchanged.

## Architecture Selected

Selected: Pygbag browser packaging of the existing Pygame implementation.

Why this route:

- It keeps the same mission and progression code.
- It keeps the existing Nova rendering and game canvas.
- It preserves desktop keyboard and mouse behavior.
- It avoids replacing the game with Expo UI or a disconnected prototype.
- It provides a browser test route for Android and iOS browsers.

Not selected:

- Native Pygame packaging for Android/iOS, which requires separate, unverified
  toolchains and packaging plugins.
- The Expo prototype as the canonical implementation, because it is a separate
  companion and does not contain the full original game.

## Features Preserved

- THREATFORGE 2030 branding.
- Existing Pygame canvas and fixed 1600x900 logical layout.
- Existing campaign, investigation, defense, academy, teams, store, achievement,
  profile, XP, and credit systems.
- Existing mission engine and mission completion logic.
- Existing Nova visual identity and character artwork.
- Existing desktop keyboard, mouse, resize, clipboard, and fullscreen handlers.
- Local profile and save behavior in the canonical game.

## Features Implemented

- Browser/Pygbag async entry point in `browser-build/main.py`.
- Finger/touch dispatch into the existing Pygame hitbox system.
- Pygbag dependency manifest for the browser build.
- Generated Pygbag browser build.
- Responsive browser scaling through the existing letterboxed Pygame canvas.
- Gentle 16-second ambient music with soft pads and sparse bell notes.
- The existing **MUSIC** settings toggle starts, loops, and stops the ambient theme.

## Tests Executed

Desktop regression:

```text
python -m unittest discover -s tests -v
Ran 23 tests
OK
```

Pygbag availability:

```text
python -m pygbag --version
pygame-ce 2.5.8
Pygbag 0.9.3
```

Pygbag build:

```text
python -m pygbag --build browser-build
```

Result: build completed successfully. Files were written to
`browser-build/build/web`.

Local HTTP test:

```text
curl.exe -I http://127.0.0.1:8000
HTTP/1.0 200 OK
```

Browser runtime test:

- The Pygbag page was opened at `http://127.0.0.1:8000`.
- HTTP and the Pygbag shell loaded.
- The integrated browser remained on `Loading, please wait ...`.
- Console/network results showed Pygbag runtime resources being blocked in the
  browser environment, including cross-origin/COEP resource failures.
- Because the game canvas never reached the running state, no claim is made that
  mobile navigation, Nova, touch text entry, mission completion, or XP updates
  have passed browser/device testing.

Desktop launch smoke test and mission behavior tests were not replaced by this
browser test. The 22 existing unit tests cover mission completion and progression
logic in the desktop Pygame source.

## Remaining Limitations

- Android and iOS devices have not been physically certified.
- The Pygbag runtime must be proven outside the integrated browser environment.
- Browser clipboard and persistent browser saves require real-browser validation.
- Nova desktop speech uses Windows PowerShell and does not apply to mobile browsers.
- Browser audio and the on-screen keyboard require real-device testing.
- The Expo prototype remains separate and is not synchronized with desktop saves.
- Native app-store packaging has not been performed.

## Launch Commands

Desktop:

```powershell
cd G:\THREATFORGE
python app.py
```

Build the mobile browser target:

```powershell
cd G:\THREATFORGE
python -m pygbag --build browser-build
```

Serve the browser target locally:

```powershell
cd G:\THREATFORGE
python -m pygbag browser-build
```

Open:

```text
http://127.0.0.1:8000
```

Tests:

```powershell
cd G:\THREATFORGE
python -m unittest discover -s tests -v
python -m unittest discover -s online-server -p test_server.py -v
```
