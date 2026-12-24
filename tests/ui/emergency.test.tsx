
import React from 'react';
import {
  render,
  fireEvent,
  act,
} from '@testing-library/react-native';

import { Alert } from 'react-native';

import * as Location from 'expo-location';

import EmergencyScreen from '../../src/app/emergency';

import { useAppStore } from '../../src/store/useAppStore';
import { supabase } from '../../src/services/supabase';

import {
  createEmergencyRequest,
  getMyEmergencyRequests,
  subscribeToMyEmergencyRequests,
} from '../../src/services/emergencyService';

// ======================================================
// MOCK LOCATION
// ======================================================

jest.mock('expo-location', () => ({
  requestForegroundPermissionsAsync: jest.fn(),
  getCurrentPositionAsync: jest.fn(),
  Accuracy: {
    High: 6,
  },
}));

// ======================================================
// MOCK SERVICES
// ======================================================

jest.mock('../../src/services/emergencyService', () => ({
  createEmergencyRequest: jest.fn(),
  getMyEmergencyRequests: jest.fn(),
  subscribeToMyEmergencyRequests: jest.fn(),
}));

jest.mock('../../src/services/supabase', () => ({
  supabase: {
    auth: {
      getSession: jest.fn(),
      getUser: jest.fn(),
      onAuthStateChange: jest.fn(),
    },
    removeChannel: jest.fn(),
  },
}));

// ======================================================
// MOCK STORE
// ======================================================

jest.mock('../../src/store/useAppStore', () => ({
  useAppStore: jest.fn(),
}));

// ======================================================
// MOCK SAFE AREA
// ======================================================

jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    SafeAreaView: ({ children, ...props }: any) =>
      React.createElement(View, props, children),
  };
});

// ======================================================
// MOCK REANIMATED
// ======================================================

jest.mock('react-native-reanimated', () => {
  const { View } = require('react-native');

  return {
    __esModule: true,
    default: {
      View,
    },
    useSharedValue: (value: number) => ({
      value,
    }),
    useAnimatedStyle: () => ({}),
    withTiming: (value: number) => value,
    Easing: {
      out: (value: unknown) => value,
      ease: {},
    },
  };
});

// ======================================================
// MOCK COMPONENTS
// ======================================================

jest.mock('../../src/components/ConnectionStatus', () => {
  const React = require('react');
  const { View, Text } = require('react-native');

  return {
    __esModule: true,
    default: ({ status }: any) =>
      React.createElement(
        View,
        { testID: 'connection-status' },
        React.createElement(
          Text,
          null,
          status === 'online' ? 'Online' : 'Offline',
        ),
      ),
  };
});

jest.mock('../../src/components/OfflineBanner', () => {
  const React = require('react');
  const { View, Text } = require('react-native');

  return {
    __esModule: true,
    default: ({ visible }: any) =>
      visible
        ? React.createElement(
            View,
            { testID: 'offline-banner' },
            React.createElement(
              Text,
              null,
              'Tidak ada koneksi internet',
            ),
          )
        : null,
  };
});

// ======================================================
// MOCK FUNCTIONS
// ======================================================

const mockUseAppStore =
  useAppStore as unknown as jest.Mock;

const mockGetSession =
  supabase.auth.getSession as jest.Mock;

const mockGetUser =
  supabase.auth.getUser as jest.Mock;

const mockAuthListener =
  supabase.auth.onAuthStateChange as jest.Mock;

const mockRemoveChannel =
  supabase.removeChannel as jest.Mock;

const mockGetMyRequests =
  getMyEmergencyRequests as jest.Mock;

const mockCreateEmergency =
  createEmergencyRequest as jest.Mock;

const mockSubscribe =
  subscribeToMyEmergencyRequests as jest.Mock;

const mockRequestPermission =
  Location.requestForegroundPermissionsAsync as jest.Mock;

const mockGetPosition =
  Location.getCurrentPositionAsync as jest.Mock;

const mockAlert = jest.spyOn(Alert, 'alert');

const mockUnsubscribe = jest.fn();
const mockChannel = { id: 'channel-test' };

const mockStoreState = {
  networkStatus: 'online',
};

const mockRequest = {
  id: 'emergency-001',
  status: 'pending',
  createdAt: '2026-12-24T10:00:00.000Z',
  location: {
    latitude: -7.9219,
    longitude: 112.5957,
  },
  description: 'Membutuhkan bantuan medis',
};

