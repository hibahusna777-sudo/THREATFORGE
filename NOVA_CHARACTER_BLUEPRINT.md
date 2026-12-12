# Nova Character Animation Blueprint

## 1. Purpose

This document defines the production and runtime pipeline for converting Nova from the existing 1024 x 1536 RGBA illustration into a believable 2D Pygame character.

The goal is to preserve:

- Nova's face and likeness;
- dark blue hair and head profile;
- white and navy futuristic suit;
- cyan-blue light accents;
- holographic globe presentation;
- calm, confident mentor personality;
- the existing 1600 x 900 command-center composition.

This is a production blueprint only. It does not modify [app.py](/G:/THREATFORGE/app.py).

---

## 2. Source art assessment

### 2.1 Confirmed source properties

The embedded Nova image is:

- format: PNG;
- dimensions: 1024 x 1536;
- mode: RGBA;
- visible alpha bounds: approximately 0, 0, 1000, 1536;
- view: front-facing, full-body;
- pose: relaxed standing pose;
- held object: a cyan holographic globe and interface projected from the right hand;
- left hand: on the hip;
- lower body: front-oriented, walking not shown.

The code currently renders this image at 600 pixels high on the home screen and crops it for bust and portrait views.

### 2.2 Existing crop assumptions

The code defines the following cuts:

- portrait: normalized 31-60% horizontal and 1.2-30.2% vertical, producing the head area;
- bust: normalized 16-96% horizontal and 0-40% vertical;
- full-body target: scaled to 600 pixels on the home screen.

These values are useful temporary rectangles, not clean rigging boundaries.

### 2.3 Production conclusion

The embedded illustration should be retained as the fallback image and as the visual source for manual reconstruction.

It must not be animated by:

- stretching or compressing the whole PNG;
- applying a single floating wobble to every body part;
- repeatedly resizing the source between breaths;
- opening and closing the mouth with a crude crop;
- masking the eyes as one rectangular section.

The character needs a cutout rig or controlled pose sequence built on top of the existing likeness.

---

## 3. First-pass cutout structure

The source should be separated into transparent 1024 x 1536 alignment PNGs or 2048 x 2048 export canvases when preserving the existing resolution is impractical.

Use the source character position as the master coordinate system:

- origin: character root at Nova's left foot/right foot centerline;
- positive X: screen right;
- positive Y: screen down;
- all pivots stored in normalized image coordinates;
- export all pivots and transform values in a JSON metadata file.

### 3.1 Layer order

Back to front:

1. floor shadow;
2. rear cape/skirt;
3. rear leg;
4. front leg;
5. torso base;
6. torso waist and jacket;
7. back/left arm;
8. neck;
9. head;
10. hair rear;
11. hair front;
12. eyebrows;
13. eyes and irises;
14. eyelids;
15. nose;
16. mouth;
17. ears;
18. front/left arm;
19. hand on hip;
20. projecting/right arm;
21. hologram hand;
22. hologram globe and interface;
23. visor/suit emission mask;
24. aura and effects.

Hologram layers should remain separate from the hand and arm. Do not bake the globe into the idle and speaking arm frames.

### 3.2 Required body parts

| Part | Source region | Rig purpose |
|---|---|---|
| hair back | rear/top head | idle settle and head turn |
| head base | from crown to collar | head yaw/pitch and expression base |
| face | eyebrow through lower jaw | expression layers |
| left eye | Nova's screen-left eye | blink and attention |
| right eye | Nova's screen-right eye | blink and attention |
| pupils | within iris | cursor/object tracking |
| eyebrows | above eyes | listening, thinking, success, warning |
| mouth | lower face | neutral, speak, success, warning |
| neck | head to torso collar | small head-body connection |
| torso | chest to waist | breathing and body lean |
| pelvis | waist to upper legs | walking gait and weight |
| rear/left upper arm | shoulder to elbow | gestures |
| rear/left forearm | elbow to wrist | gestures |
| left hand | left wrist | idle and hip-hand poses |
| right upper arm | shoulder to elbow | point and hologram |
| right forearm | elbow to wrist | project and point |
| right hand | wrist to fingers | held object and gestures |
| rear leg | behind pelvis | walk cycle |
| front leg | front silhouette | walk cycle |
| left boot | left foot | gait and floor contact |
| right boot | right foot | gait and floor contact |
| hologram globe | above right hand | mission objective indicator |
| hologram interface | to right of Nova | optional effect, no character deformation |

---

## 4. Pivots

Pivots are expressed as normalized coordinates of the 1024 x 1536 master image. Exact visual centers should be verified in Krita/GIMP before export.

