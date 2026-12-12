import { Link, usePathname } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps, ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type ColorValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors } from '@/constants/Theme';

export function Screen({
  eyebrow,
  title,
  description,
  hidePageHeading = false,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  hidePageHeading?: boolean;
  children: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const pathname = usePathname();
  const isWide = width >= 820;

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.atmosphere}>
        <View style={styles.atmosphereGlow} />
        <View style={styles.atmosphereOrbitOuter} />
        <View style={styles.atmosphereOrbitInner} />
      </View>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingHorizontal: isWide ? 36 : 12, paddingTop: isWide ? 22 : 10 },
        ]}
        showsVerticalScrollIndicator={false}>
        <View style={[styles.content, { maxWidth: width >= 1360 ? 1320 : width >= 1200 ? 1200 : 1020 }]}>
          <View style={styles.topbar}>
            <View style={styles.brandLockup}>
              <View style={styles.brandMark}>
                <Text style={styles.brandMarkText}>T</Text>
              </View>
              <View>
                <Text style={styles.brandName}>THREATFORGE</Text>
                <Text style={styles.brandCaption}>2030  ·  THE CYBER QUEST</Text>
              </View>
            </View>
            {isWide ? (
              <View style={styles.navigation}>
                <NavLink href="/" label="Home" active={pathname === '/'} />
                <NavLink href="/(tabs)/missions" label="Missions" active={pathname.includes('missions')} />
                <NavLink href="/(tabs)/teams" label="Teams" active={pathname.includes('teams')} />
                <NavLink href="/(tabs)/profile" label="Profile" active={pathname.includes('profile')} />
                {width >= 1180 ? (
                  <View style={styles.desktopSimulationBadge}>
                    <View style={styles.liveDot} />
                    <Text style={styles.demoBadgeText}>STORY MODE</Text>
                  </View>
                ) : null}
              </View>
            ) : (
              <View style={styles.demoBadge}>
                <View style={styles.liveDot} />
                <Text style={styles.demoBadgeText}>GAME MODE</Text>
              </View>
            )}
          </View>

          {!hidePageHeading ? (
            <View style={styles.pageHeading}>
              <Text style={styles.eyebrow}>{eyebrow}</Text>
              <Text style={[styles.pageTitle, isWide && styles.pageTitleWide]}>{title}</Text>
              <Text style={styles.pageDescription}>{description}</Text>
            </View>
          ) : null}

          {children}

          <Text style={styles.footer}>
            SOLVE THE SIGNAL. PROTECT WHAT MATTERS.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

function NavLink({
  href,
  label,
  active,
}: {
  href: '/' | '/(tabs)/missions' | '/(tabs)/teams' | '/(tabs)/profile';
  label: string;
  active: boolean;
}) {
  return (
    <Link href={href} asChild>
      <Text style={StyleSheet.flatten([styles.navLink, active && styles.navLinkActive])}>{label}</Text>
    </Link>
  );
}

export function Panel({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.panel, style]}>{children}</View>;
}

export function SectionHeading({
  title,
  detail,
}: {
  title: string;
  detail?: string;
}) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {detail ? <Text style={styles.sectionDetail}>{detail}</Text> : null}
    </View>
  );
}

export function Label({
  children,
  color = colors.muted,
}: {
  children: ReactNode;
  color?: string;
}) {
  return <Text style={[styles.label, { color }]}>{children}</Text>;
}

export function Badge({
  children,
  color = colors.blue,
}: {
  children: ReactNode;
  color?: string;
}) {
  return (
    <View style={[styles.badge, { borderColor: `${color}55`, backgroundColor: `${color}14` }]}>
      <Text style={[styles.badgeText, { color }]}>{children}</Text>
    </View>
  );
}

