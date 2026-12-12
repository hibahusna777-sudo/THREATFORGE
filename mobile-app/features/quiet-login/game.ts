export type EvidenceCard = {
  id: string;
  title: string;
  meta: string;
  summary: string;
  detail: string;
};

export type DecisionChoice = {
  id: string;
  label: string;
  feedback: string;
};

export type DecisionStage = {
  id: string;
  title: string;
  prompt: string;
  evidence: EvidenceCard[];
  choices: DecisionChoice[];
  correctChoiceId: string;
};

export type IncidentEvent = {
  id: string;
  timestamp: string;
  shortTime: string;
  ipAddress: string;
  device: string;
  result: 'Baseline' | 'Failed' | 'Success' | 'Activity';
  title: string;
  summary: string;
  detail: string;
};

export const QUIET_LOGIN_RULES = {
  pointsPerCorrectDecision: 250,
  xpPerCorrectDecision: 20,
  completionXp: 10,
  optionalCountdownSeconds: 10 * 60,
} as const;

export const QUIET_LOGIN_INCIDENT_EVENTS: IncidentEvent[] = [
  {
    id: 'baseline',
    timestamp: 'FEB 11 · 09:02',
    shortTime: '09:02',
    ipAddress: '192.0.2.18',
    device: 'Atlas-LT-042 · Windows 11 · Chrome',
    result: 'Baseline',
    title: 'Routine sign-in',
    summary: 'Known device and usual office hours.',
    detail:
      'Fictional account activity from the previous day. The device label and office region match this training profile and provide a comparison point.',
  },
  {
    id: 'failed-one',
    timestamp: 'FEB 12 · 03:11',
    shortTime: '03:11',
    ipAddress: '198.51.100.27',
    device: 'Unknown browser · device not registered',
    result: 'Failed',
    title: 'Sign-in rejected',
    summary: 'First rejected attempt against the training account.',
    detail:
      'This invented audit event records an unsuccessful sign-in. It shares a fictional documentation-only IP value with two later events in this scenario.',
  },
  {
    id: 'failed-two',
    timestamp: 'FEB 12 · 03:13',
    shortTime: '03:13',
    ipAddress: '198.51.100.27',
    device: 'Unknown browser · device not registered',
    result: 'Failed',
    title: 'Sign-in rejected',
    summary: 'A second rejected attempt, two minutes later.',
    detail:
      'A second failure from the same fictional address and unregistered device. Viewed alongside the later success, this is a useful correlation clue, not attribution.',
  },
  {
    id: 'quiet-login',
    timestamp: 'FEB 12 · 03:14',
    shortTime: '03:14',
    ipAddress: '198.51.100.27',
    device: 'Unregistered device · Linux · new browser',
    result: 'Success',
    title: 'Quiet login',
    summary: 'Successful sign-in after two failures, from a new device.',
    detail:
      'The login succeeded from the same fictional address as the prior failures. Its hour, device and browser differ from the baseline. This combination warrants investigation but does not identify who operated the session.',
  },
  {
    id: 'settings-view',
    timestamp: 'FEB 12 · 03:18',
    shortTime: '03:18',
    ipAddress: '198.51.100.27',
    device: 'Unregistered device · same session',
    result: 'Activity',
    title: 'Account settings viewed',
    summary: 'Profile settings opened four minutes after sign-in.',
    detail:
      'Fictional account activity linked to the new session. It adds timeline context; it does not by itself prove a settings change or identify the user.',
  },
];

export const QUIET_LOGIN_EVIDENCE_CONNECTION = [
  'failed-two',
  'quiet-login',
] as const;

export const QUIET_LOGIN_EXPECTED_TIMELINE = [
  'baseline',
  'failed-one',
  'failed-two',
  'quiet-login',
  'settings-view',
] as const;

