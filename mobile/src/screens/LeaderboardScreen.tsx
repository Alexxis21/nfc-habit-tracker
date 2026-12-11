import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { getLeaderboard, getPointsLeaderboard } from '../api/leaderboard';
import { ApiError } from '../api/client';
import { ChallengesSection } from '../components/ChallengesSection';
import Flame from 'lucide-react-native/icons/flame';
import Star from 'lucide-react-native/icons/star';
import Target from 'lucide-react-native/icons/target';
import type { LucideIcon } from 'lucide-react-native';

export type Mode = 'streak' | 'points' | 'challenges';
type RankingMode = Exclude<Mode, 'challenges'>;

interface LeaderboardRow {
  rank: number;
  userId: number;
  displayName: string;
  value: number;
  me: boolean;
}

const MODE_TEXT: Record<Mode, { title: string; info: string; icon: LucideIcon }> = {
  streak: {
    title: 'Streak leaderboard',
    info: 'Your longest ongoing streak, compared with your friends.',
    icon: Flame,
  },
  points: {
    title: 'Points leaderboard',
    info: 'All points earned from every habit since you joined, compared with your friends.',
    icon: Star,
  },
    challenges: {
    title: 'Challenges',
    info: 'Race your friends to the same goal on one habit. Everyone has their own progress.',
    icon: Target,
  },
};

const SEGMENTS: { mode: Mode; label: string }[] = [
  { mode: 'streak', label: 'Streak' },
  { mode: 'points', label: 'Points' },
  { mode: 'challenges', label: 'Challenges' },
];

function fetchRows(mode: RankingMode): Promise<LeaderboardRow[]> {
  if (mode === 'streak') {
    return getLeaderboard().then((data) =>
      data.map(({ streak, ...rest }) => ({ ...rest, value: streak }))
    );
  }
  return getPointsLeaderboard().then((data) =>
    data.map(({ points, ...rest }) => ({ ...rest, value: points }))
  );
}

interface LeaderboardScreenProps {
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  onCreateChallenge: () => void;
}

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({ mode, onModeChange, onCreateChallenge }) => {
  const [entries, setEntries] = useState<LeaderboardRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'challenges') {
      setIsLoading(false);
      setError(null);
      return;
    }
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    setEntries([]);

    fetchRows(mode)
      .then((rows) => {
        if (!cancelled) setEntries(rows);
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
  }, [mode]);

  const text = MODE_TEXT[mode];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* <Text style={styles.subhead}>WITH YOUR FRIENDS</Text> */}
      <Text style={styles.title}>{text.title}</Text>

      <View style={styles.segmentContainer}>
        {SEGMENTS.map((s) => (
          <TouchableOpacity
            key={s.mode}
            style={[styles.segmentBtn, mode === s.mode && styles.segmentBtnActive]}
            onPress={() => onModeChange(s.mode)}
          >
            <Text style={[styles.segmentText, mode === s.mode && styles.segmentTextActive]}>{s.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <Text style={styles.info}>{text.info}</Text>

      {mode === 'challenges' ? (
        <ChallengesSection onCreate={onCreateChallenge} />
      ) : (
        <>
        {isLoading && <ActivityIndicator size="large" color={theme.colors.primary} style={styles.loader} />}

        {error && <Text style={styles.error}>{error}</Text>}

        {!isLoading && !error && entries.length <= 1 && (
          <Text style={styles.info}>Add friends in the Profile tab to compare your progress.</Text>
        )}

        {entries.length > 0 && (
        <Card style={styles.card}>
          {entries.map((entry) => (
            <View key={entry.userId} style={[styles.row, entry.me && styles.rowMe]}>
              <Text style={styles.rank}>{ entry.rank}</Text>
              <Text style={styles.name} numberOfLines={1}>
                {entry.displayName}
                {entry.me ? ' (you)' : ''}
              </Text>
              <View style={styles.valueRow}>
                <text.icon size={14} color={theme.colors.primaryDark} />
                <Text style={styles.value}>{entry.value}</Text>
              </View>
            </View>
          ))}
        </Card>
      )}

      </>
      )}
      
      
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: theme.spacing.containerMargin, paddingBottom: 40 },
  subhead: { fontSize: 13, color: theme.colors.onSurfaceVariant, fontFamily: theme.fonts.label },
  title: { fontSize: 26, fontWeight: '800', color: theme.colors.onSurface, fontFamily: theme.fonts.headline, marginBottom: 12 },
  info: { fontSize: 13, color: theme.colors.onSurfaceVariant, marginTop: 8, marginBottom: 8, fontFamily: theme.fonts.body },
  error: { fontSize: 13, color: theme.colors.error, marginTop: 12, fontFamily: theme.fonts.body },
  loader: { marginTop: 24 },
  segmentContainer: {
    flexDirection: 'row',
    backgroundColor: theme.colors.surfaceContainer,
    borderRadius: theme.borderRadius.full,
    padding: 4,
    alignSelf: 'flex-start',
  },
  segmentBtn: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: theme.borderRadius.full },
  segmentBtnActive: { backgroundColor: theme.colors.surface, ...theme.shadows.card },
  segmentText: { fontSize: 13, fontWeight: '600', color: theme.colors.onSurfaceVariant, fontFamily: theme.fonts.label },
  segmentTextActive: { color: theme.colors.primaryDark, fontWeight: '700' },
  card: { marginTop: 12, paddingVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 12, borderRadius: theme.borderRadius.lg },
  rowMe: { backgroundColor: theme.colors.secondaryContainer },
  rank: { width: 32, fontSize: 18, textAlign: 'center', fontWeight: '700', color: theme.colors.onSurface },
  name: { flex: 1, fontSize: 16, fontWeight: '700', color: theme.colors.onSurface, fontFamily: theme.fonts.body },
  value: { fontSize: 16, fontWeight: '800', color: theme.colors.primaryDark, fontFamily: theme.fonts.headline },
  valueRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});