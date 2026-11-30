
import NetInfo, {
  NetInfoState,
} from '@react-native-community/netinfo';

import type { NetworkStatus } from '../types/offline.types';

const isConnected = (state: NetInfoState): boolean => {
  return (
    state.isConnected === true &&
    state.isInternetReachable !== false
  );
};

export const getNetworkStatus = async (): Promise<NetworkStatus> => {
  try {
    const state = await NetInfo.fetch();
    return isConnected(state) ? 'online' : 'offline';
  } catch (error) {
    console.error('Gagal memeriksa jaringan:', error);
    return 'offline';
  }
};

export const subscribeNetworkStatus = (
  callback: (status: NetworkStatus) => void
) => {
  return NetInfo.addEventListener((state) => {
    callback(isConnected(state) ? 'online' : 'offline');
  });
};
