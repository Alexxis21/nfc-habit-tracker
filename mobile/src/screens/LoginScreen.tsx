import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { theme } from '../theme';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../api/client';
import Lock from 'lucide-react-native/icons/lock';
import Mail from 'lucide-react-native/icons/mail';
import { makeStyles, useTheme } from '../context/ThemeContext';

interface LoginScreenProps {
  onLoginSuccess: () => void;
  onNavigateToRegister: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLoginSuccess, onNavigateToRegister }) => {
  const styles = useStyles();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email, password);
      onLoginSuccess();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not connect to the server');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.wordmark}>HabitTrack</Text>
        <Text style={styles.title}>Welcome back</Text>
        <Text style={styles.subtitle}>Log in to get back to your habits.</Text>

        <View style={styles.form}>
          <Input
            label="E-mail"
            placeholder="john.smith@example.com"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            icon={Mail}
          />
          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            icon={Lock}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <Button
          title="Log in"
          onPress={handleSubmit}
          size="lg"
          style={styles.submitButton}
          loading={isSubmitting}
          disabled={!email || !password}
        />

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>No account yet?</Text>
          <TouchableOpacity onPress={onNavigateToRegister} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.footerLink}> Sign up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const useStyles = makeStyles((c) => ({
  flex: {
    flex: 1,
    backgroundColor: c.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: theme.spacing.containerMargin,
  },
  wordmark: {
    fontSize: 14,
    fontWeight: '800',
    color: c.primaryDark,
    fontFamily: theme.fonts.headline,
    marginBottom: 32,
    textAlign: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: c.onSurface,
    fontFamily: theme.fonts.headline,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: c.onSurfaceVariant,
    fontFamily: theme.fonts.body,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 32,
  },
  form: {
    marginBottom: 8,
  },
  errorText: {
    fontSize: 13,
    color: c.error,
    fontFamily: theme.fonts.body,
    textAlign: 'center',
    marginTop: 8,
  },
  submitButton: {
    marginTop: 16,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    fontSize: 13,
    color: c.onSurfaceVariant,
    fontFamily: theme.fonts.body,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primaryDark,
    fontFamily: theme.fonts.label,
  },
}));
