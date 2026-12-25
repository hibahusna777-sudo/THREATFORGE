import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';

import { Label, Panel, ProgressBar, Screen } from '@/components/ForgeUI';
import { NovaCharacter } from '@/components/NovaCharacter';
import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';
import {
  SUBDOMAIN_EXPOSURE_COMMANDS,
  submitTrainingCommand,
} from '@/features/subdomain-exposure/game';

type MissionPhase = 'briefing' | 'playing' | 'assessment' | 'complete' | 'failed';
type Language = 'en' | 'ur';
type MissionMode = 'practice' | 'guided' | 'challenge';

type HistoryEntry = {
  command: string;
  output: string;
  accepted: boolean;
};

const EVIDENCE_COMMANDS = new Set([
  'discover',
  'inspect',
  'verify-owner',
  'evidence',
  'correlate',
  'timeline',
]);

const NORTHSTAR_ASSETS = [
  'portal.northstar.example',
  'staging.northstar.example',
  'legacy.northstar.example',
];

const SENTINEL_SIGNALS = [
  {
    command: 'discover',
    en: 'New staging record in the fictional inventory',
    ur: 'Fictional inventory mein naya staging record',
  },
  {
    command: 'inspect',
    en: 'Active service reported by the scenario record',
    ur: 'Scenario record mein active service report hui',
  },
  {
    command: 'verify-owner',
    en: 'Owner is not recorded in the sample register',
    ur: 'Sample register mein owner record nahi',
  },
  {
    command: 'verify-owner',
    en: 'Approval is not recorded in the sample register',
    ur: 'Sample register mein approval record nahi',
  },
];

const EVIDENCE_CONTEXT: Record<
  string,
  {
    source: { en: string; ur: string };
    verification: { en: string; ur: string };
    confidence: { en: string; ur: string };
    interpretation: { en: string; ur: string };
  }
> = {
  discover: {
    source: {
      en: 'Preloaded fictional asset inventory',
      ur: 'Pehle se load ki gayi fictional asset inventory',
    },
    verification: {
      en: 'Listed in the scenario inventory',
      ur: 'Scenario inventory mein listed hai',
    },
    confidence: {
      en: 'Limited to local scenario data',
      ur: 'Sirf local scenario data tak mehdood',
    },
    interpretation: {
      en: 'Inventory observation only; no domain lookup was performed.',
      ur: 'Sirf inventory observation; koi domain lookup nahi ki gayi.',
    },
  },
  inspect: {
    source: {
      en: 'Static staging asset record',
      ur: 'Static staging asset record',
    },
    verification: {
      en: 'Reported by the static record; no live check',
      ur: 'Static record ki report; koi live check nahi',
    },
    confidence: {
      en: 'Source-bounded observation',
      ur: 'Source tak mehdood observation',
    },
    interpretation: {
      en: 'The scenario reports an active service; it is not an external check.',
      ur: 'Scenario active service report karta hai; yeh external check nahi.',
    },
  },
  'verify-owner': {
    source: {
      en: 'Fictional ownership and approval register',
      ur: 'Fictional ownership aur approval register',
    },
    verification: {
      en: 'No owner or approval entry in this register',
      ur: 'Is register mein owner ya approval entry nahi',
    },
    confidence: {
      en: 'Cause remains unknown',
      ur: 'Wajah abhi maloom nahi',
    },
    interpretation: {
      en: 'Owner and approval are not recorded; cause and compromise remain unknown.',
      ur: 'Owner aur approval record nahi; wajah aur compromise abhi unknown hain.',
    },
  },
  evidence: {
    source: {
      en: 'Local case evidence summary',
      ur: 'Local case evidence summary',
    },
    verification: {
      en: 'Summary of steps completed in this simulation',
      ur: 'Is simulation mein complete kiye gaye steps ka summary',
    },
    confidence: {
      en: 'Derived from scenario records',
      ur: 'Scenario records se tayyar kiya gaya',
    },
    interpretation: {
      en: 'A summary of scenario records, not original production evidence.',
      ur: 'Scenario records ka summary, production evidence nahi.',
    },
  },
  correlate: {
    source: {
      en: 'Staging record and deployment note',
      ur: 'Staging record aur deployment note',
    },
    verification: {
      en: 'Note references staging; production use is unverified',
      ur: 'Note staging ka zikr karta hai; production use verify nahi',
    },
    confidence: {
      en: 'Correlated lead, not a verdict',
      ur: 'Related lead, final faisla nahi',
    },
    interpretation: {
      en: 'Related records form a lead; production use is not established.',
      ur: 'Related records ek lead hain; production use establish nahi hua.',
    },
  },
  timeline: {
    source: {
      en: 'Synthetic case event sequence',
      ur: 'Synthetic case event sequence',
    },
    verification: {
      en: 'Ordered from the fictional case log',
      ur: 'Fictional case log se tartib di gayi',
    },
    confidence: {
      en: 'Sequence does not establish cause',
      ur: 'Sequence wajah establish nahi karti',
    },
    interpretation: {
      en: 'Order is documented; sequence alone does not establish cause.',
      ur: 'Tarteeb document hui; sequence akelay wajah establish nahi karti.',
    },
  },
};

