import { router } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { Badge, Label, Panel, ProgressBar, Screen, TeamMark } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';
import {
  QUIET_LOGIN_EVIDENCE_CONNECTION,
  QUIET_LOGIN_EXPECTED_TIMELINE,
  QUIET_LOGIN_INCIDENT_EVENTS,
  QUIET_LOGIN_RULES,
  QUIET_LOGIN_STAGES,
  scoreQuietLogin,
  type IncidentEvent,
} from '@/features/quiet-login/game';

type MissionPhase = 'briefing' | 'playing' | 'complete';

const stages = [
  { title: 'Triage activity', short: 'TRIAGE' },
  { title: 'Connect evidence', short: 'CORRELATE' },
  { title: 'Build timeline', short: 'TIMELINE' },
  { title: 'Close the case', short: 'CONCLUDE' },
];

const responseChoices = [
  {
    id: 'preserve-contain',
    label: 'Preserve the relevant records, contain the questionable session through the approved workflow, and follow up with the account owner.',
  },
  {
    id: 'delete-evidence',
    label: 'Delete the session records immediately so the account can return to normal.',
  },
  {
    id: 'disable-all',
    label: 'Disable every account in the organization until the source is known.',
  },
];

const conclusionOptions = [
  {
    id: 'evidence-based',
    label: 'Document the failed attempts and unfamiliar successful session; contain it through approved procedures. The evidence does not establish who operated it.',
  },
  {
    id: 'unsupported-attribution',
    label: 'A named outside actor took over the account based on the unfamiliar IP address.',
  },
  {
    id: 'insufficient',
    label: 'The sign-in succeeded, so the activity is confirmed as legitimate.',
  },
];

const shuffledTimelineIds = [
  'settings-view',
  'failed-one',
  'quiet-login',
  'baseline',
  'failed-two',
];

const entering = FadeInDown.duration(250);
const feedbackEntering = FadeInUp.duration(220);

