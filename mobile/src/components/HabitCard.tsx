import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Habit } from '../types/habit';
import { theme } from '../theme';
import { Card } from './ui/Card';
import { getProgressRatio, getDailyStatusLabel } from '../utils/habitProgress';
import { HabitIcon } from './ui/HabitIcon';
import Flame from 'lucide-react-native/icons/flame';
import Check from 'lucide-react-native/icons/check';
import Square from 'lucide-react-native/icons/square';
import { makeStyles, useTheme } from '../context/ThemeContext';

interface HabitCardProps {
  habit: Habit;
  onPress: (habit: Habit) => void;
  onToggleComplete: (habitId: number) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onPress, onToggleComplete }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const progressRatio = getProgressRatio(habit.streak, habit.targetDaysPerWeek, habit.completedToday);

  return (
    <TouchableOpacity activeOpacity={0.9} onPress={() => onPress(habit)}>
      <Card style={styles.cardContainer}>
        <View style={styles.row}>
          <View style={styles.iconCircle}>
            <HabitIcon emoji={habit.icon} />
          </View>

          <View style={styles.infoContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {habit.title}
            </Text>
            <Text style={styles.streakText}><Flame size={14} color={colors.primary} /> {habit.streak} Day Streak</Text>
          </View>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => onToggleComplete(habit.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.linkIcon}>{habit.completedToday ? <Check size={14} color={colors.primary} /> : <Square size={14} color={colors.primary} />}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.progressRow}>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressRatio * 100}%` }]} />
          </View>
        </View>

        <View style={styles.progressLabelRow}>
          <Text style={styles.progressLabel}>
            {Math.min(habit.streak, habit.targetDaysPerWeek)}/{habit.targetDaysPerWeek} days per week.
          </Text>
          <Text style={[styles.statusLabel, habit.completedToday ? styles.statusDone : styles.statusPending]}>
            {getDailyStatusLabel(habit.todayCount, habit.dailyTargetCount, habit.completedToday)}
          </Text>
        </View>
      </Card>
    </TouchableOpacity>
  );
};

const useStyles = makeStyles((c) => ({
  cardContainer: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: c.secondaryContainer,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 22,
  },
  infoContainer: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: c.onSurface,
    fontFamily: theme.fonts.headline,
  },
  streakText: {
    fontSize: 12,
    color: c.onSurfaceVariant,
    marginTop: 2,
    fontFamily: theme.fonts.label,
  },
  linkButton: {
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: c.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkIcon: {
    fontSize: 14,
    color: c.primaryDark,
    fontWeight: '700',
  },
  progressRow: {
    marginBottom: 6,
  },
  progressTrack: {
    height: 8,
    backgroundColor: c.surfaceContainer,
    borderRadius: theme.borderRadius.full,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: c.primary,
    borderRadius: theme.borderRadius.full,
  },
  progressLabelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  progressLabel: {
    fontSize: 12,
    color: c.onSurfaceVariant,
    fontFamily: theme.fonts.label,
  },
  statusLabel: {
    fontSize: 12,
    fontWeight: '700',
    fontFamily: theme.fonts.label,
  },
  statusDone: {
    color: c.primaryDark,
  },
  statusPending: {
    color: c.outline,
  },
}));
