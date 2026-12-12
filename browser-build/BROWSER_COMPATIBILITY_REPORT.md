# THREATFORGE Browser Compatibility Audit

## Scope and inspection

This audit covers only the copied game in `browser-build`.

- `main.py`: 5,937 lines and 2,913,883 bytes. The source was reviewed in bounded sections. Line 802 is a 2,608,361-character `NOVA_PNG_B64` assignment; its Base64-only form and surrounding code were checked without dumping the embedded image data.
- `assets/team_blue.png`
- `assets/team_forensics.png`
- `assets/team_purple.png`
- `assets/team_red.png`

The copied directory contains no `requirements.txt`, `pyproject.toml`, Pygbag configuration, or other Python source/dependency manifest. The four referenced team images are present. Nova artwork is embedded in `main.py`; `assets/nova.png` is an optional override and is absent. `assets/fonts/SpaceMono-Regular.ttf` is also absent, but `USE_MONO_FONT` is `False`, so the code uses system-font fallbacks. Music and sound effects are generated in Python; no audio files are referenced.

## Dependency summary

`main.py` imports Python standard-library modules (`array`, `base64`, `io`, `json`, `math`, `os`, `random`, `shutil`, `subprocess`) and the external `pygame` module. Pygbag is not declared or pinned inside `browser-build`; therefore the requested Pygbag 0.9.3 toolchain cannot be confirmed from the copied project files.

Pylance reported no unresolved imports for the copied source. Its separate installed-module inventory selected `G:\\THREATFORGE\\.venv\\Scripts\\python.exe`, outside the permitted folder, so that inventory is not evidence that the copied project has a browser-compatible dependency environment. `websockets` appeared in the Pylance import summary but is not imported by `browser-build/main.py`.

## Compatibility findings

### Confirmed porting blockers

1. **Synchronous main loop** (`main()` near line 5831; loop near 5870-5932). The game uses a normal `def main()`, a blocking `while game_running`, and `clock.tick(60)`. There is no `asyncio`, `async def`, or `await` in the copied source. Pygbag needs the game loop to yield to the browser event loop; this loop must be converted before a browser build can run reliably.

2. **Windows-only Nova speech** (around lines 5308-5345). `speak_nova()` invokes `powershell.exe` and `.NET System.Speech` through `subprocess.Popen`. The non-Windows branch disables speech with a notification, so Nova voice will not work in a browser. The PowerShell process and polling logic are not browser/WASM capabilities.

3. **Browser persistence is not configured** (paths at lines 26-31; save/profile operations around lines 857-1010). Saves assume writable files beside `main.py`, create `player_saves`, call `os.fsync`/`os.replace`, and may copy the legacy save with `shutil.copyfile`. A browser virtual filesystem is not automatically durable across reloads. No persistent browser storage mount or synchronization is configured in this copy; profile creation and save survival need a browser-specific persistence solution.

4. **Clipboard access is platform-dependent** (around lines 5722-5735 and initialization near 5844). The game initializes `pygame.scrap` and reads the system clipboard for Ctrl+V. The code catches `pygame.error`, but browser clipboard access is permission- and user-gesture-dependent and cannot be assumed to work. Pasting commands is therefore not reliable in the browser as written.

5. **Keyboard/text entry and touch input need adaptation** (around lines 5863, 5906-5928). Text entry uses `pygame.key.start_text_input`, `pygame.TEXTINPUT`, and keyboard shortcuts. Click handling is based on `pygame.MOUSEBUTTONDOWN`; there are no explicit finger/touch event handlers. Browser keyboard focus and the mobile on-screen keyboard are not connected to the drawn command field, so command entry on mobile is a blocker until browser text input and touch behavior are verified/adapted.

6. **Desktop window/display assumptions** (around lines 5496-5504 and 5836-5898). Startup queries `pygame.display.Info()`, creates a `RESIZABLE` window, sets a native caption, handles `VIDEORESIZE`, and toggles fullscreen with `set_mode((0, 0), pygame.FULLSCREEN)`. A browser owns the canvas and window; native resizing, caption, and fullscreen semantics do not map directly. The fixed 1600x900 logical canvas and letterbox scaling also need to be checked against the browser viewport.

### Browser runtime risks requiring later validation

- **Mixer/audio startup** (around lines 5359-5415 and startup near 5834-5860). `pygame.mixer` is initialized before any user interaction, then generated PCM sounds are played and ambient music starts. Browser autoplay/audio-context policies may block startup audio; the code catches `pygame.error` and clears its sounds, which can leave the game silent. Pygbag's mixer behavior for this exact configuration has not been tested.
- **Frame-time/performance**. The game redraws a 1600x900 software-rendered canvas at up to 60 FPS and creates many surfaces/effects. Pygbag/browser and mobile performance cannot be established without a build and runtime test, which were explicitly not run.
- **Pygbag version/tooling**. There is no local dependency declaration or Pygbag configuration identifying version 0.9.3. No Pygbag build was run, so packaging, WebAssembly import support, browser audio, storage, and canvas behavior remain unverified.

## Safe static checks performed

- Pylance file syntax check on `browser-build/main.py`: **no syntax errors found**.
- Pylance import analysis on the copied workspace: **no unresolved imports reported**. The environment caveat above applies; no claim is made that Pygbag 0.9.3 or browser-compatible `pygame` is installed for this copy.
- Source/file inventory and API-reference searches were limited to `browser-build`.
- The game was not run, and no Pygbag build was attempted.

## Change record

- Newly created: `BROWSER_COMPATIBILITY_REPORT.md`
- Python game code and copied assets: unchanged.
- Root `app.py`: not accessed or modified during this audit; it was outside the permitted work scope.

Implementation fixes are intentionally not included. Await approval before changing any copied game code.
