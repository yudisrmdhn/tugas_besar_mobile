
import React from 'react';

import {
  render,
  fireEvent,
  act,
  waitFor,
} from '@testing-library/react-native';

import { Alert } from 'react-native';

import AdminScreen from '../../src/app/admin';
import { useAppStore } from '../../src/store/useAppStore';
import { supabase } from '../../src/services/supabase';

// ======================================================
// MOCK FUNCTIONS
// ======================================================

const mockSelect = jest.fn();
const mockOrder = jest.fn();
const mockUpdate = jest.fn();
const mockEq = jest.fn();
const mockSignOut = jest.fn();

const mockSupabaseChain = {
  select: mockSelect,
  order: mockOrder,
  update: mockUpdate,
  eq: mockEq,
};

// ======================================================
// MOCK SUPABASE
// ======================================================

jest.mock('../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
    auth: {
      signOut: jest.fn(),
    },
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
// MOCK ICONS
// ======================================================

jest.mock('@expo/vector-icons', () => {
  const React = require('react');
  const { Text } = require('react-native');

  return {
    Ionicons: ({ name }: any) =>
      React.createElement(
        Text,
        { testID: `icon-${name}` },
        name,
      ),
  };
});

// ======================================================
// MOCK DATA
// ======================================================

const mockRequests = [
  {
    id: 'request-001',
    user_id: 'user-001',
    latitude: -7.9219,
    longitude: 112.5957,
    status: 'pending',
    description: 'Membutuhkan bantuan medis',
    created_at: '2026-12-24T10:00:00.000Z',
  },
  {
    id: 'request-002',
    user_id: 'user-002',
    latitude: -7.9220,
    longitude: 112.5958,
    status: 'accepted',
    description: 'Pasien membutuhkan ambulans',
    created_at: '2026-12-24T11:00:00.000Z',
  },
  {
    id: 'request-003',
    user_id: 'user-003',
    latitude: -7.9221,
    longitude: 112.5959,
    status: 'rejected',
    description: null,
    created_at: '2026-12-24T12:00:00.000Z',
  },
];

const mockStoreState = {
  networkStatus: 'online',
};

const mockUseAppStore = useAppStore as unknown as jest.Mock;
const mockSupabase = supabase as any;

const mockAlert = jest.spyOn(Alert, 'alert');

// ======================================================
// TEST SETUP
// ======================================================

beforeEach(() => {
  jest.clearAllMocks();

  mockStoreState.networkStatus = 'online';

  mockSelect.mockImplementation((columns: string) => {
    if (columns === 'id') {
      return Promise.resolve({
        data: [{ id: 'request-001' }],
        error: null,
      });
    }

    return mockSupabaseChain;
  });

  mockOrder.mockResolvedValue({
    data: mockRequests,
    error: null,
  });

  mockUpdate.mockReturnValue(mockSupabaseChain);
  mockEq.mockReturnValue(mockSupabaseChain);

  mockSupabase.from.mockReturnValue(mockSupabaseChain);

  mockSupabase.auth.signOut = mockSignOut;

  mockSignOut.mockResolvedValue({
    error: null,
  });

  mockUseAppStore.mockImplementation((selector: any) =>
    selector(mockStoreState),
  );
});

// ======================================================
// ADMIN SCREEN UI TESTING
// ======================================================

describe('Admin Screen UI Testing', () => {

  // 1. Menampilkan halaman Admin

  it('menampilkan halaman Admin dengan benar', async () => {
    const { getByText } = await render(
      <AdminScreen />,
    );

    expect(getByText('SehatSigap')).toBeTruthy();
    expect(getByText('Admin Dashboard')).toBeTruthy();

    expect(
      getByText('Selamat Datang, Admin'),
    ).toBeTruthy();

    expect(
      getByText('Pusat Manajemen Permintaan Darurat'),
    ).toBeTruthy();
  }, 20000);

  // 2. Memuat data permintaan

  it('memuat data permintaan dari Supabase', async () => {
    const { findByText } = await render(
      <AdminScreen />,
    );

    expect(mockSupabase.from).toHaveBeenCalledWith(
      'emergency_requests',
    );

    expect(mockSelect).toHaveBeenCalledWith(
      'id, user_id, latitude, longitude, status, description, created_at',
    );

    expect(mockOrder).toHaveBeenCalledWith(
      'created_at',
      { ascending: false },
    );

    expect(
      await findByText('user-001'),
    ).toBeTruthy();
  });

  // 3. Menampilkan statistik

  it('menampilkan statistik permintaan', async () => {
    const { getByText, getAllByText } = await render(
      <AdminScreen />,
    );

    expect(getByText('Total')).toBeTruthy();

    expect(
      getAllByText('Menunggu').length,
    ).toBeGreaterThan(0);

    expect(
      getAllByText('Diterima').length,
    ).toBeGreaterThan(0);

    expect(
      getAllByText('Ditolak').length,
    ).toBeGreaterThan(0);
  });

  // 4. Filter permintaan

  it('memfilter permintaan berdasarkan status', async () => {
    const {
      findByText,
      getAllByText,
      getByText,
      queryByText,
    } = await render(
      <AdminScreen />,
    );

    expect(
      await findByText('user-001'),
    ).toBeTruthy();

    fireEvent.press(getAllByText('Diterima')[1]);

    await waitFor(() => {
      expect(queryByText('user-001')).toBeNull();
      expect(getByText('user-002')).toBeTruthy();
    });

    fireEvent.press(getAllByText('Ditolak')[1]);

    await waitFor(() => {
      expect(getByText('user-003')).toBeTruthy();
      expect(queryByText('user-002')).toBeNull();
    });
  });

  // 5. Status offline

  it('menampilkan peringatan ketika perangkat offline', async () => {
    mockStoreState.networkStatus = 'offline';

    const { getByText, queryByText } = await render(
      <AdminScreen />,
    );

    expect(
      getByText(
        'Offline — data yang tampil mungkin belum terbaru.',
      ),
    ).toBeTruthy();

    expect(queryByText('user-001')).toBeNull();

    expect(mockSupabase.from).not.toHaveBeenCalled();
  });

  // 6. Konfirmasi menerima permintaan

  it(
    'menampilkan konfirmasi ketika Admin menerima permintaan',
    async () => {
      const { findByText, getByText } = await render(
        <AdminScreen />,
      );

      await findByText('user-001');

      fireEvent.press(
        getByText('Terima Permintaan'),
      );

      expect(mockAlert).toHaveBeenCalledWith(
        'Terima Permintaan',
        'Apakah Anda yakin ingin memproses permintaan ini?',
        expect.any(Array),
      );
    },
  );

  // 7. Konfirmasi menolak permintaan

  it(
    'menampilkan konfirmasi ketika Admin menolak permintaan',
    async () => {
      const { findByText, getByText } = await render(
        <AdminScreen />,
      );

      await findByText('user-001');

      fireEvent.press(getByText('Tolak'));

      expect(mockAlert).toHaveBeenCalledWith(
        'Tolak Permintaan',
        'Apakah Anda yakin ingin memproses permintaan ini?',
        expect.any(Array),
      );
    },
  );

  // 8. Berhasil memperbarui status

  it(
    'memperbarui status permintaan menjadi accepted',
    async () => {
      const { findByText, getByText } = await render(
        <AdminScreen />,
      );

      await findByText('user-001');

      fireEvent.press(
        getByText('Terima Permintaan'),
      );

      const alertCall = mockAlert.mock.calls.find(
        (call) => call[0] === 'Terima Permintaan',
      );

      expect(alertCall).toBeTruthy();

      const buttons = alertCall![2] as any[];

      const confirmButton = buttons.find(
        (button) => button.text === 'Terima',
      );

      expect(confirmButton).toBeTruthy();

      await act(async () => {
        await confirmButton.onPress();
      });

      expect(mockUpdate).toHaveBeenCalledWith({
        status: 'accepted',
      });

      expect(mockEq).toHaveBeenCalledWith(
        'id',
        'request-001',
      );

      expect(mockEq).toHaveBeenCalledWith(
        'status',
        'pending',
      );

      await waitFor(() => {
        expect(mockAlert).toHaveBeenCalledWith(
          'Berhasil',
          'Permintaan berhasil diterima.',
        );
      });
    },
  );

  // 9. Logout Admin

  it('menampilkan konfirmasi sebelum logout', async () => {
    const { getByTestId } = await render(
      <AdminScreen />,
    );

    fireEvent.press(
      getByTestId('icon-log-out-outline'),
    );

    expect(mockAlert).toHaveBeenCalledWith(
      'Keluar dari Admin?',
      'Apakah Anda yakin ingin keluar dari akun Admin?',
      expect.any(Array),
    );
  });

});
