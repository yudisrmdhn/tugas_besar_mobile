
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

// ==========================================
// SUPABASE ENVIRONMENT CONFIGURATION
// ==========================================

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey =
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

// ==========================================
// ENVIRONMENT VALIDATION
// ==========================================

if (!supabaseUrl || !supabasePublishableKey) {
  throw new Error(
    'Konfigurasi Supabase belum ditemukan. Periksa file .env.'
  );
}

let validatedSupabaseUrl: string;

try {
  const parsedUrl = new URL(supabaseUrl);

  const isHttps = parsedUrl.protocol === 'https:';
  const isLocalhost =
    parsedUrl.protocol === 'http:' &&
    ['localhost', '127.0.0.1'].includes(parsedUrl.hostname);

  if (
    (!isHttps && !isLocalhost) ||
    !parsedUrl.hostname ||
    parsedUrl.username ||
    parsedUrl.password
  ) {
    throw new Error('Invalid URL');
  }

  validatedSupabaseUrl = parsedUrl.origin;
} catch {
  throw new Error(
    'URL Supabase tidak valid. Periksa EXPO_PUBLIC_SUPABASE_URL.'
  );
}

if (!supabasePublishableKey.trim()) {
  throw new Error(
    'Supabase Publishable Key belum diisi.'
  );
}

// ==========================================
// SUPABASE CLIENT
// ==========================================

export const supabase = createClient(
  validatedSupabaseUrl,
  supabasePublishableKey.trim(),
  {
    auth: {
      storage: AsyncStorage,
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  }
);
