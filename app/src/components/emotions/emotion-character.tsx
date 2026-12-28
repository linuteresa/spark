import { Image, type ImageSourcePropType } from 'react-native';

import type { Emotion } from '@/lib/types';

const CHARACTERS: Record<Emotion, ImageSourcePropType> = {
  anxious: require('@/assets/images/emotions/anxious-char.png'),
  sad: require('@/assets/images/emotions/sad-char.png'),
  frustrated: require('@/assets/images/emotions/frustrated-char.png'),
  calm: require('@/assets/images/emotions/calm-char.png'),
  happy: require('@/assets/images/emotions/happy-char.png'),
};

interface EmotionCharacterProps {
  emotion: Emotion;
  size?: number;
}

export function EmotionCharacter({ emotion, size = 72 }: EmotionCharacterProps) {
  return (
    <Image source={CHARACTERS[emotion]} style={{ width: size, height: size }} resizeMode="contain" />
  );
}
