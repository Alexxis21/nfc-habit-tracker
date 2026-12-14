import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { ApiError } from '../api/client';
import { HabitTemplateDto, getHabitTemplates } from '../api/habits';
import { FriendDto, getFriends } from '../api/friends';
import { createChallenge } from '../api/challenges';
import { addDays, formatShortDate, startOfToday, toIsoDate } from '../utils/challengeDates';
import { TemplateDropdown } from '../components/TemplateDropdown';
import { makeStyles, useTheme } from '../context/ThemeContext';

const START_OPTIONS = [
  { offset: 0, label: 'Today' },
  { offset: 1, label: 'Tomorrow' },
];
const DURATION_OPTIONS = [7, 14, 30];

const errorMessage = (err: unknown) =>
  err instanceof ApiError ? err.message : 'Could not connect to the server';

interface ChallengeFormScreenProps {
  onBack: () => void;
  onCreated: () => void;
}

export const ChallengeFormScreen: React.FC<ChallengeFormScreenProps> = ({ onBack, onCreated }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const [templates, setTemplates] = useState<HabitTemplateDto[]>([]);
  const [friends, setFriends] = useState<FriendDto[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [templateId, setTemplateId] = useState<number | null>(null);
  const [target, setTarget] = useState('14');
  const [startOffset, setStartOffset] = useState(0);
  const [duration, setDuration] = useState(14);
  const [inviteeIds, setInviteeIds] = useState<number[]>([]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    Promise.all([getHabitTemplates(), getFriends()])
      .then(([loadedTemplates, loadedFriends]) => {
        setTemplates(loadedTemplates);
        setFriends(loadedFriends.filter((f) => f.relation === 'FRIEND'));
      })
      .catch((err) => setLoadError(errorMessage(err)))
      .finally(() => setIsLoading(false));
  }, []);

  const selectedTemplate = templates.find((t) => t.id === templateId);
  const startDate = addDays(startOfToday(), startOffset);
  const endDate = addDays(startDate, duration - 1);

  const toggleInvitee = (userId: number) =>
    setInviteeIds((ids) => (ids.includes(userId) ? ids.filter((id) => id !== userId) : [...ids, userId]));

  const handleSubmit = async () => {
    const targetValue = Number(target);
    if (!selectedTemplate) {
      setFormError('Choose a habit for the challenge');
      return;
    }
    if (!Number.isInteger(targetValue) || targetValue < 1 || targetValue > 1000) {
      setFormError('Goal must be a whole number from 1 to 1000');
      return;
    }
    if (inviteeIds.length === 0) {
      setFormError('Invite at least one friend');
      return;
    }

    setFormError(null);
    setIsSaving(true);
    try {
      await createChallenge({
        title: title.trim() || `${selectedTemplate.title} challenge`,
        templateId: selectedTemplate.id,
        targetValue,
        startDate: toIsoDate(startDate),
        endDate: toIsoDate(endDate),
        inviteeIds,
      });
      onCreated();
    } catch (err) {
      setFormError(errorMessage(err));
      setIsSaving(false);
    }
  };

  const renderChip = (label: string, selected: boolean, onPress: () => void, key: string | number) => (
    <TouchableOpacity key={key} style={[styles.chip, selected && styles.chipSelected]} onPress={onPress}>
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <TouchableOpacity onPress={onBack}>
        <Text style={styles.back}>‹ Back</Text>
      </TouchableOpacity>
      <Text style={styles.title}>New challenge</Text>

      {isLoading && <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />}
      {loadError && <Text style={styles.error}>{loadError}</Text>}

      {!isLoading && !loadError && (
        <>
          <Text style={styles.label}>Habit</Text>
            <TemplateDropdown
            templates={templates}
            selectedId={templateId}
            onSelect={(t) => setTemplateId(t.id)}
          />

          <Input
            label="Name"
            value={title}
            onChangeText={setTitle}
            placeholder={selectedTemplate ? `${selectedTemplate.title} challenge` : 'Water till Christmas'}
            maxLength={150}
          />

          <Input
            label="Goal (scans per person)"
            value={target}
            onChangeText={setTarget}
            keyboardType="number-pad"
            maxLength={4}
          />

          <Text style={styles.label}>Starts</Text>
          <View style={styles.chips}>
            {START_OPTIONS.map((o) =>
              renderChip(o.label, o.offset === startOffset, () => setStartOffset(o.offset), o.offset)
            )}
          </View>

          <Text style={styles.label}>Lasts</Text>
          <View style={styles.chips}>
            {DURATION_OPTIONS.map((d) => renderChip(`${d} days`, d === duration, () => setDuration(d), d))}
          </View>
          <Text style={styles.hint}>
            {formatShortDate(toIsoDate(startDate))} – {formatShortDate(toIsoDate(endDate))}
          </Text>

          <Text style={styles.label}>Invite friends</Text>
          {friends.length === 0 ? (
            <Text style={styles.hint}>Add friends in the Profile tab first.</Text>
          ) : (
            <View style={styles.chips}>
              {friends.map((f) =>
                renderChip(
                  `${inviteeIds.includes(f.userId) ? '✓ ' : ''}${f.displayName}`,
                  inviteeIds.includes(f.userId),
                  () => toggleInvitee(f.userId),
                  f.userId
                )
              )}
            </View>
          )}

          {formError && <Text style={styles.error}>{formError}</Text>}

          <Button title="Create challenge" onPress={handleSubmit} loading={isSaving} style={styles.submit} />
        </>
      )}
    </ScrollView>
  );
};

const useStyles = makeStyles((c) => ({
  container: { flex: 1, backgroundColor: c.background },
  content: { padding: theme.spacing.containerMargin, paddingBottom: 40 },
  back: { fontSize: 15, color: c.primaryDark, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', color: c.onSurface, fontFamily: theme.fonts.headline, marginBottom: 12 },
  loader: { marginTop: 24 },
  label: { fontSize: 13, fontWeight: '700', color: c.onSurfaceVariant, marginTop: 16, marginBottom: 8, fontFamily: theme.fonts.label },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 8, paddingHorizontal: 14, borderRadius: theme.borderRadius.full, backgroundColor: c.surfaceContainer },
  chipSelected: { backgroundColor: c.secondaryContainer, borderWidth: 1.5, borderColor: c.primary },
  chipText: { fontSize: 13, color: c.onSurfaceVariant, fontFamily: theme.fonts.label },
  chipTextSelected: { color: c.primaryDark, fontWeight: '700' },
  hint: { fontSize: 12, color: c.outline, marginTop: 8, fontFamily: theme.fonts.body },
  error: { fontSize: 13, color: c.error, marginTop: 16, fontFamily: theme.fonts.body },
  submit: { marginTop: 24 },
}));