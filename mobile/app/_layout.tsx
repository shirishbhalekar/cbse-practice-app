import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerTitleStyle: { fontWeight: '600' }, contentStyle: { backgroundColor: '#F8FAFC' } }}>
        <Stack.Screen name="index" options={{ title: 'Practice for CBSE Class 6–10' }} />
        <Stack.Screen name="progress" options={{ title: 'My progress' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings' }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
