import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export const EMAIL_NOT_CONFIRMED = 'Please confirm your email before signing in.';

interface AuthContextValue {
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  verifyCode: (email: string, code: string) => Promise<string | null>;
  resendCode: (email: string) => Promise<string | null>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function translate(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return 'Incorrect email or password.';
  if (m.includes('already registered')) return 'This email already has an account. Try signing in.';
  if (m.includes('password should be at least')) return 'Your password needs at least 6 characters.';
  if (m.includes('email not confirmed')) return EMAIL_NOT_CONFIRMED;
  if (m.includes('token')) return 'That code is invalid or has expired.';
  if (m.includes('rate limit')) return 'Too many attempts. Wait a moment and try again.';
  if (m.includes('network')) return 'Cannot reach the server. Check your internet connection.';
  return message;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? translate(error.message) : null;
  }

  async function signUp(email: string, password: string) {
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) return { error: translate(error.message), needsConfirmation: false };
    return { error: null, needsConfirmation: !data.session };
  }

  async function verifyCode(email: string, code: string) {
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'signup',
    });
    return error ? translate(error.message) : null;
  }

  async function resendCode(email: string) {
    const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim() });
    return error ? translate(error.message) : null;
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  const value: AuthContextValue = {
    session,
    loading,
    signIn,
    signUp,
    verifyCode,
    resendCode,
    signOut,
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
