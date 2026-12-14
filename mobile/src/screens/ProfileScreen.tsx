import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import { theme } from '../theme';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { FriendsSection } from '../components/FriendsSection';
import { FriendDto } from '../api/friends';
import { makeStyles, useTheme } from '../context/ThemeContext';

interface ProfileScreenProps {
  onLogout: () => void;
  onFriendsChanged?: (friends: FriendDto[]) => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({ onLogout, onFriendsChanged }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const { user } = useAuth();
  const displayName = user?.displayName ?? '';
  const avatarInitial = displayName.charAt(0).toUpperCase() || '?';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={styles.subhead}>Your Account</Text>
        <Text style={styles.title}>Profile</Text>
      </View>

      <Card style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{avatarInitial}</Text>
        </View>
        <Text style={styles.name}>{displayName}</Text>
        <Text style={styles.email}>{user?.email}</Text>
      </Card>

      <FriendsSection onFriendsChanged={onFriendsChanged} />


      <Button
        title="Log out"
        onPress={onLogout}
        variant="outline"
        style={styles.logoutButton}
        textStyle={{ color: colors.error }}
      />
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
  profileCard: {
    alignItems: 'center',
    paddingVertical: 28,
    marginBottom: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 30,
    fontWeight: '800',
    color: c.onPrimary,
    fontFamily: theme.fonts.headline,
  },
  name: {
    fontSize: 18,
    fontWeight: '800',
    color: c.onSurface,
    fontFamily: theme.fonts.headline,
  },
  email: {
    fontSize: 13,
    color: c.onSurfaceVariant,
    marginTop: 2,
    fontFamily: theme.fonts.label,
  },
  logoutButton: {
    marginTop: 24,
    borderColor: c.error,
  },
}));
