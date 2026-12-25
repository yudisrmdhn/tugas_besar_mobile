
import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

type PermissionStatus = 'granted' | 'denied' | 'undetermined';

export function useLocationPermission() {
  const [permissionStatus, setPermissionStatus] =
    useState<PermissionStatus>('undetermined');

  const [loading, setLoading] = useState(true);

  const checkPermission = useCallback(async () => {
    try {
      setLoading(true);

      const result =
        await Location.getForegroundPermissionsAsync();

      setPermissionStatus(result.status as PermissionStatus);
    } catch (error) {
      console.error('Gagal memeriksa izin lokasi:', error);
      setPermissionStatus('denied');
    } finally {
      setLoading(false);
    }
  }, []);

  const requestPermission = useCallback(async () => {
    try {
      setLoading(true);

      const result =
        await Location.requestForegroundPermissionsAsync();

      setPermissionStatus(result.status as PermissionStatus);

      return result.status === 'granted';
    } catch (error) {
      console.error('Gagal meminta izin lokasi:', error);
      setPermissionStatus('denied');

      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkPermission();
  }, [checkPermission]);

  return {
    permissionStatus,
    hasPermission: permissionStatus === 'granted',
    loading,
    checkPermission,
    requestPermission,
  };
}
