import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { colors, radius } from '../theme';

export function AuthScreen() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  async function submit() {
    if (busy) return;
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setError('Enter your email and password.');
      return;
    }
    setBusy(true);
    if (mode === 'login') {
      const err = await signIn(email, password);
      if (err) setError(err);
    } else {
      const res = await signUp(email, password);
      if (res.error) setError(res.error);
      else if (res.needsConfirmation) {
        setInfo('Account created! Confirm your email (check your inbox), then sign in.');
        setMode('login');
      }
    }
    setBusy(false);
  }

  const isLogin = mode === 'login';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.logo}>Vidra</Text>
      <Text style={styles.tagline}>Work and life, in one place.</Text>

      <View style={styles.card}>
        <Text style={styles.title}>{isLogin ? 'Sign in' : 'Create account'}</Text>

        <TextInput
          style={styles.input}
          placeholder="Email"
          placeholderTextColor={colors.textFaint}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          style={styles.input}
          placeholder="Password (at least 6 characters)"
          placeholderTextColor={colors.textFaint}
          secureTextEntry
          autoCapitalize="none"
          value={password}
          onChangeText={setPassword}
          onSubmitEditing={submit}
        />

        {error && <Text style={styles.error}>{error}</Text>}
        {info && <Text style={styles.info}>{info}</Text>}

        <Pressable style={[styles.button, busy && styles.buttonBusy]} onPress={submit}>
          {busy ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isLogin ? 'Sign in' : 'Create account'}</Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => {
            setMode(isLogin ? 'signup' : 'login');
            setError(null);
            setInfo(null);
          }}
        >
          <Text style={styles.switch}>
            {isLogin ? "Don't have an account? Create one" : 'Already have an account? Sign in'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: 24, paddingTop: 72 },
  logo: { fontSize: 40, fontWeight: '800', color: colors.primary },
  tagline: { fontSize: 14, color: colors.textMuted, marginBottom: 28 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 20,
  },
  title: { fontSize: 20, fontWeight: '700', color: colors.text, marginBottom: 14 },
  input: {
    backgroundColor: colors.surfaceSoft,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    marginBottom: 10,
  },
  error: { color: colors.danger, fontSize: 13, marginBottom: 10 },
  info: { color: colors.primary, fontSize: 13, marginBottom: 10 },
  button: {
    backgroundColor: colors.accent,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  buttonBusy: { opacity: 0.7 },
  buttonText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  switch: { textAlign: 'center', color: colors.primary, fontWeight: '600', marginTop: 16 },
});
