import { useCallback, useEffect, useRef, useState } from 'react';
import {
  watchLocation$,
  GPS_NORMAL_DISTANCE,
  GPS_EMERGENCY_DISTANCE,
} from '../services/locationService';
import { useAppStore } from '../store/useAppStore';

interface UseLocationTrackingOptions {
  autoStart?: boolean;
}

export function useLocationTracking(
  options: UseLocationTrackingOptions = {}
) {
  const { autoStart = true } = options;

  const setLocation = useAppStore((state) => state.setLocation);
  const currentLocation = useAppStore((state) => state.currentLocation);
  const emergencyStatus = useAppStore(
    (state) => state.emergency?.status ?? 'idle'
  );

  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<
    'granted' | 'denied' | 'unknown'
  >('unknown');

  const subscriptionRef = useRef<{ unsubscribe: () => void } | null>(null);

  const isEmergencyActive = [
    'pending',
    'searching',
    'accepted',
    'en_route',
    'arrived',
  ].includes(emergencyStatus);

  const distanceInterval = isEmergencyActive
    ? GPS_EMERGENCY_DISTANCE
    : GPS_NORMAL_DISTANCE;

  const stopTracking = useCallback(() => {
    subscriptionRef.current?.unsubscribe();
    subscriptionRef.current = null;
    setIsTracking(false);
  }, []);

  const startTracking = useCallback(() => {
    if (subscriptionRef.current) return;

    setError(null);

    const subscription = watchLocation$(distanceInterval).subscribe({
      next: (location) => {
        setLocation(location);
        setPermissionStatus('granted');
        setIsTracking(true);
      },
      error: (err: unknown) => {
        setError(
          err instanceof Error
            ? err.message
            : 'Gagal mendapatkan lokasi.'
        );
        setPermissionStatus('denied');
        setIsTracking(false);
        subscriptionRef.current = null;
      },
    });

    subscriptionRef.current = subscription;
  }, [setLocation, distanceInterval]);

  useEffect(() => {
    if (autoStart) {
      startTracking();
    }

    return () => stopTracking();
  }, [autoStart, startTracking, stopTracking]);

  return {
    currentLocation,
    isTracking,
    error,
    permissionStatus,
    startTracking,
    stopTracking,
  };
}
