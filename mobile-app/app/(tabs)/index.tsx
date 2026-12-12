import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Badge, Label, Panel, Screen, SectionHeading, TeamMark } from '@/components/ForgeUI';
import { NovaCharacter } from '@/components/NovaCharacter';
import { colors } from '@/constants/Theme';

const missionTracks = [
  {
    code: 'L01-L11',
    title: 'Campaign',
    count: '11 missions',
    color: colors.red,
    description: 'Red Team attack phases and Blue Team defense phases.',
    firstMission: 'L01 · Hidden Signal',
  },
  {
    code: 'F01-F03',
    title: 'Digital Forensics',
    count: '3 cases',
    color: colors.green,
    description: 'Examine fictional evidence and work through case timelines.',
    firstMission: 'Cold Trace · Broken Clock · Last Known',
  },
  {
    code: 'A01-Q01',
    title: 'Academy / SOC',
    count: '2 missions',
    color: colors.purple,
    description: 'Guided command practice and a security operations investigation.',
    firstMission: 'Subdomain Exposure · The Quiet Login',
  },
] as const;

const teams = [
  { initials: 'RT', title: 'Red Team', detail: 'Study simulated attack patterns.', color: colors.red },
  { initials: 'BT', title: 'Blue Team', detail: 'Detect, respond, and strengthen defenses.', color: colors.blue },
  { initials: 'PT', title: 'Purple Team', detail: 'Connect findings to defensive improvements.', color: colors.purple },
  { initials: 'DF', title: 'Forensics', detail: 'Review evidence and build timelines.', color: colors.green },
] as const;

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  return (
    <Screen
      hidePageHeading
      eyebrow="THREATFORGE 2030"
      title="Command Center"
      description="The original THREATFORGE game, adapted for mobile.">
      <View style={styles.page}>
        <Panel style={[styles.hero, isWide && styles.heroWide]}>
          <View style={[styles.heroMain, isWide && styles.heroMainWide]}>
            <View style={[styles.novaFrame, !isWide && styles.novaFrameCompact]}>
              <NovaCharacter size={isWide ? 92 : 68} />
            </View>
            <View style={styles.heroCopy}>
              <Label color={colors.blue}>ORIGINAL GAME · MOBILE CLIENT</Label>
              <Text style={[styles.heroTitle, !isWide && styles.heroTitleCompact]}>THREATFORGE</Text>
              <Text style={styles.heroDescription}>
                Train through simulated Red Team, Blue Team, and Digital Forensics missions.
              </Text>
              <View style={styles.heroBadges}>
                <Badge color={colors.gold}>2030</Badge>
                <Badge color={colors.green}>LOCAL TRAINING SIMULATIONS</Badge>
              </View>
            </View>
          </View>
          <View style={[styles.heroActions, isWide && styles.heroActionsWide]}>
            <Link href="/(tabs)/missions" asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}>
                <Text style={styles.primaryActionText}>View mobile mission previews</Text>
                <Text style={styles.primaryArrow}>›</Text>
              </Pressable>
            </Link>
            <Link href="/(tabs)/teams" asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}>
                <Text style={styles.secondaryActionText}>Explore team roles</Text>
              </Pressable>
            </Link>
          </View>
        </Panel>

        <SectionHeading title="GAME CONTENT" detail="16 DESKTOP MISSIONS" />
        <Text style={styles.sectionNote}>
          These are the mission tracks in the Python/Pygame game. Mobile gameplay currently covers
          only the two prototype lessons listed below.
        </Text>
        <View style={[styles.trackGrid, isWide && styles.trackGridWide]}>
          {missionTracks.map((track) => (
            <Panel key={track.code} style={[styles.trackCard, isWide && styles.trackCardWide]}>
              <View style={styles.trackHeader}>
                <Badge color={track.color}>{track.code}</Badge>
                <Text style={[styles.trackCount, { color: track.color }]}>{track.count}</Text>
              </View>
              <Text style={styles.trackTitle}>{track.title}</Text>
              <Text style={styles.cardDescription}>{track.description}</Text>
              <View style={styles.trackFirstMission}>
                <Text style={styles.trackFirstLabel}>IN THIS TRACK</Text>
                <Text style={styles.trackFirstText}>{track.firstMission}</Text>
              </View>
            </Panel>
          ))}
        </View>

        <SectionHeading title="MOBILE PREVIEWS" detail="2 LESSONS" />
        <View style={[styles.previewGrid, isWide && styles.previewGridWide]}>
          <Panel style={[styles.previewCard, isWide && styles.previewCardWide]}>
            <View style={styles.previewHeading}>
              <Badge color={colors.blue}>A01 · ACADEMY</Badge>
              <Text style={styles.previewStatus}>MOBILE PROTOTYPE</Text>
            </View>
            <Text style={styles.previewTitle}>Subdomain Exposure</Text>
            <Text style={styles.cardDescription}>
              Training Console lesson with fixed commands and a final assessment.
            </Text>
            <Link href="/academy-level-1" asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.previewAction, pressed && styles.pressed]}>
                <Text style={styles.previewActionText}>Open A01 preview</Text>
                <Text style={styles.previewActionArrow}>›</Text>
              </Pressable>
            </Link>
          </Panel>

          <Panel style={[styles.previewCard, isWide && styles.previewCardWide]}>
            <View style={styles.previewHeading}>
              <Badge color={colors.purple}>Q01 · SOC</Badge>
              <Text style={styles.previewStatus}>MOBILE PROTOTYPE</Text>
            </View>
            <Text style={styles.previewTitle}>The Quiet Login</Text>
            <Text style={styles.cardDescription}>
              Investigate a simulated sign-in, organize evidence, and record a response.
            </Text>
            <Link href="/mission" asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.previewAction, pressed && styles.pressed]}>
                <Text style={styles.previewActionText}>Open Q01 preview</Text>
                <Text style={styles.previewActionArrow}>›</Text>
              </Pressable>
            </Link>
          </Panel>
        </View>

        <SectionHeading title="TEAM ROLES" detail="4 ROLES" />
        <View style={styles.teamGrid}>
          {teams.map((team) => (
            <Link key={team.initials} href="/(tabs)/teams" asChild>
              <Pressable
                accessibilityRole="button"
                style={({ pressed }) => [styles.teamCard, pressed && styles.pressed]}>
                <TeamMark label={team.initials} color={team.color} size={42} />
                <View style={styles.teamCopy}>
                  <Text style={styles.teamTitle}>{team.title}</Text>
                  <Text style={styles.teamDescription}>{team.detail}</Text>
                </View>
                <Text style={[styles.teamArrow, { color: team.color }]}>›</Text>
              </Pressable>
            </Link>
          ))}
        </View>

        <Panel style={[styles.progressPanel, isWide ? styles.progressPanelWide : styles.progressPanelStacked]}>
          <View style={styles.progressCopy}>
            <Label color={colors.gold}>PLAYER PROGRESSION</Label>
            <Text style={styles.progressTitle}>Desktop features, not connected on mobile</Text>
            <Text style={styles.progressDescription}>
              The original game tracks local profiles, XP, levels, credits, and 12 achievements.
              Mobile progress is not linked to those saves; the Profile screen still shows demo data.
            </Text>
          </View>
          <Link href="/(tabs)/profile" asChild>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [styles.profileAction, pressed && styles.pressed]}>
              <Text style={styles.profileActionText}>Profile demo</Text>
              <Text style={styles.profileActionArrow}>›</Text>
            </Pressable>
          </Link>
        </Panel>

        <View style={styles.safetyNote}>
          <View style={styles.safetyMark}>
            <Text style={styles.safetyMarkText}>i</Text>
          </View>
          <Text style={styles.safetyText}>
            THREATFORGE missions are training simulations using fictional data; they do not scan
            real systems.
          </Text>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: {
    width: '100%',
  },
  hero: {
    padding: 18,
    borderColor: '#315B91',
    backgroundColor: '#091B3A',
  },
  heroWide: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 20,
  },
  heroMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  heroMainWide: {
    flex: 1,
  },
  novaFrame: {
    width: 104,
    height: 112,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#367DBA',
    backgroundColor: '#0E2D59',
  },
  novaFrameCompact: {
    width: 78,
    height: 88,
    borderRadius: 18,
  },
  heroCopy: {
    flex: 1,
    minWidth: 0,
  },
  heroTitle: {
    marginTop: 7,
    color: colors.text,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
    letterSpacing: 1.4,
  },
  heroTitleCompact: {
    fontSize: 21,
    lineHeight: 26,
    letterSpacing: 0.7,
  },
  heroDescription: {
    marginTop: 6,
    color: '#C4D5E9',
    fontSize: 13,
    lineHeight: 19,
  },
  heroBadges: {
    marginTop: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  heroActions: {
    marginTop: 18,
    gap: 9,
  },
  heroActionsWide: {
    width: 230,
    marginTop: 0,
  },
  primaryAction: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 12,
    backgroundColor: colors.blue,
  },
  primaryActionText: {
    flex: 1,
    color: '#071A3A',
    fontSize: 12,
    fontWeight: '900',
  },
  primaryArrow: {
    marginLeft: 8,
    color: '#071A3A',
    fontSize: 22,
    fontWeight: '800',
  },
  secondaryAction: {
    minHeight: 46,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#45688E',
    backgroundColor: '#0D2A53',
  },
  secondaryActionText: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  sectionNote: {
    marginTop: -4,
    marginBottom: 13,
    color: colors.muted,
    fontSize: 11,
    lineHeight: 17,
  },
  trackGrid: {
    gap: 10,
  },
  trackGridWide: {
    flexDirection: 'row',
  },
  trackCard: {
    flex: 1,
    padding: 15,
    borderRadius: 17,
    backgroundColor: '#0D2A53',
  },
  trackCardWide: {
    minWidth: 0,
  },
  trackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  trackCount: {
    fontSize: 10,
    fontWeight: '900',
  },
  trackTitle: {
    marginTop: 13,
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  cardDescription: {
    marginTop: 6,
    color: '#B9C9DE',
    fontSize: 11,
    lineHeight: 17,
  },
  trackFirstMission: {
    marginTop: 13,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#294A75',
  },
  trackFirstLabel: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.7,
  },
  trackFirstText: {
    marginTop: 5,
    color: colors.text,
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '700',
  },
  previewGrid: {
    gap: 10,
  },
  previewGridWide: {
    flexDirection: 'row',
  },
  previewCard: {
    flex: 1,
    padding: 16,
    borderColor: '#315581',
    backgroundColor: '#0B2448',
  },
  previewCardWide: {
    minWidth: 0,
  },
  previewHeading: {
    minHeight: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 7,
  },
  previewStatus: {
    color: colors.muted,
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  previewTitle: {
    marginTop: 12,
    color: colors.text,
    fontSize: 17,
    fontWeight: '900',
  },
  previewAction: {
    minHeight: 44,
    marginTop: 14,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#4387B4',
    backgroundColor: '#123968',
  },
  previewActionText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '800',
  },
  previewActionArrow: {
    color: colors.blue,
    fontSize: 20,
    fontWeight: '900',
  },
  teamGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
  },
  teamCard: {
    width: '48.5%',
    minHeight: 88,
    padding: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#294A75',
    backgroundColor: colors.surface,
  },
  teamCopy: {
    flex: 1,
    minWidth: 0,
  },
  teamTitle: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900',
  },
  teamDescription: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 9,
    lineHeight: 13,
  },
  teamArrow: {
    fontSize: 19,
    fontWeight: '900',
  },
  progressPanel: {
    marginTop: 18,
    gap: 12,
    borderColor: '#655638',
    backgroundColor: '#132642',
  },
  progressPanelWide: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressPanelStacked: {
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  progressCopy: {
    flex: 1,
  },
  progressTitle: {
    marginTop: 7,
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
  },
  progressDescription: {
    marginTop: 5,
    color: '#B9C9DE',
    fontSize: 10,
    lineHeight: 16,
  },
  profileAction: {
    minHeight: 44,
    paddingHorizontal: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#8C7541',
    backgroundColor: '#342F24',
  },
  profileActionText: {
    color: '#F3D889',
    fontSize: 10,
    fontWeight: '900',
  },
  profileActionArrow: {
    color: '#F3D889',
    fontSize: 18,
    fontWeight: '900',
  },
  safetyNote: {
    marginTop: 12,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#294A75',
    backgroundColor: '#0D2A53',
  },
  safetyMark: {
    width: 25,
    height: 25,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#153B66',
  },
  safetyMarkText: {
    color: colors.blue,
    fontSize: 13,
    fontWeight: '900',
  },
  safetyText: {
    flex: 1,
    color: '#C1D0E0',
    fontSize: 10,
    lineHeight: 15,
  },
  pressed: {
    opacity: 0.78,
  },
});
