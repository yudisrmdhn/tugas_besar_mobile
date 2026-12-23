import React, { useCallback, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { useAppStore } from '../store/useAppStore';
import { supabase } from '../services/supabase';
import { getLatestEmergencyRequest } from '../services/emergencyService';

import ConnectionStatus from '../components/ConnectionStatus';
import OfflineBanner from '../components/OfflineBanner';

import colors from '../constants/colors';

interface EmergencyScreenProps {
  onBack?: () => void;
}

export default function EmergencyScreen({
  onBack,
}: EmergencyScreenProps) {
  // ==========================================
  // STORE
  // ==========================================

  const emergency = useAppStore((state) => state.emergency);
  const setEmergency = useAppStore((state) => state.setEmergency);
  const networkStatus = useAppStore((state) => state.networkStatus);

  // ==========================================
  // RESPONSIVE LAYOUT
  // ==========================================

  const { width, height } = useWindowDimensions();

  const isTablet = width >= 768;
  const isLandscape = width > height;

  // ==========================================
  // ANIMATION
  // ==========================================

  const scale = useSharedValue(1);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    scale.value = withTiming(0.96, {
      duration: 120,
      easing: Easing.out(Easing.ease),
    });
  }, [scale]);

  const handlePressOut = useCallback(() => {
    scale.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.ease),
    });
  }, [scale]);

  // ==========================================
  // LOAD EMERGENCY FROM SUPABASE
  // ==========================================

  useEffect(() => {
    let isMounted = true;

    const loadLatestEmergency = async () => {
      try {
        // Pastikan pengguna masih memiliki sesi login
        const {
          data: { session },
          error,
        } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (!session) {
          if (isMounted) {
            setEmergency(null);
          }
          return;
        }

        // Ambil permintaan terakhir milik pengguna login
        const latestEmergency = await getLatestEmergencyRequest();

        if (isMounted) {
          setEmergency(latestEmergency);
        }
      } catch (error) {
        console.error(
          'Gagal memuat permintaan darurat:',
          error
        );
      }
    };

    // Muat data ketika halaman pertama kali dibuka
    if (networkStatus === 'online') {
      loadLatestEmergency();
    }

    // Pantau perubahan autentikasi Supabase
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' && session) {
        // Jalankan setelah callback autentikasi selesai
        Promise.resolve().then(() => {
          if (isMounted) {
            return loadLatestEmergency();
          }
        });
      }

      if (event === 'SIGNED_OUT') {
        if (isMounted) {
          setEmergency(null);
        }
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [networkStatus, setEmergency]);

  // ==========================================
  // EMERGENCY CONFIRMATION
  // ==========================================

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

  // ==========================================
  // STATUS LABEL
  // ==========================================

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

  // ==========================================
  // STATUS COLOR
  // ==========================================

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

  const statusColor = emergency
    ? getStatusColor(emergency.status)
    : colors.muted;

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'left', 'right']}
    >
      <ScrollView
        contentContainerStyle={[
          styles.container,
          {
            paddingHorizontal: isTablet ? 40 : 20,
            alignItems: 'center',
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.content,
            {
              width: '100%',
              maxWidth: isTablet ? 850 : 600,
              gap: isLandscape ? 14 : 20,
            },
          ]}
        >
          {/* BACK BUTTON */}

          {onBack && (
            <Pressable
              style={styles.backButton}
              onPress={onBack}
              accessibilityRole="button"
              accessibilityLabel="Kembali ke beranda"
              hitSlop={8}
            >
              <Text style={styles.backText}>
                ← Kembali ke Beranda
              </Text>
            </Pressable>
          )}

          {/* HEADER */}

          <View style={styles.header}>
            <View style={styles.headerContent}>
              <Text
                style={[
                  styles.title,
                  { fontSize: isTablet ? 32 : 28 },
                ]}
              >
                Bantuan Darurat
              </Text>

              <Text style={styles.subtitle}>
                SehatSigap Emergency Response System
              </Text>
            </View>

            <ConnectionStatus status={networkStatus} />
          </View>

          {/* OFFLINE WARNING */}

          <OfflineBanner visible={networkStatus === 'offline'} />

          {/* WARNING CARD */}

          <View style={styles.warningCard}>
            <Text style={styles.warningIcon}>!</Text>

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
                      backgroundColor: `${statusColor}20`,
                    },
                  ]}
                  accessibilityRole="text"
                  accessibilityLabel={`Status permintaan: ${getStatusLabel(
                    emergency.status
                  )}`}
                >
                  <View
                    style={[
                      styles.statusDot,
                      { backgroundColor: statusColor },
                    ]}
                  />

                  <Text
                    style={[
                      styles.statusText,
                      { color: statusColor },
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

          <View style={styles.informationCard}>
            <Text style={styles.informationTitle}>
              Informasi
            </Text>

            <Text style={styles.informationText}>
              Pastikan kamu berada di lokasi yang aman.
              Sistem membutuhkan informasi lokasi untuk
              membantu proses penanganan darurat. Halaman
              ini menampilkan status permintaan bantuan
              yang tersimpan dalam sistem SehatSigap.
            </Text>
          </View>

          {/* EMERGENCY BUTTON */}

          <View style={styles.actionContainer}>
            <Animated.View
              style={[
                styles.animatedButtonWrapper,
                animatedButtonStyle,
              ]}
            >
              <Pressable
                style={({ pressed }) => [
                  styles.emergencyButton,
                  pressed && styles.buttonPressed,
                ]}
                onPress={handleEmergency}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                accessibilityRole="button"
                accessibilityLabel="Minta bantuan darurat"
                accessibilityHint="Tekan untuk mengonfirmasi permintaan bantuan darurat"
                hitSlop={8}
              >
                <Text style={styles.emergencyIcon}>!</Text>

                <Text style={styles.emergencyTitle}>
                  MINTA BANTUAN
                </Text>

                <Text style={styles.emergencyDescription}>
                  Tekan untuk mengonfirmasi keadaan darurat
                </Text>
              </Pressable>
            </Animated.View>

            <Text style={styles.disclaimer}>
              Gunakan fitur ini hanya untuk keadaan darurat.
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flexGrow: 1,
    paddingVertical: 20,
    paddingBottom: 32,
  },

  content: {
    alignSelf: 'center',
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

  actionContainer: {
    gap: 14,
    marginBottom: 12,
  },

  animatedButtonWrapper: {
    width: '100%',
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
    opacity: 0.9,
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
