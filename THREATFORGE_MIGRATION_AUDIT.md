# THREATFORGE Mobile-to-Python Migration Audit

## Executive summary

The Expo app has **two playable offline experiences**: Academy Level 1 (Subdomain Exposure) and The Quiet Login. Python has corresponding A01 and Q01 missions, and focused Python tests exercise their command-based mission and assessment flows. These are **adapted implementations**, not exact ports of the mobile UI: Python uses its existing Pygame mission interface, while the mobile Quiet Login has a separate visual investigation board.

The mobile app also has an online co-op flow, but Python has no co-op client. Four other mobile mission cards are explicitly briefing previews, and ten Academy levels are marked “SOON”; neither group is a playable mobile mission today. The mobile Profile is demo-only rather than a functioning progression system.

Python currently has 16 registered missions of its own: 11 campaign, three forensics, and two Academy missions. All 16 were simulated to completion during the audit. Preserve these existing missions and save data; do not treat their presence as proof that a similarly themed mobile preview has been ported.

**Audit-only outcome:** no implementation changes were made. `app.py`, the Expo project, and the save file were left untouched. The Expo project should remain as a reference and backup. The desktop launch target remains `python app.py`.

## Status definitions

- **Implemented in Python:** the corresponding behavior exists in Python and was exercised by a Python test or mission simulation.
- **Partially implemented:** some underlying behavior exists, but important interactions or outcomes differ or are absent.
- **Missing from Python:** the mobile capability has no corresponding Python implementation.
- **Requires adaptation:** the behavior can be brought into the existing Pygame game, but should use its existing navigation and interaction patterns rather than duplicating the Expo interface.
- **Preview / not playable:** the mobile app presents descriptive briefing content only; there is no mobile gameplay to claim as ported.

## Mobile mission and activity inventory

### Playable offline missions

| Mobile experience | Mobile gameplay and interactions | Python comparison |
|---|---|---|
| **Academy Level 1 — Subdomain Exposure** (`A01`) | Ten fixed training commands; Practice, Guided, and timed Challenge modes; suggested commands and typed input; guidance/hints outside Challenge; evidence records and a synthetic timeline; one evidence-based assessment; bilingual English/Roman Urdu text; retry and return-to-missions actions. It is a fixed lesson, not a general-purpose terminal or live scanner. | **Implemented as an adapted mission; tested.** Python registers A01 with a fixed command/assessment flow and Practice, Guided, and Challenge behavior. Python tests cover its command and assessment flow, scoring, Challenge timer, and hint restrictions. This is not a port of the mobile screen layout. The investigation workspace and wording are adapted to Python. |
| **The Quiet Login** (`Q01`) | Five synthetic incident events across four stages: triage/mark suspicious activity and collect evidence; connect two related clues; reconstruct and check the event timeline; choose a proportionate response and an evidence-based or custom conclusion. Includes optional timing, scoring, stage feedback, completion, and replay. | **Partially implemented; requires adaptation.** Python has a playable Q01 command-based investigation and response path. The Python mission-port tests exercise its command/assessment flow and decision scoring, and confirm the optional timer target does not end the mission. The mobile board interactions—event selection/marking, clue-pair selection, timeline arrangement/checking, and free-text conclusion—are not reproduced as those same interactions in Python. Do not describe the mobile board as ported. |

### Mission cards that are not playable in Expo

The Operations Library exposes five story cards. Only The Quiet Login has a “Start mission” action; the following four cards expand a briefing preview and are explicitly marked “NOT YET PLAYABLE”:

- **Signal in the Noise** — fictional alert-triage preview.
- **The Design Review** — fictional product-design preview.
- **Shared Context** — simulated finding/defensive-control preview.
- **The Evidence Room** — fictional evidence/timeline preview.

These are **previews, not mobile gameplay features**. Python has its own campaign and forensics missions, but that does not make these four named mobile scenarios implemented or tested in Python.

### Academy levels that are not playable in Expo

Level 1, **Command foundations**, is playable. The other ten entries are marked “SOON” and have no play action:

2. Phishing awareness
3. Packet analysis
4. Public-data exposure
5. Camera privacy signals
6. Hash integrity
7. Password defense
8. Metadata review
9. Network inventory
10. Subdomain inventory
11. Tunnel exposure

They are future lesson concepts, not completed mobile missions. Do not report them as ported to Python based only on similarly themed content in Python's existing campaign.

## Mobile mechanics, progression, and user-interaction checklist

