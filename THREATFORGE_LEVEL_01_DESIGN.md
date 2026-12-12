# THREATFORGE Level 1 Design - Subdomain Exposure

## Mission identity

- **Track:** Reconnaissance to Incident Defense
- **Level:** 1
- **Title:** Subdomain Exposure
- **Focus:** Subdomain discovery and public information exposure
- **Primary Team:** NOVA, SENTINEL, TRACE, and SHIELD
- **Environment:** Fictional "Northstar Services" asset map
- **Estimated duration:** 12 minutes in guided/challenge mode
- **Default mode:** Practice
- **Safety class:** Synthetic reconnaissance awareness only

## Learning objectives

By the end of the mission, the player should be able to:

1. Explain subdomain discovery in plain language.
2. Distinguish a name from a reachable service.
3. Identify synthetic exposure indicators.
4. Explain why forgotten or inconsistent assets matter.
5. Interpret synthetic DNS and ownership evidence.
6. Recommend an authorized defensive investigation.
7. Choose a proportionate owner and remediation action.
8. Explain uncertainty rather than claiming that a name proves compromise.

## Fictional world and case

The fictional company Northstar Services is preparing for a public launch. A
security exercise report contains names that may no longer be in active use.
The player works with the Protection Team to determine which names are assets,
which are stale, and which require ownership verification.

All domains, hosts, addresses, names, and results are synthetic. The mission
must not accept or use real domains.

Example fictional records:

```text
portal.northstar.example
staging.northstar.example
legacy.northstar.example
help.northstar.example
marketing.northstar.example
```

The `.example` namespace may be used conceptually. The mission must not perform
DNS lookup or HTTP request operations.

## Phase 1 - Attack simulation

### Player view

A simulated reconnaissance interface shows a fictional asset card named
"Subdomain Discovery". The player selects `DISCOVER FICTIONAL ASSETS`.

The interface explains:

> A recon activity gathers names that may belong to an organization. A name by
> itself does not prove that a system is active, dangerous, or unauthorized.

### Visible fictional command

The command is shown as an educational example only:

```text
tf-recon --case northstar --scope fictional --subdomains
```

No shell parser is provided, and the string is not executable.

### Synthetic output

```text
FOUND  portal.northstar.example  status=RESOLVES  owner=WEB
FOUND  staging.northstar.example  status=NEW_DNS_RECORD  owner=UNKNOWN
FOUND  legacy.northstar.example  status=NO_ACTIVE_SERVICE  owner=UNKNOWN
FOUND  help.northstar.example  status=RESOLVES  owner=SUPPORT
FOUND  marketing.northstar.example  status=RESOLVES  owner=MARKETING
```

NOVA explains that discovery creates a list of leads, not a confirmed breach.
SENTINEL explains which fields could normally support investigation.

## Phase 2 - Detection

### Detection lesson

**Rule:** Exposure review for newly observed or unowned subdomains.

**Scenario rule:**

```text
alert if:
  newly_observed = true
  AND owner_status = unknown
  AND active_service = true
  AND no approved exception exists
```

**Scenario threshold:**

```text
1 synthetic active asset + 1 unknown owner + 0 approval records
```

The threshold is a training example only. It is not a universal security rule.

### Relevant synthetic telemetry

| Field | Example |
|---|---|
| `record_name` | `staging.northstar.example` |
| `dns_status` | `NEW_DNS_RECORD` |
| `first_seen` | `2030-04-12 08:14 UTC` |
| `owner_status` | `UNKNOWN` |
| `approval_status` | `NONE` |
| `active_service` | `TRUE` |

### Expected alert

`REVIEW REQUIRED: STAGING ASSET HAS UNKNOWN OWNERSHIP`

### False positive

An unknown owner may mean that ownership data is incomplete, not that the
service is malicious. The expected action is owner verification, not immediate
destructive action.

The detection panel also shows:

- what is known;
- what is uncertain;
- what a defender should verify;
- what should not be assumed.

## Phase 3 - Investigation

TRACE presents an evidence board with four records:

1. **DNS record:** staging name resolves.
2. **Deployment note:** a staged environment was mentioned.
3. **CMDB entry:** no owner is listed.
4. **Marketing page:** no evidence that this service serves production customers.

The player can:

- inspect an evidence card;
- mark a card as relevant or uncertain;
- connect DNS evidence to the deployment note;
- reject the assumption that every newly observed name is malicious;
- order the evidence in a small timeline.

