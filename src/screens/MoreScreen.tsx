import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { colors, radius } from '../theme';

export type MoreView = 'matrix' | 'energy' | 'recap';

const ITEMS: { key: MoreView; title: string; description: string }[] = [
  { key: 'matrix', title: 'Matrix', description: 'Eisenhower: what to do, plan, delegate and eliminate.' },
  { key: 'energy', title: 'Energy', description: 'Where your fuel goes today.' },
  { key: 'recap', title: 'Recap', description: 'Points, level and streak for the week.' },
];

interface Props {
  onOpen: (view: MoreView) => void;
}

export function MoreScreen({ onOpen }: Props) {
  const { session, signOut } = useAuth();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.header}>More</Text>
      <Text style={styles.subheader}>Other ways to look at your life.</Text>
      {ITEMS.map((item) => (
        <Pressable key={item.key} style={styles.card} onPress={() => onOpen(item.key)}>
          <View style={{ flex: 1 }}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardDescription}>{item.description}</Text>
          </View>
          <Text style={styles.chevron}>›</Text>
        </Pressable>
      ))}

      <View style={styles.account}>
        <Text style={styles.accountLabel}>Account</Text>
        <Text style={styles.accountEmail}>{session?.user.email}</Text>
        <Pressable style={styles.signOut} onPress={signOut}>
          <Text style={styles.signOutText}>Sign out</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 16 },
  header: { fontSize: 26, fontWeight: '700', color: colors.text },
  subheader: { fontSize: 13, color: colors.textMuted, marginBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 10,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: colors.text },
  cardDescription: { fontSize: 12, color: colors.textMuted, marginTop: 3 },
  account: {
    marginTop: 18,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  accountLabel: { fontSize: 12, color: colors.textMuted },
  accountEmail: { fontSize: 15, fontWeight: '600', color: colors.text, marginTop: 2 },
  signOut: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radius.pill,
    backgroundColor: colors.accentSoft,
  },
  signOutText: { color: colors.accent, fontWeight: '700' },
  chevron: { fontSize: 24, color: colors.textFaint, marginLeft: 8 },
});
