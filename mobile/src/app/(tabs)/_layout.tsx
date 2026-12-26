import { Tabs } from 'expo-router/js-tabs';

import { TabBar } from '@/components/TabBar';
import { Colors } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: Colors.bg },
      }}>
      <Tabs.Screen name="index" options={{ title: 'Remote' }} />
      <Tabs.Screen name="trackpad" options={{ title: 'Trackpad' }} />
      <Tabs.Screen name="keyboard" options={{ title: 'Keyboard' }} />
      <Tabs.Screen name="settings" options={{ title: 'Settings' }} />
    </Tabs>
  );
}
