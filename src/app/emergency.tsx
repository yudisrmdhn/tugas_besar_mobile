 
import React from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppStore } from '../store/useAppStore';
import ConnectionStatus from '../components/ConnectionStatus';
import OfflineBanner from '../components/OfflineBanner';
import colors from '../constants/colors';

export default function EmergencyScreen() {
  const emergency = useAppStore(
    (state) => state.emergency
  );

  const networkStatus = useAppStore(
    (state) => state.networkStatus
  );

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Menunggu bantuan';

      case 'accepted':
        return 'Bantuan diterima';

      case 'completed':
        return 'Selesai';

      case 'cancelled':
        return 'Dibatalkan';

      case 'idle':
        return 'Belum ada permintaan';

      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#E69A27';

      case 'accepted':
        return colors.primary;

      case 'completed':
        return '#4285F4';

      case 'cancelled':
        return colors.emergency;

      default:
        return colors.muted;
    }
  };

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>
              Keadaan Darurat
            </Text>

            <Text style={styles.subtitle}>
              Informasi permintaan bantuan medis
            </Text>
          </View>

          <ConnectionStatus status={networkStatus} />
        </View>

        {/* OFFLINE WARNING */}
        <OfflineBanner
          visible={networkStatus === 'offline'}
        />

        {/* EMERGENCY INFORMATION */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>
            Status Permintaan
          </Text>

          {emergency ? (
            <>
              <View
                style={[
                  styles.statusBadge,
                  {
                    backgroundColor:
                      `${getStatusColor(emergency.status)}20`,
                  },
                ]}
              >
                <View
                  style={[
                    styles.statusDot,
                    {
                      backgroundColor:
                        getStatusColor(emergency.status),
                    },
                  ]}
                />

                <Text
                  style={[
                    styles.statusText,
                    {
                      color: getStatusColor(emergency.status),
                    },
                  ]}
                >
                  {getStatusLabel(emergency.status)}
                </Text>
              </View>

              <View style={styles.divider} />

              <Text style={styles.label}>
                ID Permintaan
              </Text>

              <Text style={styles.value}>
                {emergency.id}
              </Text>

              <Text style={styles.label}>
                Waktu Permintaan
              </Text>

              <Text style={styles.value}>
                {new Date(emergency.createdAt).toLocaleString('id-ID')}
              </Text>

              <Text style={styles.label}>
                Lokasi Pengguna
              </Text>

              <Text style={styles.value}>
                Latitude: {emergency.location.latitude}
              </Text>

              <Text style={styles.value}>
                Longitude: {emergency.location.longitude}
              </Text>
            </>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyTitle}>
                Belum Ada Permintaan Darurat
              </Text>

              <Text style={styles.emptyDescription}>
                Saat ini belum terdapat permintaan bantuan
                medis yang tercatat.
              </Text>
            </View>
          )}
        </View>

        {/* INFORMATION */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>
            Informasi
          </Text>

          <Text style={styles.infoDescription}>
            Halaman ini menampilkan informasi dan status
            permintaan bantuan darurat yang tersimpan
            dalam sistem SehatSigap.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    padding: 18,
    gap: 20,
    paddingBottom: 30,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: colors.primary,
  },

  subtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 4,
  },

  card: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 10,
  },

  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: 5,
  },

  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    gap: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  statusText: {
    fontSize: 12,
    fontWeight: '700',
  },

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 5,
  },

  label: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 5,
  },

  value: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 25,
    gap: 8,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 18,
  },

  infoCard: {
    backgroundColor: colors.paleGreen,
    borderRadius: 14,
    padding: 16,
    gap: 8,
  },

  infoTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.dark,
  },

  infoDescription: {
    fontSize: 12,
    color: colors.dark,
    lineHeight: 19,
  },
});
