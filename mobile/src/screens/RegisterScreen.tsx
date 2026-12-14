import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { theme } from '../theme';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { ApiError } from '../api/client';
import Lock from 'lucide-react-native/icons/lock';
import Mail from 'lucide-react-native/icons/mail';
import User from 'lucide-react-native/icons/user';
import { makeStyles, useTheme } from '../context/ThemeContext';

interface RegisterScreenProps {
  onRegisterSuccess: () => void;
  onNavigateToLogin: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({ onRegisterSuccess, onNavigateToLogin }) => {
  const styles = useStyles();
  const { register } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await register(email, password, displayName);
      onRegisterSuccess();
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
        <Text style={styles.title}>Create account</Text>
        <Text style={styles.subtitle}>Start building your habits with a tap of NFC.</Text>

        <View style={styles.form}>
          <Input
            label="Name"
            placeholder="Aleksandra"
            value={displayName}
            onChangeText={setDisplayName}
            icon={User}
          />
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
          <Input
            label="Repeat password"
            placeholder="••••••••"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            icon={Lock}
          />
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}

        <Button
          title="Sign up"
          onPress={handleSubmit}
          size="lg"
          style={styles.submitButton}
          loading={isSubmitting}
          disabled={!email || !password || !confirmPassword || !displayName}
        />

        <View style={styles.footerRow}>
          <Text style={styles.footerText}>Already have an account?</Text>
          <TouchableOpacity onPress={onNavigateToLogin} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
            <Text style={styles.footerLink}> Log in</Text>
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
