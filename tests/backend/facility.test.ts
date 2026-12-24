
jest.mock('../../src/services/supabase', () => ({
  supabase: {
    from: jest.fn(),
  },
}));

import { supabase } from '../../src/services/supabase';

import {
  getMedicalFacilities,
} from '../../src/services/facilityService';

const mockFrom = supabase.from as jest.Mock;

const mockFacilities = [
  {
    id: 'facility-001',
    name: 'RS UMM',
    type: 'hospital',
    address: 'Jl. Raya Tlogomas',
    phone: '0341464318',
    latitude: '-7.9215',
    longitude: '112.5970',
  },
  {
    id: 'facility-002',
    name: 'Puskesmas Tlogomas',
    type: 'clinic',
    address: 'Tlogomas, Malang',
    phone: null,
    latitude: -7.925,
    longitude: 112.59,
  },
];

describe('FACILITY SERVICE TESTING', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockFacilityQuery = (
    data: unknown,
    error: unknown = null
  ) => {
    const orderMock = jest.fn().mockResolvedValue({
      data,
      error,
    });

    const selectMock = jest.fn().mockReturnValue({
      order: orderMock,
    });

    mockFrom.mockReturnValue({
      select: selectMock,
    });

    return {
      selectMock,
      orderMock,
    };
  };

  describe('getMedicalFacilities()', () => {
    it('berhasil mengambil seluruh fasilitas kesehatan', async () => {
      mockFacilityQuery(mockFacilities);

      const result = await getMedicalFacilities();

      expect(result).toHaveLength(2);

      expect(result[0].id).toBe('facility-001');
      expect(result[0].name).toBe('RS UMM');

      expect(mockFrom).toHaveBeenCalledWith(
        'medical_facilities'
      );
    });

    it('berhasil mengubah koordinat string menjadi number', async () => {
      mockFacilityQuery([mockFacilities[0]]);

      const result = await getMedicalFacilities();

      expect(result[0].coordinate.latitude).toBe(-7.9215);
      expect(result[0].coordinate.longitude).toBe(112.597);

      expect(
        typeof result[0].coordinate.latitude
      ).toBe('number');
    });

    it('mengurutkan fasilitas berdasarkan nama', async () => {
      const { orderMock } = mockFacilityQuery(
        mockFacilities
      );

      await getMedicalFacilities();

      expect(orderMock).toHaveBeenCalledWith(
        'name',
        {
          ascending: true,
        }
      );
    });

    it('mengembalikan array kosong jika database kosong', async () => {
      mockFacilityQuery([]);

      const result = await getMedicalFacilities();

      expect(result).toEqual([]);
    });

    it('mengembalikan array kosong jika data null', async () => {
      mockFacilityQuery(null);

      const result = await getMedicalFacilities();

      expect(result).toEqual([]);
    });

    it('mengabaikan fasilitas dengan latitude tidak valid', async () => {
      mockFacilityQuery([
        mockFacilities[0],
        {
          ...mockFacilities[1],
          latitude: 100,
        },
      ]);

      const result = await getMedicalFacilities();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('facility-001');
    });

    it('mengabaikan fasilitas dengan longitude tidak valid', async () => {
      mockFacilityQuery([
        {
          ...mockFacilities[0],
          longitude: 200,
        },
      ]);

      const result = await getMedicalFacilities();

      expect(result).toEqual([]);
    });

    it('mengabaikan fasilitas dengan koordinat NaN', async () => {
      mockFacilityQuery([
        {
          ...mockFacilities[0],
          latitude: 'invalid',
        },
      ]);

      const result = await getMedicalFacilities();

      expect(result).toEqual([]);
    });

    it('mengabaikan fasilitas tanpa ID', async () => {
      mockFacilityQuery([
        {
          ...mockFacilities[0],
          id: '',
        },
      ]);

      const result = await getMedicalFacilities();

      expect(result).toEqual([]);
    });

    it('mengabaikan fasilitas tanpa nama', async () => {
      mockFacilityQuery([
        {
          ...mockFacilities[0],
          name: '   ',
        },
      ]);

      const result = await getMedicalFacilities();

      expect(result).toEqual([]);
    });

    it('membersihkan spasi pada nama dan alamat', async () => {
      mockFacilityQuery([
        {
          ...mockFacilities[0],
          name: '  RS UMM  ',
          address: '  Tlogomas  ',
          phone: '  0341464318  ',
        },
      ]);

      const result = await getMedicalFacilities();

      expect(result[0].name).toBe('RS UMM');
      expect(result[0].address).toBe('Tlogomas');
      expect(result[0].phone).toBe('0341464318');
    });

    it('mengubah alamat dan telepon null menjadi undefined', async () => {
      mockFacilityQuery([
        {
          ...mockFacilities[0],
          address: null,
          phone: null,
        },
      ]);

      const result = await getMedicalFacilities();

      expect(result[0].address).toBeUndefined();
      expect(result[0].phone).toBeUndefined();
    });

    it('menangani kegagalan pengambilan data dari Supabase', async () => {
      const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      mockFacilityQuery(
        null,
        new Error('Database gagal')
      );

      await expect(
        getMedicalFacilities()
      ).rejects.toThrow('Database gagal');

      consoleSpy.mockRestore();
    });
  });
});
