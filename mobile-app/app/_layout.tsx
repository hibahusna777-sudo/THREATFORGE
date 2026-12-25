import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useAudioPlayer } from 'expo-audio';
import 'react-native-reanimated';
import { useEffect } from 'react';

import { colors } from '@/constants/Theme';
import { ProgressionProvider } from '@/features/progression/ProgressionContext';

export {
  ErrorBoundary,
} from 'expo-router';

export default function RootLayout() {
  const ambientPlayer = useAudioPlayer(
    require('../assets/sounds/soft-ambient.wav'),
  );

  useEffect(() => {
    // Audio player settings are intentionally set on the player instance.
    // eslint-disable-next-line react-hooks/immutability
    ambientPlayer.loop = true;
    ambientPlayer.volume = 0.12;
    ambientPlayer.play();

    return () => {
      ambientPlayer.remove();
    };
  }, [ambientPlayer]);

  return (
    <ProgressionProvider>
      <ThemeProvider value={DarkTheme}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="mission" />
          <Stack.Screen name="coop" />
          <Stack.Screen name="mission-brief" />
          <Stack.Screen name="mission-map" />
          <Stack.Screen name="achievements" />
        </Stack>
      </ThemeProvider>
    </ProgressionProvider>
  );
}
