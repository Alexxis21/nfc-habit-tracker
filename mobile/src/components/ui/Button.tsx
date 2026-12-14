import React from 'react';
import { StyleSheet, Text, TouchableOpacity, ActivityIndicator, ViewStyle, TextStyle, View } from 'react-native';
import { theme } from '../../theme';
import type { LucideIcon } from 'lucide-react-native';
import { makeStyles, useTheme } from '../../context/ThemeContext';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  disabled?: boolean;
  icon?: LucideIcon;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  icon: Icon,
  style,
  textStyle,
}) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const getVariantStyle = (): ViewStyle => {
    switch (variant) {
      case 'secondary':
        return {
          backgroundColor: colors.secondaryContainer,
        };
      case 'outline':
        return {
          backgroundColor: 'transparent',
          borderWidth: 1.5,
          borderColor: colors.primary,
        };
      case 'danger':
        return {
          backgroundColor: colors.error,
        };
      case 'primary':
      default:
        return {
          backgroundColor: colors.primary,
          ...theme.shadows.active,
        };
    }
  };

  const getTextStyle = (): TextStyle => {
    switch (variant) {
      case 'secondary':
        return { color: colors.onSurface };
      case 'outline':
        return { color: colors.primary };
      case 'danger':
        return { color: colors.onPrimary };
      case 'primary':
      default:
        return { color: colors.onPrimary };
    }
  };

  const getSizeStyle = (): ViewStyle => {
    switch (size) {
      case 'sm':
        return { paddingVertical: 8, paddingHorizontal: 14, borderRadius: theme.borderRadius.md };
      case 'lg':
        return { paddingVertical: 16, paddingHorizontal: 28, borderRadius: theme.borderRadius.xl };
      case 'md':
      default:
        return { paddingVertical: 12, paddingHorizontal: 20, borderRadius: theme.borderRadius.lg };
    }
  };

  return (
    <TouchableOpacity
      style={[
        styles.base,
        getVariantStyle(),
        getSizeStyle(),
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? colors.primary : colors.onPrimary} />
      ) : (
        <View style={styles.content}>
          {Icon && <Icon size={18} color={getTextStyle().color as string} strokeWidth={2} />}
          <Text style={[styles.text, getTextStyle(), textStyle]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const useStyles = makeStyles(() => ({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  disabled: {
    opacity: 0.5,
  },
  text: {
    fontSize: 16,
    fontWeight: '600',
    fontFamily: theme.fonts.headline,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
}));
