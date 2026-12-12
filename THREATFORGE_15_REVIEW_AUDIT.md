# THREATFORGE — 15-Lens Quality and Release Audit

**Review date:** 2026-12-04
**Scope:** Desktop Pygame game, current mission registry, mobile prototype, and co-op WebSocket prototype.
**Review method:** Source inspection, headless runtime/render checks, desktop/mobile/server regression checks, and a standards-oriented curriculum review. The 15 rows below are professional review lenses, not interviews or approvals from 15 real people.

## Overall finding

THREATFORGE is a functioning **local cybersecurity training prototype**. The desktop contains 16 scenario definitions across an 11-mission simulated campaign, three fictional forensics cases, and two Academy cases. The desktop lesson commands operate on fixed scenario data; inspection found no shell/process execution or live network scanning in the desktop mission path.

This audit found and fixed two concrete reliability problems: the transition fade could pass an invalid alpha value to Pygame, and a failed disk save was silently ignored (including when quitting). The old desktop tests were written for a previous API and contaminated shared state; they have been replaced with current regression checks. The current local checks pass.

**Release verdict:** suitable for continued supervised prototype evaluation; **not independently certified or ready to claim international/professional release quality**. The mobile profile still presents explicitly labeled demo data, the online co-op server lacks production protections, and no real-device, accessibility, learner, or independent professional review was performed.

## Fifteen professional review lenses

| # | Review lens | Finding | Status |
|---:|---|---|---|
| 1 | Desktop software quality | Main desktop app is still a large, single-file Pygame application with global state. It works, but feature changes can affect unrelated screens. | Improvement needed |
| 2 | Runtime reliability | A future transition timestamp could make fade alpha invalid and crash drawing. Fade alpha and scanline position are now clamped; the edge case is covered by a regression test. | Fixed |
| 3 | Mission engine and data quality | 16 mission records have unique IDs, non-empty briefs, phases, steps, and typed command lists in the checked registry. A registry regression test now guards those basics. This does not certify every lesson's subject matter. | Checked; content review remains |
| 4 | Beginner learning design | Learn, Investigate, and Defend open the actual first Academy, forensics, and defensive-training destinations, with hover guidance in English/Roman Urdu. Home now leads a new player to Academy first and switches to the campaign CTA after the first lesson. | Fixed and checked |
| 5 | Cybersecurity accuracy and curriculum | Missions teach useful isolated tasks, evidence handling, and cautious conclusions. There is not yet a documented task/skill/outcome map across the whole course. NIST CSF 2.0 has six functions—Govern, Identify, Protect, Detect, Respond, Recover—and the NICE Framework describes work through Task, Knowledge, and Skill statements. The game should map lessons to these outcomes without claiming NIST/NICE certification. | Improvement needed |
| 6 | Safety and authorization | Desktop scenarios use fictional data and in-memory command handling; source scan found no `subprocess`, `os.system`, or live network call in the desktop app. Red Team-labelled lessons must continue to state the authorized, fictional lab boundary clearly. | Positive; preserve guardrail |
| 7 | Application security | The offline desktop path has a small attack surface. This source review is not a penetration test. The optional WebSocket service is a different risk and is not safe for public exposure yet. | Desktop checked; online blocker |
| 8 | Privacy and player data | Desktop progression is local JSON and the reviewed mission records are fictional. Mobile profile data is static demo content and is labeled as such; desktop and mobile profiles do not synchronize. No formal retention/privacy notice review was performed. | Prototype limitation |
| 9 | Save integrity | Save writes use a temporary file and atomic replacement; malformed JSON is ignored safely. Disk-write failure now returns failure and displays a warning; confirmed quit stays open so the player can address the problem. Store purchases roll back if persistence fails. Temporary-file round-trip, malformed data, and failure behavior pass checks. | Fixed and checked |
| 10 | Online service operations | Co-op server tests pass for validated lesson progress, host authorization, and invalid requests. The service still has no player authentication, rate limits, persistent rooms, monitoring, or reconnect/session-expiry handling. It must remain a local/supervised prototype until these exist and hosted TLS is configured. | **Not production-ready** |
| 11 | Mobile engineering | Expo lint and TypeScript checks pass in this workspace. Mobile contains one complete investigation and one lesson; other cards are previews, profile statistics are demo data, and progress does not sync with desktop. No Android/iOS device builds were certified. | Prototype limitation |
| 12 | Accessibility | Desktop supports mouse and keyboard navigation, but no WCAG conformance or assistive-technology audit was performed. Mobile has accessibility labels/roles on many controls, but coverage is inconsistent and needs VoiceOver/TalkBack testing. | Improvement needed |
| 13 | Localization | Desktop provides English and Roman Urdu UI guidance; the mobile first lesson is localized but the wider mobile UI is English-only. No professional translation or right-to-left Urdu layout review was performed. | Improvement needed |
| 14 | Visual UX and performance | The 1600×900 logical screens render headlessly and the three new shortcuts are distinct and clickable. Headless rendering does not prove legibility or frame rate on the player's laptop, small displays, high DPI, or older GPUs. No human usability study was conducted. | Needs real-device review |
| 15 | Release governance and independent assurance | No external professionals, teachers, or learners have approved this build. This workspace has no Git repository metadata, so changes cannot be reviewed through a normal commit history here. There is no signed release artifact or deployment certification. | **Not release-certified** |