const mockNewRequest = {
  id: 'emergency-002',
  status: 'pending',
  createdAt: '2026-12-24T12:00:00.000Z',
  location: {
    latitude: -7.9220,
    longitude: 112.5958,
  },
  description: 'Permintaan bantuan medis darurat',
};

// ======================================================
// TEST SETUP
// ======================================================

beforeEach(() => {
  jest.clearAllMocks();

  mockStoreState.networkStatus = 'online';

  mockUseAppStore.mockImplementation((selector: any) =>
    selector(mockStoreState),
  );

  mockGetSession.mockResolvedValue({
    data: {
      session: {
        user: { id: 'user-001' },
      },
    },
    error: null,
  });

  mockGetUser.mockResolvedValue({
    data: {
      user: { id: 'user-001' },
    },
    error: null,
  });

  mockAuthListener.mockReturnValue({
    data: {
      subscription: {
        unsubscribe: mockUnsubscribe,
      },
    },
  });

  mockRemoveChannel.mockResolvedValue(undefined);

  mockGetMyRequests.mockResolvedValue([
    mockRequest,
  ]);

  mockSubscribe.mockReturnValue(mockChannel);

  mockRequestPermission.mockResolvedValue({
    status: 'granted',
  });

  mockGetPosition.mockResolvedValue({
    coords: {
      latitude: -7.9220,
      longitude: 112.5958,
    },
  });

  mockCreateEmergency.mockResolvedValue(
    mockNewRequest,
  );
});

// ======================================================
// EMERGENCY SCREEN UI TESTING
// ======================================================