export function QuietLoginInvestigation() {
  const { width } = useWindowDimensions();
  const progression = useProgression();
  const isWide = width >= 820;
  const [phase, setPhase] = useState<MissionPhase>('briefing');
  const [stageIndex, setStageIndex] = useState(0);
  const [countdownEnabled, setCountdownEnabled] = useState(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [finishedAt, setFinishedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);
  const [collectedEvidence, setCollectedEvidence] = useState<string[]>([]);
  const [suspiciousEvents, setSuspiciousEvents] = useState<string[]>([]);
  const [boardSelection, setBoardSelection] = useState<string[]>([]);
  const [connectedPair, setConnectedPair] = useState<string[]>([]);
  const [timelineOrder, setTimelineOrder] = useState<string[]>([]);
  const [timelineChecked, setTimelineChecked] = useState(false);
  const [responseChoice, setResponseChoice] = useState<string | null>(null);
  const [conclusionChoice, setConclusionChoice] = useState<string | null>(null);
  const [customConclusion, setCustomConclusion] = useState('');
  const [answers, setAnswers] = useState<string[]>([]);
  const [stageFeedback, setStageFeedback] = useState<string | null>(null);

  const score = useMemo(() => scoreQuietLogin(answers), [answers]);
  const elapsedSeconds =
    startedAt === null
      ? 0
      : Math.max(0, Math.floor(((finishedAt ?? now) - startedAt) / 1000));
  const countdownRemaining = Math.max(
    0,
    QUIET_LOGIN_RULES.optionalCountdownSeconds - elapsedSeconds
  );
  const currentStageComplete = isStageComplete(stageIndex, {
    suspiciousEvents,
    collectedEvidence,
    connectedPair,
    timelineOrder,
    responseChoice,
    conclusionChoice,
    customConclusion,
  });
  const stageProgress = getStageProgress(stageIndex, {
    suspiciousEvents,
    collectedEvidence,
    connectedPair,
    timelineOrder,
    responseChoice,
    conclusionChoice,
    customConclusion,
  });
  const completionPercent = Math.round(
    ((stageIndex + (currentStageComplete ? 1 : stageProgress / 100)) / stages.length) * 100
  );
  const selectedEvent = QUIET_LOGIN_INCIDENT_EVENTS.find(
    (event) => event.id === selectedEventId
  );
  const suspiciousEvent = QUIET_LOGIN_INCIDENT_EVENTS.find(
    (event) => suspiciousEvents.includes(event.id)
  );

  useEffect(() => {
    if (phase !== 'playing') return undefined;
    const timerId = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timerId);
  }, [phase]);

  const beginMission = () => {
    const timestamp = Date.now();
    setStartedAt(timestamp);
    setFinishedAt(null);
    setNow(timestamp);
    setPhase('playing');
    setStageIndex(0);
    setAnswers([]);
    setSelectedEventId(null);
    setCollectedEvidence([]);
    setSuspiciousEvents([]);
    setBoardSelection([]);
    setConnectedPair([]);
    setTimelineOrder([]);
    setTimelineChecked(false);
    setResponseChoice(null);
    setConclusionChoice(null);
    setCustomConclusion('');
    setStageFeedback(null);
  };

  const inspectEvent = (eventId: string) => {
    setSelectedEventId(eventId);
    setStageFeedback(null);
  };

  const collectEvidence = (eventId: string) => {
    const event = findEvent(eventId);
    if (!event) return;
    if (collectedEvidence.includes(event.id)) {
      setStageFeedback(`${event.title} is already on your investigation board.`);
      return;
    }
    setCollectedEvidence((previous) => [...previous, event.id]);
    setStageFeedback(`Clue collected: ${event.title} is now on your investigation board.`);
  };

  const toggleSuspiciousEvent = () => {
    if (!selectedEvent) return;
    const marked = suspiciousEvents.includes(selectedEvent.id);
    setSuspiciousEvents((previous) =>
      marked ? previous.filter((id) => id !== selectedEvent.id) : [...previous, selectedEvent.id]
    );
    setStageFeedback(
      marked
        ? `${selectedEvent.title} removed from your suspicious-event markers.`
        : selectedEvent.id === 'quiet-login'
          ? 'Strong lead: the successful sign-in follows two failures and differs from the baseline. Marked for verification.'
          : 'Event marked. Compare its context with the rest of the timeline before drawing a conclusion.'
    );
  };

  const toggleBoardClue = (eventId: string) => {
    if (boardSelection.includes(eventId)) {
      setBoardSelection((previous) => previous.filter((id) => id !== eventId));
    } else if (boardSelection.length >= 2) {
      setStageFeedback('Select only two clues at a time to compare their relationship.');
      return;
    } else {
      setBoardSelection((previous) => [...previous, eventId]);
    }
    setStageFeedback(null);
  };

  const connectEvidence = () => {
    if (boardSelection.length !== 2) {
      setStageFeedback('Collect and select two clues before connecting them.');
      return;
    }
    const expected = [...QUIET_LOGIN_EVIDENCE_CONNECTION].sort().join('|');
    const selected = [...boardSelection].sort().join('|');
    if (selected === expected) {
      setConnectedPair(boardSelection);
      setStageFeedback(
        'Evidence connected: the rejected attempt and successful session share the same fictional address.'
      );
      return;
    }
    setConnectedPair([]);
    setStageFeedback(
      'These two clues do not establish the login sequence. Compare the attempt times and fictional address, then try another pair.'
    );
  };

  const addTimelineEvent = (eventId: string) => {
    setTimelineChecked(false);
    setStageFeedback(null);
    setTimelineOrder((previous) =>
      previous.includes(eventId) ? previous : [...previous, eventId]
    );
  };

  const checkTimeline = () => {
    setTimelineChecked(true);
    const correct =
      timelineOrder.length === QUIET_LOGIN_EXPECTED_TIMELINE.length &&
      timelineOrder.every((eventId, index) => eventId === QUIET_LOGIN_EXPECTED_TIMELINE[index]);
    setStageFeedback(
      correct
        ? 'Timeline verified. The baseline is from the prior day; the failed attempts precede the successful session and account activity.'
        : 'Timeline needs another pass. Start with the prior-day baseline, then order the next day’s events by timestamp.'
    );
  };

  const concludeCase = () => {
    const responseCorrect = responseChoice === 'preserve-contain';
    const conclusionCorrect =
      conclusionChoice === 'evidence-based' ||
      (conclusionChoice === 'write-own' && isAcceptableConclusion(customConclusion));
    if (responseCorrect && conclusionCorrect) {
      setStageFeedback(
        'Case conclusion recorded. Your response is proportionate and separates observed evidence from unsupported attribution.'
      );
    } else {
      setStageFeedback(
        'Review the response and conclusion. Preserve evidence, use approved containment, and avoid claiming more than the records establish.'
      );
    }
  };

  const stageIsCorrect = (index: number) =>
    isStageComplete(index, {
      suspiciousEvents,
      collectedEvidence,
      connectedPair,
      timelineOrder,
      responseChoice,
      conclusionChoice,
      customConclusion,
    });

  const recordStageAndContinue = () => {
    const stage = QUIET_LOGIN_STAGES[stageIndex];
    if (!stage) return;
    const isCorrect = stageIsCorrect(stageIndex);
    const answerId = isCorrect
      ? stage.correctChoiceId
      : stage.choices.find((choice) => choice.id !== stage.correctChoiceId)?.id ?? '';
    const nextAnswers = [...answers, answerId];
    setAnswers(nextAnswers);
    setStageFeedback(null);

    if (stageIndex === stages.length - 1) {
      const timestamp = Date.now();
      setFinishedAt(timestamp);
      setNow(timestamp);
      setPhase('complete');
      const correctCount = nextAnswers.reduce(
        (total, answerId, index) =>
          total + (answerId === QUIET_LOGIN_STAGES[index]?.correctChoiceId ? 1 : 0),
        0
      );
      const xp = correctCount * 20 + 10;
      void progression.completeMission('Q01', xp, 45);
      return;
    }

    setStageIndex((previous) => previous + 1);
    setSelectedEventId(null);
    setBoardSelection([]);
    setTimelineChecked(false);
  };

  const playAgain = () => {
    setPhase('briefing');
    setStartedAt(null);
    setFinishedAt(null);
    setNow(0);
    setStageIndex(0);
    setAnswers([]);
    setSelectedEventId(null);
    setCollectedEvidence([]);
    setSuspiciousEvents([]);
    setBoardSelection([]);
    setConnectedPair([]);
    setTimelineOrder([]);
    setTimelineChecked(false);
    setResponseChoice(null);
    setConclusionChoice(null);
    setCustomConclusion('');
    setStageFeedback(null);
  };

  return (
    <Screen
      eyebrow="BLUE TEAM  /  BEGINNER"
      title="The Quiet Login"
      description="Fictional cybersecurity incident investigation. All records and people in this exercise are invented demo data.">
      {phase !== 'complete' ? (
        <MissionTracker
          phase={phase}
          stageIndex={stageIndex}
          completionPercent={phase === 'briefing' ? 0 : completionPercent}
          elapsedSeconds={elapsedSeconds}
          countdownEnabled={countdownEnabled}
          countdownRemaining={countdownRemaining}
        />
      ) : null}

      {phase === 'briefing' ? (
        <Animated.View entering={entering}>
          <Briefing
            countdownEnabled={countdownEnabled}
            onToggleCountdown={() => setCountdownEnabled((enabled) => !enabled)}
            onBegin={beginMission}
            onBack={() => router.replace('/(tabs)/missions')}
          />
        </Animated.View>
      ) : null}

      {phase === 'playing' ? (
        <Animated.View key={stageIndex} entering={entering}>
          <View style={[styles.workspace, isWide && styles.workspaceWide]}>
            <View style={[styles.mainColumn, isWide && styles.mainColumnWide]}>
              {stageIndex === 0 ? (
                <TriageWorkspace
                  selectedEvent={selectedEvent}
                  suspiciousEvents={suspiciousEvents}
                  collectedEvidence={collectedEvidence}
                  stageFeedback={stageFeedback}
                  onInspect={inspectEvent}
                  onCollect={() => selectedEvent && collectEvidence(selectedEvent.id)}
                  onToggleSuspicious={toggleSuspiciousEvent}
                />
              ) : null}
              {stageIndex === 1 ? (
                <CorrelationWorkspace
                  collectedEvidence={collectedEvidence}
                  boardSelection={boardSelection}
                  connectedPair={connectedPair}
                  stageFeedback={stageFeedback}
                  onSelect={toggleBoardClue}
                  onConnect={connectEvidence}
                  onInspect={inspectEvent}
                  onCollect={collectEvidence}
                />
              ) : null}
              {stageIndex === 2 ? (
                <TimelineWorkspace
                  timelineOrder={timelineOrder}
                  timelineChecked={timelineChecked}
                  stageFeedback={stageFeedback}
                  onAdd={addTimelineEvent}
                  onUndo={() => {
                    setTimelineOrder((previous) => previous.slice(0, -1));
                    setTimelineChecked(false);
                    setStageFeedback(null);
                  }}
                  onClear={() => {
                    setTimelineOrder([]);
                    setTimelineChecked(false);
                    setStageFeedback(null);
                  }}
                  onCheck={checkTimeline}
                />
              ) : null}
              {stageIndex === 3 ? (
                <ConclusionWorkspace
                  responseChoice={responseChoice}
                  conclusionChoice={conclusionChoice}
                  customConclusion={customConclusion}
                  stageFeedback={stageFeedback}
                  onChooseResponse={setResponseChoice}
                  onChooseConclusion={setConclusionChoice}
                  onWriteConclusion={setCustomConclusion}
                  onConclude={concludeCase}
                />
              ) : null}
            </View>

            <View style={[styles.sideColumn, isWide && styles.sideColumnWide]}>
              <ObjectivePanel
                stageIndex={stageIndex}
                suspiciousEvent={suspiciousEvent}
                collectedCount={collectedEvidence.length}
                connected={connectedPair.length === 2}
                timelineCount={timelineOrder.length}
                completionPercent={completionPercent}
              />
              <InvestigationBoard
                collectedEvidence={collectedEvidence}
                suspiciousEvents={suspiciousEvents}
                selectedEventId={selectedEventId}
                connectedPair={connectedPair}
                onInspect={inspectEvent}
              />
            </View>
          </View>

          <View style={styles.stageActions}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.replace('/(tabs)/missions')}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
              <Text style={styles.backButtonText}>← Back to Missions</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={recordStageAndContinue}
              style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
              <Text style={styles.primaryButtonText}>
                {stageIndex === stages.length - 1 ? 'Complete investigation' : 'Record findings & continue'}
              </Text>
              <Text style={styles.primaryArrow}>→</Text>
            </Pressable>
          </View>
          {!currentStageComplete ? (
            <Text style={styles.incompleteHint}>
              You can continue at any time. Complete the objective for this stage to earn its
              decision points and XP.
            </Text>
          ) : null}
        </Animated.View>
      ) : null}

      {phase === 'complete' ? (
        <Animated.View entering={entering}>
          <Results
            score={score}
            elapsedSeconds={elapsedSeconds}
            isWide={isWide}
            onPlayAgain={playAgain}
            onBack={() => router.replace('/(tabs)/missions')}
          />
        </Animated.View>
      ) : null}
    </Screen>
  );
}

