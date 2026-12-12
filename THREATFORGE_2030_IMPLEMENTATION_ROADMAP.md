# THREATFORGE 2030 - Implementation Roadmap

## Roadmap principles

1. Preserve existing desktop and mobile behavior until replacements are tested.
2. Fix navigation and state reliability before visual expansion.
3. Build one complete mission engine pilot before attempting eleven levels.
4. Use mission definitions instead of duplicating gameplay code.
5. Keep every simulation fictional and local.
6. Prefer incremental modules over a destructive rewrite.
7. Add tests with every phase.
8. Wait for explicit approval before implementation begins.

## Phase 0 - Reliability and navigation

Deliverables:

- `exit` leaves gameplay/terminal and returns to a mission interface.
- ESC uses previous-screen history.
- A separate Quit Game action with confirmation.
- Window close and quit confirmation behavior.
- Command focus, Enter, Backspace, click, and text-input contract tests.
- Practice-mode switch that disables the mission countdown.
- Retry state reset for missions, evidence, scores, and timers.

Likely files:

- `app.py` initially.
- New `core/navigation.py`, `core/app_state.py`, and `core/persistence.py`
  after the monolith is stabilized.

Testing:

- unit tests for navigation, command input, ESC, quit, and retry;
- dummy-SDL rendering tests;
- a manual checklist for window close and fullscreen.

Completion criteria:

- no active mission is silently terminated by `exit`;
- ESC always follows a visible prior screen;
- quitting requires a separate confirmed action;
- replay resets mission state correctly.

## Phase 1 - Mission engine pilot

Deliverables:

- validated Level 1 Subdomain Exposure mission definition;
- schema version and mission identifier;
- deterministic synthetic Sublist3r-style simulation;
- phase state machine;
- evidence-board component;
- detection-rule panel;
- team-dialogue system;
- assessment and debrief;
- test, guided, and challenge mode selection.

Likely files:

- `missions/schema.py`
- `missions/definitions/level_01_subdomain_exposure.json`
- `missions/simulations/subdomain_exposure.py`
- `ui/components/evidence_board.py`
- `ui/components/detection_panel.py`
- `team/protection_team.py`
- mission engine and tests.

Testing:

- schema validation;
- phase transitions;
- deterministic output;
- evidence relationships;
- false-positive behavior;
- player decisions;
- hint progression;
- assessment scoring;
- retries and practice mode.

Completion criteria:

- one mission completes through all six blueprint phases;
- every completion step is interactively playable;
- no external action or real-file access occurs;
- the player can finish without terminal typing;
- a mission can be replayed without stale evidence or rewards.

## Phase 2 - Visual and world redesign

Deliverables:

- central THREATFORGE command environment;
- mission briefing environment;
- investigation environment;
- completion/debrief environment;
- original NOVA, SENTINEL, TRACE, and SHIELD visual system;
- idle, thinking, explaining, concerned, and success states;
- mission-map and sector presentation;
- reduced-motion and contrast options.

Likely files:

- Pygame UI modules;
- asset manifest;
- character-art specification;
- screen-specific layout components.

Testing:

- 1280x720 and 16:9 target resolutions;
- keyboard and mouse interactions;
- contrast and text-overflow checks;
- motion toggle behavior;
- visual snapshot or manual visual QA.

Completion criteria:

- the interface is visually identifiable as THREATFORGE;
- all four team roles appear consistently;
- controls remain readable and usable;
- no existing working path is removed.

## Phase 3 - Persistence and progression

Deliverables:

- versioned player profile;
- mission completion records;
- learning-progress records;
- evidence for save/resume;
- XP, level, badges, credits, and unlock state;
- settings and customization;
- atomic save/recovery behavior;
- migration for future save versions.

Likely files:

- `core/persistence.py`
- `core/profile.py`
- `core/progression.py`
- save validators and tests.

Testing:

- save/reopen;
- retry;
- corrupted save;
- schema migration;
- repeated completion;
- missing fields;
- atomic write failure.

Completion criteria:

- closing and reopening restores profile state;
- replay cannot award duplicate persisted rewards;
- settings and customization persist;
- interrupted missions can be resumed or explicitly abandoned.

## Phase 4 - Academy levels 1-11

Build each level through mission definitions and reusable components rather than
copying gameplay code. Tool names below describe the learning topic only; the
game must not run, clone, or provide operational instructions for those tools.

1. Command foundations and Subdomain Exposure - ten fictional, allowlisted
   training-console commands; synthetic asset discovery and ownership review.
2. Phishing awareness (Zphisher concept) - identify suspicious fictional
   login-page indicators; never create a credential-collection page.
