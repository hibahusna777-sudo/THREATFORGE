import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Badge, Label, Panel, Screen } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';

type MissionRoute = 'a01' | 'q01';

type Mission = {
  id: string;
  title: string;
  route?: MissionRoute;
};

type MissionGroup = {
  id: string;
  title: string;
  count: string;
  color: string;
  description: string;
  phases: string[];
  missions: Mission[];
};

const missionGroups: MissionGroup[] = [
  {
    id: 'campaign',
    title: 'Red / Blue Campaign',
    count: '11 missions',
    color: colors.red,
    description: 'Every campaign mission has Attack and Defense phases.',
    phases: ['ATTACK · RED TEAM', 'DEFENSE · BLUE TEAM'],
    missions: [
      { id: 'L01', title: 'Hidden Signal' },
      { id: 'L02', title: 'Phishing Lure' },
      { id: 'L03', title: 'Recon Hawk' },
      { id: 'L04', title: 'Subdomain Exposure' },
      { id: 'L05', title: 'Asset Hunt' },
      { id: 'L06', title: 'Human Factor' },
      { id: 'L07', title: 'Port Patrol' },
      { id: 'L08', title: 'Domain Sweep' },
      { id: 'L09', title: 'Credential Trap' },
      { id: 'L10', title: 'QR Trap' },
      { id: 'L11', title: 'Hash Breaker' },
    ],
  },
  {
    id: 'forensics',
    title: 'Digital Forensics',
    count: '3 cases',
    color: colors.green,
    description: 'Forensic evidence and reporting cases from the original game.',
    phases: ['EVIDENCE', 'REPORT'],
    missions: [
      { id: 'F01', title: 'Cold Trace' },
      { id: 'F02', title: 'Broken Clock' },
      { id: 'F03', title: 'Last Known' },
    ],
  },
  {
    id: 'academy',
    title: 'Blue Team Academy',
    count: '1 mission',
    color: colors.blue,
    description: 'Academy Level 1: a fixed-vocabulary Training Console lesson.',
    phases: ['REVIEW', 'ASSESS'],
    missions: [{ id: 'A01', title: 'Subdomain Exposure', route: 'a01' }],
  },
  {
    id: 'investigation',
    title: 'Investigation',
    count: '1 mission',
    color: colors.purple,
    description: 'SOC Workspace case with investigation and response phases.',
    phases: ['INVESTIGATE', 'RESPOND'],
    missions: [{ id: 'Q01', title: 'The Quiet Login', route: 'q01' }],
  },
];

