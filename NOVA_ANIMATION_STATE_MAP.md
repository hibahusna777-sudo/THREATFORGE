# Nova Animation State Map

## 1. State model

Nova animation is separate from mission, navigation, command, and reward logic.

The future NovaAnimator receives semantic events and produces visual pose output.

## Current desktop behavior

The Pygame renderer keeps Nova's supplied artwork and adds a visible idle sway
and breathing motion while `MOTION` is enabled. This is not a full walk or turn
cycle; those still need dedicated pose artwork. Clicking **Next Tip** reads the
new guidance aloud when `NOVA VOICE` is enabled, and existing help-on-mistake
speech remains available.

## 2. Required states

| State | Trigger | Priority | Loop | Default exit |
|---|---|---|---|---|
| `idle` | no active reaction | 8 | Yes | remains idle |
| `blink` | random timer | 6 | No | return to idle/listen |
| `listen` | user typing or hover | 5 | Yes | return to idle |
| `speak` | visible text remains to type | 4 | Yes | return to idle/listen |
| `thinking` | hint or processing | 5 | Yes | return to listen |
| `point` | mission objective highlight | 3 | No | hold 1-2 seconds, then idle |
| `success` | valid command or mission complete | 2 | No | settle, then idle |
| `warning` | hint, wrong command, phase risk | 2 | No | settle, then idle |
| `walk` | movement target requested | 6 | Yes | idle or turn |
| `turn` | facing target differs | 6 | No | hold facing, then walk/idle |

## 3. Event map

| Mission/UI event | Nova request | Expression | Gesture | Duration |
|---|---|---|---|---|
| Page opens | `idle` | neutral | none | loop |
| Cursor enters objective | `listen` | focused neutral | optional point | 1-2 seconds |
| Player starts typing | `listen` | attentive | none | while focused |
| Nova text starts typing | `speak` | neutral/calm | subtle | while text remains |
| Nova text finishes | `idle` or `listen` | neutral | settle | 100-180 ms |
| Hint requested | `thinking` | concern | optional hand-to-holo | 1-1.5 seconds |
| Valid command | `success` | confident | acknowledge | 800-1200 ms |
| Wrong command | `warning` | concern | open-palm warning | 800-1200 ms |
| Mission phase begins | `point` or `success` | team expression | objective point | 1-2 seconds |
| Mission complete | `success` | smile/confident | present | 2-3 seconds |
| Mission failed | `warning` | concern | retract hand | 2-3 seconds |
| Nova moves to stage | `walk` then `turn` | neutral | none | target-dependent |

## 4. State priority and interruption

Priority is lower in number:

1. success;
2. warning;
3. point;
4. speak;
5. thinking/listen;
6. turn/walk;
7. idle.

Rules:

- Warning may interrupt typing and listening.
- Success may interrupt hint/thinking.
- Point may interrupt listen but not success or warning.
- Speak may run while idle but not while success/warning is active.
- Listen does not interrupt speaking.
- Blink is a layer, not a priority state.
- The same success/warning request restarts only one approved occurrence.
- No state should be removed directly; it should resolve through the transition table.

## 5. Per-state animation specification

### 5.1 Idle

Channels:

- torso breathing: 4.2 second period, 3-6 pixel render-space displacement;
- shoulder settle: 4.8 second period;
- head micro-motion: 6-8 second period;
- hair secondary motion: 2-4 second period;
- floor shadow: 4.2 second period;
- aura: 3-5 second period.

Implementation:

- use a damped sine blend;
- never scale the entire source art;
- keep face and suit proportions unchanged;
- halt on motion-off.

### 5.2 Blink

Sequence:

1. open;
2. upper/lid partial;
3. closed;
4. upper/lid partial;
5. open.

Timing:

- random 3-7 second interval;
- 80-140 ms close/open cycle;
- occasional double blink;
- paired blink first; independent micro-blink optional later.

Blink must remain independent of the eye pupil position.

### 5.3 Eye movement and attention

- pupil target: cursor, objective, or UI target;
- maximum pupil offset: 6-10 logical pixels;
- dwell: 1.5-4 seconds;
- look-away probability: low but present;
- head turn: only for broad attention targets;
- easing: exponential or cubic;
- no large or repeated eye roll.

Nova should look at the player/command region when useful, but never appear to stare continuously.

### 5.4 Listen

Triggers:

- command input receives focus;
- player hover remains over an instructional control;
- a clear input wait state is present.

Pose:

- neutral brow;
- slightly focused pupils;
- 2-4 degree head tilt;
- no repeated mouth cycle;
- restrained upper-body settle.

### 5.5 Speak

