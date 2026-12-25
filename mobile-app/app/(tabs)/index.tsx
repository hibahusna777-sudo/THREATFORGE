import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';

import { Badge, Label, Panel, ProgressBar, Screen } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';

export default function HomeScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 820;
  const progression = useProgression();
  const level = Math.floor(progression.xp / 500) + 1;
  const levelProgress = ((progression.xp % 500) / 500) * 100;

  return (
    <Screen
      hidePageHeading
      eyebrow="THREATFORGE 2030"
      title="Command Center"
      description="A complete mobile cybersecurity training game.">
      <View style={styles.page}>
        <Animated.View entering={FadeInDown.duration(420)}>
          <View style={[styles.hero, isWide && styles.heroWide]}>
            <View style={styles.heroGrid} pointerEvents="none">
              {Array.from({ length: 16 }).map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.gridLine,
                    index % 4 === 0 ? styles.gridLineStrong : null,
                    { left: `${(index % 4) * 34}%`, height: index % 2 === 0 ? '92%' : '72%' },
                  ]}
                />
              ))}
            </View>

            <View style={[styles.heroNova, isWide && styles.heroNovaWide]}>
              <View style={styles.novaAura} />
              <View style={styles.heroSignalRing}>
                <View style={styles.heroSignalCore} />
                <View style={styles.heroSignalDot} />
              </View>
              <Text style={styles.signalLabel}>THREAT SIGNAL</Text>
            </View>

            <View style={[styles.heroCopy, isWide && styles.heroCopyWide]}>
              <Badge color={colors.blue}>OPERATOR READY</Badge>
              <Text style={[styles.heroTitle, isWide && styles.heroTitleWide]}>THREATFORGE</Text>
              <Text style={styles.heroYear}>2030</Text>
              <Text style={styles.heroDescription}>
                Investigate fictional incidents, defend systems, and learn with Nova.
              </Text>

              <View style={styles.heroActions}>
                <Link href="/(tabs)/missions" asChild>
                  <Pressable style={({ pressed }) => [styles.primaryAction, pressed && styles.pressed]}>
                    <Text style={styles.primaryText}>Explore Missions</Text>
                    <Text style={styles.primaryArrow}>›</Text>
                  </Pressable>
                </Link>
                <Link href="/(tabs)/academy" asChild>
                  <Pressable style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}>
                    <Text style={styles.secondaryText}>Training Console</Text>
                  </Pressable>
                </Link>
              </View>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInUp.duration(420).delay(100)}>
          <View style={[styles.playerStrip, isWide && styles.playerStripWide]}>
            <View style={styles.levelBlock}>
              <Text style={styles.levelLabel}>LEVEL {level}</Text>
              <Text style={styles.levelTitle}>Security Analyst</Text>
            </View>
            <View style={styles.xpBlock}>
              <Text style={styles.xpText}>{progression.xp} XP</Text>
              <ProgressBar progress={levelProgress} color={colors.blue} />
              <Text style={styles.creditText}>{progression.credits} Credits</Text>
            </View>
          </View>
        </Animated.View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Mission Center</Text>
          <Text style={styles.sectionDetail}>ACTIVE TRAINING</Text>
        </View>

        <View style={[styles.featureGrid, isWide && styles.featureGridWide]}>
          <MissionCard
            route="/mission-brief?mission=A01"
            code="A01"
            title="Subdomain Exposure"
            detail="Fixed-command evidence review"
            xp="250 XP"
            color={colors.blue}
            wide={isWide}
          />
          <MissionCard
            route="/mission-brief?mission=Q01"
            code="Q01"
            title="The Quiet Login"
            detail="Investigate a fictional sign-in"
            xp="90 XP"
            color={colors.purple}
            wide={isWide}
          />
        </View>

        <View style={styles.sectionHeading}>
          <Text style={styles.sectionTitle}>Nova Mentor</Text>
          <Text style={styles.sectionDetail}>ONLINE</Text>
        </View>

        <Panel style={styles.novaPanel}>
          <View style={styles.novaMark}><Text style={styles.novaMarkText}>N</Text></View>
          <View style={styles.novaCopy}>
            <Label color={colors.blue}>NOVA</Label>
            <Text style={styles.novaTitle}>Your field mentor</Text>
            <Text style={styles.novaMessage}>
              Start with scope. Separate what is proven from what is only suspected.
            </Text>
          </View>
          <Link href="/(tabs)/academy" asChild>
            <Pressable style={styles.novaButton}>
              <Text style={styles.novaButtonText}>Talk</Text>
            </Pressable>
          </Link>
        </Panel>

        <View style={styles.quickLinks}>
          <QuickLink route="/mission-map" label="Mission Map" icon="⌖" color={colors.blue} />
          <QuickLink route="/achievements" label="Achievements" icon="★" color={colors.gold} />
          <QuickLink route="/(tabs)/store" label="Store" icon="◈" color={colors.purple} />
          <QuickLink route="/(tabs)/teams" label="Teams" icon="◇" color={colors.green} />
        </View>
      </View>
    </Screen>
  );
}

