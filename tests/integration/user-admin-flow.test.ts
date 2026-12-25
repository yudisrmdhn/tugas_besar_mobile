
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

const mockSupabase = supabase as jest.Mocked<typeof supabase>;

describe('User Admin Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('berhasil mengambil sesi pengguna', async () => {
    const mockSession = {
      access_token: 'token-test',
      user: { id: 'user-001' },
    };

    (mockSupabase.auth.getSession as jest.Mock)
      .mockResolvedValue({
        data: { session: mockSession },
        error: null,
      });

    await expect(getCurrentSession())
      .resolves.toEqual(mockSession);
  });

  it('berhasil mengambil data pengguna', async () => {
    const mockUser = {
      id: 'user-001',
      email: 'user@gmail.com',
    };

    (mockSupabase.auth.getUser as jest.Mock)
      .mockResolvedValue({
        data: { user: mockUser },
        error: null,
      });

    await expect(getCurrentUser())
      .resolves.toEqual(mockUser);
  });

  it('berhasil logout pengguna', async () => {
    (mockSupabase.auth.signOut as jest.Mock)
      .mockResolvedValue({
        error: null,
      });

    await expect(logoutUser())
      .resolves.toBeUndefined();
  });

  it('menangani kegagalan logout', async () => {
    (mockSupabase.auth.signOut as jest.Mock)
      .mockResolvedValue({
        error: new Error('Logout gagal'),
      });

    await expect(logoutUser())
      .rejects.toThrow('Logout gagal');
  });

  it('menolak registrasi dengan password kosong', async () => {
    await expect(
      registerUser(
        'User Test',
        'user@gmail.com',
        '08123456789',
        ''
      )
    ).rejects.toThrow('Password wajib diisi.');
  });

  it('menolak login dengan email kosong', async () => {
    await expect(
      loginUser('', 'password123')
    ).rejects.toThrow('Email wajib diisi.');
  });
});
