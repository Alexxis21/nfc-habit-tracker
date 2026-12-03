import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { getLeaderboard, LeaderboardEntryDto } from '../api/leaderboard';
import { ApiError } from '../api/client';

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

export const LeaderboardScreen: React.FC = () => {
  const [entries, setEntries] = useState<LeaderboardEntryDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getLeaderboard()
      .then((data) => {
        if (!cancelled) setEntries(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Could not connect to the server');
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.subhead}>WITH YOUR FRIENDS</Text>
      <Text style={styles.title}>Streak leaderboard</Text>
      <Text style={styles.info}>Your longest ongoing streak, compared with your friends.</Text>

      {isLoading && <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />}

      {error && <Text style={styles.error}>{error}</Text>}

      {!isLoading && !error && entries.length <= 1 && (
        <Text style={styles.info}>Add friends in the Profile tab to compare streaks.</Text>
      )}

      {entries.length > 0 && (
        <Card style={styles.card}>
          {entries.map((entry) => (
            <View key={entry.userId} style={[styles.row, entry.me && styles.rowMe]}>
              <Text style={styles.rank}>{MEDALS[entry.rank] ?? entry.rank}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {entry.displayName}
                {entry.me ? ' (you)' : ''}
              </Text>
              <Text style={styles.streak}>🔥 {entry.streak}</Text>
            </View>
          ))}
        </Card>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.containerMargin, paddingBottom: 40 },
  subhead: { fontSize: 13, color: theme.colors.onSurfaceVariant, fontFamily: theme.fonts.label },
  title: { fontSize: 26, fontWeight: '800', color: theme.colors.onSurface, fontFamily: theme.fonts.headline },
  info: { fontSize: 13, color: theme.colors.onSurfaceVariant, marginTop: 8, marginBottom: 8, fontFamily: theme.fonts.body },
  error: { fontSize: 13, color: theme.colors.error, marginTop: 12, fontFamily: theme.fonts.body },
  loader: { marginTop: 24 },
  card: { marginTop: 12, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: theme.borderRadius.lg },
  rowMe: { backgroundColor: theme.colors.secondaryContainer },
  rank: { width: 32, fontSize: 18, textAlign: 'center', fontWeight: '700', color: theme.colors.onSurface },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: theme.colors.onSurface, fontFamily: theme.fonts.body },
  streak: { fontSize: 16, fontWeight: '800', color: theme.colors.primaryDark, fontFamily: theme.fonts.headline },
});