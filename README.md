# THREATFORGE

**Think Like an Attacker. Defend Like a Pro.**

THREATFORGE is a fictional cybersecurity training game built with Python and
Pygame. The desktop game launched by `python app.py` is the canonical version.
It uses local-only scenario data and does not connect to a network, inspect
real files, scan systems, or perform attacks.

## Run locally

1. Install Python 3.9 or newer.
2. From this folder, create and activate a virtual environment if desired.
3. Install the game dependency:

   ```text
   python -m pip install -r requirements.txt
   ```

4. Launch the game:

   ```text
   python app.py
   ```

## Gameplay and controls

### First time playing

1. From Home, click **Start Learning**. It opens the first Academy lesson,
   **Subdomain Exposure**.
2. Read the briefing and click **Play This Mission**. Practice mode is the
   default and has no countdown; use `hint` whenever you need help.
3. After finishing the lesson, return Home and click **Start Campaign** to
   begin the first campaign mission. **Investigate** opens fictional evidence
   cases; **Defend** opens Blue Team training.

- Use the mouse or **Up/Down** and **Enter** to navigate menus and mission lists.
- Select **CAMPAIGN** for the introductory red/blue exercise, or use
  **MULTIPLAYER** to choose a local team scenario.
- **CO-OP** opens the local Purple Team analysis exercise. **TRAINING** opens
  guided lessons.
- Red Team/Campaign: use `help`, `cd red_team`, `ls`, then `zphisher`. This
  command only records a fictional event in the in-memory training simulation.
- Blue Team: use **RUN SCAN** (`wireshark`) before **CONTAIN ALERT** (`block`).
- Purple Team: complete `review`, `gap`, then `recommend`.
- Digital Forensics: complete `hash evidence.log`, `metadata evidence.log`,
  `timeline`, `compare audit.txt`, and `report`. These are fixed fictional
  case records; commands do not access local files.
- Blue Team Academy: play the Subdomain Exposure lesson using ten fixed
  commands, then complete its evidence-based assessment. The Quiet Login case
  has four scored investigation decisions. Both use fictional records only.
- Most missions have a countdown. Academy Level 1 offers Practice, Guided, and
  three-minute Challenge modes; Challenge disables hints. Quiet Login has an
  optional ten-minute target that does not end the mission. Successful
  exercises add XP and field credits; store purchases use those credits only.
- Press **Enter** to submit a focused command, **Esc** to return to the menu,
  **F11** to toggle fullscreen, and **Page Up/Page Down**, the mouse wheel,
  **Home**, or **End** to review gameplay telemetry.
- Resizing preserves the 16:9 game layout, including at 1280×720, 1600×900,
  and 1920×1080.

## Multiplayer and limitations

The Python game has no online matchmaking, server, or real multiplayer
session. Score, XP, customization, and currency are stored in the local
`threatforge_save.json` file. The desktop app has no browser build.

## Mobile prototype

The existing Expo project in `mobile-app` is retained as a prototype and is
not required to play the canonical Python game. Its two offline missions,
Subdomain Exposure and The Quiet Login, are now available in the Python
mission flow. The Expo app remains a separate, optional companion and its
profiles do not sync with desktop. The other academy levels are previews and
are not playable yet. Level 1 supports English and Roman Urdu; the rest of the
mobile app remains English-only. Native store builds/device certification have
not been performed.

The mobile prototype also contains an initial online co-op experiment for
Academy Level 1. It uses the separate in-memory WebSocket service in
`online-server`; configure
`EXPO_PUBLIC_COOP_SERVER_URL` in `mobile-app/.env.local` with a secure `wss://`
URL before testing over the internet. The service is not production-ready yet:
it has no player authentication, rate limiting, persistent rooms, or reconnect
handling, and it is not connected to the Python game. See
`online-server/README.md`.

To run the mobile app from the `mobile-app` folder:

```text
npm ci
npm run web
```

Android and iOS development launches are available through `npm run android`
and `npm run ios`.

## Tests

Run the desktop regression and mobile-port tests with:

```text
python -m unittest discover -s tests -v
```

Run the co-op server protocol tests separately:

```text
python -m unittest discover -s online-server -p test_server.py -v
```

The Expo prototype can be checked from `mobile-app` with `npm run lint` and
`npx tsc --noEmit`. These checks do not replace testing on real Windows,
Android, or iOS devices.

## Optional Windows executable packaging

PyInstaller can package the Pygame desktop app. From a clean virtual environment:

```text
python -m pip install -r requirements.txt
python -m pip install pyinstaller
python -m PyInstaller --clean --collect-all pygame --onefile --windowed --name THREATFORGE app.py
```

The executable is written to `dist\THREATFORGE.exe`. Test that executable on a
clean Windows machine before distributing it. Packaging has not been performed
or certified as part of this source project.
