
import { useEffect, useState } from 'react';
import NetInfo from '@react-native-community/netinfo';

type NetworkStatus = 'online' | 'offline';

export function useNetworkStatus() {
  const [networkStatus, setNetworkStatus] =
    useState<NetworkStatus>('offline');

  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const connected =
        state.isConnected === true &&
        state.isInternetReachable !== false;

      setIsConnected(connected);
      setNetworkStatus(connected ? 'online' : 'offline');
    });

    return () => unsubscribe();
  }, []);

  return {
    networkStatus,
    isConnected,
    isOnline: networkStatus === 'online',
  };
}
