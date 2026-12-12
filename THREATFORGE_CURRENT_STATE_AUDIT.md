# THREATFORGE 2030 - Current State Audit

Audit scope: existing desktop Pygame project, Expo mobile project, tests,
blueprint documents, README, dependencies, and source inventory.

## Executive summary

THREATFORGE already has a usable desktop prototype and a more complete single
mobile investigation. The desktop has a polished command-oriented presentation,
multiple modes, menu navigation, mission timers, store interactions, and basic
progress counters. The mobile app has a first playable Blue Team investigation
with evidence collection, correlation, timeline reconstruction, decisions,
scoring, and feedback.

The project is not yet the 11-level learning game described by the
transformation blueprint. It lacks a reusable mission engine, persistent
profiles, save/resume, real learning tracks, full Protection Team behavior,
and most planned mission content.

No offensive capability was identified in the inspected source. The desktop
console uses a synthetic virtual file system and action names. The mobile
mission uses invented accounts and telemetry. The existing source does not
appear to execute external shell commands or access real system files.

## Project inventory

| Area | State |
|---|---|
| Desktop application | [app.py](/G:/THREATFORGE/app.py), a 1,687-line Pygame application |
| Desktop dependency | `pygame-ce>=2.5.0` in [requirements.txt](/G:/THREATFORGE/requirements.txt) |
| Desktop tests | 8 tests in [test_gameplay.py](/G:/THREATFORGE/tests/test_gameplay.py) |
| Mobile application | Separate Expo/React Native project under [mobile-app/](/G:/THREATFORGE/mobile-app) |
| Mobile mission data | [game.ts](/G:/THREATFORGE/mobile-app/features/quiet-login/game.ts) |
| Mobile investigation UI | [QuietLoginInvestigation.tsx](/G:/THREATFORGE/mobile-app/components/QuietLoginInvestigation.tsx) |
| Product blueprint | [THREATFORGE_PRODUCT_BLUEPRINT.md](/G:/THREATFORGE/THREATFORGE_PRODUCT_BLUEPRINT.md) |
| Round blueprint | [THREATFORGE_ROUND_ENGINE_BLUEPRINT.md](/G:/THREATFORGE/THREATFORGE_ROUND_ENGINE_BLUEPRINT.md) |

The technical architecture and zero-to-advanced curriculum documents named in
the transformation prompt do not currently exist.

## Desktop audit

### Fully implemented or substantially working

- Pygame application startup and fixed 16:9 logical canvas.
- Resizable 1280x720, 1600x900, and 1920x1080-style rendering.
- Procedural midnight/cyan visual environment and operative illustration.
- Main menu, mission selection, multiplayer/team selection, store,
  customization, loadout, options, profile, credits, and notification screens.
- Menu and mission keyboard navigation.
- Mouse hitbox routing.
- Command input, scrollback, and optional terminal commands.
- Mission countdown handling.
- Campaign/Red Team scan-and-containment flow.
- Blue Team active-alert flow.
- Purple Team review-gap-recommend flow.
- Digital forensics hash, metadata, timeline, compare, and report flow.
- Mission completion and session XP/credits rewards.
- Replay from the completion/failed screens.
- Session store purchases and cosmetic slot cycling.
- A recently replaced geometric robot/NOVA-style companion.
- Synthetic action names and no identified external command execution.

These behaviors are supported by 8 passing desktop unit tests.

### Partially implemented

- Mission diversity is limited. Mission titles differ, but workflows are mostly
  selected by team mode rather than mission definition.
- Training cards deploy team gameplay instead of a separate structured curriculum.
- NOVA is not a complete Protection Team. The desktop only labels a team mascot
  and the mobile app has static mentor-preview text.
- SENTINEL, TRACE, and SHIELD do not have independent identities or mission roles.
- Clickable operations exist for only a subset of workflows.
- The in-game tutorial is short and mostly terminal-oriented.
- Detection explanations are implicit in command output and not presented as a
  reusable detection-rule component.
