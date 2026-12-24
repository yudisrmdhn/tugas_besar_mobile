
import React from 'react';
import {
  render,
  fireEvent,
  act,
} from '@testing-library/react-native';
import { Alert, View } from 'react-native';

import HomeScreen from '../../src/app/index';
import { useAppStore } from '../../src/store/useAppStore';
import { getCurrentLocation } from '../../src/services/locationService';
import { createEmergencyRequest } from '../../src/services/emergencyService';

// ======================================================
// MOCK SERVICES
// ======================================================

jest.mock('../../src/services/locationService', () => ({
  getCurrentLocation: jest.fn(),
}));

jest.mock('../../src/services/emergencyService', () => ({
  createEmergencyRequest: jest.fn(),
}));

// ======================================================
// MOCK ZUSTAND STORE
// ======================================================

jest.mock('../../src/store/useAppStore', () => ({
  useAppStore: jest.fn(),
}));

// ======================================================
// MOCK REANIMATED
// ======================================================

jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');

  const Animated = {
    View,
  };

  return {
    __esModule: true,
    default: Animated,
    Animated,
    View,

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
// MOCK MAP VIEW
// ======================================================

jest.mock('../../src/components/MapView', () => {
  const React = require('react');
  const { View, Text } = require('react-native');

  return {
    __esModule: true,
    default: () =>
      React.createElement(
        View,
        { testID: 'map-view' },
        React.createElement(Text, null, 'Map View'),
      ),
  };
});

// ======================================================
// MOCK EMERGENCY BUTTON
// ======================================================

jest.mock('../../src/components/EmergencyButton', () => {
  const React = require('react');
  const { Pressable, Text } = require('react-native');

  return {
    __esModule: true,
    default: ({ onPress, disabled }: any) =>
      React.createElement(
        Pressable,
        {
          testID: 'emergency-button',
          onPress,
          disabled,
          accessibilityRole: 'button',
          accessibilityLabel: 'Tombol Darurat',
        },
        React.createElement(Text, null, 'Tombol Darurat'),
      ),
  };
});

// ======================================================
// MOCK CONNECTION STATUS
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

// ======================================================
// MOCK OFFLINE BANNER
// ======================================================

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

const mockSetLocation = jest.fn();
const mockSetEmergency = jest.fn();

const mockStoreState = {
  networkStatus: 'online',
  setLocation: mockSetLocation,
  setEmergency: mockSetEmergency,
};

const mockGetCurrentLocation =
  getCurrentLocation as jest.Mock;

const mockCreateEmergencyRequest =
  createEmergencyRequest as jest.Mock;

const mockUseAppStore =
  useAppStore as unknown as jest.Mock;

const mockAlert = jest.spyOn(Alert, 'alert');

const mockLocation = {
  latitude: -7.9219,
  longitude: 112.5957,
};

const mockEmergencyResponse = {
  id: 'emergency-test-001',
  status: 'pending',
};

const mockDashboardCallback = jest.fn();

// ======================================================
// TEST SETUP
// ======================================================

beforeEach(() => {
  jest.clearAllMocks();

  mockStoreState.networkStatus = 'online';

  mockGetCurrentLocation.mockResolvedValue(
    mockLocation,
  );

  mockCreateEmergencyRequest.mockResolvedValue(
    mockEmergencyResponse,
  );

  mockUseAppStore.mockImplementation((selector: any) => {
    return selector(mockStoreState);
  });
});

// ======================================================
// HOME SCREEN UI TESTING
// ======================================================

describe('Home Screen UI Testing', () => {

  // ----------------------------------------------------
  // 1. Menampilkan halaman Home
  // ----------------------------------------------------

  it('menampilkan halaman Home dengan benar', async () => {
    const { getByText } = await render(
      <HomeScreen />,
    );

    expect(
      getByText('SehatSigap'),
    ).toBeTruthy();

    expect(
      getByText('Smart Health & Emergency Response System'),
    ).toBeTruthy();

    expect(
      getByText('Butuh bantuan medis?'),
    ).toBeTruthy();
  });

  // ----------------------------------------------------
  // 2. Menampilkan peta lokasi
  // ----------------------------------------------------

  it('menampilkan peta lokasi', async () => {
    const { getByTestId } = await render(
      <HomeScreen />,
    );

    expect(
      getByTestId('map-view'),
    ).toBeTruthy();
  });

  // ----------------------------------------------------
  // 3. Tombol Dashboard tersedia
  // ----------------------------------------------------

  it('menampilkan tombol Dashboard jika callback tersedia', async () => {
    const { getByRole } = await render(
      <HomeScreen
        onOpenDashboard={mockDashboardCallback}
      />,
    );

    const dashboardButton = getByRole('button', {
      name: 'Buka Dashboard',
    });

    expect(dashboardButton).toBeTruthy();

    fireEvent.press(dashboardButton);

    expect(
      mockDashboardCallback,
    ).toHaveBeenCalledTimes(1);
  });

  // ----------------------------------------------------
  // 4. Tombol Dashboard tidak tersedia
  // ----------------------------------------------------

  it('tidak menampilkan tombol Dashboard jika callback tidak tersedia', async () => {
    const { queryByRole } = await render(
      <HomeScreen />,
    );

    expect(
      queryByRole('button', {
        name: 'Buka Dashboard',
      }),
    ).toBeNull();
  });

  // ----------------------------------------------------
  // 5. Status offline
  // ----------------------------------------------------

  it('menampilkan status offline dan peringatan koneksi', async () => {
    mockStoreState.networkStatus = 'offline';

    const { getByText, getByTestId } = await render(
      <HomeScreen />,
    );

    expect(
      getByText('Offline'),
    ).toBeTruthy();

    expect(
      getByText('Tidak ada koneksi internet'),
    ).toBeTruthy();

    expect(
      getByTestId('offline-banner'),
    ).toBeTruthy();
  });

  // ----------------------------------------------------
  // 6. Konfirmasi tombol darurat
  // ----------------------------------------------------

  it('menampilkan konfirmasi ketika tombol darurat ditekan', async () => {
    const { getByTestId } = await render(
      <HomeScreen />,
    );

    fireEvent.press(
      getByTestId('emergency-button'),
    );

    expect(mockAlert).toHaveBeenCalledWith(
      'Konfirmasi Darurat',
      'Apakah kamu ingin meminta bantuan darurat?',
      expect.any(Array),
    );
  });

  // ----------------------------------------------------
  // 7. Tidak mengirim permintaan saat offline
  // ----------------------------------------------------

  it('tidak mengirim permintaan darurat ketika offline', async () => {
    mockStoreState.networkStatus = 'offline';

    const { getByTestId } = await render(
      <HomeScreen />,
    );

    fireEvent.press(
      getByTestId('emergency-button'),
    );

    const confirmationButtons =
      mockAlert.mock.calls[0][2] as any[];

    const confirmButton = confirmationButtons.find(
      (button) => button.text === 'Ya, lanjutkan',
    );

    expect(confirmButton).toBeTruthy();

    await act(async () => {
      await confirmButton.onPress();
    });

    expect(
      mockGetCurrentLocation,
    ).not.toHaveBeenCalled();

    expect(
      mockCreateEmergencyRequest,
    ).not.toHaveBeenCalled();

    expect(mockAlert).toHaveBeenCalledWith(
      'Tidak Ada Koneksi',
      'Periksa koneksi internet sebelum mengirim permintaan darurat.',
    );
  });

  // ----------------------------------------------------
  // 8. Berhasil mengirim permintaan darurat
  // ----------------------------------------------------

  it('mengirim permintaan darurat setelah konfirmasi', async () => {
    const { getByTestId } = await render(
      <HomeScreen />,
    );

    fireEvent.press(
      getByTestId('emergency-button'),
    );

    const confirmationButtons =
      mockAlert.mock.calls[0][2] as any[];

    const confirmButton = confirmationButtons.find(
      (button) => button.text === 'Ya, lanjutkan',
    );

    expect(confirmButton).toBeTruthy();

    await act(async () => {
      await confirmButton.onPress();
    });

    expect(
      mockGetCurrentLocation,
    ).toHaveBeenCalledTimes(1);

    expect(
      mockSetLocation,
    ).toHaveBeenCalledWith(mockLocation);

    expect(
      mockCreateEmergencyRequest,
    ).toHaveBeenCalledWith(
      mockLocation,
      'Permintaan bantuan medis darurat',
    );

    expect(
      mockSetEmergency,
    ).toHaveBeenCalledWith(mockEmergencyResponse);

    expect(mockAlert).toHaveBeenCalledWith(
      'Permintaan Berhasil Dikirim',
      expect.stringContaining('emergency-test-001'),
    );
  });
});
