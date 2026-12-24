
import React from 'react';
import {
  render,
  screen,
  fireEvent,
} from '@testing-library/react-native';

import DashboardScreen from '../../src/app/dashboard';

// Mock Zustand store
const mockStore = {
  networkStatus: 'online',
  facilities: [
    {
      id: '1',
      name: 'RS UMM',
      type: 'hospital',
    },
    {
      id: '2',
      name: 'Klinik Sehat',
      type: 'clinic',
    },
    {
      id: '3',
      name: 'Apotek K24',
      type: 'pharmacy',
    },
  ],
  isSyncing: false,
  lastSyncedAt: '2026-12-24T10:00:00.000Z',
};

jest.mock('../../src/store/useAppStore', () => ({
  useAppStore: (selector: (state: typeof mockStore) => unknown) =>
    selector(mockStore),
}));

// Mock navigation
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    getParent: () => ({
      navigate: mockNavigate,
    }),
  }),
}));

// Mock Reanimated
jest.mock('react-native-reanimated', () => {
  const React = require('react');
  const { View } = require('react-native');

  return {
    __esModule: true,
    default: {
      View,
    },
    Easing: {
      out: jest.fn(),
      quad: jest.fn(),
    },
    useSharedValue: (value: number) => ({ value }),
    useAnimatedStyle: () => ({}),
    withTiming: (value: number) => value,
  };
});

// Mock vector icons
jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return {
    Ionicons: () => <Text>Icon</Text>,
  };
});

// Mock child components
jest.mock('../../src/components/ConnectionStatus', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return ({ status }: { status: string }) => (
    <Text testID="connection-status">{status}</Text>
  );
});

jest.mock('../../src/components/OfflineBanner', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return ({ visible }: { visible: boolean }) =>
    visible ? <Text>Offline Banner</Text> : null;
});

jest.mock('../../src/components/SecurityStatus', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return () => <Text>Security Status</Text>;
});

jest.mock('../../src/components/PermissionStatus', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return () => <Text>Permission Status</Text>;
});

jest.mock('../../src/components/DocumentStatus', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return () => <Text>Document Status</Text>;
});

jest.mock('../../src/components/SearchBar', () => {
  const React = require('react');
  const { TextInput } = require('react-native');

  return ({
    value,
    onChangeText,
  }: {
    value: string;
    onChangeText: (value: string) => void;
  }) => (
    <TextInput
      testID="facility-search"
      placeholder="Cari fasilitas"
      value={value}
      onChangeText={onChangeText}
    />
  );
});

jest.mock('../../src/components/common/FacilityCard', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return ({ facility }: { facility: { name: string } }) => (
    <Text testID="facility-card">{facility.name}</Text>
  );
});

jest.mock('../../src/components/common/FacilitySkeleton', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return () => <Text>Facility Skeleton</Text>;
});

