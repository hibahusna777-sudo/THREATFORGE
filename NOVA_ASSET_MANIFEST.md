# Nova Asset Manifest

## 1. Scope

This manifest inventories the assets needed to transform Nova into a 2D Pygame cutout character while preserving the current likeness and optional-image fallback.

All dimensions are planning requirements, not final export sizes.

## 2. Master source

| Asset | Source | Required dimensions | Format | Priority |
|---|---|---:|---|---|
| Nova source illustration | Embedded `NOVA_PNG_B64` | 1024 x 1536 | RGBA PNG | Required fallback |
| Nova optional replacement | `assets/nova.png` | 1024 x 1536 or higher with transparent background | RGBA PNG | Optional |
| Master Nova production source | New licensed/owned source | 2048 x 3072 preferred | PNG or Krita file | Required |

The existing embedded image and [assets/nova.png](/G:/THREATFORGE/assets/nova.png) behavior must remain available as fallback references.

## 2.1 Teams page role artwork

The Teams page uses four card illustrations cropped from the visual reference
provided for this screen. Nova continues to use the existing embedded character
art; the reference's different Nova illustration is not substituted.

| Asset | Role | Format | Use |
|---|---|---|---|
| `assets/team_red.png` | Red Team | RGB PNG | Safe-lab attack simulation card |
| `assets/team_blue.png` | Blue Team | RGB PNG | Monitoring and response card |
| `assets/team_purple.png` | Purple Team | RGB PNG | Cross-team analysis card |
| `assets/team_forensics.png` | Forensics | RGB PNG | Evidence investigation card |

## 3. Rig part manifest

### 3.1 Core full-body layers

| Asset ID | Layers | Dimensions | Pivot | Required |
|---|---|---:|---|---|
| `nova_torso_neutral` | chest, suit, jacket core | 1024 x 1536 canvas | (0.50, 0.57) | Yes |
| `nova_pelvis_neutral` | waist, belt, upper thigh base | 1024 x 1536 canvas | (0.50, 0.67) | Yes |
| `nova_neck_neutral` | neck/collar connection | 1024 x 1536 canvas | (0.50, 0.30) | Yes |
| `nova_head_neutral` | head, face, hair silhouette | 1024 x 1536 canvas | (0.49, 0.17) | Yes |
| `nova_hair_rear` | rear hair | 1024 x 1536 canvas | (0.49, 0.17) | Yes |
| `nova_hair_front` | bangs and near hair | 1024 x 1536 canvas | (0.49, 0.17) | Yes |
| `nova_leg_left_neutral` | left leg and boot | 1024 x 1536 canvas | (0.34, 0.93) | Yes |
| `nova_leg_right_neutral` | right leg and boot | 1024 x 1536 canvas | (0.60, 0.93) | Yes |
| `nova_skirt_rear` | rear coat tail | 1024 x 1536 canvas | (0.50, 0.65) | Yes |
| `nova_skirt_front` | front coat tail | 1024 x 1536 canvas | (0.50, 0.65) | Yes |

Every layer must include no visible aura or floor shadow unless named separately.

### 3.2 Arms and hands

| Asset ID | Required poses | Frame target |
|---|---|---:|
| `nova_arm_left_upper` | idle | 1 |
| `nova_arm_left_forearm` | idle | 1 |
| `nova_arm_right_upper` | idle, point, success, warning | 4 |
| `nova_arm_right_forearm` | idle, point, success, warning | 4 |
| `nova_hand_left_hip` | hip idle, acknowledge | 2 |
| `nova_hand_right_idle` | neutral, hologram hold | 2 |
| `nova_hand_right_point` | open point and rest | 4 |
| `nova_hand_right_warning` | open palm and rest | 3 |
| `nova_hand_right_success` | acknowledge/present | 3 |

The hologram stays attached to `nova_hologram_anchor` at normalized (0.82, 0.41).

### 3.3 Face

| Asset ID | Variants | Frame target |
|---|---|---:|
| `nova_eye_left` | open, half, closed | 3 |
| `nova_eye_right` | open, half, closed | 3 |
| `nova_pupil_left` | -2, 0, +2 gaze columns; -1, 0, +1 rows | 9 |
| `nova_pupil_right` | -2, 0, +2 gaze columns; -1, 0, +1 rows | 9 |
| `nova_brow_left` | neutral, listen, thinking, success, warning | 5 |
| `nova_brow_right` | neutral, listen, thinking, success, warning | 5 |
| `nova_mouth_neutral` | neutral | 1 |
| `nova_mouth_speak_closed` | speaking closed | 1 |
| `nova_mouth_speak_mid` | speaking medium | 1 |
| `nova_mouth_speak_open` | speaking open | 1 |
| `nova_mouth_success` | smile | 1 |
| `nova_mouth_warning` | concern | 1 |
| `nova_mouth_thinking` | subtle neutral-concern | 1 |

The minimum text-speech implementation is four mouth states. Five gaze columns are not required for the first milestone.

## 4. Animation clip inventory

### 4.1 Idle and breathing