function MissionCard({
  route,
  code,
  title,
  detail,
  xp,
  color,
  wide,
}: {
  route: '/mission-brief?mission=A01' | '/mission-brief?mission=Q01';
  code: string;
  title: string;
  detail: string;
  xp: string;
  color: string;
  wide: boolean;
}) {
  return (
    <Link href={route} asChild>
      <Pressable style={({ pressed }) => [
        styles.missionCard,
        { borderColor: `${color}66` },
        wide && styles.missionCardWide,
        pressed && styles.pressed,
      ]}>
        <View style={[styles.missionAccent, { backgroundColor: color }]} />
        <View style={styles.missionTop}>
          <Badge color={color}>{code}</Badge>
          <Text style={[styles.missionXp, { color }]}>{xp}</Text>
        </View>
        <Text style={styles.missionTitle}>{title}</Text>
        <Text style={styles.missionDetail}>{detail}</Text>
        <View style={styles.missionFooter}>
          <Text style={[styles.playText, { color }]}>PLAY MISSION</Text>
          <Text style={[styles.playArrow, { color }]}>›</Text>
        </View>
      </Pressable>
    </Link>
  );
}

function QuickLink({
  route,
  label,
  icon,
  color,
}: {
  route: '/mission-map' | '/achievements' | '/(tabs)/store' | '/(tabs)/teams';
  label: string;
  icon: string;
  color: string;
}) {
  return (
    <Link href={route} asChild>
      <Pressable style={({ pressed }) => [styles.quickLink, pressed && styles.pressed]}>
        <Text style={[styles.quickIcon, { color }]}>{icon}</Text>
        <Text style={styles.quickLabel}>{label}</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  page: { width: '100%' },
  hero: {
    minHeight: 410,
    marginTop: 6,
    borderRadius: 22,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#315D94',
    backgroundColor: '#091A38',
  },
  heroWide: {
    minHeight: 330,
    flexDirection: 'row-reverse',
    alignItems: 'center',
  },
  heroGrid: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.24,
  },
  gridLine: {
    position: 'absolute',
    top: 18,
    width: 1,
    backgroundColor: '#4B8ED6',
  },
  gridLineStrong: { opacity: 0.8 },
  heroNova: {
    height: 230,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  heroNovaWide: {
    width: '42%',
    height: 330,
    justifyContent: 'center',
  },
  novaAura: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 85,
    borderWidth: 1,
    borderColor: '#68D8FF',
    backgroundColor: '#14649B',
    opacity: 0.16,
  },
  heroSignalRing: {
    width: 138,
    height: 138,
    borderRadius: 69,
    borderWidth: 1,
    borderColor: '#4CCFFF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(12, 72, 126, 0.22)',
    shadowColor: '#35CAFF',
    shadowOpacity: 0.75,
    shadowRadius: 18,
    elevation: 8,
  },
  heroSignalCore: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#35BFFF',
    opacity: 0.86,
    shadowColor: '#63E6FF',
    shadowOpacity: 0.95,
    shadowRadius: 16,
    elevation: 12,
  },
  heroSignalDot: {
    position: 'absolute',
    top: 24,
    right: 24,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFFFFF',
  },
  signalLabel: { marginTop: 10, color: colors.blue, fontSize: 8, fontWeight: '900', letterSpacing: 1.2 },
  heroCopy: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  heroCopyWide: {
    alignItems: 'flex-start',
    paddingLeft: 44,
  },
  heroTitle: {
    marginTop: 13,
    color: colors.text,
    fontSize: 38,
    lineHeight: 42,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  heroTitleWide: { fontSize: 56, lineHeight: 60 },
  heroYear: {
    color: colors.blue,
    fontSize: 22,
    marginTop: -2,
    fontWeight: '900',
  },
  heroDescription: {
    maxWidth: 470,
    marginTop: 10,
    color: '#CBD8EA',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
  },
  heroActions: {
    width: '100%',
    marginTop: 18,
    gap: 8,
  },
  primaryAction: {
    height: 48,
    paddingHorizontal: 16,
    borderRadius: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#1767B8',
  },
  primaryText: { color: colors.text, fontSize: 13, fontWeight: '900' },
  primaryArrow: { color: colors.text, fontSize: 24 },
  secondaryAction: {
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#3E6698',
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryText: { color: '#D5E4F4', fontSize: 11, fontWeight: '800' },
  playerStrip: {
    marginTop: 12,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: '#0B2448',
  },
  playerStripWide: { flexDirection: 'row', alignItems: 'center', gap: 24 },
  levelBlock: { flex: 1 },
  levelLabel: { color: colors.gold, fontSize: 10, fontWeight: '900', letterSpacing: 0.8 },
  levelTitle: { marginTop: 4, color: colors.text, fontSize: 15, fontWeight: '800' },
  xpBlock: { marginTop: 10, flex: 1 },
  xpText: { color: colors.text, fontSize: 11, fontWeight: '900', textAlign: 'right' },
  creditText: { marginTop: 7, color: colors.gold, fontSize: 10, fontWeight: '800', textAlign: 'right' },
  sectionHeading: {
    marginTop: 22,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { color: colors.text, fontSize: 18, fontWeight: '900' },
  sectionDetail: { color: colors.blue, fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  featureGrid: { gap: 10 },
  featureGridWide: { flexDirection: 'row' },
  missionCard: {
    minHeight: 152,
    padding: 16,
    overflow: 'hidden',
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: '#0B2448',
  },
  missionCardWide: { flex: 1 },
  missionAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3 },
  missionTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  missionXp: { fontSize: 10, fontWeight: '900' },
  missionTitle: { marginTop: 18, color: colors.text, fontSize: 18, fontWeight: '900' },
  missionDetail: { marginTop: 5, color: colors.muted, fontSize: 11 },
  missionFooter: {
    marginTop: 16,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#27466E',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  playText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.7 },
  playArrow: { fontSize: 18, lineHeight: 16 },
  novaPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  novaCopy: { flex: 1, marginLeft: 10 },
  novaMark: {
    width: 52,
    height: 52,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A3159',
  },
  novaMarkText: { color: colors.blue, fontSize: 24, fontWeight: '900' },
  novaTitle: { marginTop: 3, color: colors.text, fontSize: 14, fontWeight: '800' },
  novaMessage: { marginTop: 4, color: colors.muted, fontSize: 10, lineHeight: 15 },
  novaButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1767B8',
  },
  novaButtonText: { color: colors.text, fontSize: 10, fontWeight: '900' },
  quickLinks: { marginTop: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickLink: {
    minWidth: '47%',
    flexGrow: 1,
    minHeight: 52,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0A2143',
  },
  quickIcon: { width: 25, fontSize: 18, fontWeight: '900', textAlign: 'center' },
  quickLabel: { marginLeft: 8, color: colors.text, fontSize: 10, fontWeight: '800' },
  pressed: { opacity: 0.72, transform: [{ scale: 0.985 }] },
});
