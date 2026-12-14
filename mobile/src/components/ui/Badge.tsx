import React from 'react';
import { StyleSheet, Text, View, ViewStyle, TextStyle } from 'react-native';
import { theme } from '../../theme';
import type { LucideIcon } from 'lucide-react-native';
import { makeStyles, useTheme } from '../../context/ThemeContext';

interface BadgeProps {
  label: string;
  color?: string;
  backgroundColor?: string;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: LucideIcon;
}

export const Badge: React.FC<BadgeProps> = ({
  label,
  color: colorProp,
  backgroundColor: backgroundProp,
  style,
  textStyle,
  icon: Icon,
}) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const color = colorProp ?? colors.primaryDark;
  const backgroundColor = backgroundProp ?? colors.secondaryContainer;
  return (
    <View style={[styles.badge, { backgroundColor }, style]}>
      <View style={styles.content}>
        {Icon && <Icon size={14} color={color} strokeWidth={2} />}
        <Text style={[styles.text, { color }, textStyle]}>{label}</Text>
      </View>
    </View>
  );
};

const useStyles = makeStyles(() => ({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: theme.borderRadius.full,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: theme.fonts.label,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
}));
