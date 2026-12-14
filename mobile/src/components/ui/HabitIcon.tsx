import React from 'react';
import { Text } from 'react-native';
import BookOpen from 'lucide-react-native/icons/book-open';
import Brain from 'lucide-react-native/icons/brain';
import Dog from 'lucide-react-native/icons/dog';
import Droplet from 'lucide-react-native/icons/droplet';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Footprints from 'lucide-react-native/icons/footprints';
import Grid3x3 from 'lucide-react-native/icons/grid-3x3';
import Languages from 'lucide-react-native/icons/languages';
import MonitorOff from 'lucide-react-native/icons/monitor-off';
import PersonStanding from 'lucide-react-native/icons/person-standing';
import Pill from 'lucide-react-native/icons/pill';
import Smile from 'lucide-react-native/icons/smile';
import Sun from 'lucide-react-native/icons/sun';
import Wind from 'lucide-react-native/icons/wind';
import type { LucideIcon } from 'lucide-react-native';
import { useTheme } from '../../context/ThemeContext';

const ICON_BY_EMOJI: Record<string, LucideIcon> = {
  '💧': Droplet,
  '☀️': Sun,
  '💊': Pill,
  '📖': BookOpen,
  '🌍': Languages,
  '🔢': Grid3x3,
  '🪥': Smile,
  '🏋️': Dumbbell,
  '🦮': Dog,
  '🧠': Brain,
  '🧘': Wind,
  '🧘‍♀️': PersonStanding,
  '📵': MonitorOff,
  '🚶': Footprints,
};

const normalize = (emoji: string) => emoji.replace(/\uFE0F/g, '').trim();

const ICONS = new Map(Object.entries(ICON_BY_EMOJI).map(([emoji, icon]) => [normalize(emoji), icon]));

interface HabitIconProps {
  emoji: string;
  size?: number;
  color?: string;
}

export const HabitIcon: React.FC<HabitIconProps> = ({ emoji, size = 22, color: colorProp }) => {
  const { colors } = useTheme();
  const color = colorProp ?? colors.primaryDark;
  const Icon = ICONS.get(normalize(emoji));
  if (!Icon) {
    return <Text style={{ fontSize: size }}>{emoji}</Text>;
  }
  return <Icon size={size} color={color} strokeWidth={1.75} />;
};