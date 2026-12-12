# THREATFORGE 2030 Round Engine Blueprint

## Purpose

The Round Engine defines the repeatable structure for every THREATFORGE mission.
It is an original defensive learning system, not a copy of an existing
cybersecurity platform's room, challenge, or scoring model.

Every round must implement:

> **ATTACK SIMULATION -> DETECTION -> INVESTIGATION -> TEAM COLLABORATION -> PROTECTION -> KNOWLEDGE ASSESSMENT**

## Round phases

### 1. Attack simulation

Present a safe fictional event in a toy environment. Explain:

- What the simulated actor attempted.
- What the action is intended to teach.
- What evidence the action should create.
- What the action cannot prove.

Display the fictional command or interaction and its synthetic output. Never
execute a command against an external system or access real local data.

### 2. Detection

Show how SENTINEL notices the event. The round must expose the reasoning rather
than hiding it behind a score.

Each detection lesson includes:

- Rule name and plain-language explanation.
- Relevant synthetic fields.
- Formula or condition, for example:
  `failed_attempts >= scenario_threshold within scenario_window`.
- A clearly labelled scenario threshold.
- Expected result for the current evidence.
- A false-positive example and why it needs verification.
- Prevention or tuning guidance.

Thresholds are teaching examples, not universal security standards.

### 3. Investigation

TRACE guides the player through evidence handling:

- Inspect individual records.
- Correlate related events.
- Build or repair a timeline.
- Separate facts from interpretations.
- Record uncertainty.
- Avoid unsupported attribution.

Investigation interactions should be visual where possible. Terminal commands
may remain available as optional input, but no mission should depend entirely on
typing.

### 4. Team collaboration

The Protection Team shares role-specific observations:

- **NOVA:** explains the concept and offers optional progressive hints.
- **SENTINEL:** explains why the telemetry triggered or did not trigger.
- **TRACE:** identifies evidence relationships and timeline gaps.
- **SHIELD:** outlines safe, proportionate response options.

The player must select, compare, or validate recommendations. Team dialogue must
support the player without making the decision automatic.

### 5. Protection

SHIELD presents fictional defensive choices. Each choice must communicate:

- What it changes in the simulation.
- What risk it reduces.
- What evidence it preserves or affects.
- Whether it is proportionate to the available evidence.

Correct protection should preserve relevant evidence, limit the simulated threat,
and avoid unnecessary disruption. Incorrect choices must explain the failure
without humiliating the player.

### 6. Knowledge assessment

Finish every round with a short assessment tied to the actual mission:

- Identify the threat.
- Explain the detection signal.
- Interpret the evidence.
- Select a proportionate protection step.
- Explain one prevention or follow-up action.

Assessment feedback must state what was correct, what was missing, and how to
improve. Completion rewards learning progress and demonstrated reasoning rather
than speed alone.

## Round data contract

Each future mission definition should specify:

- Original mission identity and story context.
- Beginner learning objectives.
- Fictional environment and safe simulated actions.
- Attack event and synthetic outputs.
- Detection rule, fields, formula, threshold example, and false positives.
- Evidence records and expected relationships.
- Protection Team observations and hint levels.
- Protection choices and consequences.
- Knowledge questions and feedback.
- Practice-mode behavior.
- Optional timer behavior.
- Completion, retry, and persistence rules.

## Practice and accessibility modes

Every round supports:

- **Practice mode:** no countdown and unlimited retries.
- **Guided mode:** optional hints and plain-language explanations.
- **Challenge mode:** optional time pressure after the concept is understood.

Hints must not remove learning credit for a correct decision. Motion, contrast,
text size, keyboard access, mouse access, and color-independent status cues must
be considered in every round.

## Safety boundaries

The Round Engine may simulate attack concepts, but it must not:

- Contact external hosts or networks.
- Read or modify real user files.
- Collect real credentials or personal data.
- Deploy phishing, malware, or persistence.
- Perform unauthorized exploitation.
- Present fictional commands as safe real-world attack instructions.

All records, accounts, addresses, hashes, packets, and file systems are
synthetic and clearly labelled as training data.

## Originality review gate

Before implementation approval, review each round for:

1. Original THREATFORGE story, terminology, characters, and visual presentation.
2. A complete attack-to-defense learning cycle.
3. Visible, beginner-readable detection logic.
4. Meaningful player decisions.
5. Team collaboration that supports rather than replaces the player.
6. Safe fictional isolation.
7. Accessible hints and practice mode.
8. A knowledge assessment based on the round's actual evidence.

Reject or redesign a round that copies another platform's interface, mission
structure, narrative, characters, or progression.

## Round completion standard

A round is complete only when the player can explain:

> **What the threat did, how detection identified it, what the evidence means,
> how the team collaborated, and why the chosen protection was appropriate.**

This is the core THREATFORGE learning promise:

> **LEARN THE THREAT. UNDERSTAND THE DETECTION. WORK WITH YOUR TEAM. PROTECT THE SYSTEM.**
