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

import {
  loginUser,
  registerUser,
} from '../../src/services/authService';

describe('Authentication Flow', () => {
  describe('Login', () => {
    it('harus menolak email kosong', async () => {
      await expect(
        loginUser('', 'password123')
      ).rejects.toThrow('Email wajib diisi.');
    });

    it('harus menolak password kosong', async () => {
      await expect(
        loginUser('user@gmail.com', '')
      ).rejects.toThrow('Password wajib diisi.');
    });
  });

  describe('Register', () => {
    it('harus menolak nama kosong', async () => {
      await expect(
        registerUser(
          '',
          'user@gmail.com',
          '08123456789',
          'password123'
        )
      ).rejects.toThrow('Nama lengkap wajib diisi.');
    });

    it('harus menolak format email tidak valid', async () => {
      await expect(
        registerUser(
          'User Test',
          'email-salah',
          '08123456789',
          'password123'
        )
      ).rejects.toThrow('Format email tidak valid.');
    });
  });
});