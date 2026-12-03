import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fromDateKey, MONTHS, startOfDay, toDateKey } from '../utils/dates';
import { colors, radius } from '../theme';

interface Props {
  visible: boolean;
  value?: string; // 'YYYY-MM-DD'
  onSelect: (key: string) => void;
  onClose: () => void;
}

const LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

// Calendário simples (sem biblioteca extra). Só deixa escolher de hoje em diante.
export function DatePickerModal({ visible, value, onSelect, onClose }: Props) {
  const [month, setMonth] = useState(() => {
    const base = value ? fromDateKey(value) : new Date();
    return new Date(base.getFullYear(), base.getMonth(), 1);
  });

  useEffect(() => {
    if (visible) {
      const base = value ? fromDateKey(value) : new Date();
      setMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    }
  }, [visible, value]);

  const today = startOfDay(new Date());
  const todayKey = toDateKey(today);
  const year = month.getFullYear();
  const m = month.getMonth();
  const offset = (new Date(year, m, 1).getDay() + 6) % 7; // semana começa na segunda
  const total = new Date(year, m + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: total }, (_, i) => i + 1),
  ];

  const canGoBack = year > today.getFullYear() || m > today.getMonth();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.card} onPress={() => {}}>
          <View style={styles.header}>
            <Pressable
              onPress={() => canGoBack && setMonth(new Date(year, m - 1, 1))}
              hitSlop={10}
              style={styles.navBtn}
            >
              <Text style={[styles.nav, !canGoBack && styles.navDisabled]}>‹</Text>
            </Pressable>
            <Text style={styles.title}>
              {MONTHS[m]} {year}
            </Text>
            <Pressable onPress={() => setMonth(new Date(year, m + 1, 1))} hitSlop={10} style={styles.navBtn}>
              <Text style={styles.nav}>›</Text>
            </Pressable>
          </View>

          <View style={styles.row}>
            {LETTERS.map((l, i) => (
              <Text key={i} style={styles.letter}>
                {l}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((day, i) => {
              if (day === null) return <View key={i} style={styles.cell} />;
              const key = toDateKey(new Date(year, m, day));
              const past = key < todayKey;
              const selected = key === value;
              const isToday = key === todayKey;
              return (
                <Pressable
                  key={i}
                  style={styles.cell}
                  disabled={past}
                  onPress={() => onSelect(key)}
                >
                  <View
                    style={[
                      styles.day,
                      isToday && styles.dayToday,
                      selected && styles.daySelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        past && styles.dayPast,
                        selected && styles.dayTextSelected,
                      ]}
                    >
                      {day}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </View>

          <Pressable onPress={onClose} style={styles.cancel}>
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(31,42,38,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: 16,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  navBtn: { paddingHorizontal: 12 },
  nav: { fontSize: 26, color: colors.primary, fontWeight: '700' },
  navDisabled: { color: colors.border },
  title: { fontSize: 16, fontWeight: '700', color: colors.text },
  row: { flexDirection: 'row' },
  letter: { width: '14.2857%', textAlign: 'center', fontSize: 12, color: colors.textFaint, marginBottom: 6 },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: '14.2857%', height: 40, alignItems: 'center', justifyContent: 'center' },
  day: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  dayToday: { borderWidth: 1.5, borderColor: colors.primary },
  daySelected: { backgroundColor: colors.primary },
  dayText: { fontSize: 14, color: colors.text },
  dayPast: { color: colors.border },
  dayTextSelected: { color: '#fff', fontWeight: '700' },
  cancel: { alignSelf: 'center', paddingVertical: 10, paddingHorizontal: 20, marginTop: 6 },
  cancelText: { color: colors.textMuted, fontWeight: '600' },
});
