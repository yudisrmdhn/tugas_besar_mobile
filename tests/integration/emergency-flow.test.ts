
jest.mock('../../src/services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
  },
}));

import { supabase } from '../../src/services/supabase';
import {
  createEmergencyRequest,
  getMyEmergencyRequests,
  getLatestEmergencyRequest,
} from '../../src/services/emergencyService';

const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('Emergency Flow', () => {
  const validLocation = {
    latitude: -7.9215,
    longitude: 112.5945,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('menolak koordinat latitude tidak valid', async () => {
    await expect(
      createEmergencyRequest({
        latitude: 100,
        longitude: 112.5945,
      })
    ).rejects.toThrow('Koordinat lokasi tidak valid.');
  });

  it('menolak koordinat longitude tidak valid', async () => {
    await expect(
      createEmergencyRequest({
        latitude: -7.9215,
        longitude: 200,
      })
    ).rejects.toThrow('Koordinat lokasi tidak valid.');
  });

  it('menolak permintaan jika pengguna belum login', async () => {
    (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: { user: null },
      error: null,
    });

    await expect(
      createEmergencyRequest(validLocation)
    ).rejects.toThrow(
      'Sesi pengguna tidak ditemukan. Silakan login kembali.'
    );
  });

  it('mengembalikan null jika tidak ada permintaan terbaru', async () => {
    (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: {
        user: { id: 'user-test-001' },
      },
      error: null,
    });

    const maybeSingle = jest.fn().mockResolvedValue({
      data: null,
      error: null,
    });

    const limit = jest.fn().mockReturnValue({
      maybeSingle,
    });

    const order = jest.fn().mockReturnValue({
      limit,
    });

    const eq = jest.fn().mockReturnValue({
      order,
    });

    const select = jest.fn().mockReturnValue({
      eq,
    });

    (mockSupabase.from as jest.Mock).mockReturnValue({
      select,
    });

    await expect(
      getLatestEmergencyRequest()
    ).resolves.toBeNull();
  });

  it('mengembalikan array kosong jika tidak ada riwayat darurat', async () => {
    (mockSupabase.auth.getUser as jest.Mock).mockResolvedValue({
      data: {
        user: { id: 'user-test-001' },
      },
      error: null,
    });

    const order = jest.fn().mockResolvedValue({
      data: [],
      error: null,
    });

    const eq = jest.fn().mockReturnValue({
      order,
    });

    const select = jest.fn().mockReturnValue({
      eq,
    });

    (mockSupabase.from as jest.Mock).mockReturnValue({
      select,
    });

    await expect(
      getMyEmergencyRequests()
    ).resolves.toEqual([]);
  });
});
