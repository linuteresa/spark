import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { MoveAnimation, type MoveKind } from '@/components/recharge/move-animation';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { RechargeTheme } from '@/constants/palette';
import { Spacing } from '@/constants/theme';

interface MovePrompt {
  id: string;
  kind: MoveKind;
  label: string;
  seconds: number;
}

const PROMPTS: MovePrompt[] = [
  { id: 'stretch', kind: 'stretch', label: 'Stand and stretch your arms overhead', seconds: 60 },
  { id: 'shoulders', kind: 'shoulders', label: 'Roll your shoulders and neck slowly', seconds: 45 },
  { id: 'walk', kind: 'walk', label: 'Walk to the nearest window and back', seconds: 90 },
  { id: 'shake', kind: 'shake', label: 'Shake out your hands and legs', seconds: 30 },
];

function CountdownTimer({ prompt, onExit }: { prompt: MovePrompt; onExit: () => void }) {
  const [remaining, setRemaining] = useState(prompt.seconds);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((r) => r - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  return (
    <View style={styles.timerContainer}>
      <MoveAnimation kind={prompt.kind} size={160} />
      <ThemedText type="title">{remaining}s</ThemedText>
      <ThemedText type="default" style={styles.timerLabel}>
        {prompt.label}
      </ThemedText>
      <Button label={remaining === 0 ? 'Done' : 'Stop'} onPress={onExit} color={RechargeTheme.accent} />
    </View>
  );
}

export function MoveTab() {
  const [active, setActive] = useState<MovePrompt | null>(null);

  if (active) {
    return <CountdownTimer prompt={active} onExit={() => setActive(null)} />;
  }

  return (
    <View style={styles.list}>
      {PROMPTS.map((prompt) => (
        <Pressable
          key={prompt.id}
          onPress={() => setActive(prompt)}
          style={styles.card}>
          <MoveAnimation kind={prompt.kind} size={56} />
          <View style={styles.cardText}>
            <ThemedText type="smallBold" style={styles.cardTitle}>
              {prompt.label}
            </ThemedText>

            <ThemedText type="small" style={styles.cardDuration}>
              {prompt.seconds}s
            </ThemedText>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 16,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    borderRadius: 28,
    backgroundColor: '#FFFFFF',
    borderColor: '#FFBF00',
    borderWidth: 1.5,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  cardText: {
    flex: 1,
    gap: Spacing.one,
  },
  cardTitle: {
    fontSize: 15,
    lineHeight: 24,
    fontWeight: '700',
    color: '#000000',
  },
  cardDuration: {
    fontSize: 16,
    lineHeight: 22,
    color: RechargeTheme.textSecondary,
  },
  timerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    paddingVertical: Spacing.six,
  },
  timerLabel: {
    textAlign: 'center',
  },
});
