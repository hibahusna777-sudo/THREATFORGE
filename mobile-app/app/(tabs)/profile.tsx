import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Badge, Label, Panel, ProgressBar, Screen, SectionHeading, TeamMark } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';

const achievements = [
  { id: 'first-mission', initials: '★', title: 'First Mission', detail: 'Complete your first exercise', color: colors.blue },
  { id: 'sharp-eye', initials: '⌕', title: 'Forensic Eye', detail: 'Review an evidence scenario', color: colors.green },
  { id: 'case-closed', initials: '✓', title: 'Case Closed', detail: 'Complete both mobile missions', color: colors.purple },
];

export default function ProfileScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 760;
  const progression = useProgression();
  const level = Math.floor(progression.xp / 500) + 1;
  const levelProgress = ((progression.xp % 500) / 500) * 100;

  return (
    <Screen
      eyebrow="OPERATOR RECORD"
      title="Profile"
      description="Your persistent THREATFORGE training profile.">
      <Panel style={styles.profileCard}>
        <View style={styles.identity}>
          <View style={[
            styles.avatar,
            progression.ownedItems.includes('premium-pass') && styles.avatarPremium,
          ]}>
            <Text style={styles.avatarMark}>TF</Text>
          </View>
          <View style={styles.identityCopy}>
            <Label color={colors.purple}>THREATFORGE OPERATOR</Label>
            <Text style={styles.operatorName}>Husna</Text>
            <Text style={styles.memberSince}>Local training profile · Saved on this device</Text>
          </View>
          <Badge color={colors.purple}>LEVEL {level}</Badge>
        </View>
        <View style={styles.profileDivider} />
        <View style={styles.stats}>
          <Stat label="EXPERIENCE" value={String(progression.xp)} suffix="XP" />
          <View style={styles.statDivider} />
          <Stat label="MISSIONS" value={String(progression.completedMissions.length)} suffix="completed" />
          <View style={styles.statDivider} />
          <Stat label="ACHIEVEMENTS" value={String(progression.achievements.length)} suffix="earned" />
        </View>
      </Panel>

      <View style={[styles.progressGrid, isWide && styles.progressGridWide]}>
        <View style={styles.growthColumn}>
          <SectionHeading title="Level progress" detail="SAVED ON DEVICE" />
          <Panel style={styles.progressPanel}>
            <View style={styles.progressHeading}>
              <View>
                <Label>LEVEL {level}</Label>
                <Text style={styles.progressTitle}>Security Analyst</Text>
              </View>
              <Text style={styles.xpValue}>{progression.xp} <Text style={styles.xpUnit}>XP</Text></Text>
            </View>
            <ProgressBar progress={levelProgress} color={colors.purple} />
            <Text style={styles.progressCaption}>{500 - (progression.xp % 500)} XP to Level {level + 1}</Text>
          </Panel>
        </View>
        <View style={styles.growthColumn}>
          <SectionHeading title="Your focus" detail="TRAINING TRACK" />
          <Panel style={styles.focusPanel}>
            <TeamMark label="BT" color={colors.blue} size={42} />
            <View style={styles.focusCopy}>
              <Text style={styles.focusTitle}>Blue Team</Text>
              <Text style={styles.focusDetail}>Defensive operations</Text>
            </View>
            <Text style={styles.focusArrow}>→</Text>
          </Panel>
        </View>
      </View>

      <SectionHeading title="Achievements" detail={`${progression.achievements.length} UNLOCKED`} />
      <View style={[styles.achievementList, isWide && styles.achievementListWide]}>
        {achievements.map((achievement) => {
          const earned = achievement.id === 'first-mission'
            ? progression.completedMissions.length > 0
            : achievement.id === 'sharp-eye'
              ? progression.completedMissions.includes('Q01')
              : progression.completedMissions.length >= 2;
          return (
          <Panel key={achievement.title} style={[styles.achievementCard, isWide && styles.achievementCardWide]}>
            <TeamMark label={achievement.initials} color={achievement.color} size={42} />
            <View style={styles.achievementCopy}>
              <Text style={styles.achievementTitle}>{achievement.title}</Text>
              <Text style={styles.achievementDetail}>{achievement.detail}</Text>
            </View>
            <Text style={[styles.earned, { color: earned ? achievement.color : colors.muted }]}>
              {earned ? 'EARNED' : 'LOCKED'}
            </Text>
          </Panel>
          );
        })}
      </View>

      <SectionHeading title="Quick access" detail="GAME MENUS" />
      <View style={styles.quickAccess}>
        <QuickAccess route="/mission-map" title="Mission Map" icon="⌖" />
        <QuickAccess route="/achievements" title="All Achievements" icon="★" />
        <QuickAccess route="/(tabs)/store" title="Field Store" icon="◈" />
      </View>
      {progression.ownedItems.length > 0 ? (
        <>
          <SectionHeading title="Your loadout" detail={`${progression.ownedItems.length} ITEMS`} />
          <Panel style={styles.loadout}>
            {progression.ownedItems.map((item) => (
              <Badge key={item} color={item === 'premium-pass' ? colors.gold : colors.blue}>
                {item.replace(/-/g, ' ').toUpperCase()}
              </Badge>
            ))}
          </Panel>
        </>
      ) : null}
    </Screen>
  );
}