function MissionTracker({
  phase,
  stageIndex,
  completionPercent,
  elapsedSeconds,
  countdownEnabled,
  countdownRemaining,
}: {
  phase: MissionPhase;
  stageIndex: number;
  completionPercent: number;
  elapsedSeconds: number;
  countdownEnabled: boolean;
  countdownRemaining: number;
}) {
  const timeLabel = countdownEnabled
    ? countdownRemaining > 0
      ? formatDuration(countdownRemaining)
      : `+${formatDuration(elapsedSeconds - QUIET_LOGIN_RULES.optionalCountdownSeconds)}`
    : formatDuration(elapsedSeconds);

  return (
    <Panel style={styles.trackerPanel}>
      <View style={styles.trackerHeader}>
        <View>
          <Label color={colors.blue}>SOC WORKSPACE  /  CASE TF-014</Label>
          <Text style={styles.trackerTitle}>Northstar Atlas · Account activity</Text>
        </View>
        <Badge color={colors.green}>LOCAL DEMO CASE</Badge>
      </View>
      {phase === 'playing' ? (
        <>
          <View style={styles.progressLabels}>
            <Text style={styles.trackerMeta}>
              STAGE {stageIndex + 1} OF {stages.length} · {stages[stageIndex]?.short}
            </Text>
            <Text style={styles.trackerMeta}>{completionPercent}% COMPLETE</Text>
          </View>
          <ProgressBar progress={completionPercent} color={colors.blue} />
          <View style={styles.stepTrack}>
            {stages.map((stage, index) => (
              <View key={stage.short} style={styles.step}>
                <View
                  style={[
                    styles.stepDot,
                    index < stageIndex && styles.stepDotDone,
                    index === stageIndex && styles.stepDotCurrent,
                  ]}>
                  <Text style={styles.stepDotText}>{index < stageIndex ? '✓' : index + 1}</Text>
                </View>
                <Text style={[styles.stepLabel, index === stageIndex && styles.stepLabelCurrent]}>
                  {stage.short}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.trackerFooter}>
            <Text style={styles.trackerMeta}>OBJECTIVE COMPLETION</Text>
            <Text style={styles.timerValue}>
              {countdownEnabled ? 'OPTIONAL' : 'ELAPSED'} · {timeLabel}
            </Text>
          </View>
          {countdownEnabled ? (
            <Text style={styles.timerNote}>No time limit or score penalty. Finish at your pace.</Text>
          ) : null}
        </>
      ) : (
        <Text style={styles.briefingTrackerNote}>
          Four practical tasks · No external connections · Fictional evidence only
        </Text>
      )}
    </Panel>
  );
}

function Briefing({
  countdownEnabled,
  onToggleCountdown,
  onBegin,
  onBack,
}: {
  countdownEnabled: boolean;
  onToggleCountdown: () => void;
  onBegin: () => void;
  onBack: () => void;
}) {
  return (
    <Panel style={styles.briefingPanel}>
      <View style={styles.briefingHero}>
        <View style={styles.heroMark}>
          <TeamMark label="BT" color={colors.blue} size={48} />
        </View>
        <View style={styles.briefingHeroCopy}>
          <Label color={colors.blue}>INCOMING CASE  /  TF-014</Label>
          <Text style={styles.briefingTitle}>An unusual login needs context.</Text>
          <Text style={styles.briefingDescription}>
            Review the fictional sign-in timeline, collect and connect clues, reconstruct the event
            sequence, then document a careful defensive response.
          </Text>
        </View>
      </View>
      <View style={styles.caseSignal}>
        <View style={styles.caseSignalTop}>
          <Label color={colors.blue}>AUTHENTICATION SIGNAL</Label>
          <Text style={styles.caseSignalNote}>FEB 12 · FICTIONAL AUDIT</Text>
        </View>
        <View style={styles.caseSignalTrack}>
          <SignalPoint label="09:02" title="Baseline" tone="quiet" />
          <View style={styles.caseSignalLine} />
          <SignalPoint label="03:11" title="Rejected" tone="alert" />
          <View style={styles.caseSignalLine} />
          <SignalPoint label="03:14" title="New session" tone="active" />
          <View style={styles.caseSignalLine} />
          <SignalPoint label="03:18" title="Settings" tone="quiet" />
        </View>
      </View>
      <View style={styles.briefingTasks}>
        {stages.map((stage, index) => (
          <View key={stage.short} style={styles.briefingTask}>
            <Text style={styles.briefingTaskNumber}>0{index + 1}</Text>
            <Text style={styles.briefingTaskText}>{stage.title}</Text>
          </View>
        ))}
      </View>
      <View style={styles.safetyNote}>
        <Text style={styles.safetyIcon}>i</Text>
        <Text style={styles.safetyText}>
          All IP addresses use documentation-only example ranges. No network lookups, real
          accounts, or external systems are used.
        </Text>
      </View>
      <View style={styles.briefingControls}>
        <View style={styles.timerPreference}>
          <Text style={styles.timerPreferenceText}>Optional 10-minute target timer</Text>
          <Pressable
            accessibilityRole="switch"
            accessibilityState={{ checked: countdownEnabled }}
            accessibilityLabel="Optional target timer"
            onPress={onToggleCountdown}
            style={[styles.switchTrack, countdownEnabled && styles.switchTrackEnabled]}>
            <View style={[styles.switchThumb, countdownEnabled && styles.switchThumbEnabled]} />
          </Pressable>
        </View>
        <View style={styles.briefingActions}>
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Text style={styles.backButtonText}>← Back to Missions</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={onBegin}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
            <Text style={styles.primaryButtonText}>Open SOC workspace</Text>
            <Text style={styles.primaryArrow}>→</Text>
          </Pressable>
        </View>
      </View>
    </Panel>
  );
}

function SignalPoint({
  label,
  title,
  tone,
}: {
  label: string;
  title: string;
  tone: 'quiet' | 'alert' | 'active';
}) {
  const color = tone === 'alert' ? colors.red : tone === 'active' ? colors.blue : colors.muted;
  return (
    <View style={styles.signalPoint}>
      <View style={[styles.signalPointDot, { backgroundColor: color }]} />
      <Text style={styles.signalPointTime}>{label}</Text>
      <Text style={styles.signalPointTitle}>{title}</Text>
    </View>
  );
}

function TriageWorkspace({
  selectedEvent,
  suspiciousEvents,
  collectedEvidence,
  stageFeedback,
  onInspect,
  onCollect,
  onToggleSuspicious,
}: {
  selectedEvent: IncidentEvent | undefined;
  suspiciousEvents: string[];
  collectedEvidence: string[];
  stageFeedback: string | null;
  onInspect: (eventId: string) => void;
  onCollect: () => void;
  onToggleSuspicious: () => void;
}) {
  return (
    <Panel style={styles.workPanel}>
      <TaskHeader number="01" title="Triage the activity" subtitle="Select an event, inspect its context, and flag the suspicious session." />
      <View style={styles.timelineHeading}>
        <Label>AUTHENTICATION TIMELINE</Label>
        <Label color={colors.muted}>5 EVENTS · FICTIONAL</Label>
      </View>
      <View style={styles.timeline}>
        {QUIET_LOGIN_INCIDENT_EVENTS.map((event) => (
          <TimelineEvent
            key={event.id}
            event={event}
            selected={selectedEvent?.id === event.id}
            suspicious={suspiciousEvents.includes(event.id)}
            collected={collectedEvidence.includes(event.id)}
            onPress={() => onInspect(event.id)}
          />
        ))}
      </View>
      {selectedEvent ? (
        <Animated.View entering={feedbackEntering}>
          <EventInspector
            event={selectedEvent}
            collected={collectedEvidence.includes(selectedEvent.id)}
            suspicious={suspiciousEvents.includes(selectedEvent.id)}
            onCollect={onCollect}
            onToggleSuspicious={onToggleSuspicious}
          />
        </Animated.View>
      ) : (
        <Text style={styles.emptyHint}>Select any event in the timeline to inspect its evidence.</Text>
      )}
      {stageFeedback ? <FeedbackBanner message={stageFeedback} tone="info" /> : null}
    </Panel>
  );
}

function CorrelationWorkspace({
  collectedEvidence,
  boardSelection,
  connectedPair,
  stageFeedback,
  onSelect,
  onConnect,
  onInspect,
  onCollect,
}: {
  collectedEvidence: string[];
  boardSelection: string[];
  connectedPair: string[];
  stageFeedback: string | null;
  onSelect: (eventId: string) => void;
  onConnect: () => void;
  onInspect: (eventId: string) => void;
  onCollect: (eventId: string) => void;
}) {
  const [inspectId, setInspectId] = useState<string | null>(null);
  const inspectEvent = QUIET_LOGIN_INCIDENT_EVENTS.find((event) => event.id === inspectId);

  return (
    <Panel style={styles.workPanel}>
      <TaskHeader number="02" title="Connect related evidence" subtitle="Compare two collected clues and connect the records that share a meaningful signal." />
      <View style={styles.correlationSummary}>
        <Label color={colors.blue}>INVESTIGATION BOARD</Label>
        <Text style={styles.correlationHint}>
          Select two clues, then connect them. Look for an account, time, or address in common.
        </Text>
      </View>
      {collectedEvidence.length === 0 ? (
        <Text style={styles.emptyHint}>No clues collected yet. The evidence timeline remains available below.</Text>
      ) : (
        <View style={styles.clueGrid}>
          {collectedEvidence.map((id) => {
            const event = findEvent(id);
            const selected = boardSelection.includes(id);
            const connected = connectedPair.includes(id);
            if (!event) return null;
            return (
              <Pressable
                key={id}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: selected }}
                onPress={() => onSelect(id)}
                style={[
                  styles.clueCard,
                  selected && styles.clueCardSelected,
                  connected && styles.clueCardConnected,
                ]}>
                <View style={styles.clueCardTop}>
                  <Text style={styles.clueTime}>{event.timestamp}</Text>
                  {connected ? <Text style={styles.connectedCheck}>✓ LINKED</Text> : null}
                </View>
                <Text style={styles.clueTitle}>{event.title}</Text>
                <Text style={styles.clueMeta}>IP {event.ipAddress}</Text>
                <Text style={styles.clueMeta}>{event.device}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setInspectId(event.id)}
                  style={styles.inspectLink}>
                  <Text style={styles.inspectLinkText}>Inspect clue ↗</Text>
                </Pressable>
              </Pressable>
            );
          })}
        </View>
      )}
      <View style={styles.boardActions}>
        <Text style={styles.selectionCount}>{boardSelection.length} / 2 clues selected</Text>
        <Pressable
          accessibilityRole="button"
          disabled={boardSelection.length !== 2}
          onPress={onConnect}
          style={({ pressed }) => [
            styles.connectButton,
            boardSelection.length !== 2 && styles.disabledButton,
            pressed && styles.pressed,
          ]}>
          <Text style={styles.connectButtonText}>Connect evidence</Text>
          <Text style={styles.connectButtonGlyph}>⌁</Text>
        </Pressable>
      </View>
      {connectedPair.length === 2 ? (
        <Animated.View entering={feedbackEntering}>
          <FeedbackBanner
            message="Clues linked: two failed attempts and the successful sign-in share the same fictional address."
            tone="success"
          />
        </Animated.View>
      ) : null}
      {stageFeedback ? <FeedbackBanner message={stageFeedback} tone="info" /> : null}
      {inspectEvent ? (
        <Animated.View entering={feedbackEntering} style={styles.inspectedClue}>
          <View style={styles.inspectedClueHeader}>
            <Label color={colors.blue}>EVIDENCE DETAIL</Label>
            <Pressable onPress={() => setInspectId(null)} accessibilityRole="button">
              <Text style={styles.closeText}>Close ×</Text>
            </Pressable>
          </View>
          <Text style={styles.eventDetail}>{inspectEvent.detail}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              onInspect(inspectEvent.id);
              onCollect(inspectEvent.id);
            }}
            style={styles.collectSmallButton}>
            <Text style={styles.collectSmallText}>
              {collectedEvidence.includes(inspectEvent.id) ? 'Already collected' : 'Add to board +'}
            </Text>
          </Pressable>
        </Animated.View>
      ) : null}
      <View style={styles.timelineHeading}>
        <Label>MORE FICTIONAL EVENTS</Label>
        <Label color={colors.muted}>INSPECT & COLLECT</Label>
      </View>
      <CompactEventList
        events={QUIET_LOGIN_INCIDENT_EVENTS.filter((event) => !collectedEvidence.includes(event.id))}
        onPress={(event) => {
          onInspect(event.id);
          onCollect(event.id);
        }}
      />
    </Panel>
  );
}

