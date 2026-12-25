import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Label, Panel, ProgressBar } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';

const badges = [
  { id: 'first-mission', icon: '★', title: 'First Mission', detail: 'Complete your first mission', color: colors.gold },
  { id: 'sharp-eye', icon: '⌕', title: 'Sharp Eye', detail: 'Collect evidence in an investigation', color: colors.blue },
  { id: 'case-closed', icon: '✓', title: 'Case Closed', detail: 'Complete both mobile missions', color: colors.green },
  { id: 'academy-graduate', icon: '◇', title: 'Academy Graduate', detail: 'Complete the Academy lesson', color: colors.purple },
  { id: 'perfect-review', icon: '✦', title: 'Perfect Review', detail: 'Complete an investigation with full marks', color: colors.gold },
  { id: 'field-analyst', icon: '⌖', title: 'Field Analyst', detail: 'Reach 500 XP', color: colors.blue },
  { id: 'dedicated-learner', icon: '▣', title: 'Dedicated Learner', detail: 'Complete five missions', color: colors.green },
  { id: 'signal-reader', icon: '◉', title: 'Signal Reader', detail: 'Complete three investigations', color: colors.purple },
  { id: 'mentor-guided', icon: 'N', title: 'Mentor Guided', detail: 'Learn with Nova', color: colors.blue },
  { id: 'well-equipped', icon: '⬡', title: 'Well Equipped', detail: 'Purchase a Store item', color: colors.gold },
  { id: 'operator-level-five', icon: 'Ⅴ', title: 'Senior Operator', detail: 'Reach Level 5', color: colors.purple },
  { id: 'threatforge-veteran', icon: 'TF', title: 'THREATFORGE Veteran', detail: 'Reach 2,500 XP', color: colors.green },
];

export default function AchievementsScreen() {
  const progression = useProgression();
  const unlocked = new Set([
    ...progression.achievements,
    ...(progression.completedMissions.includes('A01') ? ['academy-graduate'] : []),
    ...(progression.completedMissions.includes('Q01') ? ['sharp-eye'] : []),
    ...(progression.completedMissions.length >= 2 ? ['case-closed'] : []),
    ...(progression.xp >= 500 ? ['field-analyst'] : []),
    ...(progression.completedMissions.length >= 5 ? ['dedicated-learner'] : []),
    ...(progression.ownedItems.length > 0 ? ['well-equipped'] : []),
    ...(Math.floor(progression.xp / 500) + 1 >= 5 ? ['operator-level-five'] : []),
    ...(progression.xp >= 2500 ? ['threatforge-veteran'] : []),
  ]);
  const count = badges.filter((badge) => unlocked.has(badge.id)).length;

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Link href="/(tabs)" asChild>
            <Pressable style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
          </Link>
          <Text style={styles.headerTitle}>ACHIEVEMENTS</Text>
          <Text style={styles.trophy}>♜</Text>
        </View>
        <Panel style={styles.summary}>
          <View style={styles.trophyCircle}><Text style={styles.trophyArt}>🏆</Text></View>
          <Text style={styles.summaryTitle}>Your Achievements</Text>
          <Text style={styles.summaryCount}>{count}<Text style={styles.summaryTotal}> / {badges.length}</Text></Text>
          <ProgressBar progress={(count / badges.length) * 100} color={colors.gold} />
        </Panel>

        <Label color={colors.blue}>FIELD BADGES · {count} UNLOCKED</Label>
        <View style={styles.badgeList}>
          {badges.map((badge, index) => {
            const earned = unlocked.has(badge.id);
            return (
              <Panel key={badge.id} style={[styles.badgeCard, !earned && styles.lockedCard]}>
                <View style={[styles.badgeIcon, { borderColor: `${badge.color}88`, backgroundColor: earned ? `${badge.color}22` : '#17263C' }]}>
                  <Text style={[styles.badgeIconText, { color: earned ? badge.color : '#718096' }]}>{earned ? badge.icon : '▣'}</Text>
                </View>
                <View style={styles.badgeCopy}>
                  <Text style={[styles.badgeTitle, !earned && styles.lockedText]}>{badge.title}</Text>
                  <Text style={styles.badgeDetail}>{badge.detail}</Text>
                </View>
                <Text style={[styles.badgeStatus, { color: earned ? colors.green : '#75839A' }]}>
                  {earned ? '✓' : 'LOCKED'}
                </Text>
                <Text style={styles.badgeIndex}>{String(index + 1).padStart(2, '0')}</Text>
              </Panel>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#071A3A' },
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: 16, paddingTop: 8, paddingBottom: 34, gap: 12 },
  header: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 40 },
  backText: { color: colors.blue, fontSize: 34 },
  headerTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  trophy: { color: colors.gold, fontSize: 22 },
  summary: { alignItems: 'center', paddingVertical: 18 },
  trophyCircle: { width: 96, height: 96, borderRadius: 48, borderWidth: 1, borderColor: '#9B7A32', alignItems: 'center', justifyContent: 'center', backgroundColor: '#3D321B' },
  trophyArt: { fontSize: 42 },
  summaryTitle: { marginTop: 10, color: colors.text, fontSize: 15, fontWeight: '800' },
  summaryCount: { marginTop: 4, marginBottom: 9, color: colors.gold, fontSize: 22, fontWeight: '900' },
  summaryTotal: { color: colors.muted, fontSize: 14 },
  badgeList: { gap: 9 },
  badgeCard: { minHeight: 76, flexDirection: 'row', alignItems: 'center', padding: 11 },
  lockedCard: { opacity: 0.7 },
  badgeIcon: { width: 44, height: 44, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badgeIconText: { fontSize: 21, fontWeight: '900' },
  badgeCopy: { flex: 1, marginLeft: 10 },
  badgeTitle: { color: colors.text, fontSize: 11, fontWeight: '900' },
  lockedText: { color: '#A0ADBF' },
  badgeDetail: { marginTop: 4, color: colors.muted, fontSize: 9 },
  badgeStatus: { fontSize: 10, fontWeight: '900' },
  badgeIndex: { position: 'absolute', top: 5, right: 7, color: '#74839A', fontSize: 7 },
});
