
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CachedData } from '../types/offline.types';

const CACHE_PREFIX = '@sehatsigap_cache:';

// Menyimpan data ke penyimpanan lokal
export const saveCache = async <T>(
  key: string,
  data: T
): Promise<void> => {
  try {
    const cachedData: CachedData<T> = {
      data,
      savedAt: new Date().toISOString(),
    };

    const jsonData = JSON.stringify(cachedData);

    await AsyncStorage.setItem(
      `${CACHE_PREFIX}${key}`,
      jsonData
    );
  } catch (error) {
    console.error('Gagal menyimpan cache:', error);
    throw error;
  }
};

// Membaca data dari penyimpanan lokal
export const getCache = async <T>(
  key: string
): Promise<CachedData<T> | null> => {
  try {
    const storedData = await AsyncStorage.getItem(
      `${CACHE_PREFIX}${key}`
    );

    if (storedData === null) {
      return null;
    }

    const parsedData = JSON.parse(storedData);

    if (
      !parsedData ||
      typeof parsedData !== 'object' ||
      !('data' in parsedData) ||
      !('savedAt' in parsedData)
    ) {
      console.warn('Format cache tidak valid:', key);
      return null;
    }

    return parsedData as CachedData<T>;
  } catch (error) {
    console.error(
      `Gagal membaca cache dengan key ${key}:`,
      error
    );

    return null;
  }
};

// Menghapus data dari penyimpanan lokal
export const deleteCache = async (
  key: string
): Promise<void> => {
  try {
    await AsyncStorage.removeItem(
      `${CACHE_PREFIX}${key}`
    );
  } catch (error) {
    console.error('Gagal menghapus cache:', error);
    throw error;
  }
};
