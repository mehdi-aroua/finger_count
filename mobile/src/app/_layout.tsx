import { Baloo2_700Bold, Baloo2_800ExtraBold } from '@expo-google-fonts/baloo-2';
import { Nunito_700Bold, Nunito_900Black } from '@expo-google-fonts/nunito';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DetectorProvider } from '../detector/DetectorProvider';
import { useSettings } from '../lib/settings';
import { initAudio, prepareVoice } from '../lib/voice';
import { colors } from '../theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useFonts({ Baloo2_700Bold, Baloo2_800ExtraBold, Nunito_700Bold, Nunito_900Black });
  const settings = useSettings();

  useEffect(() => {
    initAudio();
  }, []);

  useEffect(() => {
    if (settings.ready) prepareVoice(settings.lang);
  }, [settings.ready, settings.lang]);

  const ready = (loaded || !!error) && settings.ready;
  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {/* The detector starts loading the hand model right away, behind the splash/home screen. */}
      <DetectorProvider>
        {ready && (
          <Stack
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: colors.background },
            }}
          >
            <Stack.Screen name="settings" options={{ animation: 'slide_from_bottom' }} />
          </Stack>
        )}
      </DetectorProvider>
    </SafeAreaProvider>
  );
}
