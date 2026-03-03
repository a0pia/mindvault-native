import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import 'react-native-reanimated';

import { UserProvider } from '../src/context/UserContext';
import { PomodoroProvider } from '../src/context/PomodoroContext';

export default function RootLayout() {
  return (
    <UserProvider>
      <PomodoroProvider>
        <Stack>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        </Stack>
        <StatusBar style="auto" />
      </PomodoroProvider>
    </UserProvider>
  );
}