| Feature / interaction in Expo | Python status | Audit notes |
|---|---|---|
| Browse Home, Missions, Teams, and Profile tabs | **Requires adaptation** | Python has its own Home, Missions, Academy, Teams, and other navigation. Keep the Pygame navigation as the one desktop interface; do not copy the Expo tab shell. |
| Home mission links to the Academy lesson and mission library | **Implemented / requires route verification** | Python has mission-selection and Academy entry points. Confirm each visible entry point continues to open the intended playable mission after navigation fixes. |
| Home signal-map clue selection | **Partially implemented** | Expo's three map nodes only change the selected-clue display; they are not a separate mission or persistent investigation. Python need not reproduce this decorative interaction. |
| NOVA home hint modal | **Partially implemented** | Expo displays a fixed local hint and dismiss button. Python has help/hints, but this exact home modal is not a distinct port requirement. |
| Mission category filters and expandable briefing previews | **Requires adaptation** | Python has mission tracks and selection; the four Expo preview accordions are content-only. Keep unimplemented Python missions clearly labelled rather than making previews appear playable. |
| Academy Practice / Guided / Challenge selection and fixed-command validation | **Implemented as an adaptation; tested** | Python's A01 supports these modes and fixed lesson commands. Preserve its existing controls and assessment. |
| Academy Challenge timer and hints disabled during Challenge | **Implemented; tested** | Covered by the Python mobile-port tests. Mobile text/language parity is separate from the core mechanics. |
| Academy evidence records and synthetic case timeline | **Partially implemented / requires adaptation** | Python mission output and assessment exist; do not claim the same interactive mobile workspace or its evidence presentation unless those interactions are added and tested. |
| Quiet Login evidence inspection, collection, and suspicious-event markers | **Partially implemented / requires adaptation** | Python has an investigation command flow, but the mobile board's direct event-selection and marking affordances are not a proven Python UI port. |
| Quiet Login two-clue correlation | **Partially implemented / requires adaptation** | The mobile requires selecting the intended pair and connecting it. Python's tested command flow is not evidence that the same board interaction exists. |
| Quiet Login timeline reconstruction and verification | **Partially implemented / requires adaptation** | Mobile users add/order five events and check the expected sequence. Python has an investigation/response mission; exact mobile ordering interaction is not proven in Python. |
| Quiet Login response and written conclusion choices | **Partially implemented / requires adaptation** | Python has assessment/scoring behavior, but the mobile choice set and custom-conclusion validation must not be claimed as equivalent without a Python implementation and focused test. |
| Quiet Login optional timer, scoring, completion, and replay | **Partially implemented; core flow tested** | Python tests cover the Q01 flow and scoring, and confirm the optional time target does not expire the mission. The board-specific stage feedback and full timer behavior still require an explicit parity check if required for migration. |
| Four Teams cards and “Explore” links | **Partially implemented** | Expo's Red, Blue, Purple, and Digital Forensics cards all route to the mission library; they do not establish persistent team membership or role progression. Python has team concepts, but Purple currently routes to the `hack` track. |
| Profile XP, level, mission count, progress bar, focus, and badges | **Demo-only in Expo; no mobile progression system to port** | Expo hard-codes Alex Morgan and demo values. Python has its own save-backed progression and achievements; retain that system and do not replace it with these static values. |
| Expo account, profile editing, or settings | **Not present** | No sign-in, editable profile, or meaningful settings workflow was found in the Profile screen. |
| Online co-op room creation/joining, six-character room code, up to four players, host start, shared command progress and assessment | **Missing from Python; requires adaptation** | Expo has a WebSocket room flow and separate server. Python has no integrated co-op client. The service is a prototype: no authentication, rate limiting, room persistence, or reconnect handling. Preserve it as reference; do not present co-op as a Python feature until implemented and tested through the Python game. |
| Persistent mobile mission progress | **Not present as a demonstrated Expo feature** | Quiet Login component state resets when a new run begins; the Profile's progress values are fixed demo data. Python's persistent save/progression remains authoritative. |

## Existing Python game inventory

Python's `MISSIONS` registry contains these 16 playable entries:

- **Campaign / hack track (11):** L01 Hidden Signal; L02 Phishing Lure; L03 Recon Hawk; L04 Subdomain Exposure; L05 Asset Hunt; L06 Human Factor; L07 Port Patrol; L08 Domain Sweep; L09 Credential Trap; L10 QR Trap; L11 Hash Breaker.
- **Digital forensics (3):** F01 Cold Trace; F02 Broken Clock; F03 Last Known.
- **Academy (2):** A01 Subdomain Exposure; Q01 The Quiet Login.

These are existing Python missions, not proof of parity with the mobile app's four briefing-only story cards or ten locked Academy lessons. During the audit, each registered Python mission was simulated to completion. The Python game also has save-backed progression, mission results, and achievement-related screens; preserve their current data and behavior.