The mouth state is driven by existing text output:

- mouth closed;
- mouth mid;
- mouth open;
- mouth closed with punctuation pauses.

Cadence:

- approximately 4-8 mouth changes per second;
- no exact lip-sync claim;
- 80-120 ms between mouth shapes;
- lengthened pause after period, comma, or line break;
- return to neutral immediately when text is complete.

Nova should not move the mouth if the text is static or motion is off.

### 5.6 Thinking

Pose:

- subtle head tilt;
- eyes look slightly up or at the hologram;
- calm brow;
- one hand gesture near the hologram if artwork supports it;
- no repeated full-body movement.

Thinking should communicate processing without spinning or shaking the character.

### 5.7 Point

Sequence:

1. 180-220 ms arm raise;
2. 400-800 ms hold;
3. optional objective pulse;
4. 220-300 ms arm settle.

The world/objective position, not the event, determines the right-arm target.

### 5.8 Success

Sequence:

1. head rises 2-4 pixels;
2. chest settles forward;
3. right hand acknowledges or presents;
4. eyebrow/mouth success blend;
5. cyan hologram and aura pulse once;
6. return to idle.

No jumping or spinning.

### 5.9 Warning/error

Sequence:

1. head settles 2-4 pixels;
2. brow and mouth concern blend;
3. arm opens or retracts;
4. hologram/emission shifts toward existing red state;
5. return to idle within 1.2 seconds.

Screen shake remains independent of Nova's body. Nova itself should not use a full-image shake.

### 5.10 Walk

The first walk cycle should be in-place or between fixed stage positions:

- 10 frames;
- 12 FPS;
- 0.83 second loop;
- alternate boot contact;
- arm motion opposite the leg;
- pelvis vertical motion no more than 5 logical pixels;
- no 3D foot placement claim.

At low speed, blend walk toward idle. At stop, complete or decay the cycle instead of freezing mid-step.

### 5.11 Turn

Turning should use:

- one stable front pose;
- one three-quarter pose;
- one back-facing pose only if a clean silhouette exists;
- 300-500 ms transition;
- head lag;
- shoulder lag;
- hologram hand rotation or suspension.

No mirrored full-body image should be used as a substitute for a turn.

## 6. Transition table

| From | To | Blend | Maximum interruption |
|---|---|---:|---|
| idle | listen | 140 ms | No |
| listen | speak | 120 ms | No |
| speak | idle | 140 ms | No |
| idle/listen | thinking | 180 ms | 300 ms |
| thinking | point | 220 ms | no |
| idle | point | 220 ms | no |
| point | idle | 300 ms | no |
| any low state | success | 180 ms | no |
| any low state | warning | 180 ms | no |
| success/warning | idle | 260 ms | no |
| idle/listen | walk | 220 ms | no |
| walk | turn | 180 ms | no |
| turn | idle/walk | 260 ms | no |

## 7. Delta-time behavior

The animator should store:

- state elapsed time;
- clip elapsed time;
- remaining state duration;
- position remaining distance;
- facing blend amount;
- gaze blend amount;
- expression blend amount.

It should update by seconds, not ticks or frames. Pygame clock data can convert to seconds at the existing 60 FPS loop. The existing 50 ms cap prevents large jumps.

## 8. Accessibility

When the existing `MOTION` option is disabled:

- Nova uses the neutral front pose;
- no breathing displacement;
- no blink;
- no gaze motion;
- no procedural mouth motion;
- no walk or turn animation;
- no aura, ring, mote, or hologram movement;
- no state clip loop;
- text reactions remain visible;
- fallback art remains available.

A state can update without visual motion, but it should preserve the latest safe neutral pose and expression label.

## 9. First milestone state set

Only these states are needed to test the first milestone:

- `idle`
- `listen`
- `speak`
- `thinking`
- `point`
- `success`
- `warning`
- `walk`
- `turn`

Blink and eye attention are layers within idle/listen rather than separate mission states.

## 10. Validation cases

The milestone preview should test:

1. Nova starts in idle on the fallback pose.
2. Idle remains stable for 60 seconds.
3. Blink occurs without disturbing eyes or pupils.
4. Mouse attention stays within pupil constraints.
5. Typing starts listening and speaking mouth only while text remains.
6. Typing completion returns to idle/listen.
7. Hint starts thinking and resolves to idle/listen.
8. Success overrides thinking and returns to idle.
9. Warning overrides success only if its priority policy permits.
10. Point points toward the mission objective.
11. Walk advances and settles cleanly.
12. Turn preserves facing and character attachment.
13. Motion off renders one neutral pose.
14. Missing state assets fall back without crashes.
