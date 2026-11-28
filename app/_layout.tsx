import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaInsetsContext, SafeAreaProvider } from 'react-native-safe-area-context';
import { Fraunces_400Regular } from '@expo-google-fonts/fraunces/400Regular';
import { Fraunces_400Regular_Italic } from '@expo-google-fonts/fraunces/400Regular_Italic';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { GameRuntime } from '../src/state/runtime';
import { useGame } from '../src/state/store';
import { Overlays } from '../src/ui/Overlays';
import { C } from '../src/ui/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

/** The hosted web build (scripts/web-artifact.js) sits in a page that already pads
 *  for the notch and home bar, so the game doesn't pad a second time there. */
const HOST_PADS_INSETS = (globalThis as { __LL_HOST_INSETS__?: boolean }).__LL_HOST_INSETS__ === true;
const NO_INSETS = { top: 0, right: 0, bottom: 0, left: 0 };

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_400Regular,
    Fraunces_400Regular_Italic,
    Fraunces_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const hydrated = useGame((s) => s.hydrated);
  const ready = (fontsLoaded || !!fontError) && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  const app = (
    <View style={styles.root}>
      {ready ? (
        <>
          <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.dusk } }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="debug" options={{ presentation: 'modal' }} />
          </Stack>
          <Overlays />
        </>
      ) : null}
    </View>
  );

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <GameRuntime />
        {HOST_PADS_INSETS ? <SafeAreaInsetsContext.Provider value={NO_INSETS}>{app}</SafeAreaInsetsContext.Provider> : app}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.dusk },
});