function TimelineWorkspace({
  timelineOrder,
  timelineChecked,
  stageFeedback,
  onAdd,
  onUndo,
  onClear,
  onCheck,
}: {
  timelineOrder: string[];
  timelineChecked: boolean;
  stageFeedback: string | null;
  onAdd: (eventId: string) => void;
  onUndo: () => void;
  onClear: () => void;
  onCheck: () => void;
}) {
  const selected = new Set(timelineOrder);
  const correct =
    timelineChecked &&
    timelineOrder.length === QUIET_LOGIN_EXPECTED_TIMELINE.length &&
    timelineOrder.every((id, index) => id === QUIET_LOGIN_EXPECTED_TIMELINE[index]);

  return (
    <Panel style={styles.workPanel}>
      <TaskHeader number="03" title="Reconstruct the timeline" subtitle="Add the events in chronological order. The baseline is from the previous day." />
      <View style={styles.timelineBuilder}>
        {timelineOrder.length === 0 ? (
          <Text style={styles.emptyHint}>Your incident timeline is empty. Choose the earliest event to begin.</Text>
        ) : (
          timelineOrder.map((id, index) => {
            const event = findEvent(id);
            if (!event) return null;
            return (
              <View key={`${id}-${index}`} style={styles.orderedEvent}>
                <View style={styles.orderNumber}>
                  <Text style={styles.orderNumberText}>{index + 1}</Text>
                </View>
                <View style={styles.orderedEventCopy}>
                  <Text style={styles.orderedEventTime}>{event.timestamp}</Text>
                  <Text style={styles.orderedEventTitle}>{event.title}</Text>
                </View>
                <Text style={styles.orderConnector}>{index < timelineOrder.length - 1 ? '↓' : '·'}</Text>
              </View>
            );
          })
        )}
      </View>
      <View style={styles.orderControls}>
        <Label>ADD NEXT EVENT</Label>
        {timelineOrder.length > 0 ? (
          <View style={styles.orderButtons}>
            <Pressable onPress={onUndo} accessibilityRole="button" style={styles.smallAction}>
              <Text style={styles.smallActionText}>Undo</Text>
            </Pressable>
            <Pressable onPress={onClear} accessibilityRole="button" style={styles.smallAction}>
              <Text style={styles.smallActionText}>Clear</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
      <View style={styles.eventChoiceList}>
        {shuffledTimelineIds.map((id) => {
          const event = findEvent(id);
          if (!event) return null;
          const added = selected.has(id);
          return (
            <Pressable
              key={event.id}
              accessibilityRole="button"
              accessibilityState={{ disabled: added }}
              disabled={added}
              onPress={() => onAdd(id)}
              style={[styles.eventChoice, added && styles.eventChoiceAdded]}>
              <View style={styles.eventChoiceCopy}>
                <Text style={styles.eventChoiceMeta}>{event.timestamp}</Text>
                <Text style={styles.eventChoiceTitle}>{event.title}</Text>
              </View>
              <Text style={styles.eventChoiceAdd}>{added ? '✓' : '+'}</Text>
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={timelineOrder.length !== QUIET_LOGIN_EXPECTED_TIMELINE.length}
        onPress={onCheck}
        style={({ pressed }) => [
          styles.primaryButton,
          timelineOrder.length !== QUIET_LOGIN_EXPECTED_TIMELINE.length && styles.disabledButton,
          pressed && styles.pressed,
        ]}>
        <Text style={styles.primaryButtonText}>Verify incident timeline</Text>
        <Text style={styles.primaryArrow}>✓</Text>
      </Pressable>
      {timelineChecked && stageFeedback ? (
        <FeedbackBanner message={stageFeedback} tone={correct ? 'success' : 'warning'} />
      ) : null}
    </Panel>
  );
}

function ConclusionWorkspace({
  responseChoice,
  conclusionChoice,
  customConclusion,
  stageFeedback,
  onChooseResponse,
  onChooseConclusion,
  onWriteConclusion,
  onConclude,
}: {
  responseChoice: string | null;
  conclusionChoice: string | null;
  customConclusion: string;
  stageFeedback: string | null;
  onChooseResponse: (id: string) => void;
  onChooseConclusion: (id: string) => void;
  onWriteConclusion: (value: string) => void;
  onConclude: () => void;
}) {
  return (
    <Panel style={styles.workPanel}>
      <TaskHeader number="04" title="Close the case" subtitle="Choose a proportionate defensive response, then write or select an evidence-based incident conclusion." />
      <Label color={colors.muted}>DEFENSIVE RESPONSE</Label>
      <View style={styles.answerList}>
        {responseChoices.map((choice, index) => (
          <ChoiceCard
            key={choice.id}
            index={index}
            label={choice.label}
            selected={responseChoice === choice.id}
            onPress={() => onChooseResponse(choice.id)}
          />
        ))}
      </View>
      <View style={styles.conclusionDivider} />
      <Label color={colors.muted}>INCIDENT CONCLUSION</Label>
      <Text style={styles.conclusionPrompt}>
        Keep the conclusion grounded in what this fictional evidence actually shows.
      </Text>
      <View style={styles.answerList}>
        {conclusionOptions.map((option, index) => (
          <ChoiceCard
            key={option.id}
            index={index}
            label={option.label}
            selected={conclusionChoice === option.id}
            onPress={() => onChooseConclusion(option.id)}
          />
        ))}
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ checked: conclusionChoice === 'write-own' }}
          onPress={() => onChooseConclusion('write-own')}
          style={[
            styles.writeOwnChoice,
            conclusionChoice === 'write-own' && styles.writeOwnChoiceSelected,
          ]}>
          <Text style={styles.writeOwnTitle}>Write your own conclusion</Text>
          <Text style={styles.writeOwnHint}>At least 30 characters. Summarize evidence and next steps.</Text>
        </Pressable>
        {conclusionChoice === 'write-own' ? (
          <TextInput
            accessibilityLabel="Write an incident conclusion"
            multiline
            maxLength={400}
            value={customConclusion}
            onChangeText={onWriteConclusion}
            placeholder="Describe the activity, what the evidence supports, and a safe next step..."
            placeholderTextColor="#738098"
            style={styles.conclusionInput}
            textAlignVertical="top"
          />
        ) : null}
      </View>
      <Pressable
        accessibilityRole="button"
        disabled={!responseChoice || !conclusionChoice}
        onPress={onConclude}
        style={({ pressed }) => [
          styles.primaryButton,
          (!responseChoice || !conclusionChoice) && styles.disabledButton,
          pressed && styles.pressed,
        ]}>
        <Text style={styles.primaryButtonText}>Review case conclusion</Text>
        <Text style={styles.primaryArrow}>→</Text>
      </Pressable>
      {stageFeedback ? (
        <FeedbackBanner
          message={stageFeedback}
          tone={
            responseChoice === 'preserve-contain' &&
            (conclusionChoice === 'evidence-based' ||
              (conclusionChoice === 'write-own' && isAcceptableConclusion(customConclusion)))
              ? 'success'
              : 'warning'
          }
        />
      ) : null}
    </Panel>
  );
}

function ObjectivePanel({
  stageIndex,
  suspiciousEvent,
  collectedCount,
  connected,
  timelineCount,
  completionPercent,
}: {
  stageIndex: number;
  suspiciousEvent: IncidentEvent | undefined;
  collectedCount: number;
  connected: boolean;
  timelineCount: number;
  completionPercent: number;
}) {
  const objectiveCopy = [
    suspiciousEvent
      ? `Marked: ${suspiciousEvent.title}`
      : 'Identify and mark the sign-in that needs investigation.',
    connected
      ? 'Two related authentication events are connected.'
      : 'Collect evidence and connect the related failed and successful sign-ins.',
    timelineCount === QUIET_LOGIN_EXPECTED_TIMELINE.length
      ? 'All five events are ordered; verify the sequence.'
      : `Rebuild the timeline. ${timelineCount} of 5 events ordered.`,
    'Choose a safe response and record an evidence-based conclusion.',
  ][stageIndex] ?? 'Mission objective';

  return (
    <Panel style={styles.objectiveCard}>
      <View style={styles.objectiveCardHeader}>
        <Label color={colors.blue}>ACTIVE OBJECTIVE</Label>
        <Text style={styles.objectivePercent}>{completionPercent}%</Text>
      </View>
      <Text style={styles.objectiveStage}>{stages[stageIndex]?.title}</Text>
      <Text style={styles.objectiveCopy}>{objectiveCopy}</Text>
      <View style={styles.objectiveMeter}>
        <ProgressBar progress={completionPercent} color={colors.green} />
      </View>
      <View style={styles.objectiveStats}>
        <Text style={styles.objectiveStat}>CLUES COLLECTED</Text>
        <Text style={styles.objectiveStatValue}>{collectedCount}</Text>
      </View>
    </Panel>
  );
}

function InvestigationBoard({
  collectedEvidence,
  suspiciousEvents,
  selectedEventId,
  connectedPair,
  onInspect,
}: {
  collectedEvidence: string[];
  suspiciousEvents: string[];
  selectedEventId: string | null;
  connectedPair: string[];
  onInspect: (id: string) => void;
}) {
  return (
    <Panel style={styles.boardPanel}>
      <View style={styles.boardHeader}>
        <Label>INVESTIGATION BOARD</Label>
        <Text style={styles.boardCount}>{collectedEvidence.length} CLUES</Text>
      </View>
      {collectedEvidence.length === 0 ? (
        <View style={styles.boardEmpty}>
          <Text style={styles.boardEmptyGlyph}>⌁</Text>
          <Text style={styles.boardEmptyText}>Collected evidence will appear here.</Text>
        </View>
      ) : (
        <View style={styles.boardClueList}>
          {collectedEvidence.map((id) => {
            const event = findEvent(id);
            if (!event) return null;
            const suspicious = suspiciousEvents.includes(id);
            const linked = connectedPair.includes(id);
            return (
              <Pressable
                key={id}
                accessibilityRole="button"
                onPress={() => onInspect(id)}
                style={[
                  styles.boardClue,
                  selectedEventId === id && styles.boardClueSelected,
                  suspicious && styles.boardClueSuspicious,
                  linked && styles.boardClueLinked,
                ]}>
                <View style={styles.boardClueDot} />
                <View style={styles.boardClueCopy}>
                  <Text style={styles.boardClueTitle}>{event.title}</Text>
                  <Text style={styles.boardClueMeta}>{event.shortTime} · {event.ipAddress}</Text>
                </View>
                {suspicious ? <Text style={styles.boardTagSuspicious}>FLAGGED</Text> : null}
                {linked ? <Text style={styles.boardTagLinked}>LINKED</Text> : null}
              </Pressable>
            );
          })}
        </View>
      )}
      <View style={styles.boardLegend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.blue }]} />
          <Text style={styles.legendText}>Collected</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.red }]} />
          <Text style={styles.legendText}>Suspicious</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: colors.green }]} />
          <Text style={styles.legendText}>Connected</Text>
        </View>
      </View>
    </Panel>
  );
}

