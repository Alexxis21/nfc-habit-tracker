import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { theme } from '../../theme';
import { makeStyles, useTheme } from '../../context/ThemeContext';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'elevated' | 'flat' | 'outlined';
}

export const Card: React.FC<CardProps> = ({ children, style, variant = 'elevated' }) => {
  const styles = useStyles();
  const {colors} = useTheme();

  const getCardStyle = (): ViewStyle => {
    switch (variant) {
      case 'flat':
        return {
          backgroundColor: colors.surfaceContainer,
        };
      case 'outlined':
        return {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.outlineVariant,
        };
      case 'elevated':
      default:
        return {
          backgroundColor: colors.surface,
          ...theme.shadows.card,
        };
    }
  };

  return <View style={[styles.card, getCardStyle(), style]}>{children}</View>;
};

const useStyles = makeStyles(() => ({
  card: {
    borderRadius: theme.borderRadius.xl,
    padding: theme.spacing.cardPadding,
    marginVertical: 6,
    width: '100%',
  },
}));
