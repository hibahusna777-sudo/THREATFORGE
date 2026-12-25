import { Tabs } from 'expo-router';
import { useWindowDimensions } from 'react-native';

import { NavIcon } from '@/components/ForgeUI';
import { colors } from '@/constants/Theme';

export default function TabLayout() {
  const { width } = useWindowDimensions();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.text,
        tabBarInactiveTintColor: '#758198',
        tabBarStyle: {
          display: width >= 820 ? 'none' : 'flex',
          height: 68,
          paddingTop: 7,
          paddingBottom: 8,
          borderTopColor: colors.border,
          backgroundColor: colors.background,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => (
            <NavIcon
              name={{ ios: 'square.grid.2x2.fill', android: 'dashboard', web: 'dashboard' }}
              color={color}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="missions"
        options={{
          title: 'Missions',
          tabBarIcon: ({ color }) => (
            <NavIcon name={{ ios: 'scope', android: 'track_changes', web: 'track_changes' }} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="academy"
        options={{
          title: 'Academy',
          tabBarIcon: ({ color }) => (
            <NavIcon name={{ ios: 'graduationcap.fill', android: 'school', web: 'school' }} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => (
            <NavIcon name={{ ios: 'person.crop.circle.fill', android: 'account_circle', web: 'account_circle' }} color={color} />
          ),
        }}
      />
      <Tabs.Screen name="teams" options={{ href: null }} />
      <Tabs.Screen name="store" options={{ href: null }} />
    </Tabs>
  );
}