export default function MissionsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const missionCount = missionGroups.reduce((total, group) => total + group.missions.length, 0);
  const mobileRouteCount = missionGroups.reduce(
    (total, group) => total + group.missions.filter((mission) => mission.route).length,
    0,
  );

  return (
    <Screen
      eyebrow="THREATFORGE 2030  /  OPERATIONS LIBRARY"
      title="Missions"
      description="Choose an available mission from the original THREATFORGE roster.">
      <View style={styles.libraryBanner}>
        <View style={styles.bannerMark}><Text style={styles.bannerMarkText}>TF</Text></View>
        <View style={styles.bannerCopy}>
          <Label color={colors.blue}>ORIGINAL PYTHON / PYGAME GAME</Label>
          <Text style={styles.bannerTitle}>{missionCount} original missions</Text>
          <Text style={styles.bannerDetail}>
            {mobileRouteCount} playable mobile routes · {missionCount - mobileRouteCount} upcoming
          </Text>
        </View>
        <View style={styles.bannerStatus}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>CATALOG</Text>
        </View>
      </View>

      <View style={styles.availabilityNote}>
        <Text style={styles.availabilityText}>
          A01 and Q01 are fully playable mission routes with objectives and progression.
        </Text>
      </View>

      {missionGroups.map((group) => (
        <View key={group.id} style={styles.group}>
          <View style={styles.groupHeading}>
            <View style={styles.groupTitleRow}>
              <Text style={styles.groupTitle}>{group.title}</Text>
              <Text style={[styles.groupCount, { color: group.color }]}>{group.count}</Text>
            </View>
            <Text style={styles.groupDescription}>{group.description}</Text>
            <View style={styles.phaseList}>
              {group.phases.map((phase) => (
                <View key={phase} style={[styles.phaseBadge, { borderColor: `${group.color}66` }]}>
                  <Text style={[styles.phaseText, { color: group.color }]}>{phase}</Text>
                </View>
              ))}
              <Link href="/mission-map" asChild>
                <Pressable style={({ pressed }) => [styles.mapButton, pressed && styles.pressed]}>
                  <Text style={styles.mapButtonIcon}>⌖</Text>
                  <Text style={styles.mapButtonText}>Open Mission Map</Text>
                  <Text style={styles.missionActionArrow}>›</Text>
                </Pressable>
              </Link>
            </View>
          </View>

          <View style={[styles.missionGrid, isWide && styles.missionGridWide]}>
            {group.missions.map((mission) => (
              <Panel
                key={mission.id}
                style={[
                  styles.missionCard,
                  isWide && group.missions.length > 1 && styles.missionCardWide,
                  mission.route && styles.mobileMissionCard,
                ]}>
                <View style={styles.missionCardHeader}>
                  <Badge color={group.color}>{mission.id}</Badge>
                  <Text style={[
                    styles.missionAvailability,
                    mission.route ? styles.mobileAvailability : styles.desktopAvailability,
                  ]}>
                    {mission.route ? 'PLAYABLE' : 'DESKTOP CAMPAIGN'}
                  </Text>
                </View>
                <Text style={styles.missionTitle}>{mission.title}</Text>
                {mission.route === 'a01' ? (
                  <Link href={{ pathname: '/mission-brief', params: { mission: 'A01' } }} asChild>
                    <Pressable
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.missionAction, pressed && styles.pressed]}>
                      <Text style={styles.missionActionText}>Open A01 mission</Text>
                      <Text style={styles.missionActionArrow}>›</Text>
                    </Pressable>
                  </Link>
                ) : null}
                {mission.route === 'q01' ? (
                  <Link href={{ pathname: '/mission-brief', params: { mission: 'Q01' } }} asChild>
                    <Pressable
                      accessibilityRole="button"
                      style={({ pressed }) => [styles.missionAction, pressed && styles.pressed]}>
                      <Text style={styles.missionActionText}>Open Q01 mission</Text>
                      <Text style={styles.missionActionArrow}>›</Text>
                    </Pressable>
                  </Link>
                ) : null}
                {!mission.route ? (
                  <Text style={styles.desktopOnlyNote}>Mobile gameplay not yet ported</Text>
                ) : null}
              </Panel>
            ))}
          </View>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  availabilityNote: {
    marginTop: 14,
    padding: 13,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#315581',
    backgroundColor: '#0D2A53',
  },
  availabilityText: {
    color: '#C4D5E9',
    fontSize: 11,
    lineHeight: 17,
  },
  group: {
    marginTop: 24,
  },
  groupHeading: {
    marginBottom: 12,
  },
  groupTitleRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 10,
  },
  groupTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: '900',
  },
  groupCount: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  groupDescription: {
    marginTop: 5,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
  },
  phaseList: {
    marginTop: 9,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  phaseBadge: {
    minHeight: 25,
    paddingHorizontal: 8,
    justifyContent: 'center',
    borderRadius: 7,
    borderWidth: 1,
    backgroundColor: '#0B1E3B',
  },
  phaseText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.4,
  },
  missionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  missionAvailability: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.5,
    textAlign: 'right',
  },
  mobileAvailability: {
    color: colors.green,
  },
  desktopAvailability: {
    color: colors.muted,
  },
  mobileMissionCard: {
    borderColor: '#3B806D',
    backgroundColor: '#102C35',
  },
  desktopOnlyNote: {
    marginTop: 12,
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  missionAction: {
    minHeight: 44,
    marginTop: 12,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    backgroundColor: colors.blue,
  },
  missionActionText: {
    color: '#071A3A',
    fontSize: 10,
    fontWeight: '900',
  },
  missionActionArrow: {
    color: '#071A3A',
    fontSize: 19,
    fontWeight: '900',
  },
  libraryBanner: {
    minHeight: 103,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    backgroundColor: '#13283A',
    borderWidth: 1,
    borderColor: '#365B75',
  },
  bannerMark: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 17, backgroundColor: '#21445A' },
  bannerMarkText: { color: colors.blue, fontSize: 13, fontWeight: '900' },
  bannerCopy: { flex: 1, marginLeft: 13 },
  bannerTitle: { marginTop: 5, color: colors.text, fontSize: 16, fontWeight: '800' },
  bannerDetail: { marginTop: 4, color: colors.muted, fontSize: 10 },
  bannerStatus: { flexDirection: 'row', alignItems: 'center', paddingLeft: 12 },
  coopButton: {
    minHeight: 70,
    marginTop: 12,
    paddingHorizontal: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#357C63',
    backgroundColor: '#102C2C',
  },
  coopTitle: { marginTop: 5, color: colors.text, fontSize: 13, fontWeight: '800' },
  coopArrow: { color: colors.green, fontSize: 20, fontWeight: '900' },
  statusDot: { width: 6, height: 6, marginRight: 7, borderRadius: 3, backgroundColor: colors.green },
  statusText: { color: colors.green, fontSize: 8, fontWeight: '800', letterSpacing: 0.6 },
  filters: { paddingTop: 18, paddingBottom: 5, gap: 8 },
  filterButton: { paddingHorizontal: 13, paddingVertical: 9, borderRadius: 20, backgroundColor: colors.surface },
  filterButtonSelected: { backgroundColor: '#1C3442' },
  filterText: { color: colors.muted, fontSize: 10, fontWeight: '700' },
  filterTextSelected: { color: '#A8DDF0' },
  listHeader: { marginTop: 21, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between' },
  missionGrid: { gap: 12 },
  missionGridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  missionCard: { width: '100%', padding: 15, overflow: 'hidden', borderRadius: 17 },
  missionCardWide: { width: '32%', flexGrow: 1 },
  featuredCard: { backgroundColor: '#152B3D', borderColor: '#3B6880' },
  featuredCardWide: { width: '100%' },
  cardAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 2 },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  missionIdentity: { flex: 1, flexDirection: 'row', alignItems: 'center' },
  missionTitles: { flex: 1, marginLeft: 11 },
  missionTitle: { marginTop: 7, color: colors.text, fontSize: 15, fontWeight: '800' },
  duration: { marginLeft: 8, color: colors.muted, fontSize: 8, fontWeight: '800', letterSpacing: 0.6 },
  objectiveTag: { marginTop: 13, flexDirection: 'row', alignItems: 'center' },
  objectiveDot: { width: 5, height: 5, marginRight: 7, borderRadius: 3 },
  objectiveText: { color: '#C4D0DC', fontSize: 9, fontWeight: '700' },
  summary: { marginTop: 8, color: colors.muted, fontSize: 11, lineHeight: 18 },
  cardFooter: { marginTop: 15, paddingTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: colors.border },
  difficulty: { color: colors.text, fontSize: 8, fontWeight: '800', letterSpacing: 0.6 },
  scenario: { marginTop: 4, color: colors.muted, fontSize: 7, fontWeight: '700', letterSpacing: 0.5 },
  startButton: { minHeight: 37, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', borderRadius: 10, backgroundColor: colors.blue },
  startButtonText: { color: '#07131C', fontSize: 9, fontWeight: '900' },
  startArrow: { marginLeft: 9, color: '#07131C', fontSize: 13, fontWeight: '900' },
  previewButton: { minHeight: 36, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', borderRadius: 10, backgroundColor: colors.surfaceRaised },
  previewButtonOpen: { backgroundColor: '#273547' },
  previewButtonText: { color: colors.text, fontSize: 9, fontWeight: '800' },
  previewArrow: { marginLeft: 9, color: colors.blue, fontSize: 13, fontWeight: '800' },
  briefing: { marginTop: 13, padding: 12, borderRadius: 11, backgroundColor: '#0B121C' },
  briefingText: { marginTop: 7, color: '#C5D0DC', fontSize: 11, lineHeight: 18 },
  briefingFootnote: { marginTop: 8, color: colors.muted, fontSize: 9, lineHeight: 14 },
  emptyState: { alignItems: 'center', padding: 24 },
  emptyTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  emptyText: { marginTop: 6, color: colors.muted, fontSize: 11, textAlign: 'center' },
  academyPanel: { marginTop: 18, padding: 18, borderRadius: 24, borderColor: '#3B3B63', backgroundColor: '#151B32' },
  academyHeader: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  academyHeaderCopy: { flex: 1 },
  academyTitle: { marginTop: 8, color: colors.text, fontSize: 20, fontWeight: '900' },
  academyDescription: { marginTop: 6, color: colors.muted, fontSize: 10, lineHeight: 16 },
  academyLevels: { marginTop: 16, gap: 8 },
  academyLevel: { minHeight: 64, paddingHorizontal: 11, paddingVertical: 9, flexDirection: 'row', alignItems: 'center', borderRadius: 16, backgroundColor: '#10192B', borderWidth: 1, borderColor: '#283753' },
  academyLevelPlayable: { backgroundColor: '#183342', borderColor: '#4C9BB0' },
  levelNumber: { width: 38, height: 38, marginRight: 11, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#202B43' },
  levelNumberPlayable: { backgroundColor: '#70D6FF' },
  levelNumberText: { color: colors.muted, fontSize: 9, fontWeight: '900' },
  levelNumberTextPlayable: { color: '#102337' },
  levelCopy: { flex: 1 },
  levelTitle: { color: colors.text, fontSize: 11, fontWeight: '800' },
  levelFocus: { marginTop: 3, color: colors.muted, fontSize: 9, lineHeight: 13 },
  levelPlayButton: { minWidth: 58, minHeight: 38, marginLeft: 8, alignItems: 'center', justifyContent: 'center', borderRadius: 13, backgroundColor: colors.blue },
  levelPlayText: { color: '#07131C', fontSize: 9, fontWeight: '900' },
  levelLocked: { marginLeft: 8, color: '#718096', fontSize: 8, fontWeight: '900', letterSpacing: 0.6 },
  pressed: { opacity: 0.8 },
  mapButton: {
    minHeight: 50,
    marginTop: 22,
    paddingHorizontal: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#3675AB',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0B2B52',
  },
  mapButtonIcon: { marginRight: 10, color: colors.blue, fontSize: 20 },
  mapButtonText: { flex: 1, color: colors.text, fontSize: 12, fontWeight: '800' },
});
