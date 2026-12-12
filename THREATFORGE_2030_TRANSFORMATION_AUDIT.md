# THREATFORGE 2030 Transformation Audit

**Audit date:** 2026-11-26
**Scope:** Python/Pygame desktop game, Expo/React Native companion app, routes,
mission data, UI components, tests, configuration, and product/design documents.
Generated dependencies and build output were excluded from source findings.

## Executive summary

THREATFORGE is two separate products in one workspace: a Pygame desktop
prototype and an Expo app. Both use fictional/local scenarios, but their
profiles and mission state are not shared. The desktop has broader menus and
multiple team-mode exercises; the mobile app has two playable investigations,
with Academy Level 1 still a smaller command-led lesson. Neither app yet
implements the complete product vision described in the blueprints.

The strongest existing mobile experience is **The Quiet Login**, which already
has evidence collection, clue correlation, timeline reconstruction, defensive
choices, stage feedback, and scoring. Academy Level 1 has a beginner-friendly
English/Roman Urdu presentation, a synthetic command allowlist, and a mentor
visual, but its original game loop was too easy to bypass at assessment time,
its “evidence” list represented completed commands rather than findings, and
its selected Challenge mode did not have a timer.

This pass preserves both runtimes and routes. It fixes a mobile type error,
makes the Level 1 knowledge assessment a required phase, adds an accessible
suggested-action path that does not require typing, implements the Challenge
countdown/failure/retry path, and changes the board to reveal synthetic findings
as the player collects them. The changes pass lint and type checking; the
desktop regression suite also passes.

No critical security defect was observed in the inspected source. This is a
product/engineering audit, not a penetration test or a formal security review.

## Severity summary

| Severity | Findings |
|---|---|
| CRITICAL | None identified in the inspected source. |
| HIGH | No verified high-severity production outage or unsafe external action found. The mobile app still lacks automated behavioral tests and persistent state; these are release risks, but are not classified as critical. |
| MEDIUM | Mission state and content are component-bound; most missions and progression are previews/demo data; mobile profile and mission state do not persist; character roles and detection learning are incomplete; accessibility and native-device QA are incomplete. |
| LOW | Documentation/test counts are stale; Roman Urdu strings are not native Urdu script; visual identity and responsive behavior have not had formal snapshot/contrast review. |

## Architecture and inventory

### Desktop

- Entry point and application implementation: [`app.py`](./app.py)
- Dependency: [`requirements.txt`](./requirements.txt)
- Automated tests: [`tests/test_gameplay.py`](./tests/test_gameplay.py)
- Runtime: one Pygame event loop with module-level global state, procedural
  drawing, in-memory mission state, command handling, and screen navigation.
- The game includes campaign, Red/Blue/Purple Team, Digital Forensics, and
  Training flows, plus missions, store, profile, options, loadout, and other
  screens.
- Navigation now includes page history, `exit` back to missions, and a separate
  quit confirmation. The existing suite covers these paths.
- Rewards, store credits, options, equipment, and completion counts are
  session-only. The README documents this limitation.

### Mobile

- Expo Router entry/configuration: [`mobile-app/app/_layout.tsx`](./mobile-app/app/_layout.tsx),
  [`mobile-app/app.json`](./mobile-app/app.json), and
  [`mobile-app/package.json`](./mobile-app/package.json)
- Routes/screens: Home, Missions, Teams, Profile, The Quiet Login, and Academy
  Level 1.
- Mission logic/data: [`mobile-app/features/quiet-login/game.ts`](./mobile-app/features/quiet-login/game.ts)
  and [`mobile-app/features/subdomain-exposure/game.ts`](./mobile-app/features/subdomain-exposure/game.ts)
- Mission UI: [`mobile-app/components/QuietLoginInvestigation.tsx`](./mobile-app/components/QuietLoginInvestigation.tsx)
  and [`mobile-app/components/SubdomainExposureMission.tsx`](./mobile-app/components/SubdomainExposureMission.tsx)
- Expo SDK 57, React Native 0.86, TypeScript strict mode, and Expo Router.
- Mission progress is React component state. No persistence provider, profile
  storage, or desktop synchronization was found.
- No project-owned mobile unit or interaction test suite/test script was found.
- Native iOS/Android builds and device certification have not been verified.

### Product documentation

- The roadmap, product blueprint, Level 1 design, and Round Engine blueprint
  describe the intended mission engine and safety boundaries.
- [`THREATFORGE_CURRENT_STATE_AUDIT.md`](./THREATFORGE_CURRENT_STATE_AUDIT.md)
  predates this audit and contains stale test counts/findings; use this document
  for the audit snapshot in this iteration.
- README currently reports 8 desktop tests; the inspected test module now
  contains 11 test methods.

## Findings

### HIGH

No verified high-severity production failure or external-action vulnerability
was found during this source and test audit. The following reliability fixes
were discovered and addressed in this implementation pass:

1. **Academy Level 1 failed strict TypeScript checking.** The command submission
   handler shadowed the active mission-command object with a string, then read
   `.command` from that string. This is fixed by keeping the submitted input
   distinct from the current command definition.
2. **The knowledge check was not an actual gate.** Selecting an answer displayed
   immediate correctness feedback, and the level was already marked complete.
   The lesson now transitions to assessment after all command steps and only
   completes after a correct submitted answer. Incorrect answers explain the
   evidence gap and can be retried.