export const QUIET_LOGIN_CORRECT_CONCLUSION =
  'The unrecognized session followed two failed sign-ins from the same fictional address. Preserve the records, contain the session through the approved process, and investigate without attributing an actor.';

export const QUIET_LOGIN_STAGES: DecisionStage[] = [
  {
    id: 'triage',
    title: 'Triage the sign-in',
    prompt: 'Which event should you investigate first, and why?',
    evidence: [
      {
        id: 'usual-login',
        title: 'Routine sign-in',
        meta: '09:02 · Northstar HQ · registered laptop',
        summary: 'A familiar sign-in from the employee’s usual device.',
        detail:
          'The fictional account signed in during local office hours. Device label and region match the training profile. This is a useful baseline for comparison.',
      },
      {
        id: 'quiet-login',
        title: 'Quiet login',
        meta: '03:14 · unfamiliar region · new browser',
        summary: 'A successful sign-in with context that differs from the baseline.',
        detail:
          'The fictional audit record shows a new browser and an unfamiliar region outside the employee’s usual hours. Location alone is not proof; the combined context merits verification.',
      },
      {
        id: 'settings-view',
        title: 'Settings viewed',
        meta: '03:18 · same session · profile page',
        summary: 'A profile settings page was opened after the quiet login.',
        detail:
          'This event follows the unfamiliar sign-in by four minutes. It adds context to the session timeline, but does not independently establish intent.',
      },
    ],
    choices: [
      {
        id: 'investigate-new-context',
        label: 'Review the 03:14 sign-in because its device, region, and time differ from the baseline.',
        feedback:
          'Good triage. Several independent context changes make this event worth verifying. Treat it as a lead, not proof of compromise.',
      },
      {
        id: 'ignore-location',
        label: 'Ignore it; a successful sign-in means the account holder was verified.',
        feedback:
          'A successful sign-in only records that the configured authentication flow completed. It does not explain the unfamiliar context or confirm who used the session.',
      },
      {
        id: 'escalate-routine',
        label: 'Escalate the 09:02 sign-in because it is the first event in the timeline.',
        feedback:
          'Chronological order alone is not a useful risk signal. The 09:02 event matches the fictional baseline; compare later activity against it.',
      },
    ],
    correctChoiceId: 'investigate-new-context',
  },
  {
    id: 'verify',
    title: 'Verify the activity',
    prompt: 'What is the best next step to establish whether the sign-in was expected?',
    evidence: [
      {
        id: 'auth-record',
        title: 'Authentication record',
        meta: '03:14 · password accepted · MFA result recorded',
        summary: 'The event records an MFA result but not the employee’s intent.',
        detail:
          'The fictional log records that the authentication flow completed. It cannot tell you whether the account holder initiated or approved the session.',
      },
      {
        id: 'user-context',
        title: 'Employee context',
        meta: 'No confirmation attached to this training case',
        summary: 'There is no verified user confirmation in the case file.',
        detail:
          'A confirmation should use the organization’s established, separate contact procedure. Do not rely on a reply from the unfamiliar session itself.',
      },
    ],
    choices: [
      {
        id: 'correlate-and-confirm',
        label: 'Correlate the audit and MFA records, then confirm with the employee through an established channel.',
        feedback:
          'Correct. Independent records add context, and a separate trusted contact path helps verify whether the activity was expected without assuming the log proves identity.',
      },
      {
        id: 'trust-success',
        label: 'Close the case because the authentication record says “success.”',
        feedback:
          'The record describes the authentication result, not the person’s intent. Closing without checking the unusual context leaves an important question unanswered.',
      },
      {
        id: 'ask-in-session',
        label: 'Send a message to the unfamiliar session and treat any reply as confirmation.',
        feedback:
          'A response from the same unverified session is not independent confirmation. Use an established contact channel already associated with the employee.',
      },
    ],
    correctChoiceId: 'correlate-and-confirm',
  },
  {
    id: 'contain',
    title: 'Choose a safe response',
    prompt: 'The employee does not recognize the session. What is the most proportionate response?',
    evidence: [
      {
        id: 'employee-report',
        title: 'Separate confirmation',
        meta: '03:31 · employee contacted through a known directory channel',
        summary: 'The employee says they were not working at that time.',
        detail:
          'For this fictional exercise, the employee was reached using a pre-established contact method and does not recognize the 03:14 session.',
      },
      {
        id: 'session-status',
        title: 'Session status',
        meta: '03:33 · session marked active in the training log',
        summary: 'The fictional case indicates the session may still be active.',
        detail:
          'The case file recommends using approved account-response procedures. Preserve the relevant timeline and avoid destructive or broad actions.',
      },
    ],
    choices: [
      {
        id: 'preserve-revoke',
        label: 'Preserve the relevant records, revoke the questionable session through the approved workflow, and follow the account-response process.',
        feedback:
          'Good response. It limits the questionable session, preserves evidence, and keeps follow-up within an authorized procedure.',
      },
      {
        id: 'delete-records',
        label: 'Delete the session records so the account can return to normal quickly.',
        feedback:
          'Deleting records removes context needed to understand and document the event. Preserve relevant evidence while following the approved containment process.',
      },
      {
        id: 'disable-everyone',
        label: 'Disable every account in the organization until the cause is known.',
        feedback:
          'That response is disproportionate to the evidence and could disrupt unrelated users. Contain the identified session and escalate through the established process.',
      },
    ],
    correctChoiceId: 'preserve-revoke',
  },
  {
    id: 'document',
    title: 'Close the investigation loop',
    prompt: 'What should the final case note include?',
    evidence: [
      {
        id: 'timeline',
        title: 'Case timeline',
        meta: '09:02 baseline · 03:14 sign-in · 03:18 settings · 03:31 confirmation',
        summary: 'A concise event sequence is available for the report.',
        detail:
          'The timestamps are fictional and supplied for the exercise. A useful note separates observed facts from interpretations and records the source for each item.',
      },
      {
        id: 'response-note',
        title: 'Response notes',
        meta: 'Session containment and follow-up are pending documentation',
        summary: 'The chosen response should be recorded with its rationale.',
        detail:
          'A case record should capture actions taken through authorized procedures, relevant uncertainty, who was notified, and any recommended follow-up.',
      },
    ],
    choices: [
      {
        id: 'document-facts',
        label: 'Record the timeline, evidence sources, user confirmation, actions taken, remaining uncertainty, and follow-up owner.',
        feedback:
          'Exactly. A clear, evidence-based record supports handoff and future review without overstating what the logs prove.',
      },
      {
        id: 'assert-attribution',
        label: 'State that a specific person attacked the account based only on the unfamiliar region.',
        feedback:
          'The available evidence does not establish who operated the session. Document observations and uncertainty rather than making an unsupported attribution.',
      },
      {
        id: 'write-nothing',
        label: 'Skip documentation because the questionable session was handled.',
        feedback:
          'A response without a record is difficult to hand off or learn from. Capture the timeline, rationale, and remaining follow-up in the case note.',
      },
    ],
    correctChoiceId: 'document-facts',
  },
];

export type QuietLoginScore = {
  totalScore: number;
  correctDecisions: number;
  xpEarned: number;
};

export function scoreQuietLogin(answers: readonly string[]): QuietLoginScore {
  const correctDecisions = QUIET_LOGIN_STAGES.reduce(
    (total, stage, index) => total + (answers[index] === stage.correctChoiceId ? 1 : 0),
    0
  );

  return {
    totalScore: correctDecisions * QUIET_LOGIN_RULES.pointsPerCorrectDecision,
    correctDecisions,
    xpEarned:
      correctDecisions * QUIET_LOGIN_RULES.xpPerCorrectDecision + QUIET_LOGIN_RULES.completionXp,
  };
}
