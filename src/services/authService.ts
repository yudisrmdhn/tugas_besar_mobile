
import { supabase } from './supabase';

// ==========================================
// INPUT VALIDATION
// ==========================================

const normalizeEmail = (email: string): string => {
  return email.trim().toLowerCase();
};

const validateRegistrationInput = (
  name: string,
  email: string,
  phone: string,
  password: string
): void => {
  if (!name.trim()) {
    throw new Error('Nama lengkap wajib diisi.');
  }

  if (!email.trim()) {
    throw new Error('Email wajib diisi.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new Error('Format email tidak valid.');
  }

  if (!phone.trim()) {
    throw new Error('Nomor telepon wajib diisi.');
  }

  if (!password) {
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
    console.error('Registrasi gagal:', error);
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
    if (!email.trim()) {
      throw new Error('Email wajib diisi.');
    }

    if (!password) {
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
    console.error('Login gagal:', error);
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
    console.error('Logout gagal:', error);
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
      error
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
      error
    );

    throw error;
  }
}
