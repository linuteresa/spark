import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Spacing } from '@/constants/theme';
const BreathingCharacter = require('@/assets/images/recharge/breathing-character.png');

interface BreathingPattern {
  id: string;
  label: string;
  description: string;
  phases: { label: string; seconds: number }[];
}

const PATTERNS: BreathingPattern[] = [
  {
    id: 'box',
    label: 'Box Breathing',
    description: '4-4-4-4, steady and grounding.',
    phases: [
      { label: 'Breathe in', seconds: 4 },
      { label: 'Hold', seconds: 4 },
      { label: 'Breathe out', seconds: 4 },
      { label: 'Hold', seconds: 4 },
    ],
  },
  {
    id: '4-7-8',
    label: '4-7-8 Relaxation',
    description: 'Slower exhale to calm the body.',
    phases: [
      { label: 'Breathe in', seconds: 4 },
      { label: 'Hold', seconds: 7 },
      { label: 'Breathe out', seconds: 8 },
    ],
  },
  {
    id: 'simple',
    label: 'Simple Deep Breath',
    description: '4-4, easy to repeat anywhere.',
    phases: [
      { label: 'Breathe in', seconds: 4 },
      { label: 'Breathe out', seconds: 4 },
    ],
  },
];

function BreathingVisual({ pattern, onExit }: { pattern: BreathingPattern; onExit: () => void }) {
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [scale] = useState(() => new Animated.Value(0.6));

  useEffect(() => {
    let cancelled = false;

    function runPhase(index: number) {
      if (cancelled) return;
      const phase = pattern.phases[index];
      const growing = phase.label === 'Breathe in';
      const shrinking = phase.label === 'Breathe out';

      if (growing) {
        Animated.timing(scale, {
          toValue: 1,
          duration: phase.seconds * 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }).start();
      } else if (shrinking) {
        Animated.timing(scale, {
          toValue: 0.6,
          duration: phase.seconds * 1000,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }).start();
      }

      setPhaseIndex(index);

      setTimeout(() => {
        if (!cancelled) runPhase((index + 1) % pattern.phases.length);
      }, phase.seconds * 1000);
    }

    runPhase(0);
    return () => {
      cancelled = true;
    };
  }, [pattern, scale]);

  return (
    <View style={styles.visualContainer}>
      <Animated.Image
        source={BreathingCharacter}
        style={[
          styles.breathingCharacter,
          { transform: [{ scale }] },
        ]}
        resizeMode="contain"
      />
      <ThemedText type="subtitle" style={styles.phaseLabel}>
        {pattern.phases[phaseIndex].label}
      </ThemedText>

      <ThemedText style={styles.patternLabel}>
        {pattern.label} {pattern.phases.map((phase) => phase.seconds).join('–')}
      </ThemedText>

      <Button label="Done" onPress={onExit} color="#0075FF" />
    </View>
  );
}

export function BreatheTab() {
  const [active, setActive] = useState<BreathingPattern | null>(null);

  if (active) {
    return <BreathingVisual pattern={active} onExit={() => setActive(null)} />;
  }

  return (
    <View style={styles.list}>
      {PATTERNS.map((pattern) => (
        <Pressable
          key={pattern.id}
          onPress={() => setActive(pattern)}
          style={({ pressed }) => [
            styles.card,
            pressed && styles.cardSelected,
          ]}>
          <ThemedText type="smallBold">{pattern.label}</ThemedText>
          <ThemedText type="small" style={{ color: '#666666' }}>
            {pattern.description}
          </ThemedText>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 18,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#B5B5B5',
    paddingHorizontal: 24,
    paddingVertical: 24,
    gap: 6,
  },
  cardSelected: {
    borderColor: '#E8B900',
    borderWidth: 2,
  },
  visualContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.five,
    paddingVertical: Spacing.six,
    marginTop: -70,
  },
  breathingCharacter: {
    width: 280,
    height: 280,
  },
  phaseLabel: {
    textAlign: 'center',
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
  },
  patternLabel: {
    textAlign: 'center',
    fontSize: 16,
    color: '#999999',
  },
});
