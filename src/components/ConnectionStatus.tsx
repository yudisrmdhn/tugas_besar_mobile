import React, { memo } from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import type { NetworkStatus } from '../types/offline.types';
import colors from '../constants/colors';

interface ConnectionStatusProps {
  status: NetworkStatus;
}

function ConnectionStatus({ status }: ConnectionStatusProps) {
  const isOnline = status === 'online';

  const statusColor = isOnline
    ? colors.primary
    : colors.emergency;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: isOnline
            ? colors.paleGreen
            : '#FDECEC',
        },
      ]}
      accessibilityRole="text"
      accessibilityLabel={
        isOnline
          ? 'Status koneksi: Online'
          : 'Status koneksi: Offline'
      }
    >
      <View
        style={[
          styles.dot,
          { backgroundColor: statusColor },
        ]}
      />

      <Text
        style={[
          styles.text,
          { color: statusColor },
        ]}
      >
        {isOnline ? 'Online' : 'Offline'}
      </Text>
    </View>
  );
}

export default memo(ConnectionStatus);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 7,
  },

  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  text: {
    fontSize: 13,
    fontWeight: '600',
  },
});