function TimelineEvent({
  event,
  selected,
  suspicious,
  collected,
  onPress,
}: {
  event: IncidentEvent;
  selected: boolean;
  suspicious: boolean;
  collected: boolean;
  onPress: () => void;
}) {
  const color =
    event.result === 'Failed' || suspicious
      ? colors.red
      : event.result === 'Success'
        ? colors.purple
        : event.result === 'Baseline'
          ? colors.green
          : colors.blue;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[
        styles.timelineEvent,
        selected && styles.timelineEventSelected,
        suspicious && styles.timelineEventSuspicious,
      ]}>
      <View style={styles.timelineRail}>
        <View style={[styles.timelineDot, { backgroundColor: color }]} />
        <View style={styles.timelineLine} />
      </View>
      <View style={styles.timelineEventBody}>
        <View style={styles.timelineEventTop}>
          <Text style={styles.timelineTime}>{event.timestamp}</Text>
          <View style={styles.eventBadges}>
            <Badge color={color}>{event.result.toUpperCase()}</Badge>
            {collected ? <Text style={styles.collectedMark}>✓ SAVED</Text> : null}
            {suspicious ? <Text style={styles.flagMark}>⚑ FLAGGED</Text> : null}
          </View>
        </View>
        <Text style={styles.timelineEventTitle}>{event.title}</Text>
        <Text style={styles.timelineSummary}>{event.summary}</Text>
      </View>
    </Pressable>
  );
}

function EventInspector({
  event,
  collected,
  suspicious,
  onCollect,
  onToggleSuspicious,
}: {
  event: IncidentEvent;
  collected: boolean;
  suspicious: boolean;
  onCollect: () => void;
  onToggleSuspicious: () => void;
}) {
  return (
    <View style={styles.inspector}>
      <View style={styles.inspectorHeader}>
        <View>
          <Label color={colors.blue}>EVENT INSPECTOR</Label>
          <Text style={styles.inspectorTitle}>{event.title}</Text>
        </View>
        <Badge color={event.result === 'Failed' ? colors.red : colors.blue}>
          {event.result.toUpperCase()}
        </Badge>
      </View>
      <Text style={styles.eventDetail}>{event.detail}</Text>
      <View style={styles.eventMetadata}>
        <MetadataItem label="TIMESTAMP" value={event.timestamp} />
        <MetadataItem label="FICTIONAL IP" value={event.ipAddress} />
        <MetadataItem label="DEVICE / SESSION" value={event.device} />
      </View>
      <View style={styles.inspectorActions}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: suspicious }}
          onPress={onToggleSuspicious}
          style={[styles.flagButton, suspicious && styles.flagButtonSelected]}>
          <Text style={[styles.flagButtonText, suspicious && styles.flagButtonTextSelected]}>
            {suspicious ? '⚑ Suspicious' : '⚑ Mark suspicious'}
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onCollect}
          style={[styles.collectButton, collected && styles.collectButtonDone]}>
          <Text style={[styles.collectButtonText, collected && styles.collectButtonTextDone]}>
            {collected ? '✓ Collected' : 'Collect clue +'}
          </Text>
        </Pressable>
      </View>
    </View>
  );
}