3. **Challenge mode advertised speed but had no timer.** It now provides a
   three-minute countdown covering command steps and assessment, with an
   explicit retry/exit state when time expires.
4. **The lesson depended on terminal typing.** A visible, accessible suggested
   action now runs only the currently allowlisted training command; typed input
   remains available.

### MEDIUM

1. **No reusable mission-definition engine.** Content, mission state, UI, and
   progression are still coupled in large components. The mobile Quiet Login
   screen is approximately 2,750 lines; Academy Level 1 is approximately 1,200
   lines. Mission content is not yet a versioned, validated registry.
2. **The Level 1 loop is not yet the complete six-phase blueprint.** It now has
   a scenario-specific detection condition, threshold note, false-positive
   explanation, collected synthetic finding cards, a required final knowledge
   check, and a debrief. Interactive evidence correlation, four-role
   context-aware dialogue, and a distinct defensive consequence simulation
   remain to be implemented.
3. **Characters are incomplete.** NOVA appears as static guidance/illustration;
   SENTINEL, TRACE, and SHIELD do not yet have integrated, context-aware mobile
   interactions and consistent character states.
4. **Progression is not backed by demonstrated learning records.** Desktop XP
   is session-only. Mobile profile totals, achievements, leaderboards, and
   several home-screen activity values are demo data, explicitly labeled in
   some screens. There are no persisted unlocks, streaks, or learning reports.
5. **Mission availability is limited.** Academy Levels 2–11 and several
   mission cards are previews. Desktop mission titles share broad mode
   workflows rather than being driven by individually validated definitions.
6. **Accessibility and responsiveness need systematic verification.** Some
   controls have accessibility roles, but labels, keyboard/focus behavior,
   screen-reader flow, reduced motion, contrast, and small-screen overflow are
   not covered by automated checks.
7. **Mobile behavior has no regression suite.** Expo lint and TypeScript checks
   are available; no mobile unit/interaction test runner or project-owned test
   files were found. Browser inspection can catch regressions but is not a
   substitute for repeatable interaction tests.
8. **Release readiness is unknown.** Web preview works in development, but
   production export, native builds, installation, and device-level QA have not
   been verified in this audit.

### LOW

1. Several Roman Urdu strings mix English security terms and are not an Urdu
   script localization. The rest of the app remains English-only.
2. The visual system has a coherent dark-blue/cyan foundation and some original
   procedural art, but there is no shared asset manifest or formal
   visual-regression/contrast review.
3. Desktop documentation and the older audit need reconciliation with the
   current 11-test suite and navigation state.

## Safety and data handling observations

- The inspected desktop command handler uses an in-memory virtual file system
  and synthetic outputs; no subprocess or external network execution was found
  in the reviewed gameplay path.
- Academy Level 1 validates commands against the fixed lesson command at the
  current step. The new suggested-action control calls that same evaluator.
- Mobile scenarios use fictional records and training-only output. No live
  domain lookup, real-file access, credential capture, or camera/network action
  was found in the inspected mission code.
- These observations describe source behavior; they are not a formal security
  certification.

## Verification run for this audit

| Check | Result |
|---|---|
| `python -m unittest discover -s tests -v` (project virtual environment) | PASS — 11 tests |
| `npx tsc --noEmit` in `mobile-app` | PASS after the Level 1 type fix |
| `npm run lint` in `mobile-app` | PASS |
| Expo web interaction check | PASS — mode selection, suggested actions, evidence/detection updates, assessment retry/pass, Urdu switch, and replay reset |
| 390 × 844 web viewport | PASS — mission title and start action remain visible |
| Challenge timer | PASS — 03:00 appears and decrements; the full three-minute expiry was not waited through |
| Native iOS/Android build and device checks | NOT RUN |
| Mobile automated interaction tests | NOT AVAILABLE |

## Recommended implementation sequence

1. **Finish and test the Level 1 pilot.** Add a focused mobile test harness,
   separate mission data/evaluation from the screen, and test assessment
   gating, challenge expiry, retry reset, hint behavior, and language switching.
2. **Complete the learning loop.** Add a readable scenario-specific detection
   rule and false-positive lesson; make evidence collection and correlation
   meaningful; add role-specific NOVA/SENTINEL/TRACE/SHIELD guidance; keep the
   final assessment evidence-based.
3. **Introduce a small mission contract.** Define required fields, schema
   version, mission ID, objective/evidence/decision/result types, and validation
   before migrating the second mission. Preserve existing screen routes.
4. **Add reliable local progression.** Persist versioned mobile profile and
   mission results with migration/recovery tests. Treat demo rankings and
   achievements as demo until backed by real local records; do not imply
   certification.
5. **Build character and visual systems incrementally.** Establish original,
   consistent role visuals and meaningful interaction states, then improve
   mission environments and motion/contrast controls without replacing
   working navigation.
6. **Expand learning paths only after the pilot is stable.** Use reusable
   definitions and safe synthetic simulations; label previews honestly and
   avoid copying another product's interface or content.
7. **Release verification.** Add responsive, accessibility, web production
   export, and native-device checks; update README and the older state audit
   after test coverage and build support are established.

This sequence keeps the Python desktop and Expo app as separate adapters until
their mission behavior and data contracts are stable. It avoids a destructive
rewrite and prioritizes a complete, tested Level 1 experience before expanding
the curriculum.