3. Packet analysis (Wireshark concept) - inspect static sample telemetry only.
4. Public-information exposure (Harvester concept) - review invented records;
   never collect information from real people or services.
5. Camera privacy awareness (CamPhish concept) - recognize consent and device
   permission risks using static fictional screens; never access a camera.
6. Hash integrity - compare fixed sample values and explain safe storage;
   never crack or recover real credentials.
7. Password defense (John the Ripper concept) - learn password policy,
   rate-limiting, and authorized audit concepts without cracking hashes.
8. Metadata review (ExifTool concept) - inspect invented metadata records only.
9. Network inventory (Nmap concept) - map a toy network diagram; never scan.
10. Subdomain inventory (Sublist3r concept) - classify synthetic `.example`
    names; never query real domains.
11. Tunnel exposure (Ngrok concept) - review a fictional exposure scenario;
    never create or connect a live tunnel.

Each level requires:

- learning objectives;
- attack and synthetic output;
- detection rule and false-positive example;
- evidence board;
- team guidance;
- defensive decision;
- assessment;
- practice/guided/challenge modes;
- no real-world offensive implementation.

Testing:

- data validation;
- no external-system references;
- learner-completion paths;
- role-specific dialogue;
- assessment;
- safety review.

## Phase 5 - Mobile integration

Deliverables:

- mobile mission registry;
- adapter for validated mission definitions;
- Quiet Login migrated into the engine only if behavior is preserved;
- persistent mobile profile;
- save/resume;
- practice/challenge mode;
- Protection Team dialogue.

Testing:

- Expo lint and TypeScript;
- mobile unit tests;
- interaction tests;
- phone/tablet layouts;
- web layout;
- profile persistence.

Completion criteria:

- no demo-only profile/achievements remain for implemented missions;
- one mission is portable across desktop and mobile data concepts;
- mobile and desktop provide clear separate profile behavior until sync is designed.

## Phase 6 - Content and quality expansion

Deliverables:

- all 11 levels;
- 100-mission-capable mission data strategy;
- player curriculum recommendations;
- learning summaries;
- debrief certificates labeled as course completion only;
- accessibility audit;
- performance benchmarks;
- asset manifest;
- release and packaging checks.

Testing:

- every menu and mission;
- keyboard and mouse;
- common resolutions and mobile widths;
- no stale state;
- save/reload;
- retries;
- exit and quit;
- safety restrictions;
- exceptions and logs.

## Proposed architecture

```text
mission engine
  mission definitions
  mission validator
  simulation adapter
  round state machine
  detection evaluator
  evidence graph
  team dialogue
  assessment
  save/resume

desktop adapter
  Pygame event loop
  screen router
  evidence UI
  timeline UI
  team UI

mobile adapter
  Expo screens
  mission registry
  evidence UI
  profile store

shared content concepts
  mission schema
  event/evidence types
  detection types
  team dialogue types
  assessment types
  persistence version rules
```

Implementation should begin with one JSON-like mission definition in Python,
not a large framework. The desktop and mobile runtimes remain adapters until
mission behavior and persistence prove stable.

## Sequence and dependencies

```text
Navigation reliability
  -> mission pilot
  -> visual redesign
  -> persistence
  -> remaining levels
  -> mobile integration
  -> release testing
```

Visual redesign depends on stable screens and mission states. Persistence
depends on stable mission identifiers. Mobile integration depends on a validated
mission schema and save format.

## Major risks

| Risk | Response |
|---|---|
| Scope overload | Stop at a complete Level 1 pilot |
| Application rewrite | Preserve app.py as a compatibility entry point initially |
| Mission data complexity | Start with required fields and strict unknown-field policy |
| Unsafe offensive content | Synthetic-only mission data and code allowlists |
| Progress duplication | Reward state must use mission instance IDs and persisted ledgers |
| Character inconsistency | Lock a shared character specification and asset manifest |
| Timer pressure | Default to practice/guided, optional challenge timers |
| Mobile divergence | Share mission schema concepts, not unstable UI code |
| Save corruption | Atomic writes, schema version, backup, and validator |
| Testing growth | Add focused tests per engine component |

## Recommended first implementation milestone

After human approval:

**A safe, replayable, persistent-free Level 1 desktop prototype** with:

- one Subdomain Exposure mission;
- no external access;
- no terminal dependency;
- all six Round Engine phases;
- NOVA, SENTINEL, TRACE, and SHIELD dialogue;
- practice, guided, and optional challenge modes;
- assessment;
- navigation and retry fixes.

Persistence is included in the next milestone because the mission state machine
must first be stable enough to serialize.
