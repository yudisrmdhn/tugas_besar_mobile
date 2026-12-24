
import NetInfo, {
  type NetInfoState,
} from '@react-native-community/netinfo';

import type {
  NetworkStatus,
} from '../types/offline.types';

// ==========================================
// NETWORK STATUS CHECK
// ==========================================

const isConnected = (state: NetInfoState): boolean => {
  return (
    state.isConnected === true &&
    state.isInternetReachable === true
  );
};

// ==========================================
// GET CURRENT NETWORK STATUS
// ==========================================

export const getNetworkStatus = async (): Promise<NetworkStatus> => {
  try {
    const state = await NetInfo.fetch();

    return isConnected(state) ? 'online' : 'offline';
  } catch (error) {
    console.error(
      'Gagal memeriksa jaringan:',
      error
    );

    return 'offline';
  }
};

// ==========================================
// SUBSCRIBE NETWORK CHANGES
// ==========================================

export const subscribeNetworkStatus = (
  callback: (status: NetworkStatus) => void
) => {
  return NetInfo.addEventListener((state) => {
    const status: NetworkStatus = isConnected(state)
      ? 'online'
      : 'offline';

    callback(status);
  });
};
