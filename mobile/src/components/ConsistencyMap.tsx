import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme, ThemeColors } from '../theme';
import { Card } from './ui/Card';
import { getHabitMonth, HabitMonthDto } from '../api/stats';
import { toIsoDate } from '../utils/challengeDates';
import { buildMonthGrid, CalendarCell, DayState, monthLabel, shiftMonth } from '../utils/habitCalendar';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { makeStyles, useTheme } from '../context/ThemeContext';

const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const stateColors = (c: ThemeColors): Record<DayState, string> => ({
  done: c.heatHigh,
  partial: c.heatLow,
  missed: c.heatNone,
  off: c.heatOff,
  empty: 'transparent',
});

const LEGEND: { state: DayState; label: string }[] = [
  { state: 'done', label: 'Done' },
  { state: 'partial', label: 'Partial' },
  { state: 'missed', label: 'Missed' },
];

interface ConsistencyMapProps {
  habitId: number;
  dailyTarget: number;
  scheduledDays: number[];
  refreshKey?: string | number;
}

export const ConsistencyMap: React.FC<ConsistencyMapProps> = ({ habitId, dailyTarget, scheduledDays, refreshKey }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const stateColor = stateColors(colors);
  const today = toIsoDate(new Date());
  const currentMonth = today.slice(0, 7);

  const [month, setMonth] = useState(currentMonth);
  const [data, setData] = useState<HabitMonthDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    getHabitMonth(habitId, month)
      .then((result) => { if (!cancelled) setData(result); })
      .catch(() => { if (!cancelled) setError('Could not load the calendar'); });
    return () => { cancelled = true; };
  }, [habitId, month, refreshKey]);

  const weeks = useMemo(
    () => data && data.month === month
      ? buildMonthGrid(month, data.days, { dailyTarget, scheduledDays, createdOn: data.createdOn }, today)
      : null,
    [data, month, dailyTarget, scheduledDays, today],
  );

  const canGoBack = !!data && month > data.createdOn.slice(0, 7);
  const canGoForward = month < currentMonth;

  const handleCellPress = (cell: CalendarCell) => {
    if (!cell.date || cell.date > today) return;
    Alert.alert(cell.date, `${cell.scans} / ${dailyTarget} scans`);
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setMonth(shiftMonth(month, -1))} disabled={!canGoBack} hitSlop={10}>
          <ChevronLeft size={20} color={canGoBack ? colors.primaryDark : colors.outlineVariant} />
        </TouchableOpacity>
        <Text style={styles.title}>{monthLabel(month)}</Text>
        <TouchableOpacity onPress={() => setMonth(shiftMonth(month, 1))} disabled={!canGoForward} hitSlop={10}>
          <ChevronRight size={20} color={canGoForward ? colors.primaryDark : colors.outlineVariant} />
        </TouchableOpacity>
      </View>

      <View style={styles.row}>
        {DAY_HEADERS.map((d) => (
          <Text key={d} style={styles.dayHeaderText}>{d}</Text>
        ))}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : !weeks ? (
        <ActivityIndicator color={colors.primary} style={styles.loader} />
      ) : (
        weeks.map((week, rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {week.map((cell, colIdx) => (
              <TouchableOpacity
                key={colIdx}
                activeOpacity={0.7}
                disabled={!cell.date}
                onPress={() => handleCellPress(cell)}
                style={[
                  styles.tile,
                  { backgroundColor: stateColor[cell.state] },
                  cell.date === today && styles.todayTile,
                ]}
              >
                {cell.dayNumber !== null && (
                  <Text style={[styles.dayNumber, cell.state === 'done' && styles.dayNumberDone]}>
                    {cell.dayNumber}
                  </Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))
      )}

      <View style={styles.legend}>
        {LEGEND.map(({ state, label }) => (
          <View key={state} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: stateColor[state] }]} />
            <Text style={styles.legendLabel}>{label}</Text>
          </View>
        ))}
      </View>
    </Card>
  );
};

const useStyles = makeStyles((c) => ({
  card: { marginBottom: 16 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  title: { fontSize: 16, fontWeight: '700', color: c.onSurface, fontFamily: theme.fonts.headline },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  dayHeaderText: {
    flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600',
    color: c.outline, fontFamily: theme.fonts.label,
  },
  tile: {
    flex: 1, aspectRatio: 1, marginHorizontal: 3, borderRadius: theme.borderRadius.sm,
    alignItems: 'center', justifyContent: 'center',
  },
  todayTile: { borderWidth: 1.5, borderColor: c.primaryDark, borderStyle: 'dashed' },
  dayNumber: { fontSize: 11, color: c.onSurfaceVariant, fontFamily: theme.fonts.label },
  dayNumberDone: { color: c.onPrimary, fontWeight: '700' },
  loader: { marginVertical: 40 },
  errorText: { textAlign: 'center', color: c.error, marginVertical: 24, fontFamily: theme.fonts.body },
  legend: { flexDirection: 'row', justifyContent: 'center', marginTop: 8 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 8 },
  legendDot: { width: 12, height: 12, borderRadius: 3, marginRight: 4 },
  legendLabel: { fontSize: 11, color: c.onSurfaceVariant, fontFamily: theme.fonts.label },
}));