function QuickAccess({
  route,
  title,
  icon,
}: {
  route: '/mission-map' | '/achievements' | '/(tabs)/store';
  title: string;
  icon: string;
}) {
  return (
    <Link href={route} asChild>
      <Pressable style={({ pressed }) => [styles.quickAccessRow, pressed && { opacity: 0.72 }]}>
        <Text style={styles.quickAccessIcon}>{icon}</Text>
        <Text style={styles.quickAccessText}>{title}</Text>
        <Text style={styles.quickAccessArrow}>›</Text>
      </Pressable>
    </Link>
  );
}

function Stat({ label, value, suffix }: { label: string; value: string; suffix: string }) {
  return (
    <View style={styles.stat}>
      <Label>{label}</Label>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statSuffix}>{suffix}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  profileCard: {
    padding: 20,
  },
  identity: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#514470',
    overflow: 'hidden',
    borderRadius: 28,
    backgroundColor: '#28213A',
  },
  avatarMark: { color: colors.blue, fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  avatarPremium: { borderWidth: 2, borderColor: colors.gold },
  quickAccess: { gap: 8 },
  quickAccessRow: {
    minHeight: 48,
    paddingHorizontal: 13,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
  },
  quickAccessIcon: { width: 25, color: colors.blue, fontSize: 17, fontWeight: '900' },
  quickAccessText: { flex: 1, color: colors.text, fontSize: 11, fontWeight: '800' },
  quickAccessArrow: { color: colors.blue, fontSize: 22 },
  loadout: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  avatarText: {
    color: colors.purple,
    fontSize: 17,
    fontWeight: '800',
  },
  identityCopy: {
    flex: 1,
    marginLeft: 13,
  },
  operatorName: {
    marginTop: 5,
    color: colors.text,
    fontSize: 19,
    fontWeight: '700',
  },
  memberSince: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 10,
  },
  profileDivider: {
    height: 1,
    marginVertical: 17,
    backgroundColor: colors.border,
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stat: {
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 34,
    marginHorizontal: 10,
    backgroundColor: colors.border,
  },
  statValue: {
    marginTop: 8,
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
  },
  statSuffix: {
    marginTop: 2,
    color: colors.muted,
    fontSize: 10,
  },
  progressGrid: {
    gap: 14,
  },
  progressGridWide: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  growthColumn: {
    flex: 1,
  },
  progressPanel: {
    minHeight: 126,
    justifyContent: 'center',
  },
  progressHeading: {
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressTitle: {
    marginTop: 5,
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  xpValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '800',
  },
  xpUnit: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '600',
  },
  progressCaption: {
    marginTop: 9,
    color: colors.muted,
    fontSize: 10,
  },
  focusPanel: {
    minHeight: 126,
    flexDirection: 'row',
    alignItems: 'center',
  },
  focusCopy: {
    flex: 1,
    marginLeft: 12,
  },
  focusTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  focusDetail: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 11,
  },
  focusArrow: {
    color: colors.blue,
    fontSize: 16,
  },
  achievementList: {
    gap: 10,
  },
  achievementListWide: {
    flexDirection: 'row',
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  achievementCardWide: {
    flex: 1,
  },
  achievementCopy: {
    flex: 1,
    marginLeft: 11,
  },
  achievementTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '700',
  },
  achievementDetail: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 10,
  },
  earned: {
    fontSize: 8,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
});
