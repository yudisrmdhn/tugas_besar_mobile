
import * as Location from 'expo-location';

import {
  checkLocationPermission,
  getCurrentLocation,
} from '../../src/services/locationService';

jest.mock('expo-location', () => ({
  Accuracy: {
    High: 4,
  },
  getForegroundPermissionsAsync: jest.fn(),
  requestForegroundPermissionsAsync: jest.fn(),
  hasServicesEnabledAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
}));

describe('Location Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('memeriksa izin lokasi yang diberikan', async () => {
    (Location.getForegroundPermissionsAsync as jest.Mock)
      .mockResolvedValue({ status: 'granted' });

    await expect(checkLocationPermission()).resolves.toBe(true);
  });

  it('memeriksa izin lokasi yang ditolak', async () => {
    (Location.getForegroundPermissionsAsync as jest.Mock)
      .mockResolvedValue({ status: 'denied' });

    await expect(checkLocationPermission()).resolves.toBe(false);
  });

  it('mengambil koordinat lokasi pengguna', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock)
      .mockResolvedValue({ status: 'granted' });

    (Location.hasServicesEnabledAsync as jest.Mock)
      .mockResolvedValue(true);

    (Location.getCurrentPositionAsync as jest.Mock)
      .mockResolvedValue({
        coords: {
          latitude: -7.9215,
          longitude: 112.5945,
          accuracy: 5,
          altitude: 450,
          altitudeAccuracy: 3,
          heading: 90,
          speed: 2,
        },
      });

    await expect(getCurrentLocation()).resolves.toMatchObject({
      latitude: -7.9215,
      longitude: 112.5945,
      accuracy: 5,
    });
  });

  it('menolak lokasi jika izin tidak diberikan', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock)
      .mockResolvedValue({ status: 'denied' });

    await expect(getCurrentLocation()).rejects.toThrow(
      'Izin lokasi ditolak.'
    );
  });

  it('menolak lokasi jika layanan GPS tidak aktif', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock)
      .mockResolvedValue({ status: 'granted' });

    (Location.hasServicesEnabledAsync as jest.Mock)
      .mockResolvedValue(false);

    await expect(getCurrentLocation()).rejects.toThrow(
      'Layanan lokasi belum aktif.'
    );
  });

  it('menolak koordinat yang tidak valid', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock)
      .mockResolvedValue({ status: 'granted' });

    (Location.hasServicesEnabledAsync as jest.Mock)
      .mockResolvedValue(true);

    (Location.getCurrentPositionAsync as jest.Mock)
      .mockResolvedValue({
        coords: {
          latitude: NaN,
          longitude: 112.5945,
          accuracy: 5,
          altitude: 450,
          altitudeAccuracy: 3,
          heading: 90,
          speed: 2,
        },
      });

    await expect(getCurrentLocation()).rejects.toThrow(
      'Koordinat GPS tidak valid.'
    );
  });

  it('menggunakan akurasi GPS High', async () => {
    (Location.requestForegroundPermissionsAsync as jest.Mock)
      .mockResolvedValue({ status: 'granted' });

    (Location.hasServicesEnabledAsync as jest.Mock)
      .mockResolvedValue(true);

    (Location.getCurrentPositionAsync as jest.Mock)
      .mockResolvedValue({
        coords: {
          latitude: -7.9215,
          longitude: 112.5945,
          accuracy: 5,
          altitude: 450,
          altitudeAccuracy: 3,
          heading: 90,
          speed: 2,
        },
      });

    await getCurrentLocation();

    expect(Location.getCurrentPositionAsync).toHaveBeenCalledWith({
      accuracy: Location.Accuracy.High,
    });
  });
});
