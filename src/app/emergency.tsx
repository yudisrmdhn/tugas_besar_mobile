
import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Alert,
  ScrollView,
  useWindowDimensions,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import * as Location from 'expo-location';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

import { useAppStore } from '../store/useAppStore';
import { supabase } from '../services/supabase';

import {
  createEmergencyRequest,
  getMyEmergencyRequests,
  subscribeToMyEmergencyRequests,
} from '../services/emergencyService';

import type { EmergencyRequest } from '../types';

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

  const networkStatus = useAppStore(
    (state) => state.networkStatus
  );

  // ==========================================
  // STATE
  // ==========================================

  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // ==========================================
  // REFS
  // ==========================================

  const mountedRef = useRef(false);
  const requestVersionRef = useRef(0);
  const submittingRef = useRef(false);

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
  // COMPONENT MOUNT
  // ==========================================

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;
      requestVersionRef.current += 1;
    };
  }, []);

  // ==========================================
  // LOAD EMERGENCY REQUESTS
  // ==========================================

  const loadRequests = useCallback(async () => {
    const currentVersion = ++requestVersionRef.current;

    try {
      const {
        data: { session },
        error,
      } = await supabase.auth.getSession();

      if (error) {
        throw error;
      }

      if (!mountedRef.current) {
        return;
      }

      if (currentVersion !== requestVersionRef.current) {
        return;
      }

      if (!session) {
        setRequests([]);
        return;
      }

      const data = await getMyEmergencyRequests();

      if (
        !mountedRef.current ||
        currentVersion !== requestVersionRef.current
      ) {
        return;
      }

      setRequests(data);
    } catch (error) {
      console.error(
        'Gagal memuat riwayat permintaan darurat:',
        error
      );
    }
  }, []);

  // ==========================================
  // INITIAL LOAD
  // ==========================================

  useEffect(() => {
    let active = true;

    const initialize = async () => {
      if (networkStatus !== 'online') {
        if (active && mountedRef.current) {
          setLoading(false);
        }

        return;
      }

      if (active && mountedRef.current) {
        setLoading(true);
      }

      try {
        await loadRequests();
      } finally {
        if (active && mountedRef.current) {
          setLoading(false);
        }
      }
    };

    initialize();

    return () => {
      active = false;
    };
  }, [networkStatus, loadRequests]);

  // ==========================================
  // AUTHENTICATION LISTENER
  // ==========================================

  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (!mountedRef.current) {
        return;
      }

      if (event === 'SIGNED_OUT') {
        requestVersionRef.current += 1;
        setRequests([]);
        setLoading(false);
        return;
      }

      if (
        event === 'SIGNED_IN' &&
        networkStatus === 'online'
      ) {
        Promise.resolve().then(() => {
          if (mountedRef.current) {
            loadRequests();
          }
        });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [loadRequests, networkStatus]);

  // ==========================================
  // REALTIME STATUS UPDATE
  // ==========================================

  useEffect(() => {
    let active = true;

    let channel:
      | ReturnType<typeof supabase.channel>
      | null = null;

    const subscribe = async () => {
      if (networkStatus !== 'online') {
        return;
      }

      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error || !user || !active || !mountedRef.current) {
          return;
        }

        const newChannel = subscribeToMyEmergencyRequests(
          user.id,
          () => {
            if (active && mountedRef.current) {
              loadRequests();
            }
          }
        );

        if (!active) {
          await supabase.removeChannel(newChannel);
          return;
        }

        channel = newChannel;
      } catch (error) {
        console.error(
          'Gagal mengaktifkan realtime permintaan darurat:',
          error
        );
      }
    };

    subscribe();

    return () => {
      active = false;

      if (channel) {
        supabase.removeChannel(channel).catch((error) => {
          console.error(
            'Gagal menghentikan realtime channel:',
            error
          );
        });
      }
    };
  }, [networkStatus, loadRequests]);

  // ==========================================
  // MANUAL REFRESH
  // ==========================================

  const handleRefresh = useCallback(async () => {
    if (networkStatus !== 'online') {
      Alert.alert(
        'Tidak Ada Koneksi',
        'Hubungkan perangkat ke internet untuk memperbarui riwayat.'
      );

      return;
    }

    if (refreshing) {
      return;
    }

    setRefreshing(true);

    try {
      await loadRequests();
    } finally {
      if (mountedRef.current) {
        setRefreshing(false);
      }
    }
  }, [networkStatus, refreshing, loadRequests]);

  // ==========================================
  // EMERGENCY CONFIRMATION
  // ==========================================

  const handleEmergency = useCallback(() => {
    if (submittingRef.current) {
      return;
    }

    if (networkStatus !== 'online') {
      Alert.alert(
        'Tidak Ada Koneksi',
        'Permintaan bantuan membutuhkan koneksi internet.'
      );

      return;
    }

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
          onPress: async () => {
            if (submittingRef.current) {
              return;
            }

            submittingRef.current = true;

            if (mountedRef.current) {
              setSubmitting(true);
            }

            try {
              const currentNetworkStatus =
                useAppStore.getState().networkStatus;

              if (currentNetworkStatus !== 'online') {
                throw new Error(
                  'Koneksi internet terputus. Permintaan bantuan belum dapat dikirim.'
                );
              }

              const permission =
                await Location.requestForegroundPermissionsAsync();

              if (permission.status !== 'granted') {
                throw new Error(
                  'Izin lokasi belum diberikan. Aktifkan izin lokasi terlebih dahulu.'
                );
              }

              const location =
                await Location.getCurrentPositionAsync({
                  accuracy: Location.Accuracy.High,
                });

              const latestNetworkStatus =
                useAppStore.getState().networkStatus;

              if (latestNetworkStatus !== 'online') {
                throw new Error(
                  'Koneksi internet terputus sebelum permintaan dikirim.'
                );
              }

              const newRequest =
                await createEmergencyRequest(
                  {
                    latitude: location.coords.latitude,
                    longitude: location.coords.longitude,
                  },
                  'Permintaan bantuan medis darurat'
                );

              if (mountedRef.current) {
                setRequests((previous) => {
                  const alreadyExists = previous.some(
                    (request) => request.id === newRequest.id
                  );

                  if (alreadyExists) {
                    return previous;
                  }

                  return [
                    newRequest,
                    ...previous,
                  ];
                });

                Alert.alert(
                  'Permintaan Berhasil',
                  'Permintaan bantuan berhasil dikirim dan sedang menunggu respons Admin.'
                );
              }
            } catch (error) {
              console.error(
                'Gagal membuat permintaan darurat:',
                error
              );

              if (mountedRef.current) {
                Alert.alert(
                  'Gagal Mengirim',
                  error instanceof Error
                    ? error.message
                    : 'Terjadi kesalahan saat mengirim permintaan.'
                );
              }
            } finally {
              submittingRef.current = false;

              if (mountedRef.current) {
                setSubmitting(false);
              }
            }
          },
        },
      ]
    );
  }, [networkStatus]);

  // ==========================================
  // STATUS LABEL
  // ==========================================

  const getStatusLabel = useCallback((status: string) => {
    switch (status) {
      case 'pending':
        return 'Menunggu bantuan';

      case 'searching':
        return 'Mencari bantuan';

      case 'accepted':
        return 'Bantuan diterima';

      case 'rejected':
        return 'Permintaan ditolak';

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
  }, []);

  // ==========================================
  // STATUS COLOR
  // ==========================================

  const getStatusColor = useCallback((status: string) => {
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

      case 'rejected':
      case 'cancelled':
        return colors.emergency;

      default:
        return colors.muted;
    }
  }, []);

  // ==========================================
  // RENDER REQUEST ITEM
  // ==========================================

  const renderRequest = useCallback(
    (request: EmergencyRequest) => {
      const statusColor = getStatusColor(request.status);

      return (
        <View
          key={request.id}
          style={styles.requestItem}
        >
          <View style={styles.requestHeader}>
            <Text style={styles.requestTitle}>
              Permintaan Bantuan
            </Text>

            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: `${statusColor}20`,
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: statusColor,
                  },
                ]}
              />

              <Text
                style={[
                  styles.statusText,
                  {
                    color: statusColor,
                  },
                ]}
              >
                {getStatusLabel(request.status)}
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.label}>
            ID Permintaan
          </Text>

          <Text style={styles.value}>
            {request.id}
          </Text>

          <Text style={styles.label}>
            Waktu Permintaan
          </Text>

          <Text style={styles.value}>
            {new Date(request.createdAt).toLocaleString('id-ID')}
          </Text>

          <Text style={styles.label}>
            Lokasi Pengguna
          </Text>

          <Text style={styles.value}>
            Latitude: {request.location.latitude}
          </Text>

          <Text style={styles.value}>
            Longitude: {request.location.longitude}
          </Text>

          <Text style={styles.label}>
            Deskripsi
          </Text>

          <Text style={styles.value}>
            {request.description || 'Tidak ada deskripsi'}
          </Text>
        </View>
      );
    },
    [getStatusColor, getStatusLabel]
  );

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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        }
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
                  {
                    fontSize: isTablet ? 32 : 28,
                  },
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

          {/* EMERGENCY HISTORY */}

          <View style={styles.card}>
            <View style={styles.historyHeader}>
              <Text style={styles.cardTitle}>
                Riwayat Permintaan
              </Text>

              <Pressable
                onPress={handleRefresh}
                disabled={refreshing}
                accessibilityRole="button"
              >
                <Text style={styles.refreshText}>
                  Refresh
                </Text>
              </Pressable>
            </View>

            {loading ? (
              <ActivityIndicator
                color={colors.primary}
                style={{ padding: 25 }}
              />
            ) : requests.length > 0 ? (
              requests.map(renderRequest)
            ) : (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyTitle}>
                  Belum Ada Permintaan Darurat
                </Text>

                <Text style={styles.emptyDescription}>
                  {networkStatus === 'online'
                    ? 'Saat ini belum terdapat permintaan bantuan medis yang tercatat.'
                    : 'Riwayat belum dapat diperbarui karena perangkat sedang offline.'}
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
              membantu proses penanganan darurat. Semua
              riwayat permintaan tersimpan dalam sistem
              SehatSigap dan dapat dilihat kembali setelah
              login.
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
                  submitting && styles.buttonDisabled,
                ]}
                onPress={handleEmergency}
                onPressIn={handlePressIn}
                onPressOut={handlePressOut}
                disabled={submitting}
                accessibilityRole="button"
                accessibilityLabel="Minta bantuan darurat"
                accessibilityHint="Tekan untuk mengonfirmasi permintaan bantuan darurat"
                hitSlop={8}
              >
                {submitting ? (
                  <ActivityIndicator
                    color={colors.white}
                    size="large"
                  />
                ) : (
                  <>
                    <Text style={styles.emergencyIcon}>
                      !
                    </Text>

                    <Text style={styles.emergencyTitle}>
                      MINTA BANTUAN
                    </Text>

                    <Text style={styles.emergencyDescription}>
                      Tekan untuk mengonfirmasi keadaan darurat
                    </Text>
                  </>
                )}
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

  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },

  refreshText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '700',
  },

  requestItem: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 15,
    paddingBottom: 10,
    gap: 9,
  },

  requestHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },

  requestTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.dark,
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

  buttonDisabled: {
    opacity: 0.6,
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
