import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { GoogleSignInButton } from '@/components/ui/google-sign-in-button';
//import { WaveBackground } from '@/components/ui/wave-background';
import { HomeTheme } from '@/constants/palette';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';

export function SignInScreen() {
  const { signInWithGoogle, error } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handlePress() {
    setSubmitting(true);
    try {
      await signInWithGoogle();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.hero}>
        <Image
          source={require('@/assets/images/login/logo-login.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <ThemedText type="title" style={styles.sparkTitle}>
          SPARK
        </ThemedText>

        <ThemedText type="subtitle" style={styles.tagline}>
          One check-in away from a spark
        </ThemedText>

        <ThemedText type="small" themeColor="textSecondary" style={styles.subtitle}>
          Your one-stop shop for a mental reset.
        </ThemedText>
      </View>

      {!showLogin ? (
        <Pressable
          onPress={() => setShowLogin(true)}
          style={styles.getStartedButton}
          testID="get-started-button">
            <ThemedText style={styles.getStartedText}>Get Started</ThemedText>
        </Pressable>
      ) : (
        <View style={styles.loginCard}>
          <ThemedText type="smallBold" style={styles.cardHeading}>
            SPARK LOG-IN
          </ThemedText>
          <View style={[styles.headingUnderline, { backgroundColor: HomeTheme.accent }]} />
          <GoogleSignInButton onPress={handlePress} loading={submitting} />
          {error && <ThemedText style={styles.error}>{error}</ThemedText>}
        </View>
      )}
      <Image
        source={require('@/assets/images/login/cloud-login.png')}
        style={styles.cloudBackground}
        resizeMode="stretch"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    justifyContent: 'flex-start',
    backgroundColor: '#FCFAF7',
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 16,
    paddingTop: 0,
    gap: 0,
  },
  logo: {
    width: '100%',
    aspectRatio: 1,
    maxWidth: 390,
    marginBottom: 0,
    marginTop: 10,
  },
  sparkTitle: {
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '700',
    color: '#78A3E7',
    backgroundColor: '#FCFAF7',
    marginTop: -105,
    paddingHorizontal: 12,
    paddingVertical: 5,
    zIndex: 1,
  },
  tagline: {
    textAlign: 'center',
    color: '#4478BF',
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 28,
    marginTop: 50,
    maxWidth: 280,
  },
  subtitle: {
    textAlign: 'center',
    color: '#4478BF',
    fontSize: 14,
    fontWeight: '400',
    lineHeight: 20,
    marginTop: 24,
  },
  getStartedButton: {
    alignSelf: 'center',
    marginTop: 32,
    backgroundColor: '#E8EFF9',
    borderColor: '#4478BF',
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 22,
    paddingVertical: 10,
    zIndex: 1,
  },
  getStartedText: {
    color: '#4478BF',
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 28,
  }, 
  loginCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: Spacing.four,
    paddingHorizontal: Spacing.four,
    paddingVertical: 20,
    marginHorizontal: Spacing.four,
    marginBottom: Spacing.six,
    gap: Spacing.two,
    marginTop: 40,
    zIndex: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
  },
  cardHeading: {
    textAlign: 'center',
  },
  headingUnderline: {
    alignSelf: 'center',
    width: 32,
    height: 3,
    borderRadius: 2,
    marginBottom: Spacing.one,
  },
  error: {
    color: '#cf222e',
    textAlign: 'center',
  },
  cloudBackground: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    height: '55%',
    zIndex: -1,
  },
});
