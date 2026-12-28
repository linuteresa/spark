import { Pressable, StyleSheet } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';

interface SelectableOptionProps {
  label: string;
  description?: string;
  selected: boolean;
  onPress: () => void;
}

export function SelectableOption({ label, description, selected, onPress }: SelectableOptionProps) {
  return (
    <Pressable onPress={onPress} style={[styles.option, selected ? styles.optionSelected : styles.optionIdle]}>
      <ThemedText
        type={description ? 'smallBold' : 'default'}
        style={{
          color: selected ? '#FFFFFF' : '#000000',
          textAlign: 'left',
        }}
      >
        {label}
      </ThemedText>
      {description && (
        <ThemedText
          type="small"
          style={{
            color: selected ? '#FFFFFF' : '#000000',
            fontWeight: 'normal',
          }}
        >
          {description}
        </ThemedText>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  option: {
    borderRadius: Spacing.four,
    padding: Spacing.three,
    gap: Spacing.half,
    borderWidth: 1,
  },
  optionIdle: {
    backgroundColor: '#FFFFFF',
    borderColor: '#0068D9',
  },
  optionSelected: {
    backgroundColor: '#0068D9',
    borderColor: '#0068D9',
  },
});
