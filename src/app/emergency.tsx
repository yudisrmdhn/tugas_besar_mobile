import React, { useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { useAppStore } from '../store/useAppStore';
import ConnectionStatus from '../components/ConnectionStatus';
import OfflineBanner from '../components/OfflineBanner';
import colors from '../constants/colors';

interface EmergencyScreenProps {
  onBack?: () => void;
}

export default function EmergencyScreen({
  onBack,
}: EmergencyScreenProps) {
  const emergency = useAppStore(
    (state) => state.emergency
  );

  const networkStatus = useAppStore(
    (state) => state.networkStatus
  );

  const handleEmergency = useCallback(() => {
    Alert.alert(
      'Konfirmasi Darurat',
      'Apakah kamu yakin ingin meminta bantuan darurat?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Ya, Minta Bantuan',
          style: 'destructive',
          onPress: () => {
            Alert.alert(
              'Permintaan Darurat',
              'Tampilan permintaan darurat sudah siap. Pengiriman permintaan akan dihubungkan dengan sistem backend.'
            );
          },
        },
      ]
    );
  }, []);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Menunggu bantuan';

      case 'searching':
        return 'Mencari bantuan';

      case 'accepted':
        return 'Bantuan diterima';

      case 'en_route':
        return 'Bantuan dalam perjalanan';

      case 'arrived':
        return 'Bantuan telah tiba';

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
      case 'searching':
        return '#E69A27';

      case 'accepted':
      case 'en_route':
      case 'arrived':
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
        {/* BACK BUTTON */}
        <Pressable
          style={styles.backButton}
          onPress={onBack}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke beranda"
        >
          <Text style={styles.backText}>
            ← Kembali ke Beranda
          </Text>
        </Pressable>

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>
              Bantuan Darurat
            </Text>

            <Text style={styles.subtitle}>
              SehatSigap Emergency Response System
            </Text>
          </View>

          <ConnectionStatus status={networkStatus} />
        </View>

        {/* OFFLINE WARNING */}
        <OfflineBanner
          visible={networkStatus === 'offline'}
        />

        {/* WARNING CARD */}
        <View style={styles.warningCard}>
          <Text style={styles.warningIcon}>
            !
          </Text>

          <Text style={styles.warningTitle}>
            Apakah kamu dalam keadaan darurat?
          </Text>

          <Text style={styles.warningDescription}>
            Gunakan fitur ini apabila kamu membutuhkan
            bantuan medis segera.
          </Text>
        </View>

        {/* EMERGENCY STATUS */}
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

        {/* INFORMATION (anggota 1) */}
        <View style={styles.informationCard}>
          <Text style={styles.informationTitle}>
            Informasi
          </Text>

          <Text style={styles.informationText}>
            Pastikan kamu berada di lokasi yang aman.
            Sistem akan membutuhkan informasi lokasi
            untuk membantu proses penanganan darurat.
          </Text>
        </View>

        {/* INFORMATION (anggota 2) */}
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

        {/* EMERGENCY BUTTON */}
        <View style={styles.actionContainer}>
          <Pressable
            style={({ pressed }) => [
              styles.emergencyButton,
              pressed && styles.buttonPressed,
            ]}
            onPress={handleEmergency}
            accessibilityRole="button"
            accessibilityLabel="Minta bantuan darurat"
          >
            <Text style={styles.emergencyIcon}>
              !
            </Text>

            <Text style={styles.emergencyTitle}>
              MINTA BANTUAN
            </Text>

            <Text style={styles.emergencyDescription}>
              Tekan untuk mengonfirmasi keadaan darurat
            </Text>
          </Pressable>

          <Text style={styles.disclaimer}>
            Gunakan fitur ini hanya untuk keadaan darurat.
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
    padding: 20,
    gap: 20,
    paddingBottom: 32,
  },

  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 10,
  },

  backText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  headerContent: {
    flex: 1,
  },

  title: {
    color: colors.dark,
    fontSize: 28,
    fontWeight: 'bold',
  },

  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 6,
  },

  warningCard: {
    backgroundColor: colors.primaryLight,
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    gap: 12,
  },

  warningIcon: {
    color: colors.emergency,
    fontSize: 48,
    fontWeight: 'bold',
  },

  warningTitle: {
    color: colors.dark,
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },

  warningDescription: {
    color: colors.muted,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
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

  informationCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },

  informationTitle: {
    color: colors.dark,
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 8,
  },

  informationText: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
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

  actionContainer: {
    gap: 14,
    marginBottom: 12,
  },

  emergencyButton: {
    backgroundColor: colors.emergency,
    borderRadius: 22,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 180,
  },

  buttonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  emergencyIcon: {
    color: colors.white,
    fontSize: 36,
    fontWeight: 'bold',
  },

  emergencyTitle: {
    color: colors.white,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 8,
  },

  emergencyDescription: {
    color: colors.white,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
  },

  disclaimer: {
    color: colors.muted,
    fontSize: 12,
    textAlign: 'center',
  },
});