# THREATFORGE Browser Compatibility Report

## Scope

This report covers the Pygbag build of the original Pygame game in
`browser-build/`. The desktop source remains `app.py`. The separate Expo
prototype is not the browser game described here.

## Architecture and compatibility

- Pygbag 0.9.3 packages the browser-compatible Pygame copy.
- The browser copy retains the original mission and progression logic, Nova,
  assets, navigation, and gameplay screens.
- Browser-specific code adapts display sizing and routes touch events into the
  existing game controls.
- The generated browser page and Pygbag runtime files are served from the same
  local origin. The build helper caches the runtime and applies the local paths.
- The logical game layout is landscape 1600x900. A portrait browser viewport
  displays that landscape game with letterboxing rather than a dedicated
  portrait layout.

## Checks performed

- `python -m py_compile app.py browser-build\main.py tests\test_gameplay.py tests\test_mobile_mission_port.py`:
  passed.
- `python -m unittest discover -s tests -v`: 25 tests passed.
- `python browser-build\build_web.py`: Pygbag 0.9.3 build completed.
- The rebuilt page loaded in the integrated browser from a local HTTP server.
  Profile creation, the Home dashboard with Nova, and opening the Hidden Signal
  gameplay screen were exercised.
- Trophy win/loss drawing, result-footer wiring, and reduced-motion behavior
  passed automated regression tests.

The browser session logged non-fatal environment warnings, including an audio
API deprecation and device-pixel-ratio notice. No physical Android or iOS device
was tested, and the browser session did not complete a mission after this
trophy change.

## Limitations

- No native Android APK/AAB or iOS package is produced by this browser build.
- Real touch interaction, on-screen keyboard behavior, audio policies, browser
  persistence across reloads, clipboard access, and performance require
  physical-device testing.
- Windows PowerShell-based Nova speech is not available in a browser.
- Offline operation is not guaranteed because the browser game depends on
  Pygbag/Pygame WebAssembly runtime assets.
- The browser copy and desktop source are separate files and must be kept in
  sync for shared game changes.

## Run locally

```powershell
cd G:\THREATFORGE
python browser-build\build_web.py
python -m http.server 8000 --directory browser-build\build\web
```

Open `http://127.0.0.1:8000` in a browser.

