import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme';
import { Button } from './ui/Button';
import { ChallengeCard } from './ChallengeCard';
import { ApiError } from '../api/client';
import {
  ChallengeDetailsDto,
  acceptChallenge,
  declineChallenge,
  getChallenges,
} from '../api/challenges';
import { challengePhase } from '../utils/challengeDates';
import Plus from 'lucide-react-native/icons/plus';
import { makeStyles, useTheme } from '../context/ThemeContext';

const errorMessage = (err: unknown) =>
  err instanceof ApiError ? err.message : 'Could not connect to the server';

interface ChallengesSectionProps {
  onCreate?: () => void;
}

export const ChallengesSection: React.FC<ChallengesSectionProps> = ({ onCreate }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const [challenges, setChallenges] = useState<ChallengeDetailsDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      setError(null);
      setChallenges(await getChallenges());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const runAction = async (challengeId: number, action: () => Promise<unknown>) => {
    setBusyId(challengeId);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      await load();
      setBusyId(null);
    }
  };

  const isFinished = (d: ChallengeDetailsDto) =>
    challengePhase(d.challenge.startDate, d.challenge.endDate) === 'finished';

  const invitations = challenges.filter((d) => d.challenge.myStatus === 'INVITED');
  const joined = challenges.filter((d) => d.challenge.myStatus === 'JOINED');
  const active = joined.filter((d) => !isFinished(d));
  const finished = joined.filter(isFinished);

  const renderGroup = (title: string, list: ChallengeDetailsDto[]) =>
    list.length > 0 && (
      <View style={styles.group}>
        <Text style={styles.groupTitle}>{title}</Text>
        {list.map((d) => (
          <ChallengeCard
            key={d.challenge.id}
            details={d}
            busy={busyId === d.challenge.id}
            onAccept={() => runAction(d.challenge.id, () => acceptChallenge(d.challenge.id))}
            onDecline={() => runAction(d.challenge.id, () => declineChallenge(d.challenge.id))}
          />
        ))}
      </View>
    );

  if (isLoading) {
    return <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />;
  }

  return (
    <View>
      {error && <Text style={styles.error}>{error}</Text>}

      {challenges.length === 0 && !error && (
        <Text style={styles.empty}>No challenges yet. Create one and invite your friends.</Text>
      )}

      {renderGroup('Invitations', invitations)}
      {renderGroup('Active', active)}
      {renderGroup('Finished', finished)}

      {onCreate && (
        <Button title="New challenge" icon={Plus} variant="outline" onPress={onCreate} style={styles.create} />
      )}
    </View>
  );
};

const useStyles = makeStyles((c) => ({
  loader: { marginTop: 24 },
  error: { fontSize: 13, color: c.error, marginTop: 12, fontFamily: theme.fonts.body },
  empty: { fontSize: 13, color: c.onSurfaceVariant, marginTop: 16, fontFamily: theme.fonts.body },
  group: { marginTop: 16 },
  groupTitle: { fontSize: 13, fontWeight: '700', color: c.primaryDark, fontFamily: theme.fonts.label },
  create: { marginTop: 20 },
}));