export function TeamMark({
  label,
  color,
  size = 42,
}: {
  label: string;
  color: string;
  size?: number;
}) {
  return (
    <View
      style={[
        styles.teamMark,
        { width: size, height: size, borderColor: `${color}55`, backgroundColor: `${color}18` },
      ]}>
      <Text style={[styles.teamMarkText, { color, fontSize: size * 0.29 }]}>{label}</Text>
    </View>
  );
}

export function ProgressBar({
  progress,
  color = colors.blue,
}: {
  progress: number;
  color?: string;
}) {
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: color }]} />
    </View>
  );
}

export function NavIcon({
  name,
  color,
}: {
  name: NonNullable<ComponentProps<typeof SymbolView>['name']>;
  color: ColorValue;
}) {
  return (
    <SymbolView
      name={name}
      tintColor={color}
      size={20}
      style={styles.navIcon}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    position: 'relative',
    backgroundColor: colors.background,
  },
  atmosphere: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  atmosphereGlow: {
    position: 'absolute',
    top: -250,
    right: -210,
    width: 590,
    height: 590,
    borderRadius: 295,
    backgroundColor: colors.brandBlue,
    opacity: 0.075,
  },
  atmosphereOrbitOuter: {
    position: 'absolute',
    top: -290,
    right: -245,
    width: 650,
    height: 650,
    borderRadius: 325,
    borderWidth: 1,
    borderColor: '#78D9FF',
    opacity: 0.09,
  },
  atmosphereOrbitInner: {
    position: 'absolute',
    top: -235,
    right: -190,
    width: 540,
    height: 540,
    borderRadius: 270,
    borderWidth: 1,
    borderColor: colors.brandBlue,
    opacity: 0.12,
  },
  scrollContent: {
    flexGrow: 1,
    paddingTop: 22,
    paddingBottom: 42,
  },
  content: {
    width: '100%',
    alignSelf: 'center',
  },
  topbar: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#24466F',
    paddingBottom: 15,
  },
  brandLockup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  brandMark: {
    width: 42,
    height: 42,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#78A4FF',
    backgroundColor: colors.brandBlue,
  },
  brandMarkText: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  brandName: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 2,
  },
  brandCaption: {
    marginTop: 4,
    color: colors.muted,
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 1,
  },
  navigation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 22,
  },
  desktopSimulationBadge: {
    marginLeft: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#315581',
    borderRadius: 9,
    backgroundColor: '#0D2B50',
  },
  navLink: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    paddingVertical: 8,
  },
  navLinkActive: {
    color: colors.text,
    borderBottomWidth: 2,
    borderBottomColor: colors.gold,
  },
  demoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  liveDot: {
    width: 6,
    height: 6,
    marginRight: 7,
    borderRadius: 4,
    backgroundColor: colors.green,
  },
  demoBadgeText: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  pageHeading: {
    marginTop: 38,
    marginBottom: 30,
  },
  eyebrow: {
    marginBottom: 8,
    color: '#83C8E4',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.6,
  },
  pageTitle: {
    color: colors.text,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
    letterSpacing: -1.2,
  },
  pageTitleWide: {
    fontSize: 40,
    lineHeight: 47,
  },
  pageDescription: {
    maxWidth: 640,
    marginTop: 8,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
  },
  panel: {
    padding: 18,
    borderWidth: 1,
    borderColor: '#315581',
    borderRadius: 22,
    backgroundColor: colors.surface,
    shadowColor: colors.brandBlue,
    shadowOpacity: 0.1,
    shadowRadius: 18,
    elevation: 2,
  },
  sectionHeading: {
    marginTop: 34,
    marginBottom: 14,
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  sectionDetail: {
    color: colors.muted,
    fontSize: 11,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderWidth: 1,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  teamMark: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
  },
  teamMarkText: {
    fontWeight: '900',
    letterSpacing: -0.4,
  },
  progressTrack: {
    height: 6,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: colors.border,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  navIcon: {
    width: 22,
    height: 22,
  },
  footer: {
    marginTop: 42,
    color: '#66738A',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.3,
    textAlign: 'center',
  },
});
