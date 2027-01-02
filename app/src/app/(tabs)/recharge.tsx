import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { BreatheTab } from '@/components/recharge/breathe-tab';
import { JournalTab } from '@/components/recharge/journal-tab';
import { MoveTab } from '@/components/recharge/move-tab';
import { ThemedText } from '@/components/themed-text';
import { ScreenContainer } from '@/components/ui/screen-container';
import { RechargeTheme } from '@/constants/palette';
const CloudsBackground = require('@/assets/images/recharge/clouds-recharge.png');

type Segment = 'breathe' | 'move' | 'journal';

const SEGMENTS: { value: Segment; label: string }[] = [
  { value: 'breathe', label: 'Breathe' },
  { value: 'move', label: 'Move' },
  { value: 'journal', label: 'Journal' },
];

export default function RechargeScreen() {
  const { tab } = useLocalSearchParams<{ tab?: string }>();
  const [segment, setSegment] = useState<Segment>(tab === 'journal' ? 'journal' : 'breathe');

  return (
    <ScreenContainer backgroundColor={RechargeTheme.background}>
      <LinearGradient
        colors={[
          RechargeTheme.gradientTop,
          RechargeTheme.background,
          RechargeTheme.background,
        ]}
        locations={[0, 0.20, 1]}
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
      />

      <Image
        source={CloudsBackground}
        style={styles.cloudBackground}
        resizeMode="contain"
      />

      <ThemedText type="title" style={styles.title}>
        Recharge
      </ThemedText>

      <View style={styles.toggleRow}>

        {SEGMENTS.map((s) => {
          const isActive = segment === s.value;
          return (
            <Pressable
              key={s.value}
              onPress={() => setSegment(s.value)}
              style={[styles.toggle, isActive && styles.activeToggle]}>
              <ThemedText
                type="small"
                style={isActive ? styles.activeLabel : styles.inactiveLabel}>
                {s.label}
              </ThemedText>
            </Pressable>
          );
        })}
      </View>

      {segment === 'breathe' && <BreatheTab />}
      {segment === 'move' && <MoveTab />}
      {segment === 'journal' && <JournalTab />}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  cloudBackground: {
    position: 'absolute',
    top: 80,
    left: 50,
    width: '100%',
    height: 250,
    transform: [{ scale: 4 }],
  },
  title: {
    color: '#000000',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: '#f7e8ba',
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    padding: 3,
    marginBottom: 32,
  },
  toggle: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeToggle: {
    backgroundColor: '#FFFFFF',
    borderColor: '#F8E5AA',
  },
  activeLabel: {
    color: '#51400E',
    fontWeight: '700',
  },
  inactiveLabel: {
    color: '#777777',
    fontWeight: '500',
  },
});
