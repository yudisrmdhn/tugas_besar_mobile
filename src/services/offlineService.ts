
import AsyncStorage from '@react-native-async-storage/async-storage';

import type { CachedData } from '../types/offline.types';

// ==========================================
// CACHE CONFIGURATION
// ==========================================

const CACHE_PREFIX = '@sehatsigap_cache:';

// Masa berlaku cache default: 24 jam
const DEFAULT_CACHE_TTL = 24 * 60 * 60 * 1000;

// ==========================================
// CACHE KEY VALIDATION
// ==========================================

const getCacheKey = (key: string): string => {
  if (!key || typeof key !== 'string' || !key.trim()) {
    throw new Error('Cache key tidak valid.');
  }

  return `${CACHE_PREFIX}${key.trim()}`;
};

// ==========================================
// CACHE DATA VALIDATION
// ==========================================

const isValidCache = <T>(
  value: unknown
): value is CachedData<T> => {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const cache = value as Record<string, unknown>;

  return (
    'data' in cache &&
    typeof cache.savedAt === 'string' &&
    !Number.isNaN(Date.parse(cache.savedAt))
  );
};

// ==========================================
// SAVE CACHE
// ==========================================

export const saveCache = async <T>(
  key: string,
  data: T
): Promise<void> => {
  try {
    const storageKey = getCacheKey(key);

    const cachedData: CachedData<T> = {
      data,
      savedAt: new Date().toISOString(),
    };

    const jsonData = JSON.stringify(cachedData);

    if (jsonData === undefined) {
      throw new Error('Data cache tidak dapat dikonversi ke JSON.');
    }

    await AsyncStorage.setItem(
      storageKey,
      jsonData
    );
  } catch (error) {
    console.error(
      `Gagal menyimpan cache ${key}:`,
      error
    );

    throw error;
  }
};

// ==========================================
// GET CACHE
// ==========================================

export const getCache = async <T>(
  key: string,
  ttl: number = DEFAULT_CACHE_TTL
): Promise<CachedData<T> | null> => {
  try {
    const storageKey = getCacheKey(key);

    if (!Number.isFinite(ttl) || ttl < 0) {
      throw new Error('Durasi cache tidak valid.');
    }

    const storedData = await AsyncStorage.getItem(
      storageKey
    );

    if (storedData === null) {
      return null;
    }

    let parsedData: unknown;

    try {
      parsedData = JSON.parse(storedData);
    } catch {
      console.warn(
        `Cache rusak dan akan dihapus: ${key}`
      );

      await AsyncStorage.removeItem(storageKey);
      return null;
    }

    if (!isValidCache<T>(parsedData)) {
      console.warn(
        `Format cache tidak valid: ${key}`
      );

      await AsyncStorage.removeItem(storageKey);
      return null;
    }

    const savedTime = Date.parse(parsedData.savedAt);
    const currentTime = Date.now();

    const cacheAge = currentTime - savedTime;

    // Cache dengan waktu masa depan dianggap tidak valid
    if (cacheAge < 0 || cacheAge > ttl) {
      await AsyncStorage.removeItem(storageKey);
      return null;
    }

    return parsedData;
  } catch (error) {
    console.error(
      `Gagal membaca cache ${key}:`,
      error
    );

    return null;
  }
};

// ==========================================
// DELETE CACHE
// ==========================================

export const deleteCache = async (
  key: string
): Promise<void> => {
  try {
    const storageKey = getCacheKey(key);

    await AsyncStorage.removeItem(storageKey);
  } catch (error) {
    console.error(
      `Gagal menghapus cache ${key}:`,
      error
    );

    throw error;
  }
};

// ==========================================
// CLEAR ALL APPLICATION CACHE
// ==========================================

export const clearAllCache = async (): Promise<void> => {
  try {
    const allKeys = await AsyncStorage.getAllKeys();

    const cacheKeys = allKeys.filter((key) =>
      key.startsWith(CACHE_PREFIX)
    );

    if (cacheKeys.length === 0) {
      return;
    }

    await AsyncStorage.multiRemove(cacheKeys);
  } catch (error) {
    console.error(
      'Gagal menghapus seluruh cache:',
      error
    );

    throw error;
  }
};

// ==========================================
// CHECK CACHE EXISTENCE
// ==========================================

export const hasCache = async (
  key: string
): Promise<boolean> => {
  try {
    const storageKey = getCacheKey(key);

    const storedData = await AsyncStorage.getItem(
      storageKey
    );

    return storedData !== null;
  } catch (error) {
    console.error(
      `Gagal memeriksa cache ${key}:`,
      error
    );

    return false;
  }
};