| Joint | Normalized pivot |
|---|---|
| root | (0.50, 0.96) |
| left foot | (0.34, 0.93) |
| right foot | (0.60, 0.93) |
| pelvis | (0.50, 0.67) |
| spine | (0.50, 0.57) |
| neck | (0.50, 0.30) |
| head | (0.49, 0.17) |
| left shoulder | (0.32, 0.31) |
| left elbow | (0.25, 0.44) |
| left wrist | (0.40, 0.56) |
| right shoulder | (0.68, 0.31) |
| right elbow | (0.77, 0.40) |
| right wrist | (0.82, 0.52) |
| left eye | (0.44, 0.14) |
| right eye | (0.56, 0.14) |
| mouth | (0.50, 0.23) |
| hologram anchor | (0.82, 0.41) |

Important constraints:

- The neck pivot must remain visually attached to the suit collar.
- Arm segments must rotate around their joints, not around the hand.
- The hand pivot must remain the end of the forearm.
- The hologram anchor must remain with the right hand.
- Eyes and mouth move within fixed bounds tied to the head transform.
- Legs and coat tails receive a subtle inverse motion but must not detach from the torso.

---

## 5. Transparent PNG conventions

### 5.1 Canonical resolution

Recommended master rig canvas:

- source scale: 1024 x 1536 per full frame;
- export scale: 1024 x 1536 for exact source compatibility;
- optional larger source scale: 2048 x 3072 if asset production becomes easier;
- final Pygame cache scale: generated from configured heights rather than stored as multiple duplicate full resolutions.

No frame should contain baked aura or shadows unless a specific pose version requires it.

### 5.2 Naming convention

Use lowercase snake_case:

```text
assets/nova/
  rig/
    nova_head_neutral.png
    nova_eye_left_open.png
    nova_eye_right_open.png
    nova_pupil_left.png
    nova_pupil_right.png
    nova_mouth_neutral.png
    nova_torso_idle.png
  poses/
    nova_point_front_01.png
    nova_success_01.png
    nova_warning_01.png
  cycles/
    nova_idle_01.png
    nova_idle_02.png
  manifest.json
```

Recommended naming fields:

```text
nova_<bodypart>_<pose>_<variant>_<frame>.png
```

Examples:

- `nova_head_idle_neutral_01.png`
- `nova_arm_right_point_front_03.png`
- `nova_hand_right_point_01.png`
- `nova_leg_left_walk_06.png`
- `nova_mouth_speak_open_02.png`

All assets must use transparent PNG RGBA.

### 5.3 Metadata

The production manifest should include:

- logical asset width and height;
- pivot coordinates;
- source crop coordinates;
- default render layer;
- state and clip membership;
- frame index;
- frame duration;
- default facing;
- versioned source identity.

---

## 6. Animation frame and clip policy

### 6.1 State frame counts

| State | Frame count | Runtime frame rate | Loop | Notes |
|---|---:|---:|---|---|
| Idle | 8 | 12 FPS | Yes | Procedural breathing can supplement the clip |
| Blink | 4 | 24 FPS | No | Randomly triggered |
| Eye glance | 5 | 15 FPS | No | Pupil/head attention, not a separate full-body clip |
| Listen | 6 | 10 FPS | Yes | Narrow head and eye motion |
| Speak mouth | 4 | 12 FPS | Yes | Text-driven mouth only |
| Thinking | 6 | 8 FPS | Yes | Minimal body, head tilt, hologram pulse |
| Point | 8 | 12 FPS | No | Enter/hold/retract phases |
| Success | 8 | 12 FPS | No | Mild body rise and acknowledged pose |
| Warning/error | 8 | 12 FPS | No | Clear shoulder/head warning, no camera shake |
| Walk | 10 | 12 FPS | Yes | Leg and arm cycle |
| Turn | 8 | 12 FPS | No | 3/4 or back-facing art only when approved |

The first milestone should use fewer frames and blend procedural offsets. Do not create 24 FPS full-body art unless the cutout rig or frame sequences prove necessary.

### 6.2 Pygame loading

Recommended future runtime behavior:

1. NovaAnimator is constructed once.
2. It loads only referenced clip and cutout assets.
3. Surfaces are cached by logical state and frame.
4. Scaled surfaces are cached once at the actual Nova height.
5. The current clip time advances using `frame_delta`, not raw frame count.
6. Asset lookup returns the neutral fallback when a frame or state is missing.
7. Motion-off mode freezes in an established neutral pose.

Future classes should use existing Pygame surfaces and mixer data rather than introducing a new engine or file format.

---

## 7. Separate NovaAnimator design

### 7.1 Responsibilities

NovaAnimator should own:

- current state;
- previous state;
- target state;
- state elapsed time;
- clip frame index;
- clip transition time;
- facing target;
- attention target;
- gaze offset;
- blink timer;
- expression weights;
- gesture progress;
- speaking intensity;
- position target;
- motion-enabled flag;
- fallback-art availability.