function CompactEventList({
  events,
  onPress,
}: {
  events: IncidentEvent[];
  onPress: (event: IncidentEvent) => void;
}) {
  return (
    <View style={styles.compactEventList}>
      {events.map((event) => (
        <Pressable
          key={event.id}
          accessibilityRole="button"
          onPress={() => onPress(event)}
          style={styles.compactEvent}>
          <Text style={styles.compactEventTime}>{event.timestamp}</Text>
          <Text style={styles.compactEventTitle}>{event.title}</Text>
          <Text style={styles.compactEventPlus}>Collect +</Text>
        </Pressable>
      ))}
    </View>
  );
}

function TaskHeader({
  number,
  title,
  subtitle,
}: {
  number: string;
  title: string;
  subtitle: string;
}) {
  return (
    <View style={styles.taskHeader}>
      <View style={styles.taskNumber}>
        <Text style={styles.taskNumberText}>{number}</Text>
      </View>
      <View style={styles.taskHeaderCopy}>
        <Label color={colors.blue}>FIELD TASK</Label>
        <Text style={styles.taskTitle}>{title}</Text>
        <Text style={styles.taskSubtitle}>{subtitle}</Text>
      </View>
    </View>
  );
}

function MetadataItem({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metadataItem}>
      <Text style={styles.metadataLabel}>{label}</Text>
      <Text style={styles.metadataValue}>{value}</Text>
    </View>
  );
}

function ChoiceCard({
  index,
  label,
  selected,
  onPress,
}: {
  index: number;
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      onPress={onPress}
      style={[styles.answerChoice, selected && styles.answerChoiceSelected]}>
      <View style={[styles.choiceLetter, selected && styles.choiceLetterSelected]}>
        <Text style={styles.choiceLetterText}>{String.fromCharCode(65 + index)}</Text>
      </View>
      <Text style={styles.answerChoiceText}>{label}</Text>
      {selected ? <Text style={styles.selectedCheck}>✓</Text> : null}
    </Pressable>
  );
}

function FeedbackBanner({ message, tone }: { message: string; tone: 'info' | 'success' | 'warning' }) {
  const toneColor = tone === 'success' ? colors.green : tone === 'warning' ? colors.red : colors.blue;
  return (
    <Animated.View
      entering={feedbackEntering}
      style={[styles.feedbackBanner, { borderColor: `${toneColor}66`, backgroundColor: `${toneColor}12` }]}>
      <View style={[styles.feedbackDot, { backgroundColor: toneColor }]} />
      <Text style={styles.feedbackText}>{message}</Text>
    </Animated.View>
  );
}

function Results({
  score,
  elapsedSeconds,
  isWide,
  onPlayAgain,
  onBack,
}: {
  score: ReturnType<typeof scoreQuietLogin>;
  elapsedSeconds: number;
  isWide: boolean;
  onPlayAgain: () => void;
  onBack: () => void;
}) {
  return (
    <Panel style={styles.resultsPanel}>
      <View style={styles.completionIcon}>
        <Text style={styles.completionCheck}>✓</Text>
      </View>
      <Label color={colors.green}>CASE CLOSED  /  LOCAL DEMO</Label>
      <Text style={styles.resultsTitle}>Investigation complete.</Text>
      <Text style={styles.resultsIntro}>
        Your findings have been scored using the same fixed prototype rules.
      </Text>
      <View style={[styles.resultsGrid, isWide && styles.resultsGridWide]}>
        <ResultStat label="TOTAL SCORE" value={`${score.totalScore}`} detail="out of 1,000" color={colors.blue} wide={isWide} />
        <ResultStat label="CORRECT OBJECTIVES" value={`${score.correctDecisions} / 4`} detail="investigation tasks" color={colors.green} wide={isWide} />
        <ResultStat label="TIME TAKEN" value={formatDuration(elapsedSeconds)} detail="untimed by default" color={colors.purple} wide={isWide} />
        <ResultStat label="XP EARNED" value={`+${score.xpEarned}`} detail="demo XP" color={colors.red} wide={isWide} />
      </View>
      <View style={styles.resultsStatus}>
        <Text style={styles.resultsStatusLabel}>MISSION STATUS</Text>
        <Badge color={colors.green}>COMPLETED</Badge>
      </View>
      {score.correctDecisions === 4 ? (
        <View style={styles.achievement}>
          <Text style={styles.achievementGlyph}>✦</Text>
          <View style={styles.achievementCopy}>
            <Text style={styles.achievementTitle}>Achievement unlocked · Careful Investigator</Text>
            <Text style={styles.achievementDescription}>
              Completed all four investigation objectives with evidence-based decisions.
            </Text>
          </View>
        </View>
      ) : null}
      <View style={styles.resultsActions}>
        <Pressable
          accessibilityRole="button"
          onPress={onPlayAgain}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.pressed]}>
          <Text style={styles.primaryButtonText}>Play again</Text>
          <Text style={styles.primaryArrow}>↻</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
          <Text style={styles.secondaryButtonText}>Back to Missions</Text>
        </Pressable>
      </View>
    </Panel>
  );
}

function ResultStat({
  label,
  value,
  detail,
  color,
  wide,
}: {
  label: string;
  value: string;
  detail: string;
  color: string;
  wide: boolean;
}) {
  return (
    <View style={[styles.resultStat, wide && styles.resultStatWide]}>
      <Label>{label}</Label>
      <Text style={[styles.resultValue, { color }]}>{value}</Text>
      <Text style={styles.resultDetail}>{detail}</Text>
    </View>
  );
}

function findEvent(id: string) {
  return QUIET_LOGIN_INCIDENT_EVENTS.find((event) => event.id === id);
}

function isAcceptableConclusion(value: string) {
  const text = value.toLowerCase();
  const includesEvidence = text.includes('session') && (
    text.includes('evidence') || text.includes('record') || text.includes('login')
  );
  const includesResponse =
    text.includes('contain') || text.includes('preserve') || text.includes('review');
  return value.trim().length >= 30 && includesEvidence && includesResponse;
}

type MissionProgressState = {
  suspiciousEvents: string[];
  collectedEvidence: string[];
  connectedPair: string[];
  timelineOrder: string[];
  responseChoice: string | null;
  conclusionChoice: string | null;
  customConclusion: string;
};

function isStageComplete(index: number, state: MissionProgressState) {
  switch (index) {
    case 0:
      return state.suspiciousEvents.includes('quiet-login') &&
        state.collectedEvidence.includes('quiet-login');
    case 1:
      return state.connectedPair.length === 2 &&
        state.connectedPair.includes('failed-two') &&
        state.connectedPair.includes('quiet-login');
    case 2:
      return state.timelineOrder.length === QUIET_LOGIN_EXPECTED_TIMELINE.length &&
        state.timelineOrder.every((eventId, eventIndex) => eventId === QUIET_LOGIN_EXPECTED_TIMELINE[eventIndex]);
    case 3:
      return state.responseChoice === 'preserve-contain' &&
        (state.conclusionChoice === 'evidence-based' ||
          (state.conclusionChoice === 'write-own' && isAcceptableConclusion(state.customConclusion)));
    default:
      return false;
  }
}

function getStageProgress(index: number, state: MissionProgressState) {
  switch (index) {
    case 0:
      return (
        (state.suspiciousEvents.includes('quiet-login') ? 50 : 0) +
        (state.collectedEvidence.includes('quiet-login') ? 50 : 0)
      );
    case 1:
      return (
        (state.collectedEvidence.includes('failed-two') ? 25 : 0) +
        (state.collectedEvidence.includes('quiet-login') ? 25 : 0) +
        (state.connectedPair.length === 2 ? 50 : 0)
      );
    case 2:
      return Math.round((state.timelineOrder.length / QUIET_LOGIN_EXPECTED_TIMELINE.length) * 100);
    case 3:
      return (
        (state.responseChoice ? 50 : 0) +
        (state.conclusionChoice ? 25 : 0) +
        (state.conclusionChoice === 'write-own' && isAcceptableConclusion(state.customConclusion)
          ? 25
          : state.conclusionChoice === 'evidence-based'
            ? 25
            : 0)
      );
    default:
      return 0;
  }
}

