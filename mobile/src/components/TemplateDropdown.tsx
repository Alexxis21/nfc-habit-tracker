import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { theme } from '../theme';
import { HabitTemplateDto } from '../api/habits';
import { TIME_OF_DAY_LABELS } from '../types/habit';
import { HabitIcon } from './ui/HabitIcon';
import Check from 'lucide-react-native/icons/check';
import ChevronDown from 'lucide-react-native/icons/chevron-down';
import ChevronUp from 'lucide-react-native/icons/chevron-up';
import Lock from 'lucide-react-native/icons/lock';
import { makeStyles, useTheme } from '../context/ThemeContext';

interface TemplateDropdownProps {
  templates: HabitTemplateDto[];
  selectedId: number | null;
  onSelect: (template: HabitTemplateDto) => void;
  locked?: boolean;
  placeholder?: string;
}

export const TemplateDropdown: React.FC<TemplateDropdownProps> = ({
  templates,
  selectedId,
  onSelect,
  locked = false,
  placeholder = 'Choose a habit',
}) => {
  const styles = useStyles();
  const { colors } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const selected = templates.find((t) => t.id === selectedId);

  const handleSelect = (template: HabitTemplateDto) => {
    setIsOpen(false);
    onSelect(template);
  };

  const subtitle = (t: HabitTemplateDto) => `${t.category} • ${TIME_OF_DAY_LABELS[t.defaultTimeOfDay]}`;

  return (
    <View>
      <TouchableOpacity
        style={styles.header}
        onPress={() => setIsOpen(!isOpen)}
        activeOpacity={0.8}
        disabled={locked}
      >
        <View style={styles.left}>
          <View style={styles.iconCircle}>
            {selected && <HabitIcon emoji={selected.icon} />}
          </View>
          <View style={styles.info}>
            <Text style={styles.selectedTitle}>{selected?.title ?? placeholder}</Text>
            {selected && <Text style={styles.selectedSub}>{subtitle(selected)}</Text>}
          </View>
        </View>
          {locked
          ? <Lock size={16} color={colors.outline} />
          : isOpen
            ? <ChevronUp size={18} color={colors.primaryDark} />
            : <ChevronDown size={18} color={colors.primaryDark} />}
      </TouchableOpacity>

      {isOpen && !locked && (
        <View style={styles.list}>
          {templates.map((item) => {
            const isSelected = item.id === selectedId;
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.option, isSelected && styles.optionActive]}
                onPress={() => handleSelect(item)}
              >
                <View style={styles.optionEmoji}><HabitIcon emoji={item.icon} size={20} /></View>
                <View style={styles.info}>
                  <Text style={[styles.optionTitle, isSelected && styles.optionTitleActive]}>{item.title}</Text>
                  <Text style={styles.optionSub}>{subtitle(item)}</Text>
                </View>
                {isSelected && <Text style={styles.checkMark}><Check size={16} color={colors.primaryDark} /></Text>}
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

const useStyles = makeStyles((c) => ({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: c.surfaceContainer,
    borderWidth: 1.5,
    borderColor: c.primaryDark,
    borderRadius: theme.borderRadius.lg,
    padding: 12,
  },
  left: { flexDirection: 'row', alignItems: 'center', flex: 1 },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconEmoji: { fontSize: 22 },
  info: { flex: 1 },
  selectedTitle: { fontSize: 15, fontWeight: '700', color: c.onSurface, fontFamily: theme.fonts.headline },
  selectedSub: { fontSize: 12, color: c.onSurfaceVariant, marginTop: 2, fontFamily: theme.fonts.label },
  arrow: { fontSize: 14, color: c.primaryDark, fontWeight: '800', paddingLeft: 8 },
  list: {
    backgroundColor: c.surface,
    borderWidth: 1,
    borderColor: c.outlineVariant,
    borderRadius: theme.borderRadius.lg,
    marginTop: 8,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: c.surfaceContainer,
  },
  optionActive: { backgroundColor: c.accentSurface },
  optionEmoji: { marginRight: 12 },
  optionTitle: { fontSize: 14, fontWeight: '600', color: c.onSurface, fontFamily: theme.fonts.body },
  optionTitleActive: { color: c.primaryDark, fontWeight: '700' },
  optionSub: { fontSize: 11, color: c.outline, marginTop: 2, fontFamily: theme.fonts.label },
  checkMark: { fontSize: 16, color: c.primaryDark, fontWeight: '800' },
}));