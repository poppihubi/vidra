import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  AREA_LABELS,
  Quadrant,
  QUADRANT_LABELS,
  QUADRANT_ORDER,
  TaskArea,
} from '../types/task';
import { addDays, dueLabel, toDateKey } from '../utils/dates';
import { DatePickerModal } from './DatePickerModal';
import { colors, radius } from '../theme';

interface Props {
  onAdd: (title: string, quadrant: Quadrant, area: TaskArea, dueDate: string) => void;
}

const AREAS: TaskArea[] = ['work', 'personal'];

export function AddTaskForm({ onAdd }: Props) {
  const [title, setTitle] = useState('');
  const [quadrant, setQuadrant] = useState<Quadrant>('important-not-urgent');
  const [area, setArea] = useState<TaskArea>('personal');
  const [dueDate, setDueDate] = useState<string>(toDateKey(new Date()));
  const [picking, setPicking] = useState(false);

  const todayKey = toDateKey(new Date());
  const tomorrowKey = toDateKey(addDays(new Date(), 1));
  const isCustom = dueDate !== todayKey && dueDate !== tomorrowKey;

  function submit() {
    const trimmed = title.trim();
    if (!trimmed) return;
    onAdd(trimmed, quadrant, area, dueDate);
    setTitle('');
    setDueDate(toDateKey(new Date()));
  }

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="New task (work or personal)"
        placeholderTextColor={colors.textFaint}
        value={title}
        onChangeText={setTitle}
        onSubmitEditing={submit}
        returnKeyType="done"
      />

      <Text style={styles.label}>When</Text>
      <View style={styles.chips}>
        <Pressable
          onPress={() => setDueDate(todayKey)}
          style={[styles.chip, styles.chipWhen, dueDate === todayKey && styles.chipWhenActive]}
        >
          <Text style={[styles.chipText, dueDate === todayKey && styles.chipTextActive]}>Today</Text>
        </Pressable>
        <Pressable
          onPress={() => setDueDate(tomorrowKey)}
          style={[styles.chip, styles.chipWhen, dueDate === tomorrowKey && styles.chipWhenActive]}
        >
          <Text style={[styles.chipText, dueDate === tomorrowKey && styles.chipTextActive]}>
            Tomorrow
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setPicking(true)}
          style={[styles.chip, styles.chipWhen, isCustom && styles.chipWhenActive]}
        >
          <Text style={[styles.chipText, isCustom && styles.chipTextActive]}>
            {isCustom ? `📅 ${dueLabel(dueDate)}` : '📅 Pick a date'}
          </Text>
        </Pressable>
      </View>

      <Text style={styles.label}>Area</Text>
      <View style={styles.chips}>
        {AREAS.map((a) => (
          <Pressable
            key={a}
            onPress={() => setArea(a)}
            style={[
              styles.chip,
              a === 'work' ? styles.chipWork : styles.chipPersonal,
              area === a && (a === 'work' ? styles.chipWorkActive : styles.chipPersonalActive),
            ]}
          >
            <Text
              style={[
                styles.chipText,
                { color: a === 'work' ? colors.primary : colors.personal },
                area === a && styles.chipTextActive,
              ]}
            >
              {AREA_LABELS[a]}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Priority</Text>
      <View style={styles.chips}>
        {QUADRANT_ORDER.map((q) => (
          <Pressable
            key={q}
            onPress={() => setQuadrant(q)}
            style={[styles.chip, styles.chipQuadrant, quadrant === q && styles.chipQuadrantActive]}
          >
            <Text style={[styles.chipText, quadrant === q && styles.chipTextActive]}>
              {QUADRANT_LABELS[q].hint}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.button} onPress={submit}>
        <Text style={styles.buttonText}>Add</Text>
      </Pressable>

      <DatePickerModal
        visible={picking}
        value={dueDate}
        onSelect={(key) => {
          setDueDate(key);
          setPicking(false);
        }}
        onClose={() => setPicking(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 16 },
  input: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: colors.text,
    marginBottom: 10,
  },
  label: { fontSize: 11, fontWeight: '700', color: colors.textMuted, marginBottom: 4, textTransform: 'uppercase' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  chipWhen: { backgroundColor: colors.accentSoft },
  chipWhenActive: { backgroundColor: colors.accent },
  chipWork: { backgroundColor: colors.primarySoft },
  chipWorkActive: { backgroundColor: colors.primary },
  chipPersonal: { backgroundColor: colors.personalSoft },
  chipPersonalActive: { backgroundColor: colors.personal },
  chipQuadrant: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
  chipQuadrantActive: { backgroundColor: colors.text, borderColor: colors.text },
  chipText: { fontSize: 12, color: colors.textMuted },
  chipTextActive: { color: '#fff', fontWeight: '600' },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '700' },
});
