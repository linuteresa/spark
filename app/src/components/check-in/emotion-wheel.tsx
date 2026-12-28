import { useRef } from 'react';
import {
  ScrollView,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native';

import { EmotionCharacter } from '@/components/emotions/emotion-character';
import { ThemedText } from '@/components/themed-text';
import { HomeTheme } from '@/constants/palette';
import { EMOTIONS, type Emotion } from '@/lib/types';

const ITEM_WIDTH = 150;
const SELECTED_SIZE = 150;
const UNSELECTED_SIZE = 100;

interface EmotionWheelProps {
  value: Emotion | null;
  onChange: (emotion: Emotion) => void;
}

export function EmotionWheel({ value, onChange }: EmotionWheelProps) {
  const scrollRef = useRef<ScrollView>(null);
  const { width } = useWindowDimensions();

  const carouselWidth = Math.min(width - 48, 400);
  const sidePadding = (carouselWidth - ITEM_WIDTH) / 2;

  const selectedEmotion = EMOTIONS.find(
    (emotion) => emotion.value === value
  );

  // Move the tapped character into the center.
  function selectEmotion(index: number) {
    onChange(EMOTIONS[index].value);

    scrollRef.current?.scrollTo({
      x: index * ITEM_WIDTH,
      animated: true,
    });
  }

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={ITEM_WIDTH}
        decelerationRate="fast"
        style={{ width: carouselWidth }}
        contentContainerStyle={{
          paddingHorizontal: Math.max(0, sidePadding),
        }}
        onScroll={(event) => {
          const scrollPosition = event.nativeEvent.contentOffset.x;
          const index = Math.round(scrollPosition / ITEM_WIDTH);

          if (index >= 0 && index < EMOTIONS.length) {
            if (EMOTIONS[index].value !== value) {
              onChange(EMOTIONS[index].value);
            }
          }
        }}
        scrollEventThrottle={16}
      >
        {EMOTIONS.map((emotion, index) => {
          const isSelected = value === emotion.value;

          let characterSize = UNSELECTED_SIZE;

          if (isSelected) {
            characterSize = SELECTED_SIZE;
          }

          return (
            <Pressable
              key={emotion.value}
              onPress={() => selectEmotion(index)}
              style={styles.characterSlot}
              accessibilityRole="button"
              accessibilityLabel={emotion.label}
              accessibilityState={{ selected: isSelected }}
            >
              <EmotionCharacter
                emotion={emotion.value}
                size={characterSize}
              />
            </Pressable>
          );
        })}
      </ScrollView>

      {selectedEmotion ? (
        <View style={styles.labelPill}>
          <ThemedText type="smallBold">
            {selectedEmotion.label}
          </ThemedText>
        </View>
      ) : (
        <ThemedText type="small">
          Swipe or tap to choose an emotion
        </ThemedText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: 16,
  },

  characterSlot: {
    width: ITEM_WIDTH,
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },

  labelPill: {
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: HomeTheme.accent,
    backgroundColor: '#FFFFFF',
  },
});