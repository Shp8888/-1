import { Stack } from 'expo-router';
import { ThemeProvider } from '../context/ThemeContext';

export default function RootLayout() {
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="welcome" />
        <Stack.Screen name="login" />
        <Stack.Screen name="signup" />
        <Stack.Screen name="child-profile" />
        <Stack.Screen name="explore" />
        <Stack.Screen name="home" />
        <Stack.Screen name="subject" />
        <Stack.Screen name="activity" options={{ gestureEnabled: false }} />
        <Stack.Screen name="break" />
        <Stack.Screen name="progress" />
      </Stack>
    </ThemeProvider>
  );
}