| Asset/clip | Count | FPS | Loop | Description |
|---|---:|---:|---|---|
| `nova_idle` | 8 | 12 | Yes | Torso, shoulder, and head breathing poses |
| `nova_breath` | 4 | 8 | Yes | Subtle chest expansion state |
| `nova_idle_hair` | 4 | 8 | Yes | Optional secondary motion |
| `nova_floor_shadow_idle` | 4 | 8 | Yes | Shadow contraction/settle |

The first build may implement body and shadow breathing procedurally while preserving 8 source poses for later refinement.

### 4.2 Blink and attention

| Asset/clip | Count | FPS | Loop | Description |
|---|---:|---:|---|---|
| `nova_blink` | 4 | 24 | No | open to half to closed to open |
| `nova_eye_glance_left` | 3 | 15 | No | short attention move |
| `nova_eye_glance_right` | 3 | 15 | No | short attention move |
| `nova_eye_focus_object` | 3 | 15 | No | stable target tracking |

### 4.3 Speaking and listening

| Asset/clip | Count | FPS | Loop | Description |
|---|---:|---:|---|---|
| `nova_listen` | 6 | 10 | Yes | head tilt, gaze settle |
| `nova_speak_mouth` | 4 | 12 | Yes | mouth sync to text |
| `nova_thinking` | 6 | 8 | Yes | eyes-up, brow, hologram activity |

No phoneme set is required for milestone one. Text-driven mouth amplitude is sufficient.

### 4.4 Reactions

| Asset/clip | Count | FPS | Loop | Description |
|---|---:|---:|---|---|
| `nova_point` | 8 | 12 | No | enter, hold, retract |
| `nova_success` | 8 | 12 | No | acknowledge and settle |
| `nova_warning` | 8 | 12 | No | concern and settle |
| `nova_error` | 8 | 12 | No | warning reaction, not a fall |
| `nova_phase_handoff` | 8 | 12 | No | red/blue team phase gesture |

### 4.5 Walking and turning

| Asset/clip | Count | FPS | Loop | Description |
|---|---:|---:|---|---|
| `nova_walk_front` | 10 | 12 | Yes | in-place front walking |
| `nova_walk_three_quarter` | 10 | 12 | Yes | optional later expansion |
| `nova_turn_front_threequarter` | 8 | 12 | No | front to 3/4 |
| `nova_turn_threequarter_back` | 8 | 12 | No | 3/4 to back |
| `nova_turn_back_front` | 8 | 12 | No | back to front |

Back art is not required for the first milestone. The first milestone can use a front/3/4 turn holding a clean silhouette.

## 5. Effect assets

| Asset ID | Size | Format | Generation |
|---|---:|---|---|
| `nova_aura_radial` | 600 x 600 | RGBA PNG | Generate from existing procedural style |
| `nova_floor_shadow` | 400 x 80 | RGBA PNG | Generate and keep separate |
| `nova_hologram_globe` | 500 x 500 | RGBA PNG | Manual reference or current-crop asset |
| `nova_hologram_interface` | 600 x 500 | RGBA PNG | Manual extraction |
| `nova_scan_band` | 1024 x 64 | RGBA PNG | Generate procedurally |
| `nova_visor_emission_mask` | 400 x 180 | grayscale PNG | Generate or manual |
| `nova_suit_emission_mask` | 1024 x 1536 | grayscale PNG | Manual |
| `nova_insignia_glow` | 128 x 128 | RGBA PNG | Generate |

No existing effect asset needs to be installed. These assets should be generated only after the cutout base proves stable.

## 6. Naming and folder structure

```text
assets/
  nova/
    fallback/
      nova.png
    master/
      nova_master.png
      nova_master.kra
      nova_master.xcf
    rig/
      body/
      face/
      hands/
      legs/
    clips/
      idle/
      blink/
      listen/
      speak/
      think/
      point/
      success/
      warning/
      walk/
      turn/
    effects/
    manifest.json
```

Do not commit Krita/XCF source files into runtime assets unless the project is intentionally shipping editable sources.

## 7. Manifest fields

The runtime or production manifest should use:

```json
{
  "asset_id": "nova_head_neutral",
  "file": "rig/body/nova_head_neutral.png",
  "canvas": [1024, 1536],
  "pivot": [0.49, 0.17],
  "layer": 9,
  "facing": "front",
  "state": "idle",
  "frame": 0,
  "duration": 0.0833,
  "source_version": "nova-v1"
}
```

Frame durations can be computed from clip FPS, but storing the explicit duration prevents drift in exported sequences.

## 8. Memory and cache requirements

Planning targets:

- fallback Nova: one source surface;
- rig active parts: under 128 MB of runtime RGBA surfaces;
- idle cache: no more than 16 logical surfaces;
- clip cache: lazy-load active state clip only;
- scaled cache: one surface per requested logical height;
- texture count: avoid loading duplicate variants at each Pygame resolution;
- particle memory: capped separately from Nova animation memory.

The runtime should scale once and cache. It should not rescale a 1024 x 1536 source every frame.

## 9. Fallback policy

Fallback order:

1. state-specific rig frame;
2. neutral rig pose;
3. existing embedded Nova PNG;
4. Nova text name and accent bar.

Missing or invalid assets must remain non-fatal. The existing motion-off setting must still produce a stable neutral full-art fallback.
