import { Link } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Label, Panel } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';

const nodes = [
  { id: 'A01', name: 'Subdomain Exposure', mission: 'A01', x: 0.14, y: 82 },
  { id: 'Q01', name: 'The Quiet Login', mission: 'Q01', x: 0.71, y: 184 },
  { id: 'L01', name: 'Hidden Signal', mission: null, x: 0.21, y: 286 },
  { id: 'F01', name: 'Cold Trace', mission: null, x: 0.74, y: 390 },
];

export default function MissionMapScreen() {
  const progression = useProgression();
  const { width } = useWindowDimensions();
  const nodeX = (fraction: number) => Math.round(Math.min(width, 620) * fraction);

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Link href="/(tabs)/missions" asChild>
            <Pressable style={styles.back}><Text style={styles.backText}>‹</Text></Pressable>
          </Link>
          <Text style={styles.headerTitle}>MISSION MAP</Text>
          <Text style={styles.filter}>▽</Text>
        </View>
        <Panel style={styles.mapPanel}>
          <View style={styles.mapGrid} />
          <View style={[styles.route, styles.routeOne]} />
          <View style={[styles.route, styles.routeTwo]} />
          <View style={[styles.route, styles.routeThree]} />
          {nodes.map((node) => {
            const completed = progression.completedMissions.includes(node.id);
            const playable = Boolean(node.mission);
            const Node = (
              <View style={[
                styles.node,
                completed && styles.nodeComplete,
                !playable && styles.nodeLocked,
              ]}>
                <Text style={styles.nodeSymbol}>{completed ? '★' : playable ? '◉' : '⌑'}</Text>
              </View>
            );
            return playable ? (
              <Link key={node.id} href={{ pathname: '/mission-brief', params: { mission: node.mission! } }} asChild>
                <Pressable
                  accessibilityRole="button"
                  style={StyleSheet.flatten([styles.nodeTouch, { top: node.y, left: nodeX(node.x) }])}>
                  {Node}
                </Pressable>
              </Link>
            ) : <View key={node.id} style={[styles.lockedNodePosition, { top: node.y, left: nodeX(node.x) }]}>{Node}</View>;
          })}
          <View style={styles.mapHint}>
            <Text style={styles.mapHintTitle}>TRAINING NETWORK</Text>
            <Text style={styles.mapHintText}>Tap an active node to open its mission brief.</Text>
          </View>
        </Panel>
        <Label color={colors.blue}>AVAILABLE OPERATIONS</Label>
        {nodes.slice(0, 2).map((node) => (
          <Link key={node.id} href={{ pathname: '/mission-brief', params: { mission: node.mission! } }} asChild>
            <Pressable>
              <Panel style={styles.operation}>
                <View style={styles.operationCopy}>
                  <Text style={styles.operationCode}>{node.id}</Text>
                  <Text style={styles.operationName}>{node.name}</Text>
                </View>
                <Text style={styles.operationArrow}>›</Text>
              </Panel>
            </Pressable>
          </Link>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#071A3A' },
  content: { width: '100%', maxWidth: 620, alignSelf: 'center', padding: 16, paddingTop: 8, gap: 12 },
  header: { height: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  back: { width: 40 },
  backText: { color: colors.blue, fontSize: 34 },
  headerTitle: { color: colors.text, fontSize: 14, fontWeight: '900' },
  filter: { color: colors.blue, fontSize: 21 },
  mapPanel: {
    height: 490,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#081D3C',
  },
  mapGrid: {
    ...StyleSheet.absoluteFill,
    opacity: 0.35,
    backgroundColor: '#0C2851',
    borderWidth: 1,
    borderColor: '#155A8A',
  },
  route: { position: 'absolute', height: 2, backgroundColor: colors.blue, opacity: 0.55, transformOrigin: 'left center' },
  routeOne: { left: '18%', top: 126, width: '62%', transform: [{ rotate: '18deg' }] },
  routeTwo: { left: '30%', top: 230, width: '57%', transform: [{ rotate: '-18deg' }] },
  routeThree: { left: '25%', top: 333, width: '58%', transform: [{ rotate: '18deg' }] },
  nodeTouch: { position: 'absolute', width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  lockedNodePosition: { position: 'absolute', width: 56, height: 56, alignItems: 'center', justifyContent: 'center' },
  node: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: colors.blue,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A2851',
  },
  nodeComplete: { borderColor: colors.gold, backgroundColor: '#483611' },
  nodeLocked: { borderColor: '#71809A', backgroundColor: '#1C2A42' },
  nodeSymbol: { color: colors.text, fontSize: 19, fontWeight: '900' },
  mapHint: { position: 'absolute', top: 14, left: 14, right: 14 },
  mapHintTitle: { color: colors.blue, fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  mapHintText: { marginTop: 4, color: '#B8C8DB', fontSize: 10 },
  operation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  operationCopy: { flex: 1 },
  operationCode: { color: colors.blue, fontSize: 9, fontWeight: '900' },
  operationName: { marginTop: 4, color: colors.text, fontSize: 12, fontWeight: '800' },
  operationArrow: { color: colors.blue, fontSize: 24 },
});
