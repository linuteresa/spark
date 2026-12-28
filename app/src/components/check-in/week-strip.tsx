import { StyleSheet, View, useWindowDimensions } from 'react-native';

import { ThemedText } from '@/components/themed-text';

const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function WeekStrip() {
  const { width } = useWindowDimensions();
  const dayWidth = (width - 48) / 6;
  const today = new Date();
  const monthAndYear = today.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - 3);

  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    return date;
  });

  return (
    <View style={styles.container}>
      <ThemedText style={styles.monthHeading}>
        {monthAndYear}
      </ThemedText>

      <View style={styles.row}>
      {days.map((date, i) => {
  const isToday = date.toDateString() === today.toDateString();

  return (
    <View
      key={i}
      style={[styles.day, { width: dayWidth }, isToday && styles.today]}
    >
          <ThemedText style={[styles.dayText, isToday && styles.todayText]}>
            {DAY_LABELS[date.getDay()]}
          </ThemedText>

          <ThemedText style={[styles.dayText, isToday && styles.todayText]}>
            {date.getDate()}
          </ThemedText>
        </View>
      );
    })}
    </View>
  </View>
  );
}

const styles = StyleSheet.create({
  container: {
  alignItems: 'center',
  gap: 20,
  paddingTop: 20,
  overflow: 'hidden',
  width: '100%',
},

  row: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
},

  monthHeading: {
    fontSize: 18,
    fontWeight: '400',
    textAlign: 'center',
    color: '#222222',
  },

  day: {
    height: 64,
    borderRadius: 20,
    backgroundColor: '#EEEEF0',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    flexShrink: 0,
},

dayText: {
  fontSize: 14,
  fontWeight: '500',
  lineHeight: 20,
  color: '#222222',
},

today: {
  backgroundColor: '#FFFFFF',
  borderWidth: 1.5,
  borderColor: '#5B8DEF',
},

todayText: {
  color: '#5B8DEF',
},
});
