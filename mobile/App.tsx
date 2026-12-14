import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { AuthProvider } from './src/context/AuthContext';
import { NfcWritePrompt } from './src/components/NfcWritePrompts';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

function ThemedStatusBar() {
  const {mode} = useTheme();
  return (
    <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
  );
}

export default function App() {
  return (
    <SafeAreaProvider style={styles.container}>
      <ThemeProvider>
      <AuthProvider>
        <AppNavigator />
        <NfcWritePrompt />
      </AuthProvider>
      <ThemedStatusBar />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