### 7.2 Inputs

It should receive context events only:

- mission started;
- command entered;
- command succeeded;
- command failed;
- hint requested;
- phase changed;
- typing line started;
- typing line completed;
- hover target changed;
- page changed;
- mission completed;
- mission failed.

It must not read mission commands, XP, mission objects, or page internals. Mission logic may emit events and let the animator decide a response.

### 7.3 Delta-time update

Pseudo-contract only:

```text
update(delta_seconds):
  decrement blink_timer
  update position toward position_target
  update facing using acceleration and turn limits
  update attention target with exponential smoothing
  update expression blend weights
  update gesture progress
  update speaking mouth based on typewriter state
  advance only the active clip using delta_seconds
```

The existing 50 ms delta cap should remain as a maximum. The Nova animator should use the same delta source as other world effects.

### 7.4 State priority

Recommended priority:

1. warning/error;
2. success;
3. point;
4. speak;
5. listen/thinking;
6. turn;
7. walk;
8. idle.

High-priority reactions should run to a stable hold or resolve to idle. No lower-priority request should interrupt a full success or warning clip.

### 7.5 Transitions

Use:

- 120-180 ms idle/listen blend;
- 180-260 ms pose-to-gesture blend;
- 220-400 ms turn blend;
- 300-600 ms success/warning settle;
- 80 ms cut-in for blink;
- 60-100 ms mouth shape transition.

No full-frame dissolve or visual morph should be used where shared bones/layers exist.

---

## 8. Asset production workflow

### 8.1 Recommended free tools

Primary:

- Krita for manual separation, masks, pose refinement, and RGBA export;
- GIMP for alternate crop cleanup and batch PNG export;
- Blender only for optional turntable reference or lighting preview;
- Pygame for runtime playback.

No paid plugin or proprietary runtime is required.

### 8.2 Manual refinement

Manual artist work is required for:

- head and face separation;
- eye, pupil, and eyelid placement;
- mouth shapes;
- shoulder and elbow overlap;
- hand poses;
- hair masks;
- boot and leg gait poses;
- quarter-turn and rear silhouettes;
- preserving facial likeness and suit proportions;
- corrected alpha edges.

Do not rely on automatic segmentation alone for the face, hair, or hands.

### 8.3 Generated or assistive work

A free image tool or Blender can assist with:

- uniform 1024 x 1536 transparent canvases;
- shadow and floor-shadow exports;
- emission masks;
- repeated frame canvas generation;
- simple idle breathing variants;
- normalized crop previews;
- naming and manifest generation;

Generated outputs still require visual approval. No synthetic output should change Nova's face or proportions.

### 8.4 Consistency test

Every new asset should be visually composited over a neutral neutral pose and checked for:

- arm attachment;
- neckline continuity;
- face alignment;
- suit seam continuity;
- no unwanted transparent holes;
- no floating shoulder or wrist;
- consistent hologram anchor;
- no change in eye width or face size;
- no suit recoloring beyond the existing customization system.

---

## 9. Small first milestone

The first test milestone should consist of:

1. 1024 x 1536 source master;
2. head, eyes, pupils, eyelids, mouth, torso, arms, hands, legs, hologram, and shadow layers;
3. 8 idle frames or a procedural 8-pose blend;
4. 4 blink states;
5. 4 mouth states;
6. 6 listening/thinking poses;
7. 6 success poses;
8. 6 warning/error poses;
9. 8 pointing poses;
10. 10 walking-cycle frames;
11. 8 turning frames;
12. one manifest and one fallback.

The first implementation acceptance test should be limited to:

- idle breathing;
- blink;
- gaze to the mouse;
- typewriter-synchronized mouth;
- one listen state;
- one thinking state;
- one success reaction;
- one warning reaction;
- one point gesture;
- a short in-place walk;
- a quarter-turn;
- motion-off neutral fallback.

This milestone should be tested in a preview harness without replacing the existing app's Nova calls.

---

## 10. Acceptance criteria

Nova is ready for the milestone if:

- The visual likeness is unchanged in the neutral state.
- Breathing is subtle and anatomically credible.
- Blinks do not change the whole face.
- Eye tracking is constrained and natural.
- Speaking motion tracks visible text rather than simulated audio.
- Thinking and listening are distinct.
- Pointing clearly indicates an objective.
- Success and warning states are immediate but not exaggerated.
- Walking uses cyclic weight and foot contact.
- Turning preserves the silhouette and does not jump.
- Motion-off renders the approved neutral pose.
- The embedded and optional Nova image remain valid fallbacks.
- Pygame playback does not require a new engine or runtime.
