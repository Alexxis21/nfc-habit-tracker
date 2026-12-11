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

interface SettingsRowProps {
  icon: LucideIcon;
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}

const SettingsRow: React.FC<SettingsRowProps> = ({ icon: Icon, label, value, onChange }) => (
  <View style={styles.row}>
    <View style={styles.rowIcon}>
      <Icon size={20} color={theme.colors.onSurfaceVariant} strokeWidth={1.75} />
    </View>
    <Text style={styles.rowLabel}>{label}</Text>
    <Switch
      value={value}
      onValueChange={onChange}
      trackColor={{ false: theme.colors.surfaceContainerHigh, true: theme.colors.primary }}
      thumbColor="#FFFFFF"
    />
  </View>
);

export const SettingsScreen: React.FC = () => {
  const [notifications, setNotifications] = useState(true);
  const [nfcAutoOpen, setNfcAutoOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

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
        <SettingsRow icon={Nfc} label="Auto-open after NFC scan" value={nfcAutoOpen} onChange={setNfcAutoOpen} />
        <SettingsRow icon={Moon} label="Dark mode" value={darkMode} onChange={setDarkMode} />
      </Card>

      <Card style={styles.aboutCard}>
        <Text style={styles.aboutTitle}>HabitTrack NFC</Text>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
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
    color: theme.colors.onSurfaceVariant,
    fontFamily: theme.fonts.label,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.colors.onSurface,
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
    borderBottomColor: theme.colors.surfaceContainer,
  },
  rowIcon: {
    marginRight: 12,
  },
  rowLabel: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    color: theme.colors.onSurface,
    fontFamily: theme.fonts.body,
  },
  aboutCard: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  aboutTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.colors.onSurface,
    fontFamily: theme.fonts.headline,
  },
  aboutText: {
    fontSize: 12,
    color: theme.colors.outline,
    marginTop: 4,
    fontFamily: theme.fonts.label,
  },
});
