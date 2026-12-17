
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

// ==========================================
// CONSTANTS
// ==========================================

const FACILITY_CACHE_KEY = 'medical_facilities';

// ==========================================
// APP STATE INTERFACE
// ==========================================

interface AppState {
  // User State
  user: User | null;
  authToken: string | null;
  userNik: string | null;

  // Application State
  currentLocation: Location | null;
  emergency: EmergencyRequest | null;
  isLoading: boolean;

  // Offline-First State
  networkStatus: NetworkStatus;
  isSyncing: boolean;
  lastSyncedAt: string | null;
  facilities: MedicalFacility[];

  // User Actions
  setUser: (user: User | null) => Promise<void>;
  setAuthData: (token: string, nik: string) => Promise<void>;
  loadUserFromStorage: () => Promise<void>;
  clearStoredUser: () => Promise<void>;

  // Application Actions
  setLocation: (location: Location) => void;
  setEmergency: (emergency: EmergencyRequest | null) => void;
  updateEmergencyStatus: (status: EmergencyStatus) => void;
  setLoading: (loading: boolean) => void;

  // Offline-First Actions
  setNetworkStatus: (status: NetworkStatus) => void;
  initializeNetworkListener: () => Promise<() => void>;
  setFacilities: (facilities: MedicalFacility[]) => Promise<void>;
  loadCachedFacilities: () => Promise<void>;
  setSyncing: (syncing: boolean) => void;
  updateLastSyncedAt: () => void;
}

// ==========================================
// ZUSTAND STORE - SINGLE SOURCE OF TRUTH
// ==========================================

export const useAppStore = create<AppState>((set) => ({
  // ----------------------------------------
  // INITIAL STATE
  // ----------------------------------------

  user: null,
  authToken: null,
  userNik: null,

  currentLocation: null,
  emergency: null,
  isLoading: false,

  networkStatus: 'offline',
  isSyncing: false,
  lastSyncedAt: null,
  facilities: [],

  // ----------------------------------------
  // USER ACTIONS
  // ----------------------------------------

  // Menyimpan profil pengguna ke SecureStore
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
      console.error(
        'Gagal menyimpan profil pengguna:',
        error
      );
      throw error;
    }
  },

  // Menyimpan token dan NIK
  setAuthData: async (token, nik) => {
    try {
      await saveSecureData(
        SECURE_KEYS.AUTH_TOKEN,
        token
      );

      await saveSecureData(
        SECURE_KEYS.USER_NIK,
        nik
      );

      set({
        authToken: token,
        userNik: nik,
      });
    } catch (error) {
      console.error(
        'Gagal menyimpan data autentikasi:',
        error
      );
      throw error;
    }
  },

  // Memuat data pengguna dari SecureStore
  loadUserFromStorage: async () => {
    set({ isLoading: true });

    try {
      const [
        storedUser,
        storedToken,
        storedNik,
      ] = await Promise.all([
        getSecureData(SECURE_KEYS.USER_DATA),
        getSecureData(SECURE_KEYS.AUTH_TOKEN),
        getSecureData(SECURE_KEYS.USER_NIK),
      ]);

      const parsedUser: User | null = storedUser
        ? JSON.parse(storedUser) as User
        : null;

      set({
        user: parsedUser,
        authToken: storedToken,
        userNik: storedNik,
      });
    } catch (error) {
      console.error(
        'Gagal memuat data pengguna:',
        error
      );
      throw error;
    } finally {
      set({ isLoading: false });
    }
  },

  // Menghapus data pengguna dari SecureStore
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
      console.error(
        'Gagal menghapus data pengguna:',
        error
      );
      throw error;
    }
  },

  // ----------------------------------------
  // APPLICATION ACTIONS
  // ----------------------------------------

  // Memperbarui lokasi pengguna
  setLocation: (location) => {
    set({
      currentLocation: location,
    });
  },

  // Mengatur permintaan darurat
  setEmergency: (emergency) => {
    set({
      emergency,
    });
  },

  // Memperbarui status darurat secara immutable
  updateEmergencyStatus: (status) => {
    set((state) => ({
      emergency: state.emergency
        ? {
            ...state.emergency,
            status,
          }
        : null,
    }));
  },

  // Mengatur status loading
  setLoading: (loading) => {
    set({
      isLoading: loading,
    });
  },

  // ----------------------------------------
  // OFFLINE-FIRST ACTIONS
  // ----------------------------------------

  // Memperbarui status koneksi
  setNetworkStatus: (status) => {
    set({
      networkStatus: status,
    });
  },

  // Menginisialisasi pemantauan jaringan
  initializeNetworkListener: async () => {
    try {
      const status = await getNetworkStatus();

      set({
        networkStatus: status,
      });
    } catch (error) {
      console.error(
        'Gagal memeriksa status jaringan:',
        error
      );

      set({
        networkStatus: 'offline',
      });
    }

    // Mengembalikan fungsi unsubscribe
    return subscribeNetworkStatus((status) => {
      set({
        networkStatus: status,
      });
    });
  },

  // Menyimpan fasilitas kesehatan ke state dan cache
  setFacilities: async (facilities) => {
    set({
      facilities,
    });

    try {
      await saveCache(
        FACILITY_CACHE_KEY,
        facilities
      );
    } catch (error) {
      console.error(
        'Gagal menyimpan fasilitas ke cache:',
        error
      );
      throw error;
    }
  },

  // Memuat fasilitas kesehatan dari cache lokal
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
      console.error(
        'Gagal memuat cache fasilitas:',
        error
      );
    }
  },

  // Mengatur status sinkronisasi
  setSyncing: (syncing) => {
    set({
      isSyncing: syncing,
    });
  },

  // Memperbarui waktu sinkronisasi terakhir
  updateLastSyncedAt: () => {
    set({
      lastSyncedAt: new Date().toISOString(),
    });
  },
}));

// ==========================================
// PRECISION SELECTORS
// ==========================================

// User Selectors
export const selectUser = (state: AppState) =>
  state.user;

export const selectAuthToken = (state: AppState) =>
  state.authToken;

export const selectUserNik = (state: AppState) =>
  state.userNik;

// Application Selectors
export const selectCurrentLocation = (state: AppState) =>
  state.currentLocation;

export const selectEmergency = (state: AppState) =>
  state.emergency;

export const selectEmergencyStatus = (state: AppState) =>
  state.emergency?.status ?? 'idle';

export const selectIsLoading = (state: AppState) =>
  state.isLoading;

// Offline-First Selectors
export const selectNetworkStatus = (state: AppState) =>
  state.networkStatus;

export const selectIsSyncing = (state: AppState) =>
  state.isSyncing;

export const selectLastSyncedAt = (state: AppState) =>
  state.lastSyncedAt;

export const selectFacilities = (state: AppState) =>
  state.facilities;

export const selectHasFacilities = (state: AppState) =>
  state.facilities.length > 0;