describe('Emergency Screen UI Testing', () => {

  // ----------------------------------------------------
  // 1. Menampilkan halaman Emergency
  // ----------------------------------------------------

  it('menampilkan halaman Emergency dengan benar', async () => {
    const { getByText } = await render(
      <EmergencyScreen />,
    );

    expect(
      getByText('Bantuan Darurat'),
    ).toBeTruthy();

    expect(
      getByText('SehatSigap Emergency Response System'),
    ).toBeTruthy();

    expect(
      getByText('Apakah kamu dalam keadaan darurat?'),
    ).toBeTruthy();

    expect(
      getByText('MINTA BANTUAN'),
    ).toBeTruthy();
  });

  // ----------------------------------------------------
  // 2. Menampilkan tombol kembali
  // ----------------------------------------------------

  it('menampilkan tombol kembali jika callback tersedia', async () => {
    const mockOnBack = jest.fn();

    const { getByText } = await render(
      <EmergencyScreen onBack={mockOnBack} />,
    );

    const backButton = getByText(
      '← Kembali ke Beranda',
    );

    expect(backButton).toBeTruthy();

    fireEvent.press(backButton);

    expect(
      mockOnBack,
    ).toHaveBeenCalledTimes(1);
  });

  // ----------------------------------------------------
  // 3. Tidak menampilkan tombol kembali
  // ----------------------------------------------------

  it('tidak menampilkan tombol kembali jika callback tidak tersedia', async () => {
    const { queryByText } = await render(
      <EmergencyScreen />,
    );

    expect(
      queryByText('← Kembali ke Beranda'),
    ).toBeNull();
  });

  // ----------------------------------------------------
  // 4. Memuat riwayat permintaan
  // ----------------------------------------------------

  it('memuat riwayat permintaan dari service', async () => {
    const { findByText } = await render(
      <EmergencyScreen />,
    );

    expect(
      mockGetSession,
    ).toHaveBeenCalled();

    expect(
      mockGetMyRequests,
    ).toHaveBeenCalled();

    expect(
      await findByText('emergency-001'),
    ).toBeTruthy();

    expect(
      findByText('Menunggu bantuan'),
    ).toBeTruthy();
  });

  // ----------------------------------------------------
  // 5. Menampilkan kondisi offline
  // ----------------------------------------------------

  it('menampilkan peringatan ketika perangkat offline', async () => {
    mockStoreState.networkStatus = 'offline';

    const { getByTestId, getByText } = await render(
      <EmergencyScreen />,
    );

    expect(
      getByTestId('offline-banner'),
    ).toBeTruthy();

    expect(
      getByText('Offline'),
    ).toBeTruthy();

    expect(
      mockGetMyRequests,
    ).not.toHaveBeenCalled();
  });

  // ----------------------------------------------------
  // 6. Konfirmasi permintaan darurat
  // ----------------------------------------------------

  it('menampilkan konfirmasi saat tombol darurat ditekan', async () => {
    const { getByRole } = await render(
      <EmergencyScreen />,
    );

    fireEvent.press(
      getByRole('button', {
        name: 'Minta bantuan darurat',
      }),
    );

    expect(mockAlert).toHaveBeenCalledWith(
      'Konfirmasi Darurat',
      'Apakah kamu yakin ingin meminta bantuan darurat?',
      expect.any(Array),
    );
  });

  // ----------------------------------------------------
  // 7. Tidak mengirim permintaan ketika offline
  // ----------------------------------------------------

  it('tidak mengirim permintaan ketika offline', async () => {
    mockStoreState.networkStatus = 'offline';

    const { getByRole } = await render(
      <EmergencyScreen />,
    );

    fireEvent.press(
      getByRole('button', {
        name: 'Minta bantuan darurat',
      }),
    );

    expect(mockAlert).toHaveBeenCalledWith(
      'Tidak Ada Koneksi',
      'Permintaan bantuan membutuhkan koneksi internet.',
    );

    expect(
      mockCreateEmergency,
    ).not.toHaveBeenCalled();
  });

  // ----------------------------------------------------
  // 8. Tidak mengirim jika izin lokasi ditolak
  // ----------------------------------------------------

  it('menampilkan pesan jika izin lokasi tidak diberikan', async () => {
    mockRequestPermission.mockResolvedValue({
      status: 'denied',
    });

    const { getByRole } = await render(
      <EmergencyScreen />,
    );

    fireEvent.press(
      getByRole('button', {
        name: 'Minta bantuan darurat',
      }),
    );

    const buttons = mockAlert.mock.calls[0][2] as any[];

    const confirmButton = buttons.find(
      (button) => button.text === 'Ya, Minta Bantuan',
    );

    await act(async () => {
      await confirmButton.onPress();
    });

    expect(
      mockRequestPermission,
    ).toHaveBeenCalled();

    expect(
      mockCreateEmergency,
    ).not.toHaveBeenCalled();

    expect(mockAlert).toHaveBeenCalledWith(
      'Gagal Mengirim',
      'Izin lokasi belum diberikan. Aktifkan izin lokasi terlebih dahulu.',
    );
  });

  // ----------------------------------------------------
  // 9. Berhasil mengirim permintaan darurat
  // ----------------------------------------------------

  it('berhasil mengirim permintaan darurat', async () => {
    const { getByRole, findByText } = await render(
      <EmergencyScreen />,
    );

    fireEvent.press(
      getByRole('button', {
        name: 'Minta bantuan darurat',
      }),
    );

    const buttons = mockAlert.mock.calls[0][2] as any[];

    const confirmButton = buttons.find(
      (button) => button.text === 'Ya, Minta Bantuan',
    );

    expect(confirmButton).toBeTruthy();

    await act(async () => {
      await confirmButton.onPress();
    });

    expect(
      mockRequestPermission,
    ).toHaveBeenCalled();

    expect(
      mockGetPosition,
    ).toHaveBeenCalled();

    expect(
      mockCreateEmergency,
    ).toHaveBeenCalledWith(
      {
        latitude: -7.9220,
        longitude: 112.5958,
      },
      'Permintaan bantuan medis darurat',
    );

    expect(mockAlert).toHaveBeenCalledWith(
      'Permintaan Berhasil',
      'Permintaan bantuan berhasil dikirim dan sedang menunggu respons Admin.',
    );

    expect(
      await findByText('emergency-002'),
    ).toBeTruthy();
  });

  // ----------------------------------------------------
  // 10. Refresh riwayat saat offline
  // ----------------------------------------------------

  it('menampilkan peringatan ketika refresh dilakukan saat offline', async () => {
    mockStoreState.networkStatus = 'offline';

    const { getByText } = await render(
      <EmergencyScreen />,
    );

    fireEvent.press(
      getByText('Refresh'),
    );

    expect(mockAlert).toHaveBeenCalledWith(
      'Tidak Ada Koneksi',
      'Hubungkan perangkat ke internet untuk memperbarui riwayat.',
    );
  });

  // ----------------------------------------------------
  // 11. Logout membersihkan riwayat
  // ----------------------------------------------------

  it('membersihkan riwayat ketika pengguna logout', async () => {
    let authCallback: any;

    mockAuthListener.mockImplementation(
      (callback: any) => {
        authCallback = callback;

        return {
          data: {
            subscription: {
              unsubscribe: mockUnsubscribe,
            },
          },
        };
      },
    );

    const { queryByText } = await render(
      <EmergencyScreen />,
    );

    await act(async () => {
      authCallback('SIGNED_OUT');
    });

    expect(
      queryByText('emergency-001'),
    ).toBeNull();
  });
});
