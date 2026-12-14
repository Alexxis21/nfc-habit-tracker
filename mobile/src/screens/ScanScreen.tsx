import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';
import { Button } from '../components/ui/Button';
import { scanTag, ScanResponse } from '../api/scan';
import { ApiError, UnauthorizedError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import CircleCheck from 'lucide-react-native/icons/check-circle-2';
import PartyPopper from 'lucide-react-native/icons/party-popper';
import TriangleAlert from 'lucide-react-native/icons/triangle-alert';
import { makeStyles, useTheme } from '../context/ThemeContext';

interface ScanScreenProps {
  tagId?: string;
  onDone: () => void;
  onLoginRequired: (tagId: string) => void;
}

type ScanState =
  | { status: 'loading' }
  | { status: 'success'; result: ScanResponse }
  | { status: 'error'; message: string; retryable: boolean };

const toErrorState = (err: unknown): ScanState => {
  if (err instanceof UnauthorizedError) {
    return { status: 'error', message: 'Log in to register this scan.', retryable: false };
  }
  if (err instanceof ApiError) {
    return { status: 'error', message: err.message, retryable: err.status >= 500 };
  }
  return {
    status: 'error',
    message: 'Could not connect to the server. Check your internet connection.',
    retryable: true,
  };
};

export const ScanScreen: React.FC<ScanScreenProps> = ({ tagId, onDone, onLoginRequired }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const { user } = useAuth();
  const [state, setState] = useState<ScanState>({ status: 'loading' });
  const lastScannedTagId = useRef<string | undefined>(undefined);

  const performScan = (id: string) => {
    setState({ status: 'loading' });
    scanTag(id)
      .then((result) => setState({ status: 'success', result }))
      .catch((err) => {
        if (err instanceof UnauthorizedError) {
          onLoginRequired(id);
          return;
        }
        setState(toErrorState(err));
      });
  };

  useEffect(() => {
    if (!tagId) {
      setState({
        status: 'error',
        message: 'Invalid link: the sticker identifier is missing.',
        retryable: false,
      });
      return;
    }
    if (lastScannedTagId.current === tagId) return;

    if (!user) {
      onLoginRequired(tagId);
      return;
    }
    lastScannedTagId.current = tagId;

    performScan(tagId);
  }, [tagId, user]);

  const canRetry = state.status === 'error' && state.retryable && !!tagId;

  return (
    <View style={styles.container}>
      {state.status === 'loading' && (
        <>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.line}>Registering scan…</Text>
        </>
      )}

      {state.status === 'success' && (
        <>
          <Text style={styles.icon}>{state.result.completedToday ? <PartyPopper size={56} color={colors.primary} /> : <CircleCheck size={56} color={colors.primary} />}</Text>
          <Text style={styles.title}>Scan registered</Text>
          <Text style={styles.line}>
            Today: {state.result.todayCount}/{state.result.dailyTargetCount}
          </Text>
          <Text style={styles.line}>Streak: {state.result.currentStreak} days</Text>
          {state.result.pointsAwarded > 0 ? (
            <Text style={styles.points}>+{state.result.pointsAwarded} pts</Text>
          ) : (
          <Text style={styles.pointsNote}>Extra scans do not earn points</Text>
          )}
          {state.result.completedToday && <Text style={styles.goal}>Daily goal reached!</Text>}
        </>
      )}

      {state.status === 'error' && (
        <>
          <Text style={styles.icon}><TriangleAlert size={56} color={colors.error} /></Text>
          <Text style={styles.title}>Scan failed</Text>
          <Text style={styles.error}>{state.message}</Text>
        </>
      )}

      {canRetry && (
        <Button title="Try again" onPress={() => performScan(tagId!)} style={styles.button} />
      )}
      {state.status !== 'loading' && (
        <Button
          title="Close"
          onPress={onDone}
          variant={canRetry ? 'secondary' : 'primary'}
          style={canRetry ? styles.secondaryButton : styles.button}
        />
      )}
    </View>
  );
};

const useStyles = makeStyles((c) => ({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: c.background,
    padding: theme.spacing.containerMargin,
  },
  icon: {
    fontSize: 56,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: c.onSurface,
    fontFamily: theme.fonts.headline,
    marginBottom: 16,
  },
  line: {
    fontSize: 16,
    color: c.onSurfaceVariant,
    fontFamily: theme.fonts.body,
    marginTop: 6,
  },
  points: {
    fontSize: 22,
    fontWeight: '800',
    color: c.primaryDark,
    fontFamily: theme.fonts.headline,
    marginTop: 14,
  },
    pointsNote: {
    fontSize: 14,
    color: c.onSurfaceVariant,
    fontFamily: theme.fonts.body,
    marginTop: 14,
    textAlign: 'center',
  },
  goal: {
    fontSize: 14,
    fontWeight: '700',
    color: c.primaryDark,
    marginTop: 10,
  },
  error: {
    fontSize: 14,
    color: c.error,
    fontFamily: theme.fonts.body,
    textAlign: 'center',
  },
  button: {
    marginTop: 28,
    alignSelf: 'stretch',
  },
  secondaryButton: {
    marginTop: 12,
    alignSelf: 'stretch',
  },
}));