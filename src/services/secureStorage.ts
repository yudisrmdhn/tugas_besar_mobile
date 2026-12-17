
import * as SecureStore from 'expo-secure-store';

// ==========================================
// SECURE STORAGE KEYS
// ==========================================

export const SECURE_KEYS = {
  USER_DATA: 'user_data',
  AUTH_TOKEN: 'auth_token',
  USER_NIK: 'user_nik',
  USER_CREDENTIALS: 'user_credentials',
} as const;

// Tipe key yang diperbolehkan
export type SecureKey =
  (typeof SECURE_KEYS)[keyof typeof SECURE_KEYS];

// ==========================================
// SECURE STORAGE CONFIGURATION
// ==========================================

const SECURE_OPTIONS: SecureStore.SecureStoreOptions = {
  keychainAccessible:
    SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
};

// Memastikan SecureStore tersedia
const checkSecureStoreAvailability = async (): Promise<void> => {
  const isAvailable = await SecureStore.isAvailableAsync();

  if (!isAvailable) {
    throw new Error(
      'SecureStore tidak tersedia pada perangkat ini.'
    );
  }
};

// Validasi key
const validateKey = (key: SecureKey): void => {
  if (!key || typeof key !== 'string') {
    throw new Error('Secure Storage key tidak valid.');
  }
};

// ==========================================
// SAVE SECURE DATA
// ==========================================

export const saveSecureData = async (
  key: SecureKey,
  value: string
): Promise<void> => {
  try {
    validateKey(key);

    if (typeof value !== 'string') {
      throw new Error(
        'Data yang disimpan harus berupa string.'
      );
    }

    await checkSecureStoreAvailability();

    await SecureStore.setItemAsync(
      key,
      value,
      SECURE_OPTIONS
    );
  } catch (error) {
    console.error(
      `Gagal menyimpan data dengan key ${key}:`,
      error
    );

    throw error;
  }
};

// ==========================================
// GET SECURE DATA
// ==========================================

export const getSecureData = async (
  key: SecureKey
): Promise<string | null> => {
  try {
    validateKey(key);

    await checkSecureStoreAvailability();

    const storedData = await SecureStore.getItemAsync(
      key,
      SECURE_OPTIONS
    );

    return storedData;
  } catch (error) {
    console.error(
      `Gagal membaca data dengan key ${key}:`,
      error
    );

    throw error;
  }
};

// ==========================================
// DELETE SECURE DATA
// ==========================================

export const deleteSecureData = async (
  key: SecureKey
): Promise<void> => {
  try {
    validateKey(key);

    await checkSecureStoreAvailability();

    await SecureStore.deleteItemAsync(
      key,
      SECURE_OPTIONS
    );
  } catch (error) {
    console.error(
      `Gagal menghapus data dengan key ${key}:`,
      error
    );

    throw error;
  }
};

// ==========================================
// CHECK SECURE STORAGE AVAILABILITY
// ==========================================

export const isSecureStorageAvailable =
  async (): Promise<boolean> => {
    try {
      return await SecureStore.isAvailableAsync();
    } catch (error) {
      console.error(
        'Gagal memeriksa ketersediaan SecureStore:',
        error
      );

      return false;
    }
  };