export function SubdomainExposureMission() {
  const { width } = useWindowDimensions();
  const progression = useProgression();
  const isWide = width >= 820;
  const isCommandCenterWide = width >= 1080;
  const [language, setLanguage] = useState<Language>('en');
  const [phase, setPhase] = useState<MissionPhase>('briefing');
  const [commandIndex, setCommandIndex] = useState(0);
  const [commandInput, setCommandInput] = useState('');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [lessonNote, setLessonNote] = useState<string | null>(null);
  const [missionMode, setMissionMode] = useState<MissionMode>('practice');
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [collectedEvidence, setCollectedEvidence] = useState<string[]>([]);
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(null);
  const [assessmentResult, setAssessmentResult] = useState<'correct' | 'incorrect' | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(180);
  const [novaTyping, setNovaTyping] = useState(false);

  const startMission = () => {
    setCommandIndex(0);
    setCommandInput('');
    setHistory([]);
    setHintVisible(missionMode === 'practice');
    setLessonNote(null);
    setWrongAttempts(0);
    setCollectedEvidence([]);
    setSelectedAssessment(null);
    setAssessmentResult(null);
    setRemainingSeconds(180);
    setPhase('playing');
  };

  const submitCommand = (input = commandInput) => {
    const submittedCommand = input.trim();
    if (!submittedCommand) return;

    const result = submitTrainingCommand(commandIndex, submittedCommand, language);
    setHistory((previous) =>
      [...previous, { command: submittedCommand, output: result.output, accepted: result.accepted }].slice(-8)
    );
    setCommandInput('');

    if (!result.accepted) {
      setWrongAttempts((previous) => previous + 1);
      setLessonNote(result.output);
      return;
    }

    setLessonNote(result.lesson ?? null);
    setCollectedEvidence((previous) =>
      previous.includes(currentCommand.command)
        ? previous
        : [...previous, currentCommand.command]
    );
    setHintVisible(false);
    if (commandIndex === SUBDOMAIN_EXPOSURE_COMMANDS.length - 1) {
      setPhase('assessment');
    } else {
      setCommandIndex((previous) => previous + 1);
    }
  };

  const chooseAssessment = (assessment: string) => {
    setSelectedAssessment(assessment);
    setAssessmentResult(null);
  };

  const submitAssessment = () => {
    if (!selectedAssessment) return;
    if (selectedAssessment === 'authorized') {
      setAssessmentResult('correct');
      setPhase('complete');
      void progression.completeMission('A01', 250, 55);
      return;
    }
    setAssessmentResult('incorrect');
    setWrongAttempts((previous) => previous + 1);
  };

  useEffect(() => {
    if (!['playing', 'assessment'].includes(phase) || missionMode !== 'challenge') return undefined;
    const timerId = setTimeout(() => {
      if (remainingSeconds <= 1) {
        setRemainingSeconds(0);
        setPhase('failed');
      } else {
        setRemainingSeconds((previous) => previous - 1);
      }
    }, 1000);
    return () => clearTimeout(timerId);
  }, [missionMode, phase, remainingSeconds]);

  const currentCommand = SUBDOMAIN_EXPOSURE_COMMANDS[commandIndex];
  const detectionTriggered = ['discover', 'inspect', 'verify-owner'].every((item) =>
    collectedEvidence.includes(item)
  );
  const progress = phase === 'assessment' || phase === 'complete'
    ? 100
    : Math.round((commandIndex / SUBDOMAIN_EXPOSURE_COMMANDS.length) * 100);
  const evidenceCount = collectedEvidence.filter((item) => EVIDENCE_COMMANDS.has(item)).length;
  const inventoryDiscovered = collectedEvidence.includes('discover');
  const timelineReconstructed = collectedEvidence.includes('timeline');
  const lastHistoryEntry = history[history.length - 1];
  const novaMessage = lastHistoryEntry && !lastHistoryEntry.accepted
    ? language === 'ur'
      ? 'Yeh input current step se match nahi hua. Training console ne koi live system ya network action perform nahi kiya.'
      : 'That input did not match this step. The training console performed no live system or network action.'
    : missionMode === 'challenge'
      ? language === 'ur'
        ? 'Challenge mein direct hints band hain. Case evidence dekhein aur observation ko assumption se alag rakhein.'
        : 'Direct hints are disabled in Challenge. Use the case evidence and separate observation from assumption.'
    : detectionTriggered
      ? language === 'ur'
        ? 'Sentinel ke review signals jama hain. Yeh asset-governance review hai, compromise ka saboot nahi.'
        : 'Sentinel has enough review signals. This is an asset-governance review, not proof of compromise.'
      : language === 'ur'
        ? currentCommand?.lessonUrdu ?? 'Case records ko dekhein aur facts ko andazay se alag rakhein.'
        : currentCommand?.lesson ?? 'Review the case records and keep facts separate from assumptions.';

  return (
    <Screen
      eyebrow="ACADEMY LEVEL 01  /  FICTIONAL SCENARIO"
      title="Subdomain Exposure"
      description="Practice ten local training commands and learn to review fictional assets without touching real systems.">
      {phase === 'briefing' ? (
        <View style={styles.contentStack}>
          <Panel style={[styles.heroPanel, isCommandCenterWide && styles.heroPanelWide]}>
            <View style={[styles.heroCopy, isCommandCenterWide && styles.heroCopyWide]}>
              <View style={styles.heroTopline}>
                <Label color={colors.green}>OFFLINE TRAINING ENVIRONMENT</Label>
                <LanguageToggle language={language} onChange={setLanguage} />
              </View>
              <Text style={styles.heroTitle}>
                {language === 'ur' ? 'Naam ek clue hai, faisla nahi.' : 'A name is a clue, not a verdict.'}
              </Text>
              <Text style={styles.body}>
                {language === 'ur'
                  ? 'Northstar Services ka ek fictional staging record hai jiska owner listed nahi. Evidence review karne aur munasib next step chunne ke liye in-game command vocabulary use karein.'
                  : 'Northstar Services has a fictional staging record with no listed owner. Use the in-game command vocabulary to review the evidence and choose a proportionate next step.'}
              </Text>
              <View style={styles.safetyNote}>
                <Text style={styles.safetyMark}>i</Text>
                <Text style={styles.safetyText}>
                  {language === 'ur'
                    ? 'Commands sirf is lesson ke against check hoti hain. Koi shell, network, website, camera ya real file use nahi hoti.'
                    : 'Commands are checked against this lesson only. Nothing is sent to a shell, network, website, camera, or real file.'}
                </Text>
              </View>
              <View style={styles.heroAction}>
                <ActionButton
                    label={language === 'ur' ? 'Tafteesh shuru karein' : 'Begin investigation'}
                    onPress={startMission}
                />
                <Text style={styles.heroModeHint}>
                    {language === 'ur'
                      ? `${missionMode.toUpperCase()} mode selected · neeche tabdeel karein`
                      : `${missionMode.toUpperCase()} mode selected · change below`}
                </Text>
              </View>
            </View>
            <View style={[styles.heroScene, isCommandCenterWide && styles.heroSceneWide]}>
              <ScopeVisual discovered={false} ownershipUnrecorded={false} language={language} />
            </View>
          </Panel>

          <MentorCard
            language={language}
            title={language === 'ur' ? 'Aap ka Field Mentor' : 'Your field mentor'}
            message={language === 'ur'
              ? 'Pehle scope samjhein, phir evidence ko observed facts se alag karein.'
              : 'Understand the scope first, then separate evidence from assumptions.'}
          />

          <Panel style={styles.modePanel}>
            <View style={styles.modeHeader}>
              <Label color={colors.purple}>
                {language === 'ur' ? 'MISSION MODE' : 'MISSION MODE'}
              </Label>
              <Text style={styles.modeStatus}>
                {missionMode === 'practice'
                  ? (language === 'ur' ? 'Hints khuli' : 'Hints open')
                  : missionMode === 'guided'
                    ? (language === 'ur' ? 'Mentor supported' : 'Mentor supported')
                    : (language === 'ur' ? 'Timed · no hint' : 'Timed · no hint')}
              </Text>
            </View>
            <View style={[styles.modeGrid, isWide && styles.modeGridWide]}>
              <ModeCard
                title="Practice"
                detail={language === 'ur' ? 'Bina pressure ke seekhein.' : 'Learn without pressure.'}
                selected={missionMode === 'practice'}
                onPress={() => setMissionMode('practice')}
              />
              <ModeCard
                title="Guided"
                detail={language === 'ur' ? 'Hints aur mentor guidance.' : 'Hints and mentor guidance.'}
                selected={missionMode === 'guided'}
                onPress={() => setMissionMode('guided')}
              />
              <ModeCard
                title="Challenge"
                detail={language === 'ur' ? 'Accuracy aur speed.' : 'Accuracy and speed.'}
                selected={missionMode === 'challenge'}
                onPress={() => setMissionMode('challenge')}
              />
            </View>
          </Panel>

          <Panel style={styles.phasePanel}>
            <Label color={colors.blue}>{language === 'ur' ? 'MISSION ARC · 6 PHASES' : 'MISSION ARC · 6 PHASES'}</Label>
            <View style={[styles.phaseRail, isWide && styles.phaseRailWide]}>
              {[
                ['01', 'Brief'],
                ['02', 'Scope'],
                ['03', 'Evidence'],
                ['04', 'Correlate'],
                ['05', 'Assess'],
                ['06', 'Debrief'],
              ].map(([number, title], index) => (
                <View key={number} style={styles.phaseItem}>
                  <View style={[styles.phaseDot, index === 0 && styles.phaseDotActive]}>
                    <Text style={styles.phaseNumber}>{number}</Text>
                  </View>
                  <Text style={styles.phaseTitle}>{title}</Text>
                </View>
              ))}
            </View>
          </Panel>

          <Panel style={styles.briefPanel}>
            <Label color={colors.blue}>{language === 'ur' ? 'AAP KE OBJECTIVES' : 'YOUR OBJECTIVES'}</Label>
            <Objective
              number="01"
              text={language === 'ur' ? 'Das simple fictional console commands seekhein.' : 'Learn ten simple, fictional console commands.'}
            />
            <Objective
              number="02"
              text={language === 'ur' ? 'Unknown owner ko compromise ke saboot se alag karein.' : 'Separate an unknown owner from proof of compromise.'}
            />
            <Objective
              number="03"
              text={language === 'ur' ? 'Authorized, evidence-based review recommend karein.' : 'Recommend an authorized, evidence-based review.'}
            />
          </Panel>

          <View style={styles.actionRow}>
            <ActionButton
              label={language === 'ur' ? 'Missions par wapas' : 'Back to missions'}
              onPress={() => router.replace('/(tabs)/missions')}
              secondary
            />
          </View>
        </View>
      ) : null}

      {phase === 'playing' && currentCommand ? (
        <View style={styles.contentStack}>
          <Panel style={[styles.casePanel, isCommandCenterWide && styles.casePanelWide]}>
            <View style={styles.caseCopy}>
              <View style={styles.caseTopline}>
                <View style={styles.caseIdentity}>
                  <Label color={colors.gold}>NORTHSTAR SERVICES · CASE TF-NS-01</Label>
                  <Text style={styles.caseTitle}>
                    {language === 'ur' ? 'Asset ownership review' : 'Asset ownership review'}
                  </Text>
                </View>
                <View style={styles.simulationBadge}>
                  <View style={styles.simulationDot} />
                  <Text style={styles.simulationLabel}>
                    {language === 'ur' ? 'SIMULATION' : 'SIMULATION'}
                  </Text>
                </View>
              </View>
              <Text style={styles.caseObjective}>
                {language === 'ur'
                  ? 'Maqsad: staging asset ki ownership aur approval verify karein. Unknown owner compromise ka saboot nahi.'
                  : 'Objective: verify the staging asset’s ownership and approval. An unknown owner is not proof of compromise.'}
              </Text>
              <View style={styles.caseFooter}>
                <Text style={styles.caseStatus}>
                  {detectionTriggered
                    ? (language === 'ur' ? 'STATUS · REVIEW SIGNAL READY' : 'STATUS · REVIEW SIGNAL READY')
                    : (language === 'ur' ? 'STATUS · INVESTIGATION IN PROGRESS' : 'STATUS · INVESTIGATION IN PROGRESS')}
                </Text>
                <Text style={styles.caseProgress}>
                  {language === 'ur'
                    ? `EVIDENCE ${evidenceCount} / ${EVIDENCE_COMMANDS.size}`
                    : `EVIDENCE ${evidenceCount} / ${EVIDENCE_COMMANDS.size}`}
                </Text>
              </View>
            </View>
            <View style={[styles.caseScene, isCommandCenterWide && styles.caseSceneWide]}>
              <ScopeVisual
                discovered={inventoryDiscovered}
                ownershipUnrecorded={collectedEvidence.includes('verify-owner')}
                language={language}
              />
            </View>
          </Panel>

          <Panel style={styles.progressPanel}>
            <View style={styles.progressHeader}>
              <View>
                <Label color={colors.blue}>COMMAND {String(commandIndex + 1).padStart(2, '0')} / 10</Label>
                <Text style={styles.progressTitle}>
                  {language === 'ur' ? currentCommand.objectiveUrdu : currentCommand.objective}
                </Text>
              </View>
              <View style={styles.progressTools}>
                {missionMode === 'challenge' ? (
                  <Text style={styles.challengeTimer}>
                    {`${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`}
                  </Text>
                ) : null}
                <LanguageToggle language={language} onChange={setLanguage} />
              </View>
            </View>
            <ProgressBar progress={progress} color={colors.blue} />
          </Panel>

          <View style={[styles.investigationGrid, isCommandCenterWide && styles.investigationGridWide]}>
            <View style={styles.investigationPrimary}>
          <Panel style={styles.assetPanel}>
            <View style={styles.workspaceHeading}>
              <View>
                <Label color={colors.blue}>
                  {language === 'ur' ? 'ASSET INVESTIGATION' : 'ASSET INVESTIGATION'}
                </Label>
                <Text style={styles.workspaceTitle}>
                  {language === 'ur' ? 'Northstar asset register' : 'Northstar asset register'}
                </Text>
              </View>
              <Text style={styles.workspaceTag}>
                {language === 'ur' ? 'FICTIONAL .EXAMPLE DATA' : 'FICTIONAL .EXAMPLE DATA'}
              </Text>
            </View>
            {inventoryDiscovered ? (
              <View style={styles.assetList}>
                {NORTHSTAR_ASSETS.map((asset) => {
                  const isStagingAsset = asset === 'staging.northstar.example';
                  const inspected = isStagingAsset && collectedEvidence.includes('inspect');
                  const ownershipChecked = isStagingAsset && collectedEvidence.includes('verify-owner');
                  const assetState = ownershipChecked
                    ? (language === 'ur' ? 'OWNER NOT RECORDED' : 'OWNER NOT RECORDED')
                    : inspected
                      ? (language === 'ur' ? 'SIMULATED ACTIVE' : 'SIMULATED ACTIVE')
                      : (language === 'ur' ? 'NOT REVIEWED' : 'NOT REVIEWED');
                  const assetDetail = ownershipChecked
                    ? (language === 'ur'
                      ? 'Scenario mein service active · owner aur approval register mein record nahi'
                      : 'Service reported active in scenario · owner and approval not recorded')
                    : inspected
                      ? (language === 'ur'
                        ? 'Scenario mein active service · ownership abhi check nahi hui'
                        : 'Active service in scenario · ownership not checked yet')
                      : (language === 'ur'
                        ? 'Sirf inventory mein listed · service aur owner inspect nahi hue'
                        : 'Listed in inventory only · service and owner not inspected');
                  return (
                    <View key={asset} style={styles.assetRow}>
                      <View style={styles.assetCopy}>
                        <Text style={styles.assetName}>{asset}</Text>
                        <Text style={styles.assetDetail}>{assetDetail}</Text>
                      </View>
                      <Text style={[
                        styles.assetState,
                        (inspected || ownershipChecked) && styles.assetStateReviewed,
                      ]}>
                        {assetState}
                      </Text>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View style={styles.emptyWorkspace}>
                <Text style={styles.emptyWorkspaceTitle}>
                  {language === 'ur' ? 'Inventory abhi load nahi hui' : 'Inventory not reviewed yet'}
                </Text>
                <Text style={styles.emptyWorkspaceText}>
                  {language === 'ur'
                    ? 'Pehle scope confirm karein, phir suggested “discover” action se fictional asset list dekhein.'
                    : 'Confirm scope, then use the suggested “discover” action to reveal the fictional asset list.'}
                </Text>
              </View>
            )}
            <Text style={styles.sourceDisclaimer}>
              {language === 'ur'
                ? 'Source: app mein pehle se maujood synthetic records. Koi DNS lookup ya external scan nahi hota.'
                : 'Source: synthetic records bundled in the app. No DNS lookup or external scan is performed.'}
            </Text>
          </Panel>

          <Panel style={styles.terminalPanel}>
            <View style={styles.terminalHeader}>
              <View style={styles.terminalLights}>
                <View style={[styles.terminalLight, { backgroundColor: colors.red }]} />
                <View style={[styles.terminalLight, { backgroundColor: '#E8B95A' }]} />
                <View style={[styles.terminalLight, { backgroundColor: colors.green }]} />
              </View>
              <Label color={colors.green}>TRAINING CONSOLE · LOCAL ONLY</Label>
            </View>
            <ScrollView
              style={styles.terminalOutput}
              contentContainerStyle={styles.terminalOutputContent}
              showsVerticalScrollIndicator={false}>
              {history.length === 0 ? (
                <Text style={styles.terminalWelcome}>
                  {language === 'ur'
                    ? 'Ready. Is lesson step ke liye command enter karein.'
                    : 'Ready. Enter the command for this lesson step.'}
                </Text>
              ) : null}
              {history.map((entry, index) => (
                <View key={`${entry.command}-${index}`} style={styles.terminalEntry}>
                  <Text style={styles.commandEcho}>tf-training&gt; {entry.command}</Text>
                  <Text style={[styles.commandOutput, !entry.accepted && styles.commandError]}>
                    {entry.accepted ? 'OK  ' : 'NOTE  '}{entry.output}
                  </Text>
                </View>
              ))}
            </ScrollView>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={language === 'ur'
                ? `Training action chalayein: ${currentCommand.command}`
                : `Run training action: ${currentCommand.command}`}
              onPress={() => submitCommand(currentCommand.command)}
              style={({ pressed }) => [styles.suggestedAction, pressed && styles.pressed]}>
              <Text style={styles.suggestedActionLabel}>
                {language === 'ur' ? 'SUGGESTED TRAINING ACTION' : 'SUGGESTED TRAINING ACTION'}
              </Text>
              <Text style={styles.suggestedActionCommand}>{currentCommand.command}</Text>
              <Text style={styles.suggestedActionArrow}>↗</Text>
            </Pressable>

            <View style={styles.inputRow}>
              <NovaCharacter size={44} talking={novaTyping} />
              <Text style={styles.inputPrompt}>›</Text>
              <TextInput
                accessibilityLabel="Fictional training command"
                autoCapitalize="none"
                autoCorrect={false}
                onChangeText={(text) => {
                  setCommandInput(text);
                  setNovaTyping(text.length > 0);
                }}
                onFocus={() => setNovaTyping(commandInput.length > 0)}
                onBlur={() => setNovaTyping(false)}
                onSubmitEditing={() => submitCommand()}
                placeholder={language === 'ur' ? 'Command type karein' : 'Type the command'}
                placeholderTextColor="#718096"
                returnKeyType="done"
                style={styles.commandInput}
                value={commandInput}
              />
              <Pressable
                accessibilityRole="button"
                onPress={() => submitCommand()}
                style={({ pressed }) => [styles.submitButton, pressed && styles.pressed]}>
                <Text style={styles.submitButtonText}>{language === 'ur' ? 'Chalayein' : 'Run'}</Text>
              </Pressable>
            </View>
          </Panel>
            </View>

          <View style={styles.investigationSecondary}>
          <View style={styles.missionDashboard}>
            <Panel style={styles.evidencePanel}>
              <View style={styles.evidenceHeader}>
                <Label color={colors.blue}>
                  {language === 'ur' ? 'EVIDENCE WORKSPACE' : 'EVIDENCE WORKSPACE'}
                </Label>
                <Text style={styles.evidenceCount}>
                  {evidenceCount} / {EVIDENCE_COMMANDS.size}
                </Text>
              </View>
              <View style={styles.evidenceGrid}>
                {SUBDOMAIN_EXPOSURE_COMMANDS.filter((command) =>
                  EVIDENCE_COMMANDS.has(command.command)
                ).map((command, index) => {
                  const collected = collectedEvidence.includes(command.command);
                  const context = EVIDENCE_CONTEXT[command.command];
                  if (!context) return null;
                  return (
                    <View
                      key={command.command}
                      style={[styles.evidenceRecord, collected && styles.evidenceRecordCollected]}>
                      <View style={styles.evidenceRecordHeader}>
                        <Text style={[styles.evidenceIndex, collected && styles.evidenceIndexCollected]}>
                          {String(index + 1).padStart(2, '0')}
                        </Text>
                        <Text style={[styles.evidenceName, collected && styles.evidenceNameCollected]}>
                          {command.command.toUpperCase()}
                        </Text>
                        <Text style={[styles.evidenceState, collected && styles.evidenceStateCollected]}>
                          {collected
                            ? (language === 'ur' ? 'COLLECTED' : 'COLLECTED')
                            : (language === 'ur' ? 'PENDING' : 'PENDING')}
                        </Text>
                      </View>
                      {collected ? (
                        <View>
                          <Text style={styles.evidenceDetail}>
                            {language === 'ur' ? command.outputUrdu : command.output}
                          </Text>
                          <Text style={styles.evidenceMeta}>
                            {language === 'ur' ? 'SOURCE: ' : 'SOURCE: '}
                            {language === 'ur' ? context.source.ur : context.source.en}
                          </Text>
                          <Text style={styles.evidenceMeta}>
                            {language === 'ur' ? 'VERIFICATION: ' : 'VERIFICATION: '}
                            {language === 'ur' ? context.verification.ur : context.verification.en}
                          </Text>
                          <Text style={styles.evidenceMeta}>
                            {language === 'ur' ? 'CONFIDENCE: ' : 'CONFIDENCE: '}
                            {language === 'ur' ? context.confidence.ur : context.confidence.en}
                          </Text>
                          <Text style={styles.evidenceMeta}>
                            {language === 'ur' ? 'INTERPRETATION: ' : 'INTERPRETATION: '}
                            {language === 'ur' ? context.interpretation.ur : context.interpretation.en}
                          </Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}
              </View>
            </Panel>

            <Panel style={styles.teamPanel}>
              <View style={styles.teamHeader}>
                <View style={styles.teamAvatar} accessibilityLabel="NOVA, THREATFORGE AI training guide">
                  <View style={styles.teamAura} />
                  <View style={styles.teamAntenna}>
                    <View style={styles.teamAntennaTip} />
                  </View>
                  <View style={styles.teamFace}>
                    <View style={styles.teamEyes}>
                      <View style={styles.teamEye} />
                      <View style={styles.teamEye} />
                    </View>
                    <View style={styles.teamMouth} />
                  </View>
                  <View style={styles.teamBody}>
                    <Text style={styles.teamBodyMark}>N</Text>
                  </View>
                </View>
                <View>
                  <Text style={styles.teamRole}>NOVA · CASE GUIDE</Text>
                  <Text style={styles.teamState}>
                    {missionMode === 'challenge'
                      ? (language === 'ur' ? 'CHALLENGE · HINTS BAND' : 'CHALLENGE · HINTS OFF')
                      : detectionTriggered
                      ? (language === 'ur' ? 'REVIEW SIGNAL READY' : 'REVIEW SIGNAL READY')
                      : lessonNote
                        ? (language === 'ur' ? 'FIELD NOTE UPDATED' : 'FIELD NOTE UPDATED')
                        : (language === 'ur' ? 'GUIDANCE ACTIVE' : 'GUIDANCE ACTIVE')}
                  </Text>
                </View>
              </View>
              <Text style={styles.teamDialogue}>
                {novaMessage}
              </Text>
              <View style={styles.teamMetrics}>
                <View style={styles.teamMetric}>
                  <Text style={styles.teamMetricValue}>{wrongAttempts}</Text>
                  <Text style={styles.teamMetricLabel}>
                    {language === 'ur' ? 'RETRIES' : 'RETRIES'}
                  </Text>
                </View>
                <View style={styles.teamMetric}>
                  <Text style={styles.teamMetricValue}>{missionMode.toUpperCase()}</Text>
                  <Text style={styles.teamMetricLabel}>
                    {language === 'ur' ? 'MODE' : 'MODE'}
                  </Text>
                </View>
              </View>
            </Panel>
          </View>
          </View>
          </View>

          <View style={[styles.reviewWorkspace, isCommandCenterWide && styles.reviewWorkspaceWide]}>
            <Panel style={styles.timelinePanel}>
              <View style={styles.workspaceHeading}>
                <View>
                  <Label color={colors.gold}>
                    {language === 'ur' ? 'SYNTHETIC CASE TIMELINE' : 'SYNTHETIC CASE TIMELINE'}
                  </Label>
                  <Text style={styles.workspaceTitle}>
                    {language === 'ur' ? 'Event sequence' : 'Event sequence'}
                  </Text>
                </View>
                <Text style={styles.workspaceTag}>
                  {timelineReconstructed
                    ? (language === 'ur' ? 'RECONSTRUCTED' : 'RECONSTRUCTED')
                    : (language === 'ur' ? 'NOT REVIEWED' : 'NOT REVIEWED')}
                </Text>
              </View>
              {timelineReconstructed ? (
                <View style={styles.timelineList}>
                  <TimelineEntry
                    time="08:14"
                    source={language === 'ur' ? 'Asset inventory' : 'Asset inventory'}
                    detail={language === 'ur'
                      ? 'Fictional record observe hui'
                      : 'Fictional staging record observed'}
                  />
                  <TimelineEntry
                    time="08:19"
                    source={language === 'ur' ? 'Deployment note' : 'Deployment note'}
                    detail={language === 'ur'
                      ? 'Staging deployment note update hui'
                      : 'Staging deployment note updated'}
                  />
                  <TimelineEntry
                    time="PENDING"
                    source={language === 'ur' ? 'Ownership register' : 'Ownership register'}
                    detail={language === 'ur'
                      ? 'Ownership review baqi hai'
                      : 'Ownership review remains pending'}
                  />
                </View>
              ) : (
                <View style={styles.emptyWorkspace}>
                  <Text style={styles.emptyWorkspaceText}>
                    {language === 'ur'
                      ? 'Synthetic timestamps timeline command ke baad hi dikhaye jayenge.'
                      : 'Synthetic timestamps appear after you review the timeline training action.'}
                  </Text>
                </View>
              )}
              <Text style={styles.timelineCaveat}>
                {language === 'ur'
                  ? 'Yeh fictional event sequence hai; chronology akelay causation prove nahi karti.'
                  : 'This is a fictional event sequence; chronology alone does not establish cause.'}
              </Text>
            </Panel>

          <Panel style={styles.detectionPanel}>
            <View style={styles.detectionHeader}>
              <View>
                <Label color={colors.green}>SENTINEL · ASSET EXPOSURE TRIAGE</Label>
                <Text style={styles.detectionTitle}>
                  {language === 'ur' ? 'Ownership completeness review' : 'Ownership completeness review'}
                </Text>
              </View>
              <View style={[
                styles.detectionBadge,
                detectionTriggered && styles.detectionBadgeActive,
              ]}>
                <Text style={[
                  styles.detectionBadgeText,
                  detectionTriggered && styles.detectionBadgeTextActive,
                ]}>
                  {detectionTriggered
                    ? (language === 'ur' ? 'MODERATE · REVIEW' : 'MODERATE · REVIEW')
                    : (language === 'ur' ? 'WAITING FOR EVIDENCE' : 'WAITING FOR EVIDENCE')}
                </Text>
              </View>
            </View>
            <Text style={styles.detectionRule}>
              new record + active service + unknown owner + no approval = review
            </Text>
            <View style={styles.signalList}>
              {SENTINEL_SIGNALS.map((signal, index) => {
                const recorded = collectedEvidence.includes(signal.command);
                return (
                  <View key={`${signal.command}-${index}`} style={styles.signalRow}>
                    <View style={[
                      styles.signalDot,
                      recorded ? styles.signalDotRecorded : styles.signalDotPending,
                    ]} />
                    <Text style={styles.signalText}>
                      {language === 'ur' ? signal.ur : signal.en}
                    </Text>
                    <Text style={[
                      styles.signalState,
                      recorded && styles.signalStateRecorded,
                    ]}>
                      {recorded
                        ? (language === 'ur' ? 'RECORDED' : 'RECORDED')
                        : (language === 'ur' ? 'PENDING' : 'PENDING')}
                    </Text>
                  </View>
                );
              })}
            </View>
            <View style={styles.detectionFooter}>
              <Text style={styles.detectionNote}>
                {language === 'ur'
                  ? 'Scenario threshold: is fictional case mein 1 matching asset. Yeh universal security rule nahi.'
                  : 'Scenario threshold: 1 matching asset in this fictional case. This is not a universal security rule.'}
              </Text>
              <Text style={styles.falsePositiveNote}>
                {language === 'ur'
                  ? 'False positive: ownership register purana ho sakta hai. Yeh governance review signal hai, intrusion finding nahi.'
                  : 'False positive: the ownership register may be stale. This is a governance review signal, not an intrusion finding.'}
              </Text>
            </View>
          </Panel>
          </View>

          <View style={styles.hintRow}>
            <Text style={styles.instruction}>
              {language === 'ur'
                ? 'Ye fixed lesson command hai—general-purpose terminal nahi.'
                : 'This is a fixed lesson command—not a general-purpose terminal.'}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: hintVisible, disabled: missionMode === 'challenge' }}
              disabled={missionMode === 'challenge'}
              onPress={() => missionMode !== 'challenge' && setHintVisible((visible) => !visible)}
              style={[styles.hintButton, missionMode === 'challenge' && styles.hintButtonDisabled]}>
              <Text style={styles.hintButtonText}>
                {missionMode === 'challenge'
                ? (language === 'ur' ? 'Hints band' : 'Hints disabled')
                  : hintVisible
                  ? (language === 'ur' ? 'Hint chupayein' : 'Hide hint')
                  : (language === 'ur' ? 'Hint chahiye?' : 'Need a hint?')}
              </Text>
            </Pressable>
          </View>
          {hintVisible ? (
            <Panel style={styles.hintPanel}>
              <Label color={colors.purple}>HINT · COMMAND {String(commandIndex + 1).padStart(2, '0')}</Label>
              <Text style={styles.hintText}>
                {language === 'ur' ? currentCommand.hintUrdu : currentCommand.hint}
              </Text>
              <Text style={styles.hintCommand}>Expected: {currentCommand.command}</Text>
            </Panel>
          ) : null}
          {lessonNote ? (
            <Panel style={styles.lessonPanel}>
              <Label color={colors.green}>{language === 'ur' ? 'FIELD NOTE' : 'FIELD NOTE'}</Label>
              <Text style={styles.lessonText}>{lessonNote}</Text>
            </Panel>
          ) : null}
          <ActionButton
            label={language === 'ur' ? 'Lesson chhorein' : 'Leave lesson'}
            onPress={() => router.replace('/(tabs)/missions')}
            secondary
          />
        </View>
      ) : null}

      {phase === 'assessment' ? (
        <View style={styles.contentStack}>
          <Panel style={styles.assessmentPanel}>
            <View style={styles.assessmentHeader}>
              <Label color={colors.purple}>
                {language === 'ur' ? 'ANALYST DECISION · CASE REVIEW' : 'ANALYST DECISION · CASE REVIEW'}
              </Label>
              {missionMode === 'challenge' ? (
                <Text style={styles.challengeTimer}>
                  {`${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`}
                </Text>
              ) : null}
            </View>
            <Text style={styles.assessmentTitle}>
              {language === 'ur'
                ? 'Sab se munasib conclusion kya hai?'
                : 'What is the most proportionate conclusion?'}
            </Text>
            <Text style={styles.assessmentIntro}>
              {language === 'ur'
                ? 'Apne collected evidence ki bunyaad par ek jawab chunein.'
                : 'Choose one answer based on the evidence you collected.'}
            </Text>
            <View style={styles.decisionContext}>
              <Label color={colors.blue}>
                {language === 'ur' ? 'EVIDENCE CHECK · SIMULATION ONLY' : 'EVIDENCE CHECK · SIMULATION ONLY'}
              </Label>
              <DecisionFact
                label={language === 'ur' ? 'OBSERVED' : 'OBSERVED'}
                text={language === 'ur'
                  ? 'Fictional inventory mein staging record hai; sample inspection active service report karti hai.'
                  : 'The fictional inventory lists a staging record; sample inspection reports an active service.'}
                color={colors.green}
              />
              <DecisionFact
                label={language === 'ur' ? 'UNVERIFIED' : 'UNVERIFIED'}
                text={language === 'ur'
                  ? 'Owner aur approval independent ya production source se verify nahi hue.'
                  : 'Ownership and approval have not been verified against an independent or production source.'}
                color={colors.gold}
              />
              <DecisionFact
                label={language === 'ur' ? 'UNKNOWN' : 'UNKNOWN'}
                text={language === 'ur'
                  ? 'Record ki wajah aur compromise status maloom nahi. Unknown owner khud compromise prove nahi karta.'
                  : 'The reason for the record and compromise status are unknown. An unknown owner alone does not prove compromise.'}
                color={colors.red}
              />
            </View>
            <View
              style={styles.assessmentOptions}
              accessibilityRole="radiogroup"
              accessibilityLabel={language === 'ur' ? 'Case decision choices' : 'Case decision choices'}>
              {[
                {
                  id: 'authorized',
                  en: 'Preserve evidence and verify ownership through the approved process.',
                  ur: 'Evidence preserve karein aur approved process se ownership verify karein.',
                },
                {
                  id: 'disable',
                  en: 'Disable the asset immediately because ownership is unknown.',
                  ur: 'Ownership unknown hone ki wajah se asset ko foran disable karein.',
                },
                {
                  id: 'breach',
                  en: 'Declare a breach and publicly attribute compromise.',
                  ur: 'Breach declare karein aur compromise ko publicly attribute karein.',
                },
              ].map((option) => {
                const selected = selectedAssessment === option.id;
                return (
                  <Pressable
                    key={option.id}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => chooseAssessment(option.id)}
                    style={[styles.assessmentOption, selected && styles.assessmentOptionSelected]}>
                    <View style={[styles.assessmentRadio, selected && styles.assessmentRadioSelected]} />
                    <Text style={[styles.assessmentText, selected && styles.assessmentTextSelected]}>
                      {language === 'ur' ? option.ur : option.en}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            {assessmentResult === 'incorrect' ? (
              <Text style={[styles.assessmentFeedback, styles.assessmentFeedbackWrong]}>
                {selectedAssessment === 'disable'
                  ? (language === 'ur'
                    ? 'Sirf unknown ownership se foran disable karna justified nahi. Is se legitimate service ruk sakti hai; pehle evidence preserve aur authorized owner verify karein.'
                    : 'Unknown ownership alone does not justify immediate disablement. That could interrupt a legitimate service; preserve evidence and verify the owner through the approved process first.')
                  : (language === 'ur'
                    ? 'Is simulation mein compromise ya attribution ka saboot nahi. Source preserve karein aur approved process se ownership verify karein.'
                    : 'This simulation contains no evidence of compromise or attribution. Preserve the source and verify ownership through the approved process.')}
              </Text>
            ) : null}
            <ActionButton
              label={language === 'ur' ? 'Jawab check karein' : 'Check answer'}
              onPress={submitAssessment}
              disabled={!selectedAssessment}
            />
          </Panel>
          <MentorCard
            language={language}
            title={language === 'ur' ? 'NOVA · Case guide' : 'NOVA · Case guide'}
            message={assessmentResult === 'incorrect'
              ? (language === 'ur'
                ? 'Aap ka jawab case evidence se support nahi hua. Simulation mein owner status missing hai, lekin compromise ya cause unknown rehta hai.'
                : 'That decision is not supported by the case evidence. The owner is missing from this simulation record, while compromise and cause remain unknown.')
              : missionMode === 'challenge'
                ? (language === 'ur'
                  ? 'Challenge mein direct hints band hain. Observed facts aur unknowns ko alag rakhein.'
                  : 'Direct hints are disabled in Challenge. Separate observed facts from unknowns.')
                : (language === 'ur'
                  ? 'Jo maloom hai usay jo sirf andaza hai us se alag rakhein.'
                  : 'Separate what is known from what is only an assumption.')}
          />
        </View>
      ) : null}

      {phase === 'failed' ? (
        <View style={styles.contentStack}>
          <Panel style={styles.failedPanel}>
            <Label color={colors.red}>CHALLENGE TIME EXPIRED</Label>
            <Text style={styles.completeTitle}>
              {language === 'ur' ? 'Challenge dobara try karein.' : 'Take another run at it.'}
            </Text>
            <Text style={styles.body}>
              {language === 'ur'
                ? 'Aap ka practice evidence clear kar diya gaya hai. Guided ya Practice mode mein seekhna jari rakhein.'
                : 'This challenge run has ended. Your evidence was not submitted; switch to Practice or Guided to learn without a timer.'}
            </Text>
          </Panel>
          <View style={styles.actionRow}>
            <ActionButton
              label={language === 'ur' ? 'Missions par wapas' : 'Back to missions'}
              onPress={() => router.replace('/(tabs)/missions')}
              secondary
            />
            <ActionButton
              label={language === 'ur' ? 'Dobara khelein' : 'Retry challenge'}
              onPress={startMission}
            />
          </View>
        </View>
      ) : null}

      {phase === 'complete' ? (
        <View style={styles.contentStack}>
          <Panel style={[styles.completePanel, isWide && styles.completePanelWide]}>
            <View style={styles.completeTop}>
              <View style={styles.completeMark}>
                <Text style={styles.completeCheck}>✓</Text>
              </View>
              <View style={styles.completeTopRight}>
                <LanguageToggle language={language} onChange={setLanguage} />
                <View style={styles.completeScore}>
                  <Text style={styles.completeScoreValue}>10 / 10</Text>
                  <Text style={styles.completeScoreLabel}>
                    {language === 'ur' ? 'COMMANDS' : 'COMMANDS'}
                  </Text>
                </View>
              </View>
            </View>
            <Text style={styles.caseCode}>
              {language === 'ur' ? 'CASE REPORT · TF-NS-01 · SIMULATED' : 'CASE REPORT · TF-NS-01 · SIMULATED'}
            </Text>
            <Label color={colors.green}>
              {language === 'ur' ? 'LEVEL 01 COMPLETE · 10 / 10 COMMANDS' : 'LEVEL 01 COMPLETE · 10 / 10 COMMANDS'}
            </Label>
            <Text style={styles.completeTitle}>
              {language === 'ur' ? 'Andaza lagane se pehle review karein.' : 'Review before you assume.'}
            </Text>
            <Text style={styles.body}>
              {language === 'ur'
                ? 'Aap ko incomplete ownership details wala fictional staging asset mila. Ye authorized review ko support karta hai—asset compromised hone ka claim nahi.'
                : 'You found a fictional staging asset with incomplete ownership details. That supports an authorized review—not a claim that the asset is compromised.'}
            </Text>
            <View style={styles.completeFooter}>
              <View style={styles.statusDot} />
              <Text style={styles.completeFooterText}>
                {language === 'ur'
                  ? `CASE CLOSED · ${evidenceCount} SIMULATED RECORDS PRESERVED`
                  : `CASE CLOSED · ${evidenceCount} SIMULATED RECORDS PRESERVED`}
              </Text>
            </View>
          </Panel>
          <Panel style={[styles.debriefPanel, isWide && styles.debriefPanelWide]}>
            <Label color={colors.blue}>{language === 'ur' ? 'CASE DEBRIEF · MUJAMLA' : 'CASE DEBRIEF'}</Label>
            <View style={[styles.debriefGrid, isWide && styles.debriefGridWide]}>
              <DebriefItem
                index="01"
                label={language === 'ur' ? 'KNOWN · MALUM' : 'KNOWN'}
                text={language === 'ur'
                  ? 'Scenario inventory mein staging record hai; sample record active service report karta hai.'
                  : 'The scenario inventory lists a staging record; its sample record reports an active service.'}
                color={colors.green}
              />
              <DebriefItem
                index="02"
                label={language === 'ur' ? 'UNKNOWN · NA-MALUM' : 'UNKNOWN'}
                text={language === 'ur'
                  ? 'Owner, approval, record ki wajah aur compromise status.'
                  : 'Its owner, approval, why it exists, and compromise status.'}
                color={colors.blue}
              />
              <DebriefItem
                index="03"
                label={language === 'ur' ? 'NEXT · AGLE' : 'NEXT'}
                text={language === 'ur'
                  ? 'Evidence preserve karein aur approved process se ownership verify karein.'
                  : 'Preserve evidence and verify ownership through the approved process.'}
                color={colors.purple}
              />
            </View>
            <View style={styles.reportSources}>
              <Label color={colors.gold}>
                {language === 'ur' ? 'SIMULATED SOURCES REVIEWED' : 'SIMULATED SOURCES REVIEWED'}
              </Label>
              <Text style={styles.reportSourcesText}>
                {language === 'ur'
                  ? 'Asset inventory · staging record · ownership register · deployment note · synthetic timeline'
                  : 'Asset inventory · staging record · ownership register · deployment note · synthetic timeline'}
              </Text>
            </View>
          </Panel>
          <View style={styles.actionRow}>
            <ActionButton
              label={language === 'ur' ? 'Missions par wapas' : 'Back to missions'}
              onPress={() => router.replace('/(tabs)/missions')}
              secondary
            />
            <ActionButton
              label={language === 'ur' ? 'Dobara khelein' : 'Play again'}
              onPress={startMission}
            />
          </View>
        </View>
      ) : null}
    </Screen>
  );
}

function ScopeVisual({
  discovered,
  ownershipUnrecorded,
  language,
}: {
  discovered: boolean;
  ownershipUnrecorded: boolean;
  language: Language;
}) {
  return (
    <View
      style={styles.scopeVisual}
      accessibilityLabel="Static illustration of Northstar's fictional asset inventory, not live network data">
      <View style={styles.scopeVisualHeader}>
        <Text style={styles.scopeVisualEyebrow}>NORTHSTAR · ASSET SCOPE</Text>
        <Text style={styles.scopeVisualBadge}>STATIC</Text>
      </View>
      <View style={styles.scopeStage}>
        <View style={styles.scopeAxisHorizontal} />
        <View style={styles.scopeAxisVertical} />
        <View style={styles.scopeOrbitOuter} />
        <View style={styles.scopeOrbitInner} />
        <View style={styles.scopeCore}>
          <Text style={styles.scopeCoreMark}>NS</Text>
          <Text style={styles.scopeCoreLabel}>CASE</Text>
        </View>
        {discovered ? (
          <>
            <View style={[styles.scopeNode, styles.scopeNodePortal]}>
              <Text style={styles.scopeNodeText}>P</Text>
            </View>
            <View style={[
              styles.scopeNode,
              styles.scopeNodeStaging,
              ownershipUnrecorded && styles.scopeNodeReview,
            ]}>
              <Text style={[
                styles.scopeNodeText,
                ownershipUnrecorded && styles.scopeNodeReviewText,
              ]}>S</Text>
            </View>
            <View style={[styles.scopeNode, styles.scopeNodeLegacy]}>
              <Text style={styles.scopeNodeText}>L</Text>
            </View>
          </>
        ) : null}
      </View>
      <View style={styles.scopeVisualFooter}>
        <Text style={styles.scopeSummary}>
          {discovered
            ? (language === 'ur' ? '3 fictional asset records' : '3 fictional asset records')
            : (language === 'ur' ? 'Discover action ka intezar hai' : 'Awaiting the discover action')}
        </Text>
        <Text style={styles.scopeDisclaimer}>
          {ownershipUnrecorded
            ? (language === 'ur' ? 'Owner register mein record nahi · compromise unknown' : 'Owner not recorded · compromise unknown')
            : (language === 'ur' ? 'Inventory view · live scan ya topology nahi' : 'Inventory view · no live scan or topology')}
        </Text>
      </View>
    </View>
  );
}

function Objective({ number, text }: { number: string; text: string }) {
  return (
    <View style={styles.objectiveRow}>
      <Text style={styles.objectiveNumber}>{number}</Text>
      <Text style={styles.objectiveText}>{text}</Text>
    </View>
  );
}

function TimelineEntry({
  time,
  source,
  detail,
}: {
  time: string;
  source: string;
  detail: string;
}) {
  return (
    <View style={styles.timelineEntry}>
      <Text style={styles.timelineTime}>{time}</Text>
      <View style={styles.timelineEntryCopy}>
        <Text style={styles.timelineSource}>{source}</Text>
        <Text style={styles.timelineDetail}>{detail}</Text>
      </View>
    </View>
  );
}

function DecisionFact({
  label,
  text,
  color,
}: {
  label: string;
  text: string;
  color: string;
}) {
  return (
    <View style={styles.decisionFact}>
      <Text style={[styles.decisionFactLabel, { color }]}>{label}</Text>
      <Text style={styles.decisionFactText}>{text}</Text>
    </View>
  );
}

function ModeCard({
  title,
  detail,
  selected,
  onPress,
}: {
  title: string;
  detail: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.modeCard, selected && styles.modeCardSelected]}>
      <View style={[styles.modeRadio, selected && styles.modeRadioSelected]} />
      <Text style={[styles.modeTitle, selected && styles.modeTitleSelected]}>
        {title}
      </Text>
      <Text style={styles.modeDetail}>{detail}</Text>
    </Pressable>
  );
}

function LanguageToggle({
  language,
  onChange,
}: {
  language: Language;
  onChange: (language: Language) => void;
}) {
  return (
    <View style={styles.languageToggle} accessibilityRole="radiogroup">
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: language === 'en' }}
        onPress={() => onChange('en')}
        style={[styles.languageOption, language === 'en' && styles.languageOptionActive]}>
        <Text style={[styles.languageText, language === 'en' && styles.languageTextActive]}>EN</Text>
      </Pressable>
      <Pressable
        accessibilityRole="radio"
        accessibilityState={{ checked: language === 'ur' }}
        onPress={() => onChange('ur')}
        style={[styles.languageOption, language === 'ur' && styles.languageOptionActive]}>
        <Text style={[styles.languageText, language === 'ur' && styles.languageTextActive]}>URDU</Text>
      </Pressable>
    </View>
  );
}

function MentorCard({
  language,
  title,
  message,
}: {
  language: Language;
  title: string;
  message: string;
}) {
  return (
    <View style={styles.mentorCard}>
      <View style={styles.robotWrap} accessibilityLabel="NOVA, the THREATFORGE training guide">
        <View style={styles.robotAntenna}>
          <View style={styles.robotAntennaTip} />
        </View>
        <View style={styles.robotHead}>
          <View style={styles.robotEarLeft} />
          <View style={styles.robotEarRight} />
          <View style={styles.robotEyes}>
            <View style={styles.robotEye} />
            <View style={styles.robotEye} />
          </View>
          <View style={styles.robotMouth} />
        </View>
        <View style={styles.robotBody}>
          <View style={styles.robotCore}>
            <Text style={styles.robotMark}>N</Text>
          </View>
        </View>
      </View>
      <View style={styles.mentorCopy}>
        <Text style={styles.mentorEyebrow}>
          {language === 'ur' ? 'NOVA · LOCAL TRAINING GUIDE' : 'NOVA · LOCAL TRAINING GUIDE'}
        </Text>
        <Text style={styles.mentorTitle}>{title}</Text>
        <Text style={styles.mentorMessage}>{message}</Text>
      </View>
    </View>
  );
}

function DebriefItem({
  index,
  label,
  text,
  color,
}: {
  index: string;
  label: string;
  text: string;
  color: string;
}) {
  return (
    <View style={styles.debriefItem}>
      <View style={styles.debriefItemTop}>
        <Text style={[styles.debriefIndex, { color }]}>{index}</Text>
        <Text style={[styles.debriefLabel, { color }]}>{label}</Text>
      </View>
      <Text style={styles.debriefLine}>{text}</Text>
    </View>
  );
}

function ActionButton({
  label,
  onPress,
  secondary = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionButton,
        secondary && styles.secondaryAction,
        disabled && styles.disabledAction,
        pressed && styles.pressed,
      ]}>
      <Text style={[
        styles.actionButtonText,
        secondary && styles.secondaryActionText,
        disabled && styles.disabledActionText,
      ]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  contentStack: { gap: 18 },
  casePanel: {
    padding: 0,
    overflow: 'hidden',
    borderRadius: 22,
    borderColor: '#3E7AC1',
    backgroundColor: '#091F45',
    shadowColor: '#2F6BFF',
    shadowOpacity: 0.28,
    shadowRadius: 24,
    elevation: 5,
  },
  casePanelWide: { flexDirection: 'row' },
  caseCopy: { flex: 1, padding: 20 },
  caseTopline: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  caseIdentity: { flex: 1 },
  caseTitle: { marginTop: 7, color: colors.text, fontSize: 22, lineHeight: 28, fontWeight: '900', letterSpacing: -0.5 },
  simulationBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 8, borderRadius: 9, backgroundColor: '#123B39', borderWidth: 1, borderColor: '#45A885' },
  simulationDot: { width: 6, height: 6, marginRight: 6, borderRadius: 3, backgroundColor: colors.green },
  simulationLabel: { color: '#B9D7C8', fontSize: 7, fontWeight: '900', letterSpacing: 0.6 },
  caseObjective: { marginTop: 14, color: '#DCEBFF', fontSize: 13, lineHeight: 21 },
  caseFooter: { marginTop: 15, paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', gap: 8, borderTopWidth: 1, borderColor: '#1C3A61' },
  caseStatus: { flex: 1, color: colors.gold, fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  caseProgress: { color: '#C8DFFF', fontSize: 9, fontWeight: '900' },
  caseScene: { marginHorizontal: 12, marginBottom: 12 },
  caseSceneWide: { width: 292, margin: 12, marginLeft: 0, borderLeftWidth: 1, borderColor: '#1D4776' },
  assetPanel: { padding: 17, borderRadius: 18, borderColor: '#1E5B9B', backgroundColor: '#0B2040' },
  workspaceHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  workspaceTitle: { marginTop: 5, color: colors.text, fontSize: 15, fontWeight: '900' },
  workspaceTag: { color: '#90DFFF', fontSize: 8, fontWeight: '900', letterSpacing: 0.5, textAlign: 'right' },
  assetList: { marginTop: 12 },
  assetRow: { minHeight: 52, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: '#2A3744', gap: 8 },
  assetCopy: { flex: 1 },
  assetName: { color: '#E1EDFF', fontSize: 11, fontFamily: 'monospace', fontWeight: '800' },
  assetDetail: { marginTop: 4, color: colors.muted, fontSize: 10, lineHeight: 15 },
  assetState: { width: 92, color: '#B4C7DD', fontSize: 8, fontWeight: '900', textAlign: 'right' },
  assetStateReviewed: { color: colors.gold },
  emptyWorkspace: { marginTop: 13, padding: 12, borderRadius: 10, backgroundColor: '#08182F', borderWidth: 1, borderColor: '#173A63' },
  emptyWorkspaceTitle: { color: '#D1DCE3', fontSize: 10, fontWeight: '800' },
  emptyWorkspaceText: { marginTop: 4, color: colors.muted, fontSize: 9, lineHeight: 15 },
  sourceDisclaimer: { marginTop: 10, color: '#A8C9E8', fontSize: 9, lineHeight: 14 },
  heroPanel: {
    padding: 0,
    overflow: 'hidden',
    borderRadius: 24,
    borderColor: '#2865A3',
    backgroundColor: '#091A34',
    shadowColor: '#2F6BFF',
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 4,
  },
  heroPanelWide: { minHeight: 350, flexDirection: 'row' },
  heroCopy: { padding: 22 },
  heroCopyWide: { flex: 1, justifyContent: 'center' },
  heroScene: { padding: 12, borderTopWidth: 1, borderColor: '#1D4776', backgroundColor: '#07162E' },
  heroSceneWide: { width: 340, justifyContent: 'center', borderTopWidth: 0, borderLeftWidth: 1 },
  scopeVisual: { padding: 14, borderRadius: 17, borderWidth: 1, borderColor: '#397BC0', backgroundColor: '#0B2854', shadowColor: '#2F6BFF', shadowOpacity: 0.2, shadowRadius: 16, elevation: 3 },
  scopeVisualHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  scopeVisualEyebrow: { color: '#90E2FF', fontSize: 9, fontWeight: '900', letterSpacing: 0.8 },
  scopeVisualBadge: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 7, color: '#F0D88F', backgroundColor: '#332D1D', fontSize: 8, fontWeight: '900', letterSpacing: 0.5 },
  scopeStage: { height: 174, marginTop: 8, position: 'relative', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 14, backgroundColor: '#071A3A' },
  scopeAxisHorizontal: { position: 'absolute', width: '78%', height: 1, backgroundColor: '#1A4779' },
  scopeAxisVertical: { position: 'absolute', height: '82%', width: 1, backgroundColor: '#1A4779' },
  scopeOrbitOuter: { position: 'absolute', width: 154, height: 154, borderRadius: 77, borderWidth: 1, borderColor: '#2867A8' },
  scopeOrbitInner: { position: 'absolute', width: 112, height: 112, borderRadius: 56, borderWidth: 1, borderColor: '#3A91CE' },
  scopeCore: { width: 70, height: 70, alignItems: 'center', justifyContent: 'center', borderRadius: 35, borderWidth: 2, borderColor: '#78D9FF', backgroundColor: '#124184', shadowColor: '#2F6BFF', shadowOpacity: 0.8, shadowRadius: 20, elevation: 7 },
  scopeCoreMark: { color: '#F5F8FF', fontSize: 19, fontWeight: '900', letterSpacing: 1 },
  scopeCoreLabel: { marginTop: 1, color: '#A4E8FF', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  scopeNode: { position: 'absolute', width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1, borderColor: '#70C5FF', backgroundColor: '#104182', shadowColor: '#2F6BFF', shadowOpacity: 0.35, shadowRadius: 8, elevation: 3 },
  scopeNodePortal: { top: 20, left: '22%' },
  scopeNodeStaging: { top: 51, right: '17%', borderColor: colors.gold },
  scopeNodeReview: { backgroundColor: colors.gold },
  scopeNodeLegacy: { bottom: 12, left: '47%' },
  scopeNodeText: { color: '#E8F4FF', fontSize: 9, fontWeight: '900' },
  scopeNodeReviewText: { color: '#071A3A' },
  scopeVisualFooter: { paddingTop: 9, borderTopWidth: 1, borderColor: '#1B3E68' },
  scopeSummary: { color: '#E7F1FF', fontSize: 11, fontWeight: '900' },
  scopeDisclaimer: { marginTop: 4, color: '#A8C8E8', fontSize: 8, lineHeight: 13 },
  heroTopline: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  caseCode: { color: colors.muted, fontSize: 9, fontWeight: '800', letterSpacing: 0.6 },
  heroTitle: { marginTop: 23, color: colors.text, fontSize: 32, lineHeight: 39, fontWeight: '900', letterSpacing: -0.7 },
  body: { marginTop: 10, color: '#C4D2E0', fontSize: 14, lineHeight: 23 },
  safetyNote: { marginTop: 18, padding: 14, flexDirection: 'row', alignItems: 'flex-start', borderRadius: 16, backgroundColor: '#123027', borderWidth: 1, borderColor: '#39725B' },
  safetyMark: { width: 20, height: 20, marginRight: 9, borderRadius: 10, color: '#092018', backgroundColor: colors.green, textAlign: 'center', lineHeight: 20, fontSize: 12, fontWeight: '900' },
  safetyText: { flex: 1, color: '#C4D8CE', fontSize: 11, lineHeight: 17 },
  heroAction: { marginTop: 16, gap: 7 },
  heroModeHint: { color: '#8CAFD2', fontSize: 8, fontWeight: '800', textAlign: 'center' },
  briefPanel: { padding: 20, gap: 15, borderRadius: 20, borderColor: '#285286', backgroundColor: '#0C1E3B' },
  objectiveRow: { flexDirection: 'row', alignItems: 'flex-start' },
  objectiveNumber: { width: 36, color: colors.blue, fontSize: 10, fontWeight: '900' },
  objectiveText: { flex: 1, color: '#C3CED9', fontSize: 12, lineHeight: 18 },
  modePanel: { padding: 18, borderRadius: 20, borderColor: '#244C7C', backgroundColor: '#0C1E3B' },
  modeHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  modeStatus: { color: colors.muted, fontSize: 9, fontWeight: '800' },
  modeGrid: { gap: 8 },
  modeGridWide: { flexDirection: 'row' },
  modeCard: {
    flex: 1,
    minHeight: 82,
    position: 'relative',
    padding: 14,
    paddingLeft: 38,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#303653',
    backgroundColor: '#10162A',
  },
  modeCardSelected: { borderColor: colors.blue, backgroundColor: '#112D59', shadowColor: '#2F6BFF', shadowOpacity: 0.2, shadowRadius: 8, elevation: 2 },
  modeRadio: {
    position: 'absolute',
    left: 14,
    top: 17,
    width: 14,
    height: 14,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#7C879E',
  },
  modeRadioSelected: { borderColor: colors.blue, backgroundColor: colors.blue },
  modeTitle: { color: '#CBD3E2', fontSize: 12, fontWeight: '900' },
  modeTitleSelected: { color: colors.text },
  modeDetail: { marginTop: 7, color: colors.muted, fontSize: 10, lineHeight: 15 },
  phasePanel: { padding: 18, borderRadius: 22 },
  phaseRail: { marginTop: 16, flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  phaseRailWide: { paddingHorizontal: 8 },
  phaseItem: { flex: 1, alignItems: 'center' },
  phaseDot: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#36445A',
    backgroundColor: '#0D1522',
  },
  phaseDotActive: { borderColor: '#65D7FF', backgroundColor: '#0D2B63' },
  phaseNumber: { color: '#AFC1D1', fontSize: 9, fontWeight: '900' },
  phaseTitle: { marginTop: 7, color: colors.muted, fontSize: 8, fontWeight: '800', textAlign: 'center' },
  languageToggle: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#0B1220',
  },
  languageOption: {
    minHeight: 28,
    minWidth: 40,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 7,
  },
  languageOptionActive: {
    backgroundColor: '#1C3946',
  },
  languageText: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '900',
  },
  languageTextActive: {
    color: '#B9E6F3',
  },
  mentorCard: {
    minHeight: 150,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    paddingHorizontal: 18,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: '#2865A3',
    backgroundColor: '#0D2346',
    shadowColor: '#2F6BFF',
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 3,
  },
  robotWrap: {
    width: 112,
    height: 126,
    alignItems: 'center',
    justifyContent: 'center',
  },
  robotAntenna: {
    width: 3,
    height: 18,
    marginBottom: -2,
    borderRadius: 2,
    backgroundColor: colors.blue,
  },
  robotAntennaTip: {
    width: 9,
    height: 9,
    marginLeft: -3,
    marginTop: -5,
    borderRadius: 5,
    backgroundColor: colors.green,
  },
  robotHead: {
    width: 78,
    height: 62,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: '#86CCE8',
    backgroundColor: '#D8F2FB',
  },
  robotEarLeft: {
    position: 'absolute',
    left: -9,
    width: 9,
    height: 20,
    borderRadius: 5,
    backgroundColor: colors.blue,
  },
  robotEarRight: {
    position: 'absolute',
    right: -9,
    width: 9,
    height: 20,
    borderRadius: 5,
    backgroundColor: colors.blue,
  },
  robotEyes: {
    flexDirection: 'row',
    gap: 16,
  },
  robotEye: {
    width: 9,
    height: 13,
    borderRadius: 5,
    backgroundColor: '#183147',
  },
  robotMouth: {
    width: 20,
    height: 4,
    marginTop: 9,
    borderRadius: 2,
    backgroundColor: '#183147',
  },
  robotBody: {
    width: 60,
    height: 43,
    marginTop: -3,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#86CCE8',
    backgroundColor: '#BDE8F7',
  },
  robotCore: {
    width: 26,
    height: 26,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    borderWidth: 2,
    borderColor: '#183147',
    backgroundColor: colors.green,
  },
  robotMark: { color: '#183147', fontSize: 13, fontWeight: '900' },
  mentorCopy: {
    flex: 1,
    paddingLeft: 8,
  },
  mentorEyebrow: {
    color: '#78D9FF',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  mentorTitle: {
    marginTop: 6,
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  mentorMessage: {
    maxWidth: 520,
    marginTop: 6,
    color: '#C1D4DF',
    fontSize: 11,
    lineHeight: 17,
  },
  actionRow: { flexDirection: 'row', gap: 10 },
  actionButton: { minHeight: 48, flex: 1, paddingHorizontal: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.gold, shadowColor: colors.gold, shadowOpacity: 0.18, shadowRadius: 9, elevation: 2 },
  actionButtonText: { color: '#071A3A', fontSize: 12, fontWeight: '900' },
  disabledAction: { opacity: 0.4 },
  disabledActionText: { color: '#344454' },
  secondaryAction: { backgroundColor: colors.surfaceRaised, borderWidth: 1, borderColor: colors.border },
  secondaryActionText: { color: colors.text },
  pressed: { opacity: 0.78 },
  progressPanel: { padding: 18, borderRadius: 18, borderColor: '#2761A2', backgroundColor: '#0B1E3C' },
  progressHeader: { marginBottom: 13, flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  progressTools: { alignItems: 'flex-end', gap: 7 },
  challengeTimer: { color: '#E8C56A', fontSize: 12, fontWeight: '900', fontVariant: ['tabular-nums'] },
  progressTitle: { maxWidth: 580, marginTop: 7, color: colors.text, fontSize: 15, lineHeight: 21, fontWeight: '800' },
  progressCount: { color: colors.muted, fontSize: 11, fontWeight: '800' },
  terminalPanel: { padding: 0, overflow: 'hidden', backgroundColor: '#06142A', borderColor: '#2566A9', borderRadius: 20, shadowColor: '#2F6BFF', shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
  terminalHeader: { minHeight: 45, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#0A2040', borderBottomWidth: 1, borderColor: '#1C4E7F' },
  terminalLights: { flexDirection: 'row', gap: 5 },
  terminalLight: { width: 7, height: 7, borderRadius: 4 },
  terminalOutput: { height: 210, paddingHorizontal: 14 },
  terminalOutputContent: { paddingVertical: 13 },
  terminalWelcome: { color: colors.muted, fontSize: 11, lineHeight: 18, fontFamily: 'monospace' },
  terminalEntry: { marginBottom: 11 },
  commandEcho: { color: colors.blue, fontSize: 11, lineHeight: 17, fontFamily: 'monospace' },
  commandOutput: { marginTop: 3, color: '#C4D1D8', fontSize: 10, lineHeight: 16, fontFamily: 'monospace' },
  commandError: { color: '#E6C78D' },
  suggestedAction: {
    minHeight: 42,
    marginHorizontal: 12,
    marginBottom: 8,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2A68A6',
    backgroundColor: '#0D2B50',
  },
  suggestedActionLabel: { color: colors.muted, fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  suggestedActionCommand: { marginLeft: 9, color: '#8DDCFF', fontSize: 10, fontFamily: 'monospace', fontWeight: '900' },
  suggestedActionArrow: { marginLeft: 'auto', color: colors.gold, fontSize: 14, fontWeight: '900' },
  inputRow: { minHeight: 52, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', borderTopWidth: 1, borderColor: colors.border },
  inputPrompt: { marginRight: 9, color: colors.green, fontSize: 18, fontWeight: '900' },
  commandInput: { minWidth: 0, flex: 1, paddingVertical: 10, color: colors.text, fontSize: 12, fontFamily: 'monospace' },
  submitButton: { minWidth: 60, minHeight: 38, alignItems: 'center', justifyContent: 'center', borderRadius: 10, backgroundColor: colors.gold },
  submitButtonText: { color: '#071A3A', fontSize: 11, fontWeight: '900' },
  missionDashboard: { gap: 12 },
  investigationGrid: { gap: 14 },
  investigationGridWide: { flexDirection: 'row', alignItems: 'flex-start' },
  investigationPrimary: { flex: 1.16, gap: 14, minWidth: 0 },
  investigationSecondary: { flex: 0.84, minWidth: 0 },
  evidencePanel: { padding: 16, borderRadius: 18, borderColor: '#245A92', backgroundColor: '#0B1E3C' },
  evidenceHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  evidenceCount: { color: colors.green, fontSize: 10, fontWeight: '900' },
  evidenceGrid: { marginTop: 12, gap: 7 },
  evidenceRecord: {
    padding: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#1C4573',
    backgroundColor: '#08182F',
  },
  evidenceRecordCollected: { borderColor: '#2F8069', backgroundColor: '#102A2A' },
  evidenceRecordHeader: { flexDirection: 'row', alignItems: 'center' },
  evidenceIndex: { width: 20, color: '#91A8C4', fontSize: 9, fontWeight: '900' },
  evidenceIndexCollected: { color: colors.green },
  evidenceName: { color: '#B4C7DD', fontSize: 9, fontFamily: 'monospace' },
  evidenceNameCollected: { color: '#C7DDD4' },
  evidenceState: { marginLeft: 'auto', color: '#91A8C4', fontSize: 8, fontWeight: '900' },
  evidenceStateCollected: { color: colors.green },
  evidenceDetail: { marginTop: 6, color: '#D2E2F3', fontSize: 10, lineHeight: 15 },
  evidenceMeta: { marginTop: 5, color: '#AFC4D8', fontSize: 9, lineHeight: 14 },
  teamPanel: { padding: 17, borderRadius: 18, borderColor: '#4A7AB3', backgroundColor: '#102D56', shadowColor: '#2F6BFF', shadowOpacity: 0.16, shadowRadius: 16, elevation: 3 },
  teamHeader: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  teamAvatar: {
    width: 56,
    height: 62,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: 4,
  },
  teamAura: { position: 'absolute', width: 58, height: 58, borderRadius: 29, borderWidth: 1, borderColor: '#4C9EE8', backgroundColor: '#133D70', opacity: 0.8 },
  teamAntenna: {
    position: 'absolute',
    top: 0,
    width: 2,
    height: 11,
    borderRadius: 2,
    backgroundColor: '#69D8FF',
  },
  teamAntennaTip: {
    width: 6,
    height: 6,
    marginLeft: -2,
    marginTop: -3,
    borderRadius: 3,
    backgroundColor: colors.gold,
  },
  teamFace: {
    width: 43,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#79D9FF',
    backgroundColor: '#B9E6F3',
    shadowColor: '#2F6BFF',
    shadowOpacity: 0.35,
    shadowRadius: 7,
    elevation: 3,
  },
  teamEyes: { flexDirection: 'row', gap: 11 },
  teamEye: { width: 4, height: 7, borderRadius: 3, backgroundColor: '#0D2B63' },
  teamMouth: { width: 10, height: 2, marginTop: 4, borderRadius: 1, backgroundColor: '#0D2B63' },
  teamBody: {
    width: 30,
    height: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderTopWidth: 0,
    borderColor: '#79D9FF',
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    backgroundColor: '#2F6BFF',
  },
  teamBodyMark: { color: '#F5F8FF', fontSize: 8, fontWeight: '900' },
  teamRole: { color: '#F5F8FF', fontSize: 10, fontWeight: '900' },
  teamState: { marginTop: 4, color: colors.green, fontSize: 8, fontWeight: '900', letterSpacing: 0.8 },
  teamDialogue: { marginTop: 12, color: '#D5E4F6', fontSize: 11, lineHeight: 18 },
  teamMetrics: { marginTop: 12, flexDirection: 'row', gap: 8 },
  teamMetric: { flex: 1, padding: 8, borderRadius: 9, backgroundColor: '#08182F', borderWidth: 1, borderColor: '#1E4776' },
  teamMetricValue: { color: colors.text, fontSize: 10, fontWeight: '900' },
  teamMetricLabel: { marginTop: 3, color: colors.muted, fontSize: 7, fontWeight: '800' },
  reviewWorkspace: { gap: 14 },
  reviewWorkspaceWide: { flexDirection: 'row', alignItems: 'stretch' },
  timelinePanel: { flex: 0.9, padding: 17, borderRadius: 18, borderColor: '#245A92', backgroundColor: '#0B1E3C' },
  timelineList: { marginTop: 13 },
  timelineEntry: { minHeight: 50, paddingVertical: 8, flexDirection: 'row', alignItems: 'flex-start', borderTopWidth: 1, borderColor: '#303B47' },
  timelineTime: { width: 58, color: colors.gold, fontSize: 8, fontWeight: '900', fontVariant: ['tabular-nums'] },
  timelineEntryCopy: { flex: 1 },
  timelineSource: { color: '#C8D4DC', fontSize: 9, fontWeight: '800' },
  timelineDetail: { marginTop: 3, color: colors.muted, fontSize: 8, lineHeight: 13 },
  timelineCaveat: { marginTop: 10, color: '#A7B3BC', fontSize: 8, lineHeight: 13 },
  detectionPanel: { flex: 1.1, padding: 17, borderRadius: 18, borderColor: '#2A7259', backgroundColor: '#0B2428' },
  detectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  detectionTitle: { marginTop: 5, color: colors.text, fontSize: 14, fontWeight: '900' },
  detectionBadge: { paddingHorizontal: 9, paddingVertical: 6, borderRadius: 9, backgroundColor: '#1C2932' },
  detectionBadgeActive: { backgroundColor: '#1B493A' },
  detectionBadgeText: { color: colors.muted, fontSize: 7, fontWeight: '900', letterSpacing: 0.4 },
  detectionBadgeTextActive: { color: colors.green },
  detectionRule: { marginTop: 12, padding: 11, borderRadius: 10, color: '#D0E4DB', backgroundColor: '#0A1916', fontSize: 10, lineHeight: 16, fontFamily: 'monospace' },
  signalList: { marginTop: 10 },
  signalRow: { minHeight: 33, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderColor: '#273C35', gap: 7 },
  signalDot: { width: 6, height: 6, borderRadius: 3 },
  signalDotRecorded: { backgroundColor: colors.green },
  signalDotPending: { backgroundColor: '#65736D' },
  signalText: { flex: 1, color: '#C0CEC7', fontSize: 8, lineHeight: 13 },
  signalState: { color: '#899790', fontSize: 6, fontWeight: '900' },
  signalStateRecorded: { color: colors.green },
  detectionFooter: { marginTop: 10, gap: 6 },
  detectionNote: { color: '#B9CCCA', fontSize: 9, lineHeight: 15 },
  falsePositiveNote: { color: '#E2CDA7', fontSize: 9, lineHeight: 15 },
  hintRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  instruction: { flex: 1, color: colors.muted, fontSize: 10, lineHeight: 15 },
  hintButton: { paddingVertical: 8, paddingHorizontal: 10, borderRadius: 9, backgroundColor: '#211F37' },
  hintButtonText: { color: colors.purple, fontSize: 10, fontWeight: '800' },
  hintButtonDisabled: { opacity: 0.45 },
  hintPanel: { padding: 14 },
  hintText: { marginTop: 7, color: '#C8C5E6', fontSize: 11, lineHeight: 17 },
  hintCommand: { marginTop: 6, color: colors.purple, fontSize: 11, fontFamily: 'monospace', fontWeight: '800' },
  lessonPanel: { padding: 14, backgroundColor: '#10231F', borderColor: '#25473A' },
  lessonText: { marginTop: 7, color: '#C6D9D0', fontSize: 11, lineHeight: 17 },
  completePanel: {
    padding: 22,
    alignItems: 'flex-start',
    overflow: 'hidden',
    borderTopWidth: 3,
    borderTopColor: colors.green,
  },
  completePanelWide: { padding: 26 },
  completeTop: {
    width: '100%',
    marginBottom: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  completeMark: { width: 46, height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, backgroundColor: '#17392F' },
  completeCheck: { color: colors.green, fontSize: 25, fontWeight: '900' },
  completeTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  completeScore: {
    minWidth: 92,
    alignItems: 'flex-end',
  },
  completeScoreValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  completeScoreLabel: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  completeTitle: { marginTop: 12, color: colors.text, fontSize: 25, fontWeight: '900' },
  completeFooter: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusDot: {
    width: 7,
    height: 7,
    marginRight: 8,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  completeFooterText: {
    color: '#AFCBBF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  debriefPanel: { padding: 18 },
  debriefPanelWide: { padding: 22 },
  debriefGrid: { marginTop: 14, gap: 9 },
  debriefGridWide: { flexDirection: 'row', alignItems: 'stretch' },
  debriefItem: {
    flex: 1,
    minHeight: 104,
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#263449',
    backgroundColor: '#0D1521',
  },
  debriefItemTop: {
    marginBottom: 9,
    flexDirection: 'row',
    alignItems: 'center',
  },
  debriefIndex: {
    width: 30,
    fontSize: 10,
    fontWeight: '900',
  },
  debriefLabel: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1,
  },
  debriefLine: { color: '#C2CFDA', fontSize: 12, lineHeight: 19 },
  reportSources: { marginTop: 14, padding: 12, borderRadius: 10, backgroundColor: '#151F2B' },
  reportSourcesText: { marginTop: 6, color: '#B7C4CE', fontSize: 9, lineHeight: 15 },
  assessmentPanel: { padding: 20, borderRadius: 22, borderColor: '#5179BB', backgroundColor: '#0C2550', shadowColor: '#2F6BFF', shadowOpacity: 0.2, shadowRadius: 22, elevation: 4 },
  assessmentHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  assessmentTitle: { marginTop: 9, color: colors.text, fontSize: 16, lineHeight: 22, fontWeight: '900' },
  assessmentIntro: { marginTop: 6, color: colors.muted, fontSize: 11, lineHeight: 17 },
  decisionContext: { marginTop: 14, padding: 13, borderRadius: 12, backgroundColor: '#111A28', gap: 9 },
  decisionFact: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  decisionFactLabel: { width: 75, fontSize: 7, fontWeight: '900', letterSpacing: 0.5 },
  decisionFactText: { flex: 1, color: '#C5D0D9', fontSize: 9, lineHeight: 14 },
  assessmentOptions: { marginTop: 12, gap: 8 },
  assessmentOption: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#303653',
    backgroundColor: '#10162A',
  },
  assessmentOptionSelected: { borderColor: colors.purple, backgroundColor: '#242342' },
  assessmentRadio: {
    width: 14,
    height: 14,
    marginRight: 10,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#7C879E',
  },
  assessmentRadioSelected: { borderColor: colors.purple, backgroundColor: colors.purple },
  assessmentText: { flex: 1, color: '#C2CDDC', fontSize: 11, lineHeight: 17 },
  assessmentTextSelected: { color: colors.text },
  assessmentFeedback: {
    marginTop: 12,
    padding: 10,
    borderRadius: 10,
    color: '#C5DDD3',
    backgroundColor: '#10251F',
    fontSize: 10,
    lineHeight: 16,
  },
  assessmentFeedbackWrong: { color: '#E6C78D', backgroundColor: '#2A2417' },
  failedPanel: { padding: 22, borderColor: '#72414D', backgroundColor: '#251923' },
});
