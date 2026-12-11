import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import { theme } from '../theme';
import { Card } from './ui/Card';
import { getMonthStats, MonthDayStatsDto, MonthStatsDto } from '../api/stats';
import { toIsoDate } from '../utils/challengeDates';
import { CompletionLevel, completionLevel, monthLabel, monthLayout, shiftMonth } from '../utils/habitCalendar';

const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const LEVEL_COLORS: Record<CompletionLevel, string> = {
  full: '#006B5C',
  high: theme.colors.primary,
  low: '#A7F3D0',
  none: theme.colors.surfaceContainer,
  off: '#F8FAFC',
  empty: 'transparent',
};

const LEGEND: CompletionLevel[] = ['none', 'low', 'high', 'full'];

export const MonthlyOverview: React.FC = () => {
  const today = toIsoDate(new Date());
  const currentMonth = today.slice(0, 7);

  const [month, setMonth] = useState(currentMonth);
  const [data, setData] = useState<MonthStatsDto | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setError(null);
    getMonthStats(month)
      .then((result) => { if (!cancelled) setData(result); })
      .catch(() => { if (!cancelled) setError('Could not load the overview'); });
    return () => { cancelled = true; };
  }, [month]);

  const weeks = useMemo(() => {
    if (!data || data.month !== month) return null;
    const byDate = new Map(data.days.map((d) => [d.date, d]));
    return monthLayout(month).map((week) => week.map((date) => (date ? { date, stats: byDate.get(date) } : null)));
  }, [data, month]);

  const canGoBack = !!data?.firstHabitOn && month > data.firstHabitOn.slice(0, 7);
  const canGoForward = month < currentMonth;

  const levelOf = (date: string, stats?: MonthDayStatsDto): CompletionLevel =>
    stats ? completionLevel(date, stats.scheduled, stats.completed, today) : 'empty';

  const handlePress = (date: string, stats?: MonthDayStatsDto) => {
    if (!stats) return;
    Alert.alert(
      date,
      stats.scheduled === 0 ? 'No habits scheduled' : `${stats.completed} of ${stats.scheduled} habits done`,
    );
  };

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => setMonth(shiftMonth(month, -1))} disabled={!canGoBack} hitSlop={10}>
          <ChevronLeft size={20} color={canGoBack ? theme.colors.primaryDark : theme.colors.outlineVariant} />
        </TouchableOpacity>
        <View style={styles.headerText}>
          <Text style={styles.title}>Monthly overview</Text>
          <Text style={styles.monthText}>{monthLabel(month)}</Text>
        </View>
        <TouchableOpacity onPress={() => setMonth(shiftMonth(month, 1))} disabled={!canGoForward} hitSlop={10}>
          <ChevronRight size={20} color={canGoForward ? theme.colors.primaryDark : theme.colors.outlineVariant} />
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
        <ActivityIndicator color={theme.colors.primary} style={styles.loader} />
      ) : (
        weeks.map((week, rowIdx) => (
          <View key={rowIdx} style={styles.row}>
            {week.map((cell, colIdx) => {
              const level = cell ? levelOf(cell.date, cell.stats) : 'empty';
              return (
                <TouchableOpacity
                  key={colIdx}
                  activeOpacity={0.7}
                  disabled={!cell?.stats}
                  onPress={() => cell && handlePress(cell.date, cell.stats)}
                  style={[
                    styles.tile,
                    { backgroundColor: LEVEL_COLORS[level] },
                    cell?.date === today && styles.todayTile,
                  ]}
                >
                  {cell && (
                    <Text style={[styles.dayNumber, (level === 'full' || level === 'high') && styles.dayNumberLight]}>
                      {Number(cell.date.slice(8))}
                    </Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        ))
      )}

      <View style={styles.legend}>
        <Text style={styles.legendText}>Less</Text>
        {LEGEND.map((level) => (
          <View key={level} style={[styles.legendBox, { backgroundColor: LEVEL_COLORS[level] }]} />
        ))}
        <Text style={styles.legendText}>More</Text>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { marginVertical: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  headerText: { alignItems: 'center' },
  title: { fontSize: 18, fontWeight: '800', color: theme.colors.onSurface, fontFamily: theme.fonts.headline },
  monthText: { fontSize: 13, fontWeight: '600', color: theme.colors.outline, fontFamily: theme.fonts.label, marginTop: 2 },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  dayHeaderText: {
    flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600',
    color: theme.colors.outline, fontFamily: theme.fonts.label,
  },
  tile: {
    flex: 1, aspectRatio: 1, marginHorizontal: 3, borderRadius: theme.borderRadius.md,
    alignItems: 'center', justifyContent: 'center',
  },
  todayTile: { borderWidth: 1.5, borderColor: theme.colors.primaryDark, borderStyle: 'dashed' },
  dayNumber: { fontSize: 10, fontWeight: '700', color: theme.colors.onSurfaceVariant, fontFamily: theme.fonts.label },
  dayNumberLight: { color: '#FFFFFF' },
  loader: { marginVertical: 40 },
  errorText: { textAlign: 'center', color: theme.colors.error, marginVertical: 24, fontFamily: theme.fonts.body },
  legend: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end',
    paddingTop: 10, marginTop: 4, borderTopWidth: 1, borderTopColor: theme.colors.surfaceContainer,
  },
  legendText: { fontSize: 11, color: theme.colors.outline, fontWeight: '600', fontFamily: theme.fonts.label, marginHorizontal: 6 },
  legendBox: { width: 14, height: 14, borderRadius: 3, marginHorizontal: 2 },
});