import { Tabs } from 'expo-router';
import { STR } from '../../src/content/strings';
import { TabIcon } from '../../src/ui/icons';
import { C, F } from '../../src/ui/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        // Mount every tab up front: a tab first rendered on demand can starve behind the
        // Glasshouse's ten-a-second updates on a big save and never appear. Hidden tabs
        // are frozen, so they cost nothing while you're elsewhere.
        lazy: false,
        freezeOnBlur: true,
        sceneStyle: { backgroundColor: C.dusk },
        tabBarStyle: { backgroundColor: C.dusk, borderTopColor: C.line, minHeight: 60 },
        tabBarActiveTintColor: C.paper,
        tabBarInactiveTintColor: C.paperFaint,
        tabBarLabelStyle: { fontFamily: F.sansMedium, fontSize: 11, letterSpacing: 0 },
        tabBarItemStyle: { minHeight: 48, paddingHorizontal: 0 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: STR.tabs.glasshouse, tabBarIcon: ({ color }) => <TabIcon name="glasshouse" color={color as string} /> }}
      />
      <Tabs.Screen
        name="windowsill"
        options={{ title: STR.tabs.windowsill, tabBarIcon: ({ color }) => <TabIcon name="windowsill" color={color as string} /> }}
      />
      <Tabs.Screen
        name="post"
        options={{ title: STR.tabs.post, tabBarIcon: ({ color }) => <TabIcon name="post" color={color as string} /> }}
      />
      <Tabs.Screen
        name="league"
        options={{ title: STR.tabs.league, tabBarIcon: ({ color }) => <TabIcon name="league" color={color as string} /> }}
      />
      <Tabs.Screen
        name="journal"
        options={{ title: STR.tabs.journal, tabBarIcon: ({ color }) => <TabIcon name="journal" color={color as string} /> }}
      />
    </Tabs>
  );
}