## Fixes made in this audit

- Clamped transition fade alpha to Pygame's valid range and bounded its scanline position.
- Made `save_progress()` report success/failure. A failed save now surfaces a visible warning, blocks confirmed exit, and prevents a cosmetic purchase from appearing successful when it was not persisted.
- Replaced the legacy desktop test file, which targeted removed APIs and wrote an integer into the `player_level()` function name. That test contamination caused unrelated ported-mission failures. Current tests now cover live mission completion, all 16 mission-record shapes, page rendering, mouse dispatch for the three learning shortcuts, save round-trip/corruption/failure, and quit handling.
- Made the main Home action explicit: a new player sees **Start Learning**, which opens Academy lesson A01. After A01 is recorded the same button starts the campaign. Added the simple first-play steps to the README.
- Updated the README with the current whole-suite test commands.

## Checks run

| Check | Result |
|---|---|
| `python -m unittest discover -s tests -v` | **15 passed** |
| `python -m unittest discover -s online-server -p test_server.py -v` | **3 passed** |
| `python -m py_compile app.py tests/test_gameplay.py tests/test_mobile_mission_port.py online-server/server.py online-server/test_server.py` | **Passed** |
| Mobile TypeScript `tsc --noEmit` | **Passed** |
| Expo lint | **Passed** |
| Desktop dummy-display startup, one rendered frame, orderly shutdown, temporary save | **Passed** |
| All current desktop pages rendered in headless 1600×900 checks | **Passed** |
| Mission registry structure: 16 records, unique IDs, no empty phase/step records | **Passed** |

`pytest` is not installed in the current Python environment; the repository's documented `unittest` suites were used instead. These automated checks are not a substitute for real-world usability or external security review.

## International-quality next gates

1. Have a cybersecurity educator verify each lesson's learning objective, evidence, correct answer, feedback, and prerequisite.
2. Map each objective to applicable NICE Task/Knowledge/Skill statements and appropriate NIST CSF 2.0 outcomes; publish the mapping and mark the game as educational simulation, not certification.
3. Run supervised beginner usability sessions, then repeat after changes. Include keyboard-only and screen-reader users.
4. Add authentication, abuse controls, persistence, monitoring, expiry/reconnect behavior, privacy controls, and TLS before public co-op hosting.
5. Build and test signed desktop/mobile artifacts on supported real devices and supported OS versions.
6. Put the project under version control and require reviewable changes before release.
7. Obtain an independent cybersecurity and accessibility review before describing the product as professionally approved or internationally release-ready.

## Standards references

- [NIST Cybersecurity Framework 2.0](https://www.nist.gov/publications/nist-cybersecurity-framework-csf-20) — its Core has six concurrent/continuous Functions: Govern, Identify, Protect, Detect, Respond, and Recover.
- [NIST NICE Framework overview](https://www.nist.gov/itl/applied-cybersecurity/nice/nice-framework-resource-center/about) — describes cybersecurity work and learner capabilities through task, knowledge, and skill statements.