- Evidence inspection is mostly fixed text rather than an interactive board.
- Mission timers are fixed values derived from mission metadata.
- Guided, practice, and challenge modes do not exist as persistent mode systems.
- The 11-level academy is not represented.
- The separate mobile app is not integrated into desktop game state.

### Missing

- Validated mission data definitions and mission versioning.
- A reusable state machine for Attack, Detection, Investigation,
  Collaboration, Protection, and Assessment.
- Detection evaluation and scenario-specific threshold components.
- Save/resume and local profile persistence.
- A persistent 11-level learning track.
- Level 1 Sublist3r and remaining proposed levels.
- Persistent mission completion, unlocks, achievements, and learning progress.
- Real character assets and consistent state animations for NOVA, SENTINEL,
  TRACE, and SHIELD.
- Interactive incident maps, investigation environments, briefing sequences,
  and mission debrief environments.
- Configurable practice/challenge timers.
- Assessment/question content tied to mission evidence.
- Mission version migrations.
- Mobile mission and profile synchronization.
- A formal asset manifest.

### Broken or risky behavior

- `exit` sets `game_running = False`, terminating the application instead of
  leaving the terminal or returning to mission navigation.
- Escape closes the entire app when already on the menu.
- Escape from child screens goes directly to the menu rather than returning
  through a navigation-history stack.
- There is no separate Quit Game confirmation.
- Window quit is immediate and does not use a confirmation.
- Save/confirm controls store values only in memory despite being presented as
  loadout/customization actions.
- Store, XP, player level, missions completed, options, and owned items reset
  after closing.
- Mission reward behavior is guarded against duplicate calls for a session, but
  replay behavior resets the guard and still has no persistent award ledger.
- `MUSIC` and `SOUND FX` are toggleable options, but no audio implementation
  was found.
- There is no formal previous-screen stack.
- Command focus can change with mouse/text input; it has no tested focus-loss
  and refocus contract outside the gameplay unit tests.
- No automated test proves actual window quit, fullscreen, or ESC behavior.

### Redesign candidates

- The app's global state and monolithic rendering/event loop should become
  separate modules only after current reliability issues are fixed.
- The mode-name/workflow branching should become mission-definition-driven.
- `NOVA-07` text and the compact procedural robot need a consistent four-person
  Protection Team identity rather than team-specific mascot variants.
- Mission briefings, evidence, detection, and assessment should move out of
  hardcoded console text.
- The desktop and mobile projects should share mission-schema and persistence
  concepts, but do not need to share runtime code initially.

## Mobile audit

### Fully implemented

- Expo Router navigation between home, missions, teams, and profile.
- The Quiet Login playable investigation.
- Mission briefing and optional 10-minute countdown.
- Evidence inspection and collection.
- Suspicious-event marking.
- Two-clue correlation.
- Timeline reconstruction.
- Response and conclusion decisions.
- Animated stage transitions.
- Stage feedback and score/XP calculation.
- Play-again and return-to-missions flows.
- Expo lint and TypeScript checks pass.

### Partially implemented

- Mission cards represent only one playable mission: The Quiet Login.
- Four other mission cards are briefing previews only.
- Teams and profile screens are polished but mostly static/demo data.
- Leader standings, focus, achievements, and profile totals are explicitly demo.
- The experience is card/panel-oriented and does not provide a distinct
  3D-like incident environment or mission map.
- Accessibility roles are partially present, but consistent labels, hints,
  focus order, and screen-reader verification are not complete.
- No save/resume, profile persistence, or mission-completion storage was found.
- No app-level Protection Team beyond Quiet Login static support.

### Missing

- Remaining 10 learning levels.
- Mission engine and mission registry.
- Evidence and detection schemas.
- Cross-mission progression.
- Persistent profile and achievements.
- Save/resume.
- Background timer/restart semantics.
- Character reactions tied to player decisions.
- Mobile-to-desktop profile interoperability if selected as a product goal.

## Testing audit

Desktop:

