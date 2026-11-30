
import * as SecureStore from 'expo-secure-store';

// Key penyimpanan data sensitif
export const SECURE_KEYS = {
  USER_DATA: 'user_data',
  AUTH_TOKEN: 'auth_token',
  USER_NIK: 'user_nik',
};

// Menyimpan data secara aman
export const saveSecureData = async (
  key: string,
  value: string
): Promise<void> => {
  await SecureStore.setItemAsync(key, value);
};

// Mengambil data
export const getSecureData = async (
  key: string
): Promise<string | null> => {
  return await SecureStore.getItemAsync(key);
};

// Menghapus data
export const deleteSecureData = async (
  key: string
): Promise<void> => {
  await SecureStore.deleteItemAsync(key);
};
