import React, { useEffect, useState } from 'react';
import { Alert, Linking, StyleSheet, Text, View, ScrollView, Switch } from 'react-native';
import Bell from 'lucide-react-native/icons/bell';
import Moon from 'lucide-react-native/icons/moon';
import Nfc from 'lucide-react-native/icons/nfc';
import type { LucideIcon } from 'lucide-react-native';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { areRemindersEnabled, setRemindersEnabled, syncReminders } from '../notifications/reminders';
import { getHabits } from '../api/habits';
import { mapHabitDtoToHabit } from '../types/habit';
import { makeStyles, useTheme } from '../context/ThemeContext';

interface SettingsRowProps {
  icon: LucideIcon;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

const SettingsRow: React.FC<SettingsRowProps> = ({ icon: Icon, label, value, onChange }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <View style={styles.row}>
      <View style={styles.rowIcon}>
        <Icon size={20} color={colors.onSurfaceVariant} strokeWidth={1.75} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: colors.surfaceContainerHigh, true: colors.primary }}
        thumbColor={colors.onPrimary}
      />
    </View>
  );
};

export const SettingsScreen: React.FC = () => {
  const [notifications, setNotifications] = useState(true);

  const styles = useStyles();
  const {mode, setMode} = useTheme();

  useEffect(() => {
    areRemindersEnabled().then(setNotifications);
  }, []);

  const handleRemindersChange = async (value: boolean) => {
    const enabled = await setRemindersEnabled(value);
    setNotifications(enabled);

    if (value && !enabled){
      Alert.alert(
        'Notifications are turned off',
        'Allow notification for HabitApp in your phone settings to get habit reminders.',
        [
          {text: 'Cancel', style: 'cancel'},
          {text: 'OpenSettings', onPress: () => Linking.openSettings()},
        ]
      );
    }

    if (enabled) {
      try {
        const habits = (await getHabits()).map(mapHabitDtoToHabit);
        await syncReminders(habits);
      } catch { 
      }
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>Settings</Text>
      </View>

      <Card style={styles.card}>
        <SettingsRow icon={Bell} label="Reminder notifications" value={notifications} onChange={handleRemindersChange} />
        <SettingsRow icon={Moon} label="Dark mode" value={mode === 'dark' } onChange={(on) => setMode(on ? 'dark' : 'light')} />
      </Card>

      <Card style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>HabitTrack NFC</Text>
      </Card>
    </ScrollView>
  );
};

const useStyles = makeStyles((c) => ({
  container: {
    flex: 1,
    backgroundColor: c.background,
  },
  content: {
    padding: theme.spacing.containerMargin,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 16,
  },
  subhead: {
    fontSize: 13,
    color: c.onSurfaceVariant,
    fontFamily: theme.fonts.label,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: c.onSurface,
    fontFamily: theme.fonts.headline,
  },
  card: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: c.surfaceContainer,
  },
  rowIcon: {
    marginRight: 12,
  },
  rowLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: c.onSurface,
    fontFamily: theme.fonts.body,
  },
  aboutCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  aboutTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: c.onSurface,
    fontFamily: theme.fonts.headline,
  },
  aboutText: {
    fontSize: 12,
    color: c.outline,
    marginTop: 4,
    fontFamily: theme.fonts.label,
  },
}));
