import { Link, useLocalSearchParams } from 'expo-router';
import { ImageBackground, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Badge, Label, Panel } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';

const missions = {
  A01: {
    id: 'A01',
    title: 'Subdomain Exposure',
    track: 'BLUE TEAM ACADEMY',
    detail: 'Review a fictional staging asset, gather evidence, and recommend a proportionate next step.',
    route: '/academy-level-1' as const,
    xp: 250,
    credits: 55,
    objectives: ['Confirm the fictional scope', 'Review the asset and ownership evidence', 'Record an evidence-based recommendation'],
    image: require('../assets/images/team_blue.png'),
  },
  Q01: {
    id: 'Q01',
    title: 'The Quiet Login',
    track: 'SOC INVESTIGATION',
    detail: 'Investigate a sequence of fictional sign-in events and distinguish evidence from assumptions.',
    route: '/mission' as const,
    xp: 90,
    credits: 45,
    objectives: ['Triage the sign-in events', 'Connect the relevant evidence', 'Build a timeline and close the case'],
    image: require('../assets/images/team_forensics.png'),
  },
};

export default function MissionBriefScreen() {
  const { mission: missionId } = useLocalSearchParams<{ mission?: string }>();
  const mission = missionId === 'Q01' ? missions.Q01 : missions.A01;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Link href="/(tabs)/missions" asChild>
            <Pressable accessibilityRole="button" style={styles.backButton}>
              <Text style={styles.backArrow}>‹</Text>
            </Pressable>
          </Link>
          <Text style={styles.headerTitle}>MISSION BRIEF</Text>
          <View style={styles.shield}><Text style={styles.shieldText}>◇</Text></View>
        </View>

        <ImageBackground source={mission.image} resizeMode="cover" style={styles.art}>
          <View style={styles.artShade} />
          <Badge color={colors.blue}>{mission.track}</Badge>
        </ImageBackground>

        <View style={styles.titleRow}>
          <View style={styles.titleCopy}>
            <Label color={colors.gold}>MISSION {mission.id}</Label>
            <Text style={styles.title}>{mission.title}</Text>
          </View>
          <Text style={styles.difficulty}>★ ★ ☆</Text>
        </View>
        <Text style={styles.detail}>{mission.detail}</Text>

        <Panel style={styles.objectives}>
          <Text style={styles.sectionTitle}>Objectives</Text>
          {mission.objectives.map((objective) => (
            <View key={objective} style={styles.objectiveRow}>
              <Text style={styles.check}>✓</Text>
              <Text style={styles.objectiveText}>{objective}</Text>
            </View>
          ))}
        </Panel>

        <View style={styles.rewardPanel}>
          <View>
            <Label color={colors.blue}>MISSION REWARD</Label>
            <Text style={styles.rewardValue}>✦ {mission.xp} XP</Text>
          </View>
          <View style={styles.rewardDivider} />
          <View>
            <Label color={colors.gold}>FIELD CREDITS</Label>
            <Text style={styles.rewardValue}>◉ {mission.credits}</Text>
          </View>
        </View>

        <Link href={mission.route} asChild>
          <Pressable accessibilityRole="button" style={({ pressed }) => [styles.startButton, pressed && styles.pressed]}>
            <Text style={styles.startText}>Start Mission</Text>
            <Text style={styles.startArrow}>›</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#071A3A' },
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: 18, paddingTop: 10, paddingBottom: 34 },
  header: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backButton: { width: 40, height: 40, alignItems: 'flex-start', justifyContent: 'center' },
  backArrow: { color: colors.blue, fontSize: 36, lineHeight: 40 },
  headerTitle: { color: colors.text, fontSize: 14, fontWeight: '900', letterSpacing: 1 },
  shield: { width: 30, height: 34, borderWidth: 1, borderColor: colors.blue, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  shieldText: { color: colors.blue, fontSize: 20 },
  art: { height: 190, marginTop: 10, borderRadius: 16, overflow: 'hidden', justifyContent: 'flex-end', padding: 14, backgroundColor: '#102E57' },
  artShade: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(2, 12, 31, 0.25)' },
  titleRow: { marginTop: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleCopy: { flex: 1 },
  title: { marginTop: 4, color: colors.text, fontSize: 23, fontWeight: '900' },
  difficulty: { color: colors.gold, fontSize: 13 },
  detail: { marginTop: 9, color: '#C4D2E4', fontSize: 12, lineHeight: 18 },
  objectives: { marginTop: 18, gap: 12 },
  sectionTitle: { marginBottom: 2, color: colors.text, fontSize: 16, fontWeight: '900' },
  objectiveRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 9 },
  check: { color: colors.blue, fontWeight: '900', fontSize: 15 },
  objectiveText: { flex: 1, color: '#D5E4F4', fontSize: 11, lineHeight: 16 },
  rewardPanel: {
    marginTop: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#315581',
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    backgroundColor: '#0A2143',
  },
  rewardValue: { marginTop: 6, color: colors.text, fontSize: 14, fontWeight: '900' },
  rewardDivider: { width: 1, height: 38, backgroundColor: colors.border },
  startButton: {
    height: 50,
    marginTop: 18,
    borderRadius: 11,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#E8B522',
  },
  startText: { color: '#09172C', fontSize: 14, fontWeight: '900' },
  startArrow: { color: '#09172C', fontSize: 25 },
  pressed: { opacity: 0.72 },
});
