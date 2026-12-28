import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Image, View, ScrollView } from 'react-native';

import { EnergyStep } from '@/components/check-in/energy-step';
import { MoodStep } from '@/components/check-in/mood-step';
import { PillarStep } from '@/components/check-in/pillar-step';
import { SubstressorStep } from '@/components/check-in/substressor-step';
import { ThemedText } from '@/components/themed-text';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Spacing } from '@/constants/theme';
import { supabase } from '@/lib/supabase';
import type { Emotion, EnergyLevel, Pillar } from '@/lib/types';

type Step = 'mood' | 'energy' | 'pillar' | 'substressor';

const STEPS = ['mood', 'energy', 'pillar', 'substressor'];

export default function CheckInScreen() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('mood');
  const [emotion, setEmotion] = useState<Emotion | null>(null);
  const [energyLevel, setEnergyLevel] = useState<EnergyLevel | null>(null);
  const [pillar, setPillar] = useState<Pillar | null>(null);
  const [substressorCode, setSubstressorCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!emotion || !energyLevel || !pillar || !substressorCode) return;
    setSubmitting(true);
    setError(null);
    try {
      const { error: fnError } = await supabase.functions.invoke('checkin-ai-note', {
        body: {
          emotion,
          energy_level: energyLevel,
          pillar,
          substressor_code: substressorCode,
        },
      });
      if (fnError) throw fnError;

      setStep('mood');
      setEmotion(null);
      setEnergyLevel(null);
      setPillar(null);
      setSubstressorCode(null);
      router.push('/(tabs)');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <ScreenContainer scroll={false}>
      <View style={styles.clouds} pointerEvents="none">
        <Image
          source={require('@/assets/images/check-in/clouds-check-in.png')}
          style={{ width: '100%', height: '100%' }}
          resizeMode="contain"
          accessible={false}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
      <View style={styles.progressContainer}>
        {STEPS.map((stepName, index) => (
          <View
            key={stepName}
            style={[
              styles.progressDot,
              index <= STEPS.indexOf(step) && styles.activeDot,
            ]}
          />
        ))}
      </View>

      {step === 'mood' && (
        <MoodStep value={emotion} onChange={setEmotion} onNext={() => setStep('energy')} />
      )}
      {step === 'energy' && (
        <EnergyStep
          value={energyLevel}
          onChange={setEnergyLevel}
          onNext={() => setStep('pillar')}
          onBack={() => setStep('mood')}
        />
      )}
      {step === 'pillar' && (
        <PillarStep
          value={pillar}
          onChange={setPillar}
          onNext={() => setStep('substressor')}
          onBack={() => setStep('energy')}
        />
      )}
      {step === 'substressor' && pillar && (
        <SubstressorStep
          pillar={pillar}
          value={substressorCode}
          onChange={setSubstressorCode}
          onSubmit={submit}
          onBack={() => setStep('pillar')}
          submitting={submitting}
        />
      )}
      {error && (
        <ThemedText style={styles.error}>{error}</ThemedText>
      )}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  error: {
    color: '#cf222e',
    marginTop: Spacing.two,
  },

  scrollContent: {
    flexGrow: 1,
    paddingBottom: 110,
  },

  clouds: {
    position: 'absolute',
    bottom: '-80%',
    left: 0,
    right: 0,
    width: '100%',
    height: '100%',
    opacity: 1,
    transform: [{ scale: 1.8 }],
    transformOrigin: 'center bottom',
  },

  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 40,
  },

  progressDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },

  activeDot: {
    backgroundColor: '#0068D9',
    borderColor: '#0068D9',
  },
});
