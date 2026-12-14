import React, { useCallback, useEffect, useState } from 'react';
import { AppState, BackHandler, StyleSheet, View, Text, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HabitListScreen } from '../screens/HabitListScreen';
import { HabitFormScreen } from '../screens/HabitFormScreen';
import { StatsScreen } from '../screens/StatsScreen';
import { HabitDetailScreen } from '../screens/HabitDetailScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { Habit } from '../types/habit';
import { theme } from '../theme';
import { LeaderboardScreen, Mode as RankingMode } from '../screens/LeaderboardScreen';
import { ChallengeFormScreen } from '../screens/ChallengeFormScreen';
import { FriendDto, countReceivedInvitations, getFriends } from '../api/friends';
import ChartColumn from 'lucide-react-native/icons/chart-column';
import House from 'lucide-react-native/icons/house';
import Settings from 'lucide-react-native/icons/settings';
import Trophy from 'lucide-react-native/icons/trophy';
import User from 'lucide-react-native/icons/user';
import type { LucideIcon } from 'lucide-react-native';
import { makeStyles, useTheme } from '../context/ThemeContext';

type Tab = 'home' | 'stats' | 'profile' | 'settings' | 'leaderboard';
type Overlay = 'none' | 'form' | 'edit' | 'detail' | 'challengeForm';

const TABS: { key: Tab; label: string; icon: LucideIcon }[] = [
  { key: 'home', label: 'Home', icon: House },
  { key: 'stats', label: 'Stats', icon: ChartColumn },
  { key: 'leaderboard', label: 'Ranking', icon: Trophy },
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'settings', label: 'Settings', icon: Settings },
];

interface TabNavigatorProps {
  onLogout: () => void;
}

export const TabNavigator: React.FC<TabNavigatorProps> = ({ onLogout }) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('home');
  const [overlay, setOverlay] = useState<Overlay>('none');
  const [selectedHabit, setSelectedHabit] = useState<Habit | null>(null);

  const [pendingInvites, setPendingInvites] = useState(0);
  const [rankingMode, setRankingMode] = useState<RankingMode>('streak');

  const updateInvites = useCallback((friends: FriendDto[]) => {
    setPendingInvites(countReceivedInvitations(friends));
  }, []);

  const refreshInvites = useCallback(() => {
    getFriends().then(updateInvites).catch(() => {});
  }, [updateInvites]);

  useEffect(() => {
    refreshInvites();
  }, [activeTab, refreshInvites]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshInvites();
      });
    return () => sub.remove();
  }, [refreshInvites]);

  const handleSelectHabit = (habit: Habit) => {
    setSelectedHabit(habit);
    setOverlay('detail');
  };

  const closeOverlay = () => setOverlay('none');

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (overlay === 'edit') {
        setOverlay('detail');
        return true;
      }
      if (overlay !== 'none') {
        setOverlay('none');
        return true;
      }
      if (activeTab !== 'home') {
        setActiveTab('home');
        return true;
      }
      return false;
    });
    return () => subscription.remove();
  }, [overlay, activeTab]);

  const renderTabScreen = () => {
    switch (activeTab) {
      case 'stats':
        return <StatsScreen />;
      case 'profile':
        return <ProfileScreen onLogout={onLogout} onFriendsChanged={updateInvites} />;
      case 'settings':
        return <SettingsScreen />;
      case 'leaderboard':
        return <LeaderboardScreen mode={rankingMode} onModeChange={setRankingMode} onCreateChallenge={() => setOverlay('challengeForm')} />;
      case 'home':
      default:
        return (
          <HabitListScreen
            onSelectHabit={handleSelectHabit}
            onAddNewHabit={() => setOverlay('form')}
          />
        );
    }
  };

  const renderScreen = () => {
    if (overlay === 'challengeForm') {
      return <ChallengeFormScreen onBack={closeOverlay} onCreated={closeOverlay} />;
    }
    if (overlay === 'form') {
      return <HabitFormScreen onBack={closeOverlay} onSaveHabit={closeOverlay} />;
    }
        if (overlay === 'edit' && selectedHabit) {
      return (
        <HabitFormScreen
          habit={selectedHabit}
          onBack={() => setOverlay('detail')}
          onSaveHabit={closeOverlay}
        />
      );
    }
    if (overlay === 'detail' && selectedHabit) {
      return (
        <HabitDetailScreen
          habit={selectedHabit}
          onBack={closeOverlay}
          onEdit={() => setOverlay('edit')}
        />
      );
    }
    return renderTabScreen();
  };

  return (
    <View
      style={[
        styles.safeArea,
        { paddingTop: insets.top, paddingBottom: insets.bottom, paddingLeft: insets.left, paddingRight: insets.right },
      ]}
    >
      <View style={styles.content}>{renderScreen()}</View>

      <View style={styles.tabBar}>
        {TABS.map((tab) => {
          const isActive = overlay === 'none' && activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.tabItem, isActive && styles.tabItemActive]}
              onPress={() => {
                setOverlay('none');
                setActiveTab(tab.key);
              }}
            >
              <View>
                <tab.icon
                size={22}
                color={isActive ? colors.primaryDark : colors.outline}
                strokeWidth={isActive ? 2.25 : 1.75}
              />
                {tab.key === 'profile' && pendingInvites > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>
                      {pendingInvites > 9 ? '9+' : pendingInvites}
                    </Text>
                  </View>
                )}
              </View>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const useStyles = makeStyles((c) => ({
  safeArea: {
    flex: 1,
    backgroundColor: c.background,
  },
  content: {
    flex: 1,
  },
  tabBar: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: c.surface,
    borderTopWidth: 1,
    borderTopColor: c.surfaceContainer,
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 4,
    ...theme.shadows.card,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: theme.borderRadius.lg,
  },
  tabItemActive: {
    backgroundColor: c.secondaryContainer,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    paddingHorizontal: 4,
    borderRadius: theme.borderRadius.full,
    backgroundColor: c.notification,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: c.onPrimary,
    fontSize: 10,
    fontWeight: '700',
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: c.outline,
    marginTop: 2,
    fontFamily: theme.fonts.label,
  },
  tabLabelActive: {
    color: c.primaryDark,
    fontWeight: '700',
  },
}));