describe('DashboardScreen UI Tests', () => {
  beforeEach(() => {
    mockStore.networkStatus = 'online';
    mockStore.facilities = [
      { id: '1', name: 'RS UMM', type: 'hospital' },
      { id: '2', name: 'Klinik Sehat', type: 'clinic' },
      { id: '3', name: 'Apotek K24', type: 'pharmacy' },
    ];
    mockStore.isSyncing = false;
    mockStore.lastSyncedAt = '2026-12-24T10:00:00.000Z';

    mockNavigate.mockClear();
  });

  test('menampilkan komponen utama Dashboard', () => {
    render(<DashboardScreen />);

    expect(screen.getByText('SehatSigap')).toBeTruthy();
    expect(screen.getByText('Selamat Datang,')).toBeTruthy();
    expect(screen.getByText('Status Keamanan')).toBeTruthy();
    expect(screen.getByText('Status Perangkat')).toBeTruthy();
    expect(screen.getByText('Informasi Kesehatan')).toBeTruthy();
    expect(screen.getByText('Cari Fasilitas Medis')).toBeTruthy();
    expect(screen.getByText('Kategori Fasilitas')).toBeTruthy();
    expect(screen.getByText('Fasilitas Kesehatan')).toBeTruthy();
  });

  test('menampilkan daftar fasilitas kesehatan', () => {
    render(<DashboardScreen />);

    expect(screen.getByText('RS UMM')).toBeTruthy();
    expect(screen.getByText('Klinik Sehat')).toBeTruthy();
    expect(screen.getByText('Apotek K24')).toBeTruthy();
    expect(screen.getByText('3 ditemukan')).toBeTruthy();
  });

  test('memfilter fasilitas berdasarkan kategori rumah sakit', () => {
    render(<DashboardScreen />);

    fireEvent.press(screen.getByText('Rumah Sakit'));

    expect(screen.getByText('RS UMM')).toBeTruthy();
    expect(screen.queryByText('Klinik Sehat')).toBeNull();
    expect(screen.queryByText('Apotek K24')).toBeNull();
    expect(screen.getByText('1 ditemukan')).toBeTruthy();
  });

  test('memfilter fasilitas berdasarkan kategori klinik', () => {
    render(<DashboardScreen />);

    fireEvent.press(screen.getByText('Klinik'));

    expect(screen.getByText('Klinik Sehat')).toBeTruthy();
    expect(screen.queryByText('RS UMM')).toBeNull();
    expect(screen.queryByText('Apotek K24')).toBeNull();
  });

  test('memfilter fasilitas berdasarkan kategori apotek', () => {
    render(<DashboardScreen />);

    fireEvent.press(screen.getByText('Apotek'));

    expect(screen.getByText('Apotek K24')).toBeTruthy();
    expect(screen.queryByText('RS UMM')).toBeNull();
    expect(screen.queryByText('Klinik Sehat')).toBeNull();
  });

  test('menampilkan semua fasilitas ketika filter Semua dipilih', () => {
    render(<DashboardScreen />);

    fireEvent.press(screen.getByText('Rumah Sakit'));
    fireEvent.press(screen.getByText('Semua'));

    expect(screen.getByText('RS UMM')).toBeTruthy();
    expect(screen.getByText('Klinik Sehat')).toBeTruthy();
    expect(screen.getByText('Apotek K24')).toBeTruthy();
  });

  test('mencari fasilitas berdasarkan nama', () => {
    render(<DashboardScreen />);

    fireEvent.changeText(
      screen.getByTestId('facility-search'),
      'RS UMM',
    );

    expect(screen.getByText('RS UMM')).toBeTruthy();
    expect(screen.queryByText('Klinik Sehat')).toBeNull();
    expect(screen.queryByText('Apotek K24')).toBeNull();
  });

  test('menampilkan pesan ketika hasil pencarian kosong', () => {
    render(<DashboardScreen />);

    fireEvent.changeText(
      screen.getByTestId('facility-search'),
      'Fasilitas Tidak Ada',
    );

    expect(
      screen.getByText('Tidak ada fasilitas ditemukan'),
    ).toBeTruthy();

    expect(
      screen.getByText('Coba kata kunci atau kategori lainnya.'),
    ).toBeTruthy();
  });

  test('menampilkan pesan ketika belum ada data fasilitas', () => {
    mockStore.facilities = [];

    render(<DashboardScreen />);

    expect(
      screen.getByText('Data fasilitas kesehatan belum tersedia.'),
    ).toBeTruthy();
  });

  test('menampilkan offline banner ketika koneksi terputus', () => {
    mockStore.networkStatus = 'offline';

    render(<DashboardScreen />);

    expect(screen.getByText('Offline Banner')).toBeTruthy();
    expect(screen.getByTestId('connection-status').props.children)
      .toBe('offline');
  });

  test('tidak menampilkan offline banner ketika online', () => {
    mockStore.networkStatus = 'online';

    render(<DashboardScreen />);

    expect(screen.queryByText('Offline Banner')).toBeNull();
  });

  test('membuka halaman profil ketika tombol profil ditekan', () => {
    render(<DashboardScreen />);

    fireEvent.press(
      screen.getByLabelText('Buka profil akun'),
    );

    expect(mockNavigate).toHaveBeenCalledWith('Profile');
  });

  test('menampilkan skeleton ketika fasilitas sedang dimuat', () => {
    mockStore.isSyncing = true;
    mockStore.facilities = [];

    render(<DashboardScreen />);

    expect(screen.getAllByText('Facility Skeleton')).toHaveLength(3);
  });

  test('menampilkan informasi pembaruan data', () => {
    render(<DashboardScreen />);

    expect(
      screen.getByText('Informasi Pembaruan Data'),
    ).toBeTruthy();

    expect(
      screen.getByText('Terakhir diperbarui:'),
    ).toBeTruthy();
  });
});
