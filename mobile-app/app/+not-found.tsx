import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';

export default function NotFoundScreen() {
  return (
    <Screen
      eyebrow="THREATFORGE"
      title="Page not found"
      description="That destination is not part of this training lab.">
      <Link href="/" asChild>
        <Pressable style={styles.link} accessibilityRole="button">
          <Text style={styles.linkText}>Return to dashboard</Text>
        </Pressable>
      </Link>
    </Screen>
  );
}

const styles = StyleSheet.create({
  link: {
    alignSelf: 'flex-start',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 9,
    backgroundColor: colors.blue,
  },
  linkText: {
    color: colors.background,
    fontSize: 12,
    fontWeight: '700',
  },
});
