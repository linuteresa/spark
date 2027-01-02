import { Tabs } from 'expo-router';
import type { ColorValue } from 'react-native';

import CheckInIcon from '@/assets/images/nav/f-check-in.svg';
import RechargeIcon from '@/assets/images/nav/f-recharge.svg';
import HomeIcon from '@/assets/images/nav/f-home.svg';
import SocialHubIcon from '@/assets/images/nav/f-social-hub.svg';
import ProfileIcon from '@/assets/images/nav/f-profile.svg';

const ICONS = {
  'check-in': CheckInIcon,
  recharge: RechargeIcon,
  index: HomeIcon,
  'social-hub': SocialHubIcon,
  profile: ProfileIcon,
};

function TabIcon({ route, color }: {
  route: keyof typeof ICONS;
  color: ColorValue;
}) {
  const Icon = ICONS[route];

  return <Icon width={24} height={24} color={color} />;
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#0068D9',
        tabBarInactiveTintColor: '#000000',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          position: 'absolute',
          paddingTop: 8,
          paddingHorizontal: 16,
          bottom: 20,
          left: 16,
          right: 16,
          borderRadius: 40,
          height: 72,
          borderTopWidth: 0,
          boxShadow: '0px 6px 20px rgba(0, 0, 0, 0.25)',
        },

        tabBarLabelStyle: {
          marginTop: 4,
          fontSize: 10,
          fontFamily: 'PlusJakartaSans_500Medium',
        },
      }}>
      <Tabs.Screen
        name="check-in"
        options={{ title: 'Check-in', tabBarIcon: ({ color }) => <TabIcon route="check-in" color={color} /> }}
      />
      <Tabs.Screen
        name="recharge"
        options={{ title: 'Recharge', tabBarIcon: ({ color }) => <TabIcon route="recharge" color={color} /> }}
      />
      <Tabs.Screen
        name="index"
        options={{ title: 'Home', tabBarIcon: ({ color }) => <TabIcon route="index" color={color} /> }}
      />
      <Tabs.Screen
        name="social-hub"
        options={{ title: 'Social Hub', tabBarIcon: ({ color }) => <TabIcon route="social-hub" color={color} /> }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarIcon: ({ color }) => <TabIcon route="profile" color={color} /> }}
      />
    </Tabs>
  );
}