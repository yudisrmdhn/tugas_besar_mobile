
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

if (
  !supabaseUrl.startsWith('https://') ||
  !supabaseUrl.includes('.supabase.co')
) {
  throw new Error(
    'URL Supabase tidak valid. Periksa EXPO_PUBLIC_SUPABASE_URL.'
  );
}

// ==========================================
// SUPABASE CLIENT
// ==========================================

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey,
  {
    auth: {
      // Penyimpanan sesi lokal
      storage: AsyncStorage,

      // Mempertahankan sesi setelah aplikasi ditutup
      persistSession: true,

      // Memperbarui token secara otomatis
      autoRefreshToken: true,

      // Tidak menggunakan URL callback browser
      detectSessionInUrl: false,
    },
  }
);