### Evidence interpretation

Correct conclusion:

> The fictional staging service appears new and may lack complete ownership
> information. The evidence supports review, but it does not prove compromise.

Incorrect conclusion:

> This evidence proves an attacker created the service.

The UI must explain why this conclusion is unsupported.

## Phase 4 - Team collaboration

### NOVA

- Explains subdomain discovery.
- Introduces the difference between discovery, exposure, and compromise.
- Offers hint levels.

Example:

> A resolved name tells us that someone owns or configured a DNS record. It does
> not tell us who controls the associated system or whether it is malicious.

### SENTINEL

- Verifies the detection rule.
- Points to `owner_status`, `active_service`, and `approval_status`.
- Flags false-positive risk.

### TRACE

- Organizes the DNS record and deployment note.
- Calls attention to missing CMDB ownership.
- Keeps uncertainty visible.

### SHIELD

- Presents options in an authorized response context.
- Avoids proposing destructive or external actions.

Team members must respond to player choices. They may explain and recommend,
but they must not complete the evidence analysis or final decision for the
player.

## Phase 5 - Protection

SHIELD presents three choices:

1. **Authorized review**
   - verify service ownership;
   - preserve discovery records;
   - confirm whether the staging service is approved;
   - document and monitor it.

2. **Assume compromise and disable immediately**
   - explain that this is disproportionate to the evidence;
   - show how it could disrupt an approved project.

3. **Ignore because no user data is visible**
   - explain that missing data does not remove exposure or ownership risk;
   - show why a basic review is still warranted.

The correct outcome is authorized review:

```text
1. Preserve the fictional DNS and deployment evidence.
2. Contact the documented system owner through an approved process.
3. Confirm approval and intended exposure.
4. Remove or restrict stale or undocumented assets.
5. Record the decision and follow-up.
```

No real disabling, DNS change, access attempt, or external communication occurs.

## Phase 6 - Knowledge assessment

The player answers five short questions:

1. What does subdomain discovery find?
2. Why does a resolved name not prove compromise?
3. Which synthetic fields create the review condition?
4. Which action is proportionate with unknown ownership?
5. What should the final case note contain?

Example feedback:

- “A subdomain name is an asset-management lead.”
- “Unknown ownership creates a review need.”
- “Preserve uncertainty and source evidence.”
- “No-exposure evidence is not proof of a secure asset.”

The score should reward understanding, evidence interpretation, and defensive
reasoning. It must not reward speed or terminal command use.

## Learning modes

### Practice

- no timer;
- unlimited retries;
- hints always available;
- all team explanations accessible;
- detailed detection and result feedback.

### Guided

- progressive hints;
- a five-to-ten minute optional timer;
- NOVA recommended hint level;
- step-by-step evidence prompts.

### Challenge

- optional countdown;
- less hint text;
- additional false-positive record;
- final assessment requires supporting evidence.

Practice and guided hints do not reduce learning credit. Challenge mode should
unlock only after the player understands the round.

## Reward and progression

On first completed attempt:

- award learning XP based on decisions and assessment;
- award a "Surface Mapper" learning badge;
- record Level 1 completion;
- unlock SubdomainFinder briefing;
- never claim professional certification.

Repeated completions do not grant duplicate persisted rewards.

## Completion criteria

Level 1 is complete only when the player:

- completes the fictional discovery;
- identifies the new unknown-owned asset;
- connects relevant evidence;
- explains at least one false-positive risk;
- chooses authorized review or equivalent safe action;
- completes the knowledge assessment;
- explains why compromise is not proven.

The mission is failed only for leaving the exercise or failing a challenge
timer. An incorrect educational decision produces explanatory feedback and
allows retry.

## Testing plan

Required tests:

- mission schema validity;
- only fictional domains are accepted;
- no external request or process function is called;
- discovery output is deterministic;
- detection rule returns review for the staging record;
- false positive does not return an automatic compromise conclusion;
- evidence relationships validate;
- team dialogue is role-specific;
- decision feedback explains consequence;
- assessment scoring and retry behavior;
- practice mode has no timeout;
- challenge timeout does not award rewards;
- save/resume is added before persistence is enabled.

## Out of scope

Level 1 must not implement:

- DNS scanning of real domains;
- Sublist3r or any real executable clone;
- HTTP probing;
- external network requests;
- wordlist discovery;
- shell command execution;
- domain collection or API integration;
- credential capture;
- evidence from real user devices.
