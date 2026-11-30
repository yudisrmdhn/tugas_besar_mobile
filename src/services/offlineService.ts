
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CachedData } from '../types/offline.types';

const CACHE_PREFIX = '@sehatsigap_cache:';

export const saveCache = async <T>(
  key: string,
  data: T
): Promise<void> => {
  try {
    const cachedData: CachedData<T> = {
      data,
      savedAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      `${CACHE_PREFIX}${key}`,
      JSON.stringify(cachedData)
    );
  } catch (error) {
    console.error('Gagal menyimpan cache:', error);
    throw error;
  }
};

export const getCache = async <T>(
  key: string
): Promise<CachedData<T> | null> => {
  try {
    const storedData = await AsyncStorage.getItem(
      `${CACHE_PREFIX}${key}`
    );

    return storedData
      ? JSON.parse(storedData) as CachedData<T>
      : null;
  } catch (error) {
    console.error('Gagal membaca cache:', error);
    return null;
  }
};

export const deleteCache = async (
  key: string
): Promise<void> => {
  await AsyncStorage.removeItem(`${CACHE_PREFIX}${key}`);
};
