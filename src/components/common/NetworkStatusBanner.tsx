
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { NetworkStatus } from '../../types/offline.types';

interface NetworkStatusBannerProps {
  status: NetworkStatus;
}

const NetworkStatusBanner = ({
  status,
}: NetworkStatusBannerProps) => {
  const isOnline = status === 'online';

  return (
    <View
      style={[
        styles.container,
        isOnline ? styles.online : styles.offline,
      ]}
    >
      <View
        style={[
          styles.indicator,
          isOnline ? styles.onlineIndicator : styles.offlineIndicator,
        ]}
      />

      <Text style={styles.text}>
        {isOnline
          ? 'Koneksi internet tersedia'
          : 'Tidak ada koneksi internet'}
      </Text>
    </View>
  );
};

export default React.memo(NetworkStatusBanner);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    gap: 8,
  },
  online: {
    backgroundColor: '#DCFCE7',
  },
  offline: {
    backgroundColor: '#FEE2E2',
  },
  indicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  onlineIndicator: {
    backgroundColor: '#16A34A',
  },
  offlineIndicator: {
    backgroundColor: '#DC2626',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
});
