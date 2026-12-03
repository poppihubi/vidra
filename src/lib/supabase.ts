import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

// A URL e a chave "publishable" são feitas pra ficar dentro do app: quem
// protege os dados é o Row Level Security do banco, não o segredo da chave.
// NUNCA colocar a "secret key" (sb_secret_...) aqui.
const SUPABASE_URL = 'https://ridavmqcwevdshaasbyy.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_yN8kknWEmE1kTmbNx4XHjQ_unxNQ64a';

export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Só renova a sessão enquanto o app está aberto.
AppState.addEventListener('change', (state) => {
  if (state === 'active') {
    supabase.auth.startAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
