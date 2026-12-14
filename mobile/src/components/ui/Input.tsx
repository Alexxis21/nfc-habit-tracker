import React, { useState } from 'react';
import { StyleSheet, Text, TextInput, View, TextInputProps } from 'react-native';
import { theme } from '../../theme';
import type { LucideIcon } from 'lucide-react-native';
import { makeStyles, useTheme } from '../../context/ThemeContext';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  icon?: LucideIcon;
}

export const Input: React.FC<InputProps> = ({ label, error, icon: Icon, style, ...props }) => {
  const styles = useStyles();
  const { colors, mode } = useTheme();
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.focusedWrapper,
          !!error && styles.errorWrapper,
        ]}
      >
        {Icon && (
          <View style={styles.icon}>
            <Icon size={18} color={isFocused ? colors.primary : colors.outline} />
          </View>
        )}
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.outline}
          keyboardAppearance={mode}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

const useStyles = makeStyles((c) => ({
  container: {
    marginVertical: 8,
    width: '100%',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: c.onSurface,
    marginBottom: 6,
    fontFamily: theme.fonts.label,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: c.surfaceContainer,
    borderRadius: theme.borderRadius.lg,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: 'transparent',
    height: 52,
  },
  focusedWrapper: {
    borderColor: c.primary,
    backgroundColor: c.surface,
  },
  errorWrapper: {
    borderColor: c.error,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: c.onSurface,
    fontFamily: theme.fonts.body,
  },
  errorText: {
    fontSize: 12,
    color: c.error,
    marginTop: 4,
    fontFamily: theme.fonts.label,
  },
}));
