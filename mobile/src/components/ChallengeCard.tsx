import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { ChallengeDetailsDto } from '../api/challenges';
import { challengeTimeLabel, formatShortDate } from '../utils/challengeDates';

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

interface ChallengeCardProps {
  details: ChallengeDetailsDto;
  busy?: boolean;
  onAccept?: () => void;
  onDecline?: () => void;
}

export const ChallengeCard: React.FC<ChallengeCardProps> = ({ details, busy = false, onAccept, onDecline }) => {
  const { challenge, standings, invitedNames } = details;
  const isInvitation = challenge.myStatus === 'INVITED';

  const subtitle = isInvitation
    ? `${challenge.creatorName} invited you · ${formatShortDate(challenge.startDate)} – ${formatShortDate(challenge.endDate)}`
    : `Goal ${challenge.targetValue} scans · ${challengeTimeLabel(challenge.startDate, challenge.endDate)}`;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <Text style={styles.icon}>{challenge.templateIcon}</Text>
        <View style={styles.headerText}>
          <Text style={styles.title} numberOfLines={1}>{challenge.title}</Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
      </View>

      {standings.map((s) => {
        const progress = Math.min(s.scans / challenge.targetValue, 1);
        return (
          <View key={s.userId} style={[styles.row, s.me && styles.rowMe]}>
            <Text style={styles.rank}>{MEDALS[s.rank] ?? s.rank}</Text>
            <View style={styles.middle}>
              <View style={styles.nameLine}>
                <Text style={styles.name} numberOfLines={1}>
                  {s.displayName}{s.me ? ' (you)' : ''}
                </Text>
                {s.completed && <Text style={styles.done}>✓ done</Text>}
              </View>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { width: `${Math.round(progress * 100)}%` }]} />
              </View>
            </View>
            <Text style={styles.count}>{s.scans} / {challenge.targetValue}</Text>
          </View>
        );
      })}

      {invitedNames.length > 0 && (
        <Text style={styles.invited}>Invited, not joined yet: {invitedNames.join(', ')}</Text>
      )}

      {isInvitation && (
        <View style={styles.actions}>
          <Button title="Decline" variant="outline" size="sm" onPress={() => onDecline?.()} disabled={busy} />
          <Button title="Accept" size="sm" onPress={() => onAccept?.()} loading={busy} disabled={busy} />
        </View>
      )}
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { marginTop: 12, paddingVertical: 14 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  icon: { fontSize: 26 },
  headerText: { flex: 1 },
  title: { fontSize: 16, fontWeight: '800', color: theme.colors.onSurface, fontFamily: theme.fonts.headline },
  subtitle: { fontSize: 12, color: theme.colors.onSurfaceVariant, marginTop: 2, fontFamily: theme.fonts.body },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, paddingHorizontal: 8, borderRadius: theme.borderRadius.md },
  rowMe: { backgroundColor: theme.colors.secondaryContainer },
  rank: { width: 26, fontSize: 15, textAlign: 'center', fontWeight: '700', color: theme.colors.onSurface },
  middle: { flex: 1 },
  nameLine: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  name: { flexShrink: 1, fontSize: 14, fontWeight: '700', color: theme.colors.onSurface, fontFamily: theme.fonts.body },
  done: { fontSize: 11, fontWeight: '700', color: theme.colors.primaryDark, marginLeft: 6 },
  barTrack: { height: 6, borderRadius: 3, backgroundColor: theme.colors.surfaceContainer, marginTop: 5, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 3, backgroundColor: theme.colors.primary },
  count: { width: 56, textAlign: 'right', fontSize: 13, fontWeight: '800', color: theme.colors.primaryDark, fontFamily: theme.fonts.headline },
  invited: { fontSize: 12, color: theme.colors.outline, marginTop: 6, marginHorizontal: 8, fontFamily: theme.fonts.body },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 8, marginTop: 10 },
});