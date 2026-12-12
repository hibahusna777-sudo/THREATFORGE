import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Badge, Label, Panel, Screen, SectionHeading, TeamMark } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';

const teams = [
  {
    initials: 'RT',
    name: 'Red Team',
    subtitle: 'ATTACKER PERSPECTIVE',
    color: colors.red,
    description:
      'Think through how assumptions fail in a controlled, fictional environment. Practice strategic decisions without targeting real systems.',
    skills: ['Threat modeling', 'Risk analysis', 'Responsible reporting'],
    mission: 'The Design Review',
  },
  {
    initials: 'BT',
    name: 'Blue Team',
    subtitle: 'DEFENDER PERSPECTIVE',
    color: colors.blue,
    description:
      'Make sense of incident signals, gather context, and choose a proportionate response grounded in evidence.',
    skills: ['Alert triage', 'Evidence analysis', 'Incident response'],
    mission: 'The Quiet Login',
  },
  {
    initials: 'PT',
    name: 'Purple Team',
    subtitle: 'COLLABORATIVE LEARNING',
    color: colors.purple,
    description:
      'Bring both perspectives together in tabletop exercises. Compare observations and turn lessons into stronger controls.',
    skills: ['Control validation', 'Team communication', 'Lessons learned'],
    mission: 'Shared Context',
  },
  {
    initials: 'DF',
    name: 'Digital Forensics',
    subtitle: 'EVIDENCE & TIMELINES',
    color: colors.green,
    description:
      'Follow a fictional case through evidence notes, metadata, hash-verification examples, and a carefully reconstructed timeline.',
    skills: ['Evidence handling', 'Metadata review', 'Timeline building'],
    mission: 'The Evidence Room',
  },
];

export default function TeamsScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;

  return (
    <Screen
      eyebrow="LEARNING TRACKS  /  FOUR PERSPECTIVES"
      title="Choose how you read the signal."
      description="One fictional training ground. Four disciplines that make each other stronger.">
      <Panel style={styles.intro}>
        <View style={styles.introRule} />
        <View style={styles.introCopy}>
          <Label color={colors.purple}>ONE LAB · MULTIPLE POINTS OF VIEW</Label>
          <Text style={styles.introTitle}>Good security is a team sport.</Text>
          <Text style={styles.introBody}>
            Switch perspectives, compare evidence, and understand why the best response starts
            with asking better questions.
          </Text>
        </View>
        <View style={styles.introIndex}>
          <Text style={styles.introIndexNumber}>04</Text>
          <Text style={styles.introIndexLabel}>DISCIPLINES</Text>
        </View>
      </Panel>

      <SectionHeading title="Field disciplines" detail="SELECT A PERSPECTIVE" />
      <View style={[styles.teamGrid, isWide && styles.teamGridWide]}>
        {teams.map((team, index) => (
          <Panel key={team.name} style={[styles.teamCard, isWide && styles.teamCardWide]}>
            <View style={[styles.teamAccent, { backgroundColor: team.color }]} />
            <View style={styles.teamTop}>
              <TeamMark label={team.initials} color={team.color} size={46} />
              <Text style={styles.teamIndex}>0{index + 1} / 04</Text>
            </View>
            <Badge color={team.color}>{team.subtitle}</Badge>
            <Text style={styles.teamName}>{team.name}</Text>
            <Text style={styles.teamDescription}>{team.description}</Text>
            <View style={styles.skillDivider} />
            <Label>TRAINING FOCUS</Label>
            <View style={styles.skills}>
              {team.skills.map((skill) => (
                <View key={skill} style={styles.skillRow}>
                  <View style={[styles.skillDot, { backgroundColor: team.color }]} />
                  <Text style={styles.skillText}>{skill}</Text>
                </View>
              ))}
            </View>
            <View style={styles.cardFooter}>
              <View style={styles.missionCopy}>
                <Text style={styles.nextLabel}>NEXT CASE</Text>
                <Text style={styles.nextMission}>{team.mission}</Text>
              </View>
              <Link href="/(tabs)/missions" asChild>
                <Pressable
                  accessibilityRole="button"
                  style={({ pressed }) => [styles.enterButton, pressed && styles.pressed]}>
                  <Text style={[styles.enterText, { color: team.color }]}>Explore →</Text>
                </Pressable>
              </Link>
            </View>
          </Panel>
        ))}
      </View>
      <Text style={styles.safetyNote}>
        All exercises use invented examples and remain inside the training app. No real accounts,
        networks, or external systems are involved.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    minHeight: 140,
    padding: 0,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: '#17182A',
    borderColor: '#332F4A',
  },
  introRule: { width: 3, backgroundColor: colors.purple },
  introCopy: { flex: 1, padding: 20, justifyContent: 'center' },
  introTitle: { marginTop: 10, color: colors.text, fontSize: 20, fontWeight: '800' },
  introBody: { maxWidth: 580, marginTop: 6, color: colors.muted, fontSize: 12, lineHeight: 19 },
  introIndex: { paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', borderLeftWidth: 1, borderColor: '#302D43' },
  introIndexNumber: { color: colors.purple, fontSize: 27, fontWeight: '800' },
  introIndexLabel: { marginTop: 4, color: colors.muted, fontSize: 7, fontWeight: '800', letterSpacing: 0.6 },
  teamGrid: { gap: 12 },
  teamGridWide: { flexDirection: 'row', flexWrap: 'wrap' },
  teamCard: { minHeight: 310, padding: 17, overflow: 'hidden' },
  teamCardWide: { width: '48.8%', flexGrow: 1 },
  teamAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 2 },
  teamTop: { marginBottom: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  teamIndex: { color: '#75869A', fontSize: 8, fontWeight: '800', letterSpacing: 0.7 },
  teamName: { marginTop: 11, color: colors.text, fontSize: 19, fontWeight: '800' },
  teamDescription: { marginTop: 8, color: colors.muted, fontSize: 12, lineHeight: 19 },
  skillDivider: { height: 1, marginTop: 16, marginBottom: 13, backgroundColor: colors.border },
  skills: { marginTop: 9, gap: 8 },
  skillRow: { flexDirection: 'row', alignItems: 'center' },
  skillDot: { width: 5, height: 5, marginRight: 8, borderRadius: 3 },
  skillText: { color: colors.muted, fontSize: 10 },
  cardFooter: { marginTop: 16, paddingTop: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderTopWidth: 1, borderColor: colors.border },
  missionCopy: { flex: 1 },
  nextLabel: { color: colors.muted, fontSize: 7, fontWeight: '800', letterSpacing: 0.7 },
  nextMission: { marginTop: 4, color: colors.text, fontSize: 10, fontWeight: '700' },
  enterButton: { paddingVertical: 7, paddingHorizontal: 9 },
  enterText: { fontSize: 10, fontWeight: '800' },
  safetyNote: { marginTop: 18, color: colors.muted, fontSize: 10, lineHeight: 16, textAlign: 'center' },
  pressed: { opacity: 0.75 },
});
