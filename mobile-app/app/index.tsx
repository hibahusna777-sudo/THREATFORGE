import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { colors } from '@/constants/Theme';
import { useProgression } from '@/features/progression/ProgressionContext';

export default function LaunchScreen() {
  const { width, height } = useWindowDimensions();
  const { ready: progressionReady } = useProgression();
  const [animationComplete, setAnimationComplete] = useState(false);
  const progress = useSharedValue(0);
  const orbX = useSharedValue(0);
  const orbY = useSharedValue(0);
  const orbScale = useSharedValue(0.72);
  const orbOpacity = useSharedValue(0.9);
  const progressStyle = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));
  const orbStyle = useAnimatedStyle(() => ({
    opacity: orbOpacity.value,
    transform: [
      { translateX: orbX.value },
      { translateY: orbY.value },
      { scale: orbScale.value },
    ],
  }));

  useEffect(() => {
    // Reanimated shared values are initialized imperatively when the splash mounts.
    progress.value = withTiming(1, { duration: 1300, easing: Easing.out(Easing.cubic) });
    // eslint-disable-next-line react-hooks/immutability
    orbX.value = withRepeat(withTiming(width * 0.14, { duration: 1250, easing: Easing.inOut(Easing.cubic) }), -1, true);
    // eslint-disable-next-line react-hooks/immutability
    orbY.value = withRepeat(withSequence(
      withTiming(-height * 0.035, { duration: 620, easing: Easing.inOut(Easing.quad) }),
      withTiming(0, { duration: 630, easing: Easing.inOut(Easing.quad) }),
    ), -1, false);
    // eslint-disable-next-line react-hooks/immutability
    orbScale.value = withRepeat(withSequence(
      withTiming(1, { duration: 620 }),
      withTiming(0.72, { duration: 630 }),
    ), -1, false);
    const timer = setTimeout(() => setAnimationComplete(true), 1450);
    return () => clearTimeout(timer);
  }, [height, orbOpacity, orbScale, orbX, orbY, progress, width]);

  useEffect(() => {
    if (animationComplete && progressionReady) router.replace('/(tabs)');
  }, [animationComplete, progressionReady]);

  return (
    <View style={styles.screen}>
      <View style={styles.grid} pointerEvents="none" />
      <View style={styles.logo}>
        <Text style={styles.logoMark}>TF</Text>
      </View>
      <Text style={styles.brand}>THREATFORGE</Text>
      <Text style={styles.year}>2030</Text>
      <View style={styles.signalStage}>
        <View style={styles.signalHalo} />
        <View style={styles.signalOrbit} />
        <Animated.View style={[styles.thrownOrb, orbStyle]}>
          <View style={styles.orbRing} />
          <View style={styles.orbCore} />
          <View style={styles.orbHighlight} />
        </Animated.View>
      </View>
      <Text style={styles.loading}>INITIALIZING COMMAND CENTER</Text>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, progressStyle]} />
      </View>
      <Text style={styles.caption}>SOLVE THE SIGNAL. PROTECT WHAT MATTERS.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    minHeight: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: '#06132B',
    padding: 22,
  },
  grid: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
    borderColor: '#163B69',
    opacity: 0.55,
  },
  logo: {
    width: 58,
    height: 58,
    borderWidth: 2,
    borderColor: colors.blue,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0A2C54',
  },
  logoMark: { color: colors.blue, fontSize: 22, fontWeight: '900' },
  brand: { marginTop: 16, color: colors.text, fontSize: 27, fontWeight: '900', letterSpacing: 1.5 },
  year: { color: colors.blue, fontSize: 22, fontWeight: '900' },
  signalStage: { width: 250, height: 220, marginTop: 16, alignItems: 'center', justifyContent: 'center' },
  signalHalo: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: '#23699B',
    backgroundColor: 'rgba(25, 99, 164, 0.10)',
  },
  signalOrbit: {
    position: 'absolute',
    width: 126,
    height: 126,
    borderRadius: 63,
    borderWidth: 1,
    borderColor: '#3AA9E2',
    opacity: 0.75,
  },
  thrownOrb: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    width: 34,
    height: 34,
    marginLeft: -17,
    marginTop: -17,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#34D7FF',
    shadowOpacity: 0.95,
    shadowRadius: 19,
    elevation: 18,
  },
  orbRing: {
    position: 'absolute',
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: '#9AF3FF',
    backgroundColor: 'rgba(24, 152, 255, 0.36)',
  },
  orbCore: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#B9FAFF',
    shadowColor: '#45DEFF',
    shadowOpacity: 1,
    shadowRadius: 9,
    elevation: 10,
  },
  orbHighlight: {
    position: 'absolute',
    top: 8,
    left: 9,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
  },
  loading: { marginTop: 12, color: '#B9D7EF', fontSize: 9, fontWeight: '800', letterSpacing: 1 },
  progressTrack: {
    width: '76%',
    maxWidth: 300,
    height: 7,
    marginTop: 12,
    overflow: 'hidden',
    borderRadius: 6,
    backgroundColor: '#183B64',
  },
  progressFill: { height: '100%', borderRadius: 6, backgroundColor: colors.blue },
  caption: { marginTop: 20, color: '#7189A9', fontSize: 8, fontWeight: '800', letterSpacing: 1 },
});