- 8 tests pass.
- Coverage is concentrated on core commands, mission completion, timer expiry,
  store, navigation, and rendering.
- No tests cover exit behavior, ESC history, save/reload, invalid mission data,
  duplicate replay rewards, or every visible control.

Mobile:

- Expo lint passes.
- TypeScript type-check passes.
- No mobile unit or interaction test files were identified.
- No automated evidence validation or save/resume tests exist.

## Architecture assessment

The desktop is currently:

- one Pygame event loop;
- module-level global state;
- one source file with rendering, navigation, mission logic, and command logic;
- constants and mission lists used directly by multiple screens;
- no persistence boundary;
- no mission-definition parser or validator.

The mobile app is currently:

- Expo Router screens;
- React component state;
- a separate Quiet Login domain model;
- hardcoded mission preview data;
- no persistence provider or shared mission engine.

The proposed architecture should introduce small modules only after first-fix
reliability work:

```text
desktop/
  app.py                     Compatibility entry point
  core/app_state.py          Profile and runtime state
  core/navigation.py         Screen history and transitions
  core/persistence.py        Versioned local saves
  core/mission_engine.py     Round state machine
  missions/schema.py         Mission definition validation
  missions/definitions/      Versioned mission JSON or typed data
  missions/simulations/      Synthetic tool evidence/simulations
  team/protection_team.py    NOVA, SENTINEL, TRACE, SHIELD dialogue
  ui/screens/               Existing Pygame screens
  ui/components/            Evidence, timeline, detection, and result widgets

mobile/
  src/profile/               Persistence and profile state
  src/mission-engine/        Shared mission concepts and Quiet Login adapter
  src/missions/              Mission definitions
  src/team/                  Protection Team data and components
```

Start with typed/Python data definitions and a direct Pygame adapter. Do not
share the desktop and mobile UI implementations in the first milestone.

## Safety assessment

Verified positive properties:

- README declares local-only operation.
- Desktop virtual file system is in memory.
- Desktop commands synthesize output and do not call subprocesses.
- Mobile evidence and accounts are invented.
- No real credential collection or external network code was found.

Required future guardrails:

- explicitly ban shell/process/network APIs in mission implementations;
- validate mission definitions against an allowlist;
- never execute mission strings as code;
- never accept free-text commands as shell input;
- store only synthetic addresses, hashes, and event fields;
- clearly label scenario-specific thresholds and uncertainty;
- include authorized-response and false-positive language in defensive missions.

## Risk register

| Risk | Impact | Mitigation |
|---|---|---|
| Hardcoded mode logic | New missions duplicate code | Versioned mission definitions and engine |
| Global Pygame state | Save/retry/navigation bugs | State containers and transition service |
| No persistence | Progress loss | Atomic versioned JSON save in a user data directory |
| Monolithic app.py | Slow and risky changes | Preserve entry point initially, extract modules incrementally |
| Card-heavy mobile UI | Weak immersive identity | Add mission environment and board components after engine |
| Prototype characters | Poor world consistency | Character specification and original asset plan |
| Desktop/mobile drift | Duplicate missions and progress | Shared schema concepts and separate adapters |
| Terminal dependence | Beginner barrier | Add click-first evidence and optional terminal interaction |
| Fixed timers | Unnecessary pressure | Practice, guided, challenge modes |
| Insufficient testing | Release regressions | Expand unit, rendering, navigation, persistence, and safety tests |

## Recommended first milestone

Implement **Level 1 - Subdomain Exposure** as a complete, isolated desktop
round engine pilot.

Before broader implementation:

1. Fix exit and ESC behavior.
2. Add a basic navigation history and quit confirmation.
3. Add practice mode.
4. Add a versioned save service for player and mission state.
5. Extract one mission-definition schema and one deterministic simulation adapter.
6. Add the Pygame evidence board and detection panel.
7. Integrate NOVA, SENTINEL, TRACE, and SHIELD dialogue.
8. Add assessment, retry, and debrief.
9. Do not begin Levels 2-11 until the pilot passes usability and safety tests.