function formatDuration(totalSeconds: number) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  trackerPanel: {
    marginBottom: 14,
    padding: 16,
  },
  trackerHeader: {
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  trackerTitle: {
    marginTop: 6,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  trackerMeta: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  progressLabels: {
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepTrack: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  step: {
    alignItems: 'center',
  },
  stepDot: {
    width: 23,
    height: 23,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
  },
  stepDotDone: {
    borderColor: colors.green,
    backgroundColor: '#14281F',
  },
  stepDotCurrent: {
    borderColor: colors.blue,
    backgroundColor: '#152942',
  },
  stepDotText: {
    color: colors.text,
    fontSize: 9,
    fontWeight: '700',
  },
  stepLabel: {
    marginTop: 5,
    color: '#758198',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  stepLabelCurrent: {
    color: colors.blue,
  },
  trackerFooter: {
    marginTop: 13,
    paddingTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  timerValue: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  timerNote: {
    marginTop: 7,
    color: colors.muted,
    fontSize: 9,
    textAlign: 'right',
  },
  briefingTrackerNote: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 11,
  },
  briefingPanel: {
    padding: 21,
    backgroundColor: '#0E1723',
    borderColor: '#263447',
  },
  briefingHero: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  heroMark: {
    marginRight: 14,
  },
  briefingHeroCopy: {
    flex: 1,
  },
  briefingTitle: {
    marginTop: 8,
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  briefingDescription: {
    marginTop: 7,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
  },
  caseSignal: {
    marginTop: 20,
    padding: 13,
    borderRadius: 13,
    backgroundColor: '#101F2A',
    borderWidth: 1,
    borderColor: '#263C4B',
  },
  caseSignalTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  caseSignalNote: {
    color: colors.muted,
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  caseSignalTrack: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  signalPoint: {
    minWidth: 45,
    flex: 1,
  },
  signalPointDot: {
    width: 7,
    height: 7,
    marginBottom: 8,
    borderRadius: 4,
  },
  signalPointTime: {
    color: '#D5E0E7',
    fontSize: 9,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  signalPointTitle: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 8,
    lineHeight: 12,
  },
  caseSignalLine: {
    height: 1,
    flex: 0.45,
    marginTop: 3,
    backgroundColor: '#4E6573',
  },
  briefingTasks: {
    marginTop: 20,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  briefingTask: {
    minWidth: '45%',
    flex: 1,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: '#111A2B',
  },
  briefingTaskNumber: {
    marginRight: 9,
    color: colors.blue,
    fontSize: 10,
    fontWeight: '800',
  },
  briefingTaskText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '600',
  },
  safetyNote: {
    marginTop: 16,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderColor: '#31563F',
    borderRadius: 9,
    backgroundColor: '#14281F',
  },
  safetyIcon: {
    width: 18,
    height: 18,
    marginRight: 9,
    overflow: 'hidden',
    borderRadius: 9,
    backgroundColor: '#1C4935',
    color: colors.green,
    fontSize: 12,
    fontWeight: '800',
    textAlign: 'center',
  },
  safetyText: {
    flex: 1,
    color: '#C4D7CA',
    fontSize: 10,
    lineHeight: 16,
  },
  briefingControls: {
    marginTop: 16,
  },
  timerPreference: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerPreferenceText: {
    color: colors.muted,
    fontSize: 11,
  },
  switchTrack: {
    width: 44,
    height: 25,
    padding: 3,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 15,
    backgroundColor: colors.background,
  },
  switchTrackEnabled: {
    borderColor: colors.blue,
    backgroundColor: '#162D49',
  },
  switchThumb: {
    width: 17,
    height: 17,
    borderRadius: 10,
    backgroundColor: colors.muted,
  },
  switchThumbEnabled: {
    alignSelf: 'flex-end',
    backgroundColor: colors.blue,
  },
  briefingActions: {
    marginTop: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  workspace: {
    gap: 12,
  },
  workspaceWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  mainColumn: {
    width: '100%',
  },
  mainColumnWide: {
    flex: 1.65,
  },
  sideColumn: {
    width: '100%',
    gap: 12,
  },
  sideColumnWide: {
    flex: 0.9,
  },
  workPanel: {
    padding: 16,
    backgroundColor: '#0E1723',
  },
  taskHeader: {
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  taskNumber: {
    width: 37,
    height: 37,
    marginRight: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#385477',
    borderRadius: 11,
    backgroundColor: '#162942',
  },
  taskNumberText: {
    color: colors.blue,
    fontSize: 12,
    fontWeight: '800',
  },
  taskHeaderCopy: {
    flex: 1,
  },
  taskTitle: {
    marginTop: 4,
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  taskSubtitle: {
    marginTop: 5,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  timelineHeading: {
    marginTop: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeline: {
    gap: 0,
  },
  timelineEvent: {
    minHeight: 70,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: 'transparent',
    borderRadius: 9,
  },
  timelineEventSelected: {
    borderColor: '#345A82',
    backgroundColor: '#111F33',
  },
  timelineEventSuspicious: {
    borderColor: '#75404A',
    backgroundColor: '#261B27',
  },
  timelineRail: {
    width: 29,
    alignItems: 'center',
  },
  timelineDot: {
    zIndex: 1,
    width: 9,
    height: 9,
    marginTop: 15,
    borderWidth: 2,
    borderColor: colors.background,
    borderRadius: 6,
  },
  timelineLine: {
    position: 'absolute',
    top: 21,
    bottom: -1,
    width: 1,
    backgroundColor: colors.border,
  },
  timelineEventBody: {
    flex: 1,
    paddingVertical: 9,
    paddingRight: 8,
  },
  timelineEventTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timelineTime: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  eventBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  collectedMark: {
    color: colors.blue,
    fontSize: 7,
    fontWeight: '800',
  },
  flagMark: {
    color: colors.red,
    fontSize: 7,
    fontWeight: '800',
  },
  timelineEventTitle: {
    marginTop: 5,
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  timelineSummary: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 9,
  },
  inspector: {
    marginTop: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: '#304A68',
    borderRadius: 11,
    backgroundColor: '#111A2B',
  },
  inspectorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  inspectorTitle: {
    marginTop: 5,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  eventDetail: {
    marginTop: 9,
    color: '#C3CDDC',
    fontSize: 10,
    lineHeight: 16,
  },
  eventMetadata: {
    marginTop: 11,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    gap: 8,
  },
  metadataItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  metadataLabel: {
    width: 108,
    paddingTop: 1,
    color: colors.muted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  metadataValue: {
    flex: 1,
    color: colors.text,
    fontSize: 9,
    lineHeight: 14,
  },
  inspectorActions: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  flagButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#63404A',
    borderRadius: 8,
    backgroundColor: '#241B27',
  },
  flagButtonSelected: {
    borderColor: colors.red,
    backgroundColor: '#3A1D29',
  },
  flagButtonText: {
    color: '#D9949C',
    fontSize: 9,
    fontWeight: '700',
  },
  flagButtonTextSelected: {
    color: colors.red,
  },
  collectButton: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: '#365B7E',
    borderRadius: 8,
    backgroundColor: '#162943',
  },
  collectButtonDone: {
    borderColor: '#31563F',
    backgroundColor: '#14281F',
  },
  collectButtonText: {
    color: colors.blue,
    fontSize: 9,
    fontWeight: '700',
  },
  collectButtonTextDone: {
    color: colors.green,
  },
  emptyHint: {
    paddingVertical: 14,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 16,
  },
  objectiveCard: {
    padding: 14,
  },
  objectiveCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  objectivePercent: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '800',
  },
  objectiveStage: {
    marginTop: 10,
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  objectiveCopy: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  objectiveMeter: {
    marginTop: 12,
  },
  objectiveStats: {
    marginTop: 11,
    paddingTop: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  objectiveStat: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  objectiveStatValue: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '700',
  },
  boardPanel: {
    padding: 14,
  },
  boardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  boardCount: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '700',
  },
  boardEmpty: {
    minHeight: 78,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardEmptyGlyph: {
    color: '#40516A',
    fontSize: 23,
  },
  boardEmptyText: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 9,
    textAlign: 'center',
  },
  boardClueList: {
    marginTop: 10,
    gap: 7,
  },
  boardClue: {
    minHeight: 43,
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: '#111A2B',
  },
  boardClueSelected: {
    borderColor: colors.blue,
  },
  boardClueSuspicious: {
    borderLeftWidth: 3,
    borderLeftColor: colors.red,
  },
  boardClueLinked: {
    borderColor: '#3E8D71',
  },
  boardClueDot: {
    width: 6,
    height: 6,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: colors.blue,
  },
  boardClueCopy: {
    flex: 1,
  },
  boardClueTitle: {
    color: colors.text,
    fontSize: 9,
    fontWeight: '700',
  },
  boardClueMeta: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 7,
  },
  boardTagSuspicious: {
    marginLeft: 5,
    color: colors.red,
    fontSize: 7,
    fontWeight: '800',
  },
  boardTagLinked: {
    marginLeft: 5,
    color: colors.green,
    fontSize: 7,
    fontWeight: '800',
  },
  boardLegend: {
    marginTop: 10,
    paddingTop: 9,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 11,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  legendDot: {
    width: 6,
    height: 6,
    marginRight: 5,
    borderRadius: 3,
  },
  legendText: {
    color: colors.muted,
    fontSize: 8,
  },
  correlationSummary: {
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: '#111A2B',
  },
  correlationHint: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  clueGrid: {
    marginTop: 12,
    gap: 8,
  },
  clueCard: {
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: '#111A2B',
  },
  clueCardSelected: {
    borderColor: colors.blue,
    backgroundColor: '#16243A',
  },
  clueCardConnected: {
    borderColor: '#3E8D71',
  },
  clueCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clueTime: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '700',
  },
  connectedCheck: {
    color: colors.green,
    fontSize: 8,
    fontWeight: '800',
  },
  clueTitle: {
    marginTop: 7,
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  clueMeta: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 9,
  },
  inspectLink: {
    alignSelf: 'flex-start',
    marginTop: 7,
  },
  inspectLinkText: {
    color: colors.blue,
    fontSize: 9,
    fontWeight: '700',
  },
  boardActions: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectionCount: {
    color: colors.muted,
    fontSize: 9,
  },
  connectButton: {
    paddingHorizontal: 11,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 8,
    backgroundColor: '#1C3654',
  },
  connectButtonText: {
    color: colors.text,
    fontSize: 9,
    fontWeight: '700',
  },
  connectButtonGlyph: {
    marginLeft: 8,
    color: colors.blue,
    fontSize: 15,
    fontWeight: '700',
  },
  inspectedClue: {
    marginTop: 11,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: '#111A2B',
  },
  inspectedClueHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  closeText: {
    color: colors.muted,
    fontSize: 9,
  },
  collectSmallButton: {
    alignSelf: 'flex-start',
    marginTop: 9,
    paddingVertical: 6,
  },
  collectSmallText: {
    color: colors.blue,
    fontSize: 9,
    fontWeight: '700',
  },
  compactEventList: {
    gap: 6,
  },
  compactEvent: {
    minHeight: 37,
    paddingHorizontal: 9,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: '#111A2B',
  },
  compactEventTime: {
    width: 94,
    color: colors.muted,
    fontSize: 8,
  },
  compactEventTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 9,
    fontWeight: '600',
  },
  compactEventPlus: {
    color: colors.blue,
    fontSize: 8,
    fontWeight: '700',
  },
  timelineBuilder: {
    minHeight: 80,
    padding: 10,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#34445C',
    borderRadius: 10,
    backgroundColor: '#101827',
  },
  orderedEvent: {
    minHeight: 41,
    flexDirection: 'row',
    alignItems: 'center',
  },
  orderNumber: {
    width: 23,
    height: 23,
    marginRight: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#385477',
    borderRadius: 8,
    backgroundColor: '#162942',
  },
  orderNumberText: {
    color: colors.blue,
    fontSize: 9,
    fontWeight: '800',
  },
  orderedEventCopy: {
    flex: 1,
  },
  orderedEventTime: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '700',
  },
  orderedEventTitle: {
    marginTop: 2,
    color: colors.text,
    fontSize: 10,
    fontWeight: '600',
  },
  orderConnector: {
    width: 18,
    color: '#53627A',
    fontSize: 12,
    textAlign: 'center',
  },
  orderControls: {
    marginTop: 17,
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  orderButtons: {
    flexDirection: 'row',
    gap: 7,
  },
  smallAction: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
  },
  smallActionText: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '600',
  },
  eventChoiceList: {
    gap: 6,
  },
  eventChoice: {
    minHeight: 41,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: '#111A2B',
  },
  eventChoiceAdded: {
    opacity: 0.45,
  },
  eventChoiceCopy: {
    flex: 1,
  },
  eventChoiceMeta: {
    color: colors.muted,
    fontSize: 8,
  },
  eventChoiceTitle: {
    marginTop: 3,
    color: colors.text,
    fontSize: 10,
    fontWeight: '600',
  },
  eventChoiceAdd: {
    color: colors.blue,
    fontSize: 16,
    fontWeight: '600',
  },
  stageActions: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  primaryButton: {
    minHeight: 42,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    backgroundColor: colors.blue,
  },
  primaryButtonText: {
    color: '#08111F',
    fontSize: 10,
    fontWeight: '800',
  },
  primaryArrow: {
    marginLeft: 10,
    color: '#08111F',
    fontSize: 14,
    fontWeight: '800',
  },
  backButton: {
    minHeight: 40,
    paddingHorizontal: 9,
    justifyContent: 'center',
  },
  backButtonText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.99 }],
  },
  disabledButton: {
    opacity: 0.45,
  },
  incompleteHint: {
    marginTop: 8,
    color: colors.muted,
    fontSize: 9,
    lineHeight: 14,
    textAlign: 'right',
  },
  feedbackBanner: {
    marginTop: 10,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderWidth: 1,
    borderRadius: 9,
  },
  feedbackDot: {
    width: 7,
    height: 7,
    marginTop: 4,
    marginRight: 8,
    borderRadius: 4,
  },
  feedbackText: {
    flex: 1,
    color: '#D6DEEA',
    fontSize: 9,
    lineHeight: 15,
  },
  answerList: {
    marginTop: 9,
    gap: 7,
  },
  answerChoice: {
    minHeight: 48,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: '#111A2B',
  },
  answerChoiceSelected: {
    borderColor: colors.blue,
    backgroundColor: '#162942',
  },
  choiceLetter: {
    width: 24,
    height: 24,
    marginRight: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3A4860',
    borderRadius: 7,
  },
  choiceLetterSelected: {
    borderColor: colors.blue,
  },
  choiceLetterText: {
    color: colors.text,
    fontSize: 9,
    fontWeight: '700',
  },
  answerChoiceText: {
    flex: 1,
    color: colors.text,
    fontSize: 10,
    lineHeight: 15,
  },
  selectedCheck: {
    marginLeft: 7,
    color: colors.blue,
    fontSize: 13,
    fontWeight: '800',
  },
  conclusionDivider: {
    height: 1,
    marginVertical: 16,
    backgroundColor: colors.border,
  },
  conclusionPrompt: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  writeOwnChoice: {
    padding: 11,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    backgroundColor: '#111A2B',
  },
  writeOwnChoiceSelected: {
    borderColor: colors.blue,
    backgroundColor: '#162942',
  },
  writeOwnTitle: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
  },
  writeOwnHint: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 9,
  },
  conclusionInput: {
    minHeight: 92,
    padding: 11,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 9,
    color: colors.text,
    backgroundColor: '#0E1727',
    fontSize: 11,
    lineHeight: 17,
  },
  resultsPanel: {
    alignItems: 'center',
    padding: 21,
  },
  completionIcon: {
    width: 48,
    height: 48,
    marginBottom: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#3E8D71',
    borderRadius: 16,
    backgroundColor: '#14291F',
  },
  completionCheck: {
    color: colors.green,
    fontSize: 24,
    fontWeight: '700',
  },
  resultsTitle: {
    marginTop: 9,
    color: colors.text,
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  resultsIntro: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 11,
    textAlign: 'center',
  },
  resultsGrid: {
    width: '100%',
    marginTop: 19,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  resultsGridWide: {
    flexWrap: 'nowrap',
  },
  resultStat: {
    width: '48%',
    minHeight: 88,
    padding: 11,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: '#111A2B',
  },
  resultStatWide: {
    width: undefined,
    flex: 1,
  },
  resultValue: {
    marginTop: 7,
    fontSize: 20,
    fontWeight: '800',
  },
  resultDetail: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 8,
  },
  resultsStatus: {
    width: '100%',
    marginTop: 14,
    paddingTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  resultsStatusLabel: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  achievement: {
    width: '100%',
    marginTop: 12,
    padding: 11,
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#594B2F',
    borderRadius: 9,
    backgroundColor: '#272319',
  },
  achievementGlyph: {
    marginRight: 9,
    color: '#E8C06F',
    fontSize: 16,
  },
  achievementCopy: {
    flex: 1,
  },
  achievementTitle: {
    color: '#E8C06F',
    fontSize: 10,
    fontWeight: '800',
  },
  achievementDescription: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 9,
    lineHeight: 14,
  },
  resultsActions: {
    marginTop: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 9,
  },
  secondaryButton: {
    minHeight: 42,
    marginTop: 18,
    paddingHorizontal: 13,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surfaceRaised,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: '700',
  },
});
