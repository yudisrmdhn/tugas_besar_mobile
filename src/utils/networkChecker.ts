
import NetInfo from '@react-native-community/netinfo';

export async function checkInternetConnection(): Promise<boolean> {
  try {
    const state = await NetInfo.fetch();

    return (
      state.isConnected === true &&
      state.isInternetReachable !== false
    );
  } catch (error) {
    console.error('Gagal memeriksa koneksi internet:', error);
    return false;
  }
}

export async function requireInternetConnection(): Promise<void> {
  const isOnline = await checkInternetConnection();

  if (!isOnline) {
    throw new Error(
      'Tidak ada koneksi internet. Periksa jaringan Anda.'
    );
  }
}
