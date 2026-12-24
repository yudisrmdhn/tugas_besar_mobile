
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

import {
  getMedicalFacilities,
} from '../services/facilityService';

// ==========================================
// CONSTANTS
// ==========================================

const FACILITY_CACHE_KEY = 'medical_facilities';

// Mencegah sinkronisasi berjalan bersamaan
let facilitySyncInProgress = false;

// Menandai adanya permintaan sinkronisasi berikutnya
let facilitySyncPending = false;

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
  initializeNetworkListener: () => () => void;
  setFacilities: (facilities: MedicalFacility[]) => Promise<void>;
  loadCachedFacilities: () => Promise<void>;
  syncFacilities: () => Promise<void>;
  setSyncing: (syncing: boolean) => void;
  updateLastSyncedAt: () => void;
}

// ==========================================
// ZUSTAND STORE
// ==========================================

export const useAppStore = create<AppState>((set, get) => ({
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

  setAuthData: async (token, nik) => {
    try {
      await Promise.all([
        saveSecureData(SECURE_KEYS.AUTH_TOKEN, token),
        saveSecureData(SECURE_KEYS.USER_NIK, nik),
      ]);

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

  setLocation: (location) => {
    set({ currentLocation: location });
  },

  setEmergency: (emergency) => {
    set({ emergency });
  },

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

  setLoading: (loading) => {
    set({ isLoading: loading });
  },

  // ----------------------------------------
  // NETWORK LISTENER
  // ----------------------------------------

  setNetworkStatus: (status) => {
    set({ networkStatus: status });
  },

  initializeNetworkListener: () => {
    let active = true;
    let hasReceivedNetworkUpdate = false;

    const unsubscribe = subscribeNetworkStatus((status) => {
      if (!active) return;

      hasReceivedNetworkUpdate = true;

      set({ networkStatus: status });
    });

    getNetworkStatus()
      .then((status) => {
        if (!active || hasReceivedNetworkUpdate) {
          return;
        }

        set({ networkStatus: status });
      })
      .catch((error) => {
        console.error(
          'Gagal memeriksa status jaringan:',
          error
        );
      });

    return () => {
      if (!active) return;

      active = false;
      unsubscribe();
    };
  },

  // ----------------------------------------
  // FACILITY CACHE
  // ----------------------------------------

  setFacilities: async (facilities) => {
    await saveCache(
      FACILITY_CACHE_KEY,
      facilities
    );

    set({
      facilities,
      lastSyncedAt: new Date().toISOString(),
    });
  },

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

  // ----------------------------------------
  // FACILITY SYNCHRONIZATION
  // ----------------------------------------

  syncFacilities: async () => {
    if (facilitySyncInProgress) {
      facilitySyncPending = true;
      return;
    }

    if (get().networkStatus !== 'online') {
      return;
    }

    facilitySyncInProgress = true;
    set({ isSyncing: true });

    try {
      do {
        facilitySyncPending = false;

        if (get().networkStatus !== 'online') {
          break;
        }

        const remoteFacilities = await getMedicalFacilities();

        if (get().networkStatus !== 'online') {
          break;
        }

        await get().setFacilities(remoteFacilities);

        console.log(
          `Berhasil menyinkronkan ${remoteFacilities.length} fasilitas kesehatan.`
        );

      } while (
        facilitySyncPending &&
        get().networkStatus === 'online'
      );

    } catch (error) {
      console.error(
        'Gagal melakukan sinkronisasi fasilitas:',
        error
      );
    } finally {
      facilitySyncInProgress = false;
      set({ isSyncing: false });
    }
  },

  setSyncing: (syncing) => {
    set({ isSyncing: syncing });
  },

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
