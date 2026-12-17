import { Observable } from 'rxjs';
import * as Location from 'expo-location';

import type { Location as AppLocation } from '../types';

// ==========================================
// LOCATION PERMISSION
// ==========================================

export async function checkLocationPermission(): Promise<boolean> {
  const { status } =
    await Location.getForegroundPermissionsAsync();

  return status === 'granted';
}

export async function requestLocationPermission(): Promise<boolean> {
  const { status } =
    await Location.requestForegroundPermissionsAsync();

  return status === 'granted';
}

// ==========================================
// LOCATION SERVICES
// ==========================================

export async function checkLocationServices(): Promise<boolean> {
  return await Location.hasServicesEnabledAsync();
}

// ==========================================
// GET CURRENT LOCATION
// ==========================================

export async function getCurrentLocation(): Promise<AppLocation> {
  const permissionGranted = await requestLocationPermission();

  if (!permissionGranted) {
    throw new Error('Izin lokasi tidak diberikan.');
  }

  const servicesEnabled = await checkLocationServices();

  if (!servicesEnabled) {
    throw new Error('Layanan GPS belum aktif.');
  }

  const position = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.High,
  });

  const { latitude, longitude } = position.coords;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    throw new Error('Koordinat lokasi tidak valid.');
  }

  return {
    latitude,
    longitude,
    accuracy: position.coords.accuracy,
    altitude: position.coords.altitude,
    heading: position.coords.heading,
    speed: position.coords.speed,
  };
}

// ==========================================
// ADAPTIVE GPS TRACKING
// ==========================================

export const GPS_NORMAL_DISTANCE = 20;
export const GPS_EMERGENCY_DISTANCE = 5;

export function watchLocation$(
  distanceInterval: number = GPS_NORMAL_DISTANCE
): Observable<AppLocation> {
  return new Observable<AppLocation>((subscriber) => {
    let subscription: Location.LocationSubscription | null = null;
    let cancelled = false;

    const startWatching = async () => {
      try {
        const permissionGranted = await requestLocationPermission();

        if (!permissionGranted) {
          throw new Error('Izin lokasi tidak diberikan.');
        }

        const servicesEnabled = await checkLocationServices();

        if (!servicesEnabled) {
          throw new Error('Layanan GPS belum aktif.');
        }

        if (cancelled) return;

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 3000,
            distanceInterval: Math.max(1, distanceInterval),
          },
          (position) => {
            const {
              latitude,
              longitude,
              accuracy,
              altitude,
              heading,
              speed,
            } = position.coords;

            if (
              !Number.isFinite(latitude) ||
              !Number.isFinite(longitude)
            ) {
              return;
            }

            subscriber.next({
              latitude,
              longitude,
              accuracy,
              altitude,
              heading,
              speed,
            });
          }
        );

        if (cancelled) {
          subscription.remove();
          subscription = null;
        }
      } catch (error) {
        if (!cancelled) {
          subscriber.error(error);
        }
      }
    };

    void startWatching();

    return () => {
      cancelled = true;
      subscription?.remove();
      subscription = null;
    };
  });
}
