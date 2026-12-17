import React, { memo } from 'react';

import {
  View,
  Text,
  StyleSheet,
} from 'react-native';

import colors from '../constants/colors';

interface OfflineBannerProps {
  visible: boolean;
}

function OfflineBanner({ visible }: OfflineBannerProps) {
  if (!visible) {
    return null;
  }

  return (
    <View
      style={styles.container}
      accessibilityRole="alert"
      accessibilityLabel="Tidak ada koneksi internet. Kamu sedang offline. Data yang ditampilkan mungkin belum terbaru."
    >
      <View style={styles.iconContainer}>
        <Text
          style={styles.icon}
          accessible={false}
        >
          !
        </Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>
          Tidak Ada Koneksi Internet
        </Text>

        <Text style={styles.description}>
          Kamu sedang offline. Data yang ditampilkan
          mungkin belum terbaru.
        </Text>
      </View>
    </View>
  );
}

export default memo(OfflineBanner);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDECEC',
    borderColor: '#F5C6C6',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },

  iconContainer: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.emergency,
    justifyContent: 'center',
    alignItems: 'center',
  },

  icon: {
    color: colors.white,
    fontSize: 16,
    fontWeight: 'bold',
  },

  content: {
    flex: 1,
  },

  title: {
    color: colors.emergency,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },

  description: {
    color: colors.dark,
    fontSize: 12,
    lineHeight: 18,
  },
});