 import * as ExpoLocation from 'expo-location';

import type { Location } from '../types';

// ==========================================
// GET CURRENT GPS LOCATION
// ==========================================

export async function getCurrentLocation(): Promise<Location> {
  try {
    // Memeriksa izin lokasi
    const { status } =
      await ExpoLocation.requestForegroundPermissionsAsync();

    if (status !== 'granted') {
      throw new Error(
        'Izin lokasi ditolak. Aktifkan akses lokasi untuk menggunakan bantuan darurat.'
      );
    }

    // Memastikan layanan GPS aktif
    const enabled = await ExpoLocation.hasServicesEnabledAsync();

    if (!enabled) {
      throw new Error(
        'Layanan lokasi belum aktif. Aktifkan GPS perangkat.'
      );
    }

    // Mengambil koordinat GPS aktual
    const position =
      await ExpoLocation.getCurrentPositionAsync({
        accuracy: ExpoLocation.Accuracy.High,
      });

    const {
      latitude,
      longitude,
      altitude,
      accuracy,
      altitudeAccuracy,
      heading,
      speed,
    } = position.coords;

    // Validasi koordinat
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 ||
      latitude > 90 ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new Error('Koordinat GPS tidak valid.');
    }

    return {
      latitude,
      longitude,
      altitude,
      accuracy,
      altitudeAccuracy,
      heading,
      speed,
    };
  } catch (error) {
    console.error('Gagal mengambil lokasi GPS:', error);
    throw error;
  }
}

// ==========================================
// CHECK LOCATION PERMISSION
// ==========================================

export async function checkLocationPermission(): Promise<boolean> {
  const { status } =
    await ExpoLocation.getForegroundPermissionsAsync();

  return status === 'granted';
}