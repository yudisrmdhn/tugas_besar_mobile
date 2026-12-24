
jest.mock('../../src/services/supabase', () => ({
  supabase: {
    auth: {
      getUser: jest.fn(),
    },
    from: jest.fn(),
    channel: jest.fn(),
  },
}));

import { supabase } from '../../src/services/supabase';

import {
  createEmergencyRequest,
  getMyEmergencyRequests,
  getLatestEmergencyRequest,
  subscribeToMyEmergencyRequests,
} from '../../src/services/emergencyService';

const mockUser = {
  id: 'user-001',
  email: 'test@example.com',
};

const mockEmergency = {
  id: 'emergency-001',
  user_id: 'user-001',
  latitude: -7.9797,
  longitude: 112.6304,
  status: 'pending',
  description: 'Kondisi darurat',
  assigned_ambulance_id: null,
  nearest_hospital_id: null,
  created_at: '2026-12-24T10:00:00.000Z',
};

const mockAuth = supabase.auth.getUser as jest.Mock;
const mockFrom = supabase.from as jest.Mock;
const mockChannel = supabase.channel as jest.Mock;

describe('EMERGENCY SERVICE TESTING', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockAuth.mockResolvedValue({
      data: { user: mockUser },
      error: null,
    });
  });

  describe('createEmergencyRequest()', () => {
    it('berhasil membuat permintaan darurat', async () => {
      const singleMock = jest.fn().mockResolvedValue({
        data: mockEmergency,
        error: null,
      });

      const selectMock = jest.fn().mockReturnValue({
        single: singleMock,
      });

      const insertMock = jest.fn().mockReturnValue({
        select: selectMock,
      });

      mockFrom.mockReturnValue({
        insert: insertMock,
      });

      const result = await createEmergencyRequest({
        latitude: -7.9797,
        longitude: 112.6304,
      });

      expect(result.id).toBe('emergency-001');
      expect(result.userId).toBe('user-001');
      expect(result.status).toBe('pending');

      expect(mockFrom).toHaveBeenCalledWith(
        'emergency_requests'
      );

      expect(insertMock).toHaveBeenCalledWith(
        expect.objectContaining({
          user_id: 'user-001',
          latitude: -7.9797,
          longitude: 112.6304,
          status: 'pending',
        })
      );
    });

    it('berhasil menyimpan deskripsi darurat', async () => {
      const singleMock = jest.fn().mockResolvedValue({
        data: {
          ...mockEmergency,
          description: 'Butuh ambulans',
        },
        error: null,
      });

      const insertMock = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: singleMock,
        }),
      });

      mockFrom.mockReturnValue({
        insert: insertMock,
      });

      const result = await createEmergencyRequest(
        {
          latitude: -7.9797,
          longitude: 112.6304,
        },
        'Butuh ambulans'
      );

      expect(result.description).toBe('Butuh ambulans');
    });

    it('menyimpan deskripsi kosong sebagai null', async () => {
      const insertMock = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: {
              ...mockEmergency,
              description: null,
            },
            error: null,
          }),
        }),
      });

      mockFrom.mockReturnValue({
        insert: insertMock,
      });

      await createEmergencyRequest(
        {
          latitude: -7.9797,
          longitude: 112.6304,
        },
        '   '
      );

      expect(insertMock).toHaveBeenCalledWith(
        expect.objectContaining({
          description: null,
        })
      );
    });

    it('menolak koordinat latitude yang tidak valid', async () => {
      await expect(
        createEmergencyRequest({
          latitude: 100,
          longitude: 112.6304,
        })
      ).rejects.toThrow('Koordinat lokasi tidak valid.');

      expect(mockAuth).not.toHaveBeenCalled();
    });

    it('menolak koordinat longitude yang tidak valid', async () => {
      await expect(
        createEmergencyRequest({
          latitude: -7.9797,
          longitude: 200,
        })
      ).rejects.toThrow('Koordinat lokasi tidak valid.');
    });

    it('menolak koordinat yang bukan angka valid', async () => {
      await expect(
        createEmergencyRequest({
          latitude: NaN,
          longitude: 112.6304,
        })
      ).rejects.toThrow('Koordinat lokasi tidak valid.');
    });

    it('menolak permintaan ketika pengguna belum login', async () => {
      mockAuth.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      await expect(
        createEmergencyRequest({
          latitude: -7.9797,
          longitude: 112.6304,
        })
      ).rejects.toThrow(
        'Sesi pengguna tidak ditemukan. Silakan login kembali.'
      );
    });

    it('menangani kegagalan database saat membuat permintaan', async () => {
      const insertMock = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: null,
            error: new Error('Database gagal'),
          }),
        }),
      });

      mockFrom.mockReturnValue({
        insert: insertMock,
      });

      await expect(
        createEmergencyRequest({
          latitude: -7.9797,
          longitude: 112.6304,
        })
      ).rejects.toThrow('Database gagal');
    });

    it('menolak hasil kosong dari database', async () => {
      const insertMock = jest.fn().mockReturnValue({
        select: jest.fn().mockReturnValue({
          single: jest.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        }),
      });

      mockFrom.mockReturnValue({
        insert: insertMock,
      });

      await expect(
        createEmergencyRequest({
          latitude: -7.9797,
          longitude: 112.6304,
        })
      ).rejects.toThrow(
        'Permintaan darurat gagal disimpan.'
      );
    });
  });

  describe('getMyEmergencyRequests()', () => {
    it('berhasil mengambil riwayat permintaan pengguna', async () => {
      const orderMock = jest.fn().mockResolvedValue({
        data: [mockEmergency],
        error: null,
      });

      const eqMock = jest.fn().mockReturnValue({
        order: orderMock,
      });

      const selectMock = jest.fn().mockReturnValue({
        eq: eqMock,
      });

      mockFrom.mockReturnValue({
        select: selectMock,
      });

      const result = await getMyEmergencyRequests();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('emergency-001');
      expect(result[0].userId).toBe('user-001');

      expect(eqMock).toHaveBeenCalledWith(
        'user_id',
        'user-001'
      );
    });

    it('mengembalikan array kosong jika tidak ada riwayat', async () => {
      const orderMock = jest.fn().mockResolvedValue({
        data: null,
        error: null,
      });

      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: orderMock,
          }),
        }),
      });

      const result = await getMyEmergencyRequests();

      expect(result).toEqual([]);
    });

    it('menangani error pengambilan riwayat', async () => {
      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockResolvedValue({
              data: null,
              error: new Error('Gagal mengambil riwayat'),
            }),
          }),
        }),
      });

      await expect(
        getMyEmergencyRequests()
      ).rejects.toThrow('Gagal mengambil riwayat');
    });
  });

  describe('getLatestEmergencyRequest()', () => {
    it('berhasil mengambil permintaan terbaru', async () => {
      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: mockEmergency,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const result = await getLatestEmergencyRequest();

      expect(result?.id).toBe('emergency-001');
      expect(result?.status).toBe('pending');
    });

    it('mengembalikan null jika belum ada permintaan', async () => {
      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: null,
                  error: null,
                }),
              }),
            }),
          }),
        }),
      });

      const result = await getLatestEmergencyRequest();

      expect(result).toBeNull();
    });

    it('menangani error pengambilan permintaan terbaru', async () => {
      mockFrom.mockReturnValue({
        select: jest.fn().mockReturnValue({
          eq: jest.fn().mockReturnValue({
            order: jest.fn().mockReturnValue({
              limit: jest.fn().mockReturnValue({
                maybeSingle: jest.fn().mockResolvedValue({
                  data: null,
                  error: new Error('Database error'),
                }),
              }),
            }),
          }),
        }),
      });

      await expect(
        getLatestEmergencyRequest()
      ).rejects.toThrow('Database error');
    });
  });

  describe('subscribeToMyEmergencyRequests()', () => {
    it('berhasil membuat subscription realtime', () => {
      const onChange = jest.fn();
      const subscribeMock = jest.fn();

      const onMock = jest.fn().mockReturnValue({
        subscribe: subscribeMock,
      });

      mockChannel.mockReturnValue({
        on: onMock,
      });

      subscribeToMyEmergencyRequests(
        'user-001',
        onChange
      );

      expect(mockChannel).toHaveBeenCalledWith(
        'emergency-requests-user-001'
      );

      expect(onMock).toHaveBeenCalledWith(
        'postgres_changes',
        expect.objectContaining({
          event: '*',
          schema: 'public',
          table: 'emergency_requests',
          filter: 'user_id=eq.user-001',
        }),
        expect.any(Function)
      );

      expect(subscribeMock).toHaveBeenCalled();
    });

    it('menolak user ID kosong', () => {
      expect(() =>
        subscribeToMyEmergencyRequests('', jest.fn())
      ).toThrow(
        'User ID diperlukan untuk berlangganan Realtime.'
      );

      expect(mockChannel).not.toHaveBeenCalled();
    });

    it('menjalankan callback saat ada perubahan data', () => {
      const onChange = jest.fn();
      let realtimeCallback: (() => void) | undefined;

      mockChannel.mockReturnValue({
        on: jest.fn((_event, _config, callback) => {
          realtimeCallback = callback;

          return {
            subscribe: jest.fn(),
          };
        }),
      });

      subscribeToMyEmergencyRequests(
        'user-001',
        onChange
      );

      realtimeCallback?.();

      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it('menangani channel error', () => {
      const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      mockChannel.mockReturnValue({
        on: jest.fn().mockReturnValue({
          subscribe: jest.fn((callback) => {
            callback('CHANNEL_ERROR', {
              message: 'Realtime gagal',
            });

            return {};
          }),
        }),
      });

      subscribeToMyEmergencyRequests(
        'user-001',
        jest.fn()
      );

      expect(consoleSpy).toHaveBeenCalled();

      consoleSpy.mockRestore();
    });
  });
});
