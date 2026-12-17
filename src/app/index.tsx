import React, {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  Alert,
  Pressable,
  useWindowDimensions,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import MapView from '../components/MapView';
import EmergencyButton from '../components/EmergencyButton';
import ConnectionStatus from '../components/ConnectionStatus';
import OfflineBanner from '../components/OfflineBanner';

import { useAppStore } from '../store/useAppStore';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { useRealtimeData } from '../hooks/useRealtimeData';

import { getCurrentLocation } from '../services/locationService';
import { createEmergencyRequest } from '../services/emergencyService';
import { getMedicalFacilities } from '../services/facilityService';

import colors from '../constants/colors';

interface HomeScreenProps {
  onOpenDashboard?: () => void;
}

export default function HomeScreen({
  onOpenDashboard,
}: HomeScreenProps) {

  // ==========================================
  // LOCATION TRACKING
  // ==========================================

  useLocationTracking();

    // REALTIME EMERGENCY REQUESTS

  useRealtimeData<{
    id: string;
    user_id?: string;
    latitude?: number;
    longitude?: number;
    status?: string;
    description?: string;
  }>();

  const currentLocation = useAppStore(
    (state) => state.currentLocation
  );

  // ==========================================
  // ZUSTAND STATE
  // ==========================================

  const networkStatus = useAppStore(
    (state) => state.networkStatus
  );

  const initializeNetworkListener = useAppStore(
    (state) => state.initializeNetworkListener
  );

  const setLocation = useAppStore(
    (state) => state.setLocation
  );

  const setEmergency = useAppStore(
    (state) => state.setEmergency
  );

  const loadCachedFacilities = useAppStore(
    (state) => state.loadCachedFacilities
  );

  const setFacilities = useAppStore(
    (state) => state.setFacilities
  );

  const setSyncing = useAppStore(
    (state) => state.setSyncing
  );

  const updateLastSyncedAt = useAppStore(
    (state) => state.updateLastSyncedAt
  );

  // ==========================================
  // LOCAL STATE
  // ==========================================

  const [isSubmitting, setIsSubmitting] = useState(false);

  // ==========================================
  // RESPONSIVE LAYOUT
  // ==========================================

  const { width, height } = useWindowDimensions();

  const isTablet = width >= 768;
  const isLandscape = width > height;
  const isSmallScreen = width < 360;

  // ==========================================
  // DASHBOARD ANIMATION
  // ==========================================

  const dashboardScale = useSharedValue(1);

  const dashboardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: dashboardScale.value }],
  }));

  const handleDashboardPressIn = useCallback(() => {
    dashboardScale.value = withTiming(0.96, {
      duration: 120,
      easing: Easing.out(Easing.ease),
    });
  }, [dashboardScale]);

  const handleDashboardPressOut = useCallback(() => {
    dashboardScale.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.ease),
    });
  }, [dashboardScale]);

  // ==========================================
  // NETWORK LISTENER
  // ==========================================

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    initializeNetworkListener()
      .then((stopListening) => {
        if (mounted) {
          unsubscribe = stopListening;
        } else {
          stopListening();
        }
      })
      .catch((error) => {
        console.error(
          'Gagal menginisialisasi pemantauan jaringan:',
          error
        );
      });

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [initializeNetworkListener]);

  // ==========================================
  // LOAD AND SYNC MEDICAL FACILITIES
  // ==========================================

  useEffect(() => {
    let mounted = true;

    const loadFacilities = async () => {
      // 1. Muat cache lokal terlebih dahulu.
      await loadCachedFacilities();

      // 2. Jika offline, gunakan data cache.
      if (!mounted || networkStatus !== 'online') {
        return;
      }

      try {
        setSyncing(true);

        // 3. Ambil data terbaru dari Supabase.
        const remoteFacilities = await getMedicalFacilities();

        if (!mounted) return;

        // 4. Simpan ke Zustand dan cache lokal.
        await setFacilities(remoteFacilities);

        // 5. Perbarui waktu sinkronisasi.
        updateLastSyncedAt();

        console.log(
          'Jumlah fasilitas berhasil dimuat dari Supabase:',
          remoteFacilities.length
        );
      } catch (error) {
        console.error(
          'Gagal menyinkronkan fasilitas kesehatan:',
          error
        );
      } finally {
        if (mounted) {
          setSyncing(false);
        }
      }
    };

    loadFacilities();

    return () => {
      mounted = false;
    };
  }, [
    networkStatus,
    loadCachedFacilities,
    setFacilities,
    setSyncing,
    updateLastSyncedAt,
  ]);

  // ==========================================
  // EMERGENCY REQUEST
  // ==========================================

  const submitEmergencyRequest = useCallback(async () => {
    if (isSubmitting) return;

    if (networkStatus === 'offline') {
      Alert.alert(
        'Tidak Ada Koneksi',
        'Periksa koneksi internet sebelum mengirim permintaan darurat.'
      );
      return;
    }

    try {
      setIsSubmitting(true);

      // 1. Mengambil lokasi GPS aktual.
      const location = await getCurrentLocation();

      // 2. Menyimpan lokasi ke Zustand.
      setLocation(location);

      // 3. Mengirim permintaan ke Supabase.
      const emergency = await createEmergencyRequest(
        location,
        'Permintaan bantuan medis darurat'
      );

      // 4. Memperbarui state aplikasi.
      setEmergency(emergency);

      // 5. Menampilkan konfirmasi.
      Alert.alert(
        'Permintaan Berhasil Dikirim',
        `Permintaan bantuan berhasil disimpan.\n\nID: ${emergency.id}\nStatus: Menunggu bantuan (Pending).`
      );
    } catch (error) {
      console.error(
        'Gagal mengirim permintaan darurat:',
        error
      );

      const message =
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat mengirim permintaan darurat.';

      Alert.alert(
        'Gagal Mengirim Permintaan',
        message
      );
    } finally {
      setIsSubmitting(false);
    }
  }, [
    isSubmitting,
    networkStatus,
    setLocation,
    setEmergency,
  ]);

  // ==========================================
  // EMERGENCY CONFIRMATION
  // ==========================================

  const handleEmergency = useCallback(() => {
    if (isSubmitting) return;

    Alert.alert(
      'Konfirmasi Darurat',
      'Apakah kamu ingin meminta bantuan darurat?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Ya, lanjutkan',
          style: 'destructive',
          onPress: submitEmergencyRequest,
        },
      ]
    );
  }, [isSubmitting, submitEmergencyRequest]);

  // ==========================================
  // RENDER UI
  // ==========================================

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'left', 'right']}
    >
      <View
        style={[
          styles.container,
          {
            paddingHorizontal: isTablet ? 28 : 16,
            paddingTop: isLandscape ? 4 : 8,
            gap: isLandscape ? 8 : 14,
          },
        ]}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text
              style={[
                styles.title,
                {
                  fontSize: isTablet
                    ? 30
                    : isSmallScreen
                      ? 22
                      : 25,
                },
              ]}
            >
              SehatSigap
            </Text>

            <Text
              style={styles.subtitle}
              numberOfLines={2}
            >
              Smart Health & Emergency Response System
            </Text>
          </View>

          <View style={styles.headerActions}>
            <ConnectionStatus status={networkStatus} />

            {onOpenDashboard && (
              <Animated.View style={dashboardAnimatedStyle}>
                <Pressable
                  style={styles.dashboardButton}
                  onPress={onOpenDashboard}
                  onPressIn={handleDashboardPressIn}
                  onPressOut={handleDashboardPressOut}
                  accessibilityRole="button"
                  accessibilityLabel="Buka Dashboard"
                  hitSlop={8}
                >
                  <Text style={styles.dashboardButtonText}>
                    Dashboard
                  </Text>
                </Pressable>
              </Animated.View>
            )}
          </View>
        </View>

        {/* OFFLINE WARNING */}
        <OfflineBanner
          visible={networkStatus === 'offline'}
        />

        {/* MAP */}
        <View
          style={[
            styles.mapContainer,
            {
              minHeight: isLandscape
                ? 150
                : isTablet
                  ? 300
                  : 250,
            },
          ]}
        >
          <MapView currentLocation={currentLocation} />
        </View>

        {/* FOOTER */}
        <View
          style={[
            styles.footer,
            {
              gap: isLandscape ? 6 : 10,
              paddingBottom: isLandscape ? 4 : 12,
            },
          ]}
        >
          <Text
            style={[
              styles.information,
              {
                fontSize: isTablet ? 18 : 16,
              },
            ]}
          >
            Butuh bantuan medis?
          </Text>

          <EmergencyButton
            onPress={handleEmergency}
            disabled={isSubmitting}
          />

          <Text style={styles.disclaimer}>
            {isSubmitting
              ? 'Sedang mengirim permintaan bantuan...'
              : 'Gunakan tombol ini hanya untuk keadaan darurat.'}
          </Text>
        </View>
      </View>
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
    flex: 1,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },

  headerContent: {
    flex: 1,
    minWidth: 0,
  },

  title: {
    fontWeight: 'bold',
    color: colors.primary,
  },

  subtitle: {
    fontSize: 11,
    color: colors.muted,
    marginTop: 3,
    flexShrink: 1,
  },

  headerActions: {
    alignItems: 'flex-end',
    gap: 8,
    flexShrink: 0,
  },

  dashboardButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },

  dashboardButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },

  mapContainer: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 20,
  },

  footer: {
    gap: 10,
  },

  information: {
    fontWeight: '600',
    color: colors.dark,
  },

  disclaimer: {
    fontSize: 11,
    color: colors.muted,
    textAlign: 'center',
  },
});