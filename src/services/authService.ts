
import { supabase } from './supabase';

// ==========================================
// INPUT VALIDATION
// ==========================================

// Normalisasi email agar konsisten
const normalizeEmail = (email: string): string => {
  return email.trim().toLowerCase();
};

// Validasi email
const validateEmail = (email: string): void => {
  const normalizedEmail = normalizeEmail(email);

  if (!normalizedEmail) {
    throw new Error('Email wajib diisi.');
  }

  if (
    normalizedEmail.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
  ) {
    throw new Error('Format email tidak valid.');
  }
};

// Validasi input registrasi
const validateRegistrationInput = (
  name: string,
  email: string,
  phone: string,
  password: string
): void => {
  const normalizedName = name.trim();
  const normalizedPhone = phone.trim();

  if (!normalizedName) {
    throw new Error('Nama lengkap wajib diisi.');
  }

  if (normalizedName.length > 100) {
    throw new Error('Nama maksimal 100 karakter.');
  }

  validateEmail(email);

  if (!normalizedPhone) {
    throw new Error('Nomor telepon wajib diisi.');
  }

  if (normalizedPhone.length > 20) {
    throw new Error('Nomor telepon maksimal 20 karakter.');
  }

  if (!password || !password.trim()) {
    throw new Error('Password wajib diisi.');
  }
};

// ==========================================
// REGISTER USER
// ==========================================

export async function registerUser(
  name: string,
  email: string,
  phone: string,
  password: string
) {
  try {
    validateRegistrationInput(
      name,
      email,
      phone,
      password
    );

    const { data, error } = await supabase.auth.signUp({
      email: normalizeEmail(email),
      password,
      options: {
        data: {
          full_name: name.trim(),
          phone_number: phone.trim(),
        },
      },
    });

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error(
      'Registrasi gagal:',
      error instanceof Error ? error.message : error
    );

    throw error;
  }
}

// ==========================================
// LOGIN USER
// ==========================================

export async function loginUser(
  email: string,
  password: string
) {
  try {
    validateEmail(email);

    if (!password || !password.trim()) {
      throw new Error('Password wajib diisi.');
    }

    const { data, error } =
      await supabase.auth.signInWithPassword({
        email: normalizeEmail(email),
        password,
      });

    if (error) {
      throw error;
    }

    return data;
  } catch (error) {
    console.error(
      'Login gagal:',
      error instanceof Error ? error.message : error
    );

    throw error;
  }
}

// ==========================================
// LOGOUT USER
// ==========================================

export async function logoutUser(): Promise<void> {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      throw error;
    }
  } catch (error) {
    console.error(
      'Logout gagal:',
      error instanceof Error ? error.message : error
    );

    throw error;
  }
}

// ==========================================
// GET CURRENT SESSION
// ==========================================

export async function getCurrentSession() {
  try {
    const { data, error } =
      await supabase.auth.getSession();

    if (error) {
      throw error;
    }

    return data.session;
  } catch (error) {
    console.error(
      'Gagal mengambil sesi pengguna:',
      error instanceof Error ? error.message : error
    );

    throw error;
  }
}

// ==========================================
// GET CURRENT USER
// ==========================================

export async function getCurrentUser() {
  try {
    const { data, error } =
      await supabase.auth.getUser();

    if (error) {
      throw error;
    }

    return data.user;
  } catch (error) {
    console.error(
      'Gagal mengambil data pengguna:',
      error instanceof Error ? error.message : error
    );

    throw error;
  }
}
