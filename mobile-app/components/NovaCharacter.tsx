import { useEffect, useState } from 'react';
import { Animated, Image, Platform, StyleSheet, View, type ViewStyle } from 'react-native';

export function NovaCharacter({
  size = 72,
  talking = false,
  style,
}: {
  size?: number;
  talking?: boolean;
  style?: ViewStyle;
}) {
  const [bob] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const motion = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: 1,
          duration: 900,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration: 900,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
    );
    motion.start();
    return () => motion.stop();
  }, [bob]);

  const translateY = bob.interpolate({
    inputRange: [0, 1],
    outputRange: [talking ? -4 : -2, talking ? 5 : 2],
  });

  return (
    <Animated.View
      style={[
        styles.character,
        { width: size, height: size, transform: [{ translateY }] },
        style,
      ]}>
      <Image
        source={require('@/assets/images/nova.png')}
        resizeMode="contain"
        style={[styles.artwork, { width: size, height: size }]}
      />
      {talking ? (
        <>
          <View style={[styles.eye, styles.eyeLeft, { top: size * 0.36 }]} />
          <View style={[styles.eye, styles.eyeRight, { top: size * 0.36 }]} />
          <View style={[styles.mouth, { top: size * 0.52 }]} />
        </>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  character: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  artwork: {
    borderRadius: 999,
  },
  eye: {
    position: 'absolute',
    width: 5,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#75E4FF',
  },
  eyeLeft: {
    left: '38%',
  },
  eyeRight: {
    right: '38%',
  },
  mouth: {
    position: 'absolute',
    left: '43%',
    width: '14%',
    height: 4,
    borderRadius: 4,
    backgroundColor: '#B7A0FF',
  },
});
