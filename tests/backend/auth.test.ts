
jest.mock('../../src/services/supabase', () => ({
  supabase: {
    auth: {
      signUp: jest.fn(),
      signInWithPassword: jest.fn(),
      signOut: jest.fn(),
      getSession: jest.fn(),
      getUser: jest.fn(),
    },
  },
}));

import { supabase } from '../../src/services/supabase';

import {
  registerUser,
  loginUser,
  logoutUser,
  getCurrentSession,
  getCurrentUser,
} from '../../src/services/authService';

const authMock = supabase.auth as unknown as {
  signUp: jest.Mock;
  signInWithPassword: jest.Mock;
  signOut: jest.Mock;
  getSession: jest.Mock;
  getUser: jest.Mock;
};

describe('AUTH SERVICE TESTING', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // ==========================================
  // REGISTER TEST
  // ==========================================

  describe('registerUser()', () => {
    it('berhasil melakukan registrasi', async () => {
      const mockData = {
        user: { id: 'user-001', email: 'test@email.com' },
        session: null,
      };

      authMock.signUp.mockResolvedValue({
        data: mockData,
        error: null,
      });

      const result = await registerUser(
        'Yudis',
        'TEST@EMAIL.COM',
        '08123456789',
        'password123'
      );

      expect(result).toEqual(mockData);

      expect(authMock.signUp).toHaveBeenCalledWith({
        email: 'test@email.com',
        password: 'password123',
        options: {
          data: {
            full_name: 'Yudis',
            phone_number: '08123456789',
          },
        },
      });
    });

    it('menolak nama kosong', async () => {
      await expect(
        registerUser(
          '',
          'test@email.com',
          '08123456789',
          'password123'
        )
      ).rejects.toThrow('Nama lengkap wajib diisi.');

      expect(authMock.signUp).not.toHaveBeenCalled();
    });

    it('menolak format email tidak valid', async () => {
      await expect(
        registerUser(
          'Yudis',
          'email-tidak-valid',
          '08123456789',
          'password123'
        )
      ).rejects.toThrow('Format email tidak valid.');

      expect(authMock.signUp).not.toHaveBeenCalled();
    });

    it('menolak nomor telepon kosong', async () => {
      await expect(
        registerUser(
          'Yudis',
          'test@email.com',
          '',
          'password123'
        )
      ).rejects.toThrow('Nomor telepon wajib diisi.');

      expect(authMock.signUp).not.toHaveBeenCalled();
    });

    it('menolak password kosong', async () => {
      await expect(
        registerUser(
          'Yudis',
          'test@email.com',
          '08123456789',
          ''
        )
      ).rejects.toThrow('Password wajib diisi.');

      expect(authMock.signUp).not.toHaveBeenCalled();
    });

    it('menangani error dari Supabase', async () => {
      authMock.signUp.mockResolvedValue({
        data: null,
        error: new Error('Registrasi gagal'),
      });

      await expect(
        registerUser(
          'Yudis',
          'test@email.com',
          '08123456789',
          'password123'
        )
      ).rejects.toThrow('Registrasi gagal');
    });
  });

  // ==========================================
  // LOGIN TEST
  // ==========================================

  describe('loginUser()', () => {
    it('berhasil melakukan login', async () => {
      const mockData = {
        user: { id: 'user-001', email: 'test@email.com' },
        session: { access_token: 'mock-token' },
      };

      authMock.signInWithPassword.mockResolvedValue({
        data: mockData,
        error: null,
      });

      const result = await loginUser(
        'TEST@EMAIL.COM',
        'password123'
      );

      expect(result).toEqual(mockData);

      expect(
        authMock.signInWithPassword
      ).toHaveBeenCalledWith({
        email: 'test@email.com',
        password: 'password123',
      });
    });

    it('menolak email tidak valid', async () => {
      await expect(
        loginUser('email-salah', 'password123')
      ).rejects.toThrow('Format email tidak valid.');

      expect(
        authMock.signInWithPassword
      ).not.toHaveBeenCalled();
    });

    it('menolak password kosong', async () => {
      await expect(
        loginUser('test@email.com', '')
      ).rejects.toThrow('Password wajib diisi.');

      expect(
        authMock.signInWithPassword
      ).not.toHaveBeenCalled();
    });

    it('menangani kegagalan login dari Supabase', async () => {
      authMock.signInWithPassword.mockResolvedValue({
        data: { user: null, session: null },
        error: new Error('Invalid login credentials'),
      });

      await expect(
        loginUser('test@email.com', 'password123')
      ).rejects.toThrow('Invalid login credentials');
    });
  });

  // ==========================================
  // LOGOUT TEST
  // ==========================================

  describe('logoutUser()', () => {
    it('berhasil melakukan logout', async () => {
      authMock.signOut.mockResolvedValue({
        error: null,
      });

      await expect(logoutUser()).resolves.toBeUndefined();

      expect(authMock.signOut).toHaveBeenCalledTimes(1);
    });

    it('menangani kegagalan logout', async () => {
      authMock.signOut.mockResolvedValue({
        error: new Error('Logout gagal'),
      });

      await expect(logoutUser()).rejects.toThrow(
        'Logout gagal'
      );
    });
  });

  // ==========================================
  // SESSION TEST
  // ==========================================

  describe('getCurrentSession()', () => {
    it('berhasil mengambil session pengguna', async () => {
      const mockSession = {
        access_token: 'mock-token',
        user: { id: 'user-001' },
      };

      authMock.getSession.mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

      const result = await getCurrentSession();

      expect(result).toEqual(mockSession);
      expect(authMock.getSession).toHaveBeenCalledTimes(1);
    });

    it('mengembalikan null jika session tidak tersedia', async () => {
      authMock.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      });

      const result = await getCurrentSession();

      expect(result).toBeNull();
    });
  });

  // ==========================================
  // CURRENT USER TEST
  // ==========================================

  describe('getCurrentUser()', () => {
    it('berhasil mengambil data pengguna', async () => {
      const mockUser = {
        id: 'user-001',
        email: 'test@email.com',
      };

      authMock.getUser.mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

      const result = await getCurrentUser();

      expect(result).toEqual(mockUser);
      expect(authMock.getUser).toHaveBeenCalledTimes(1);
    });

    it('mengembalikan null jika pengguna tidak tersedia', async () => {
      authMock.getUser.mockResolvedValue({
        data: { user: null },
        error: null,
      });

      const result = await getCurrentUser();

      expect(result).toBeNull();
    });
  });
});

test('Jest berhasil dijalankan', () => {
  expect(true).toBe(true);
});