## Python interaction and navigation audit

### Confirmed mismatches or incomplete behavior

1. **Purple Team route:** selecting Purple Team routes into the same `hack` track as Red Team; it does not launch a distinct Purple Team mission/scenario.
2. **CTF Zone destination:** the gameplay sidebar sends this entry to Teams. No separate CTF mode was found.
3. **Leaderboard destination:** the sidebar sends this entry to Achievements. No leaderboard implementation was found.
4. **Report Builder:** this is static template content; it is not populated by completed mission evidence as its copy implies.
5. **Continue Investigation:** the control can resume an in-memory mission, but active mission state is not persisted across process restarts. After restart it does not restore the paused mission as the label promises.
6. **Documentation/UI drift:** README wording such as “MULTIPLAYER,” “CO-OP,” “RUN SCAN,” and “CONTAIN ALERT” does not consistently match the current Python interface. `THREATFORGE_CURRENT_STATE_AUDIT.md` is also stale relative to current source/tests.

Static inspection found handlers for rendered Python hitboxes; the confirmed issues are misleading destinations, limited placeholder behavior, and the restart behavior above—not a broad set of visibly unhandled buttons. Recheck each affected route and state transition with focused interaction tests before declaring it fixed.

## Validation evidence and preservation

- Python regression suite: **15 tests passed**.
- Python mission simulation: **all 16 registered missions completed**.
- Co-op server protocol suite: **3 tests passed**; this validates the separate prototype server, not a Python client or a production-ready multiplayer service.
- Save preservation: the SHA-256 checksum of `threatforge_save.json` matched before and after the audit checks.
- Expo source inspection confirmed two playable offline missions, four briefing previews, one playable Academy lesson, ten locked lesson entries, and the separate co-op flow.
- Expo TypeScript check (`npx tsc --noEmit`): **passed**.
- Expo lint (`npm run lint`): **passed**.

No code, save, or Expo project files were changed to produce this audit.

## Prioritized implementation plan

This is a plan only. Do not begin these implementation steps until the audit has been reviewed.

### P0 — Make current Python navigation truthful and reliable

- Fix or relabel the Purple Team, CTF Zone, and Leaderboard routes so each destination matches its actual behavior.
- Make Report Builder either consume real mission evidence or clearly present itself as a static template.
- Fix Continue Investigation semantics: persist and restore active mission state additively, or rename/reword the action so it does not promise restart recovery. Preserve existing save fields and data; add migration defaults only if a later implementation needs them.
- Add focused regression tests for each changed route and for leaving/restarting an active mission.
- Update the relevant README/current-state documentation to match actual Python controls.

### P1 — Close and verify the two real mobile-to-Python mission adaptations

- Keep A01 and Q01 discoverable within the existing Python mission/Academy navigation; do not add a second desktop game shell.
- Decide which Quiet Login board interactions are essential, then adapt the selected actions to the Pygame workspace/command model: evidence selection and collection, suspicious-event marking, clue correlation, timeline ordering/checking, and response/conclusion.
- Add focused Python tests for each interaction and its incorrect/incomplete edge cases. Verify completion, score, timer behavior, and replay through the actual Python implementation.
- Retain the A01 fixed-command modes, timer, and Challenge hint restrictions; make no port claim beyond the behavior covered by those tests.
- Decide whether bilingual content is a required migration outcome; if yes, implement and test it separately rather than implying text parity exists today.

### P2 — Resolve the co-op scope before implementing it

- If co-op is required in the desktop product, integrate it as an optional mode inside the single Python game launched by `python app.py`; do not launch a second game interface.
- Treat the existing WebSocket server as a prototype. Define connection failure, reconnect, room lifetime, player identity, input validation, and deployment/security requirements before connecting it to desktop users.
- Add end-to-end tests that exercise the Python client with the server and verify shared mission state. Existing server protocol tests alone are insufficient.
- If co-op is not in scope, label it as mobile-only/reference functionality and do not claim it is available in Python.

### P3 — Preserve clear scope and truthful feature claims

- Keep the Expo project intact as a backup/reference.
- Keep the four story-card briefings and ten locked Academy entries labelled as previews/coming soon until they have actual playable implementations and tests.
- Do not port the Expo Profile's hard-coded demo values as progression. Continue using Python's real save-backed progress and achievements.
- Keep `python app.py` as the sole primary desktop launch command and verify every migrated mission is reachable from that application.
- Before release, run the focused Python tests, the complete Python regression suite, all mission simulations, and a save-integrity check. Update this report only when the corresponding Python behavior exists and has passed its tests.
