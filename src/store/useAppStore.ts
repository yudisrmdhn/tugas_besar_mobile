
import { create } from 'zustand';

import type {
  User,
  Location,
  EmergencyRequest,
  EmergencyStatus,
  MedicalFacility,
} from '../types';

import type {
  NetworkStatus,
} from '../types/offline.types';

import {
  SECURE_KEYS,
  saveSecureData,
  getSecureData,
  deleteSecureData,
} from '../services/secureStorage';

import {
  saveCache,
  getCache,
} from '../services/offlineService';

import {
  getNetworkStatus,
  subscribeNetworkStatus,
} from '../services/networkService';

const FACILITY_CACHE_KEY = 'medical_facilities';

interface AppState {
  // State pengguna
  user: User | null;
  authToken: string | null;
  userNik: string | null;

  // State aplikasi
  currentLocation: Location | null;
  emergency: EmergencyRequest | null;
  isLoading: boolean;

  // State Offline-First
  networkStatus: NetworkStatus;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  facilities: MedicalFacility[];

  // Actions pengguna
  setUser: (user: User | null) => Promise<void>;
  setAuthData: (token: string, nik: string) => Promise<void>;
  loadUserFromStorage: () => Promise<void>;
  clearStoredUser: () => Promise<void>;

  // Actions aplikasi
  setLocation: (location: Location) => void;
  setEmergency: (emergency: EmergencyRequest | null) => void;
  updateEmergencyStatus: (status: EmergencyStatus) => void;
  setLoading: (loading: boolean) => void;

  // Actions Offline-First
  setNetworkStatus: (status: NetworkStatus) => void;
  initializeNetworkListener: () => Promise<() => void>;
  setFacilities: (facilities: MedicalFacility[]) => Promise<void>;
  loadCachedFacilities: () => Promise<void>;
  setSyncing: (syncing: boolean) => void;
  updateLastSyncedAt: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  // Initial State
  user: null,
  authToken: null,
  userNik: null,
  currentLocation: null,
  emergency: null,
  isLoading: false,

  // Initial Offline State
  networkStatus: 'offline',
  isSyncing: false,
  lastSyncedAt: null,
  facilities: [],

  // Menyimpan profil pengguna
  setUser: async (user) => {
    try {
      if (user) {
        await saveSecureData(
          SECURE_KEYS.USER_DATA,
          JSON.stringify(user)
        );
      } else {
        await deleteSecureData(SECURE_KEYS.USER_DATA);
      }

      set({ user });
    } catch (error) {
      console.error('Gagal menyimpan profil pengguna:', error);
      throw error;
    }
  },

  // Menyimpan Token dan NIK
  setAuthData: async (token, nik) => {
    try {
      await saveSecureData(SECURE_KEYS.AUTH_TOKEN, token);
      await saveSecureData(SECURE_KEYS.USER_NIK, nik);

      set({
        authToken: token,
        userNik: nik,
      });
    } catch (error) {
      console.error('Gagal menyimpan data autentikasi:', error);
      throw error;
    }
  },

  // Memuat data dari SecureStore
  loadUserFromStorage: async () => {
    set({ isLoading: true });

    try {
      const [storedUser, storedToken, storedNik] =
        await Promise.all([
          getSecureData(SECURE_KEYS.USER_DATA),
          getSecureData(SECURE_KEYS.AUTH_TOKEN),
          getSecureData(SECURE_KEYS.USER_NIK),
        ]);

      set({
        user: storedUser
          ? JSON.parse(storedUser) as User
          : null,
        authToken: storedToken,
        userNik: storedNik,
      });
    } catch (error) {
      console.error('Gagal memuat data pengguna:', error);
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // Menghapus data pengguna dan autentikasi
  clearStoredUser: async () => {
    try {
      await Promise.all([
        deleteSecureData(SECURE_KEYS.USER_DATA),
        deleteSecureData(SECURE_KEYS.AUTH_TOKEN),
        deleteSecureData(SECURE_KEYS.USER_NIK),
      ]);

      set({
        user: null,
        authToken: null,
        userNik: null,
      });
    } catch (error) {
      console.error('Gagal menghapus data pengguna:', error);
      throw error;
    }
  },

  // Mengatur lokasi pengguna
  setLocation: (location) => set({ currentLocation: location }),

  // Mengatur permintaan darurat
  setEmergency: (emergency) => set({ emergency }),

  // Memperbarui status darurat
  updateEmergencyStatus: (status) =>
    set((state) => ({
      emergency: state.emergency
        ? { ...state.emergency, status }
        : null,
    })),

  // Mengatur loading
  setLoading: (loading) => set({ isLoading: loading }),

  // Mengatur status jaringan
  setNetworkStatus: (status) => set({
    networkStatus: status,
  }),

  // Memulai pemantauan jaringan
  initializeNetworkListener: async () => {
    try {
      const status = await getNetworkStatus();
      set({ networkStatus: status });
    } catch (error) {
      console.error('Gagal memeriksa jaringan:', error);
      set({ networkStatus: 'offline' });
    }

    return subscribeNetworkStatus((status) => {
      set({ networkStatus: status });
    });
  },

  // Menyimpan data fasilitas sekaligus ke cache
  setFacilities: async (facilities) => {
    set({ facilities });

    try {
      await saveCache(FACILITY_CACHE_KEY, facilities);
    } catch (error) {
      console.error('Gagal menyimpan fasilitas ke cache:', error);
      throw error;
    }
  },

  // Memuat fasilitas dari cache lokal
  loadCachedFacilities: async () => {
    try {
      const cached = await getCache<MedicalFacility[]>(
        FACILITY_CACHE_KEY
      );

      if (cached) {
        set({
          facilities: cached.data,
          lastSyncedAt: cached.savedAt,
        });
      }
    } catch (error) {
      console.error('Gagal memuat cache fasilitas:', error);
    }
  },

  // Mengatur status sinkronisasi
  setSyncing: (syncing) => set({
    isSyncing: syncing,
  }),

  // Mencatat waktu sinkronisasi
  updateLastSyncedAt: () => set({
    lastSyncedAt: new Date().toISOString(),
  }),
}));
