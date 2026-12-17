import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  ActivityIndicator,
  Alert,
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';

import SearchBar from '../components/SearchBar';
import ConnectionStatus from '../components/ConnectionStatus';
import OfflineBanner from '../components/OfflineBanner';
import SecurityStatus from '../components/SecurityStatus';
import PermissionStatus from '../components/PermissionStatus';
import DocumentStatus from '../components/DocumentStatus';

import { useAppStore } from '../store/useAppStore';
import colors from '../constants/colors';
import type { MedicalFacility } from '../types';
import { supabase } from '../services/supabase';
import { getMedicalFacilities } from '../services/facilityService';

type FacilityFilter =
  | 'all'
  | 'hospital'
  | 'clinic'
  | 'pharmacy';

const FILTERS: {
  label: string;
  value: FacilityFilter;
}[] = [
  { label: 'Semua', value: 'all' },
  { label: 'Rumah Sakit', value: 'hospital' },
  { label: 'Klinik', value: 'clinic' },
  { label: 'Apotek', value: 'pharmacy' },
];

const normalizeFacilityType = (
  type?: string
): string => {
  const normalized = (type ?? '')
    .trim()
    .toLowerCase();

  if (
    normalized === 'hospital' ||
    normalized.includes('rumah sakit')
  ) {
    return 'hospital';
  }

  if (
    normalized === 'clinic' ||
    normalized.includes('klinik')
  ) {
    return 'clinic';
  }

  if (
    normalized === 'pharmacy' ||
    normalized.includes('apotek')
  ) {
    return 'pharmacy';
  }

  return normalized;
};

// ==========================================
// SKELETON LOADER DENGAN REANIMATED
// ==========================================

function FacilitySkeleton() {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withRepeat(
      withTiming(1, {
        duration: 900,
        easing: Easing.inOut(Easing.ease),
      }),
      -1,
      true
    );

    return () => {
      progress.value = 0;
    };
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      progress.value,
      [0, 1],
      [0.35, 1]
    ),
  }));

  return (
    <View
      style={styles.skeletonCard}
      accessible={false}
    >
      <Animated.View
        style={[
          styles.skeletonIcon,
          animatedStyle,
        ]}
      />

      <View style={styles.skeletonInfo}>
        <Animated.View
          style={[
            styles.skeletonTitle,
            animatedStyle,
          ]}
        />

        <Animated.View
          style={[
            styles.skeletonSubtitle,
            animatedStyle,
          ]}
        />

        <Animated.View
          style={[
            styles.skeletonCoordinate,
            animatedStyle,
          ]}
        />
      </View>
    </View>
  );
}

// ==========================================
// ANIMATED FILTER BUTTON
// ==========================================

interface AnimatedFilterButtonProps {
  label: string;
  selected: boolean;
  onPress: () => void;
}

const AnimatedFilterButton = memo(
  function AnimatedFilterButton({
    label,
    selected,
    onPress,
  }: AnimatedFilterButtonProps) {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [
        { scale: scale.value },
      ],
    }));

    const handlePressIn = () => {
      scale.value = withTiming(0.96, {
        duration: 100,
      });
    };

    const handlePressOut = () => {
      scale.value = withTiming(1, {
        duration: 140,
      });
    };

    return (
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          accessibilityRole="button"
          accessibilityState={{ selected }}
          style={[
            styles.filterButton,
            selected && styles.activeFilter,
          ]}
        >
          <Text
            style={[
              styles.filterText,
              selected && styles.activeFilterText,
            ]}
          >
            {label}
          </Text>
        </Pressable>
      </Animated.View>
    );
  }
);

// ==========================================
// DASHBOARD SCREEN
// ==========================================

export default function DashboardScreen() {
  const { width, height } = useWindowDimensions();

  // Responsivitas layar
  const isLandscape = width > height;
  const isTablet = width >= 768;

  const horizontalPadding = isTablet
    ? 32
    : width < 360
      ? 14
      : 18;

  const [search, setSearch] = useState('');

  const [activeFilter, setActiveFilter] =
    useState<FacilityFilter>('all');

  const [isLoggingOut, setIsLoggingOut] =
    useState(false);

  // Zustand Store
  const networkStatus = useAppStore(
    (state) => state.networkStatus
  );

  const facilities = useAppStore(
    (state) => state.facilities
  );

  const isSyncing = useAppStore(
    (state) => state.isSyncing
  );

  const lastSyncedAt = useAppStore(
    (state) => state.lastSyncedAt
  );

  const initializeNetworkListener = useAppStore(
    (state) => state.initializeNetworkListener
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

  // ========================================
  // SUPABASE SYNCHRONIZATION
  // ========================================

  const syncFacilities = useCallback(async () => {
    setSyncing(true);

    try {
      const remoteFacilities =
        await getMedicalFacilities();

      await setFacilities(remoteFacilities);

      updateLastSyncedAt();

      console.log(
        'Jumlah fasilitas berhasil diambil dari Supabase:',
        remoteFacilities.length
      );
    } catch (error) {
      console.error(
        'Gagal menyinkronkan fasilitas dari Supabase:',
        error
      );
    } finally {
      setSyncing(false);
    }
  }, [
    setFacilities,
    setSyncing,
    updateLastSyncedAt,
  ]);

  // ========================================
  // FILTER HANDLER
  // ========================================

  const handleFilterChange = useCallback(
    (filter: FacilityFilter) => {
      setActiveFilter(filter);
    },
    []
  );

  // ========================================
  // LOGOUT
  // ========================================

  const handleLogout = useCallback(() => {
    if (isLoggingOut) return;

    Alert.alert(
      'Konfirmasi Logout',
      'Apakah kamu yakin ingin keluar dari akun?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);

              const { error } =
                await supabase.auth.signOut();

              if (error) {
                Alert.alert(
                  'Logout Gagal',
                  error.message
                );
                return;
              }

              Alert.alert(
                'Logout Berhasil',
                'Kamu telah berhasil keluar dari akun SehatSigap.',
                [{ text: 'OK' }],
                { cancelable: false }
              );
            } catch (error: unknown) {
              const message =
                error instanceof Error
                  ? error.message
                  : 'Terjadi kesalahan saat logout.';

              Alert.alert('Logout Gagal', message);
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ],
      { cancelable: true }
    );
  }, [isLoggingOut]);

  // ========================================
  // INITIALIZATION & OFFLINE CACHE
  // ========================================

  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    const initialize = async () => {
      try {
        // Tampilkan cache lokal terlebih dahulu
        await loadCachedFacilities();

        // Pantau perubahan koneksi internet
        const stopListening =
          await initializeNetworkListener();

        if (mounted) {
          unsubscribe = stopListening;
        } else {
          stopListening();
        }
      } catch (error) {
        console.error(
          'Gagal menginisialisasi Dashboard:',
          error
        );
      }
    };

    initialize();

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [
    initializeNetworkListener,
    loadCachedFacilities,
  ]);

  // ========================================
  // SYNC WHEN ONLINE
  // ========================================

  useEffect(() => {
    if (networkStatus === 'online') {
      syncFacilities();
    }
  }, [networkStatus, syncFacilities]);

  // ========================================
  // SEARCH & FILTER
  // ========================================

  const filteredFacilities = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const normalizedKeyword =
      normalizeFacilityType(keyword);

    return facilities.filter(
      (facility: MedicalFacility) => {
        const name = (
          facility.name ?? ''
        ).toLowerCase();

        const type = normalizeFacilityType(
          facility.type
        );

        const matchesSearch =
          keyword.length === 0 ||
          name.includes(keyword) ||
          type.includes(normalizedKeyword) ||
          type.includes(keyword);

        const matchesFilter =
          activeFilter === 'all' ||
          type === activeFilter;

        return matchesSearch && matchesFilter;
      }
    );
  }, [facilities, search, activeFilter]);

  // ========================================
  // LAST SYNC INFORMATION
  // ========================================

  const formattedLastSync = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString('id-ID')
    : 'Belum ada pembaruan';

  // ========================================
  // RESPONSIVE CONTENT STYLE
  // ========================================

  const contentContainerStyle = useMemo(
    () => [
      styles.container,
      {
        paddingHorizontal: horizontalPadding,
        maxWidth: isTablet ? 960 : undefined,
        alignSelf: 'center' as const,
        width: '100%' as const,
        gap: isLandscape ? 16 : 20,
      },
    ],
    [
      horizontalPadding,
      isTablet,
      isLandscape,
    ]
  );

  // ========================================
  // RENDER
  // ========================================

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'left', 'right']}
    >
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={
          Platform.OS === 'ios'
            ? 'padding'
            : undefined
        }
        keyboardVerticalOffset={
          Platform.OS === 'ios' ? 10 : 0
        }
      >
        <ScrollView
          contentContainerStyle={contentContainerStyle}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={
            Platform.OS === 'ios'
              ? 'interactive'
              : 'on-drag'
          }
          contentInsetAdjustmentBehavior="automatic"
        >

          {/* HEADER */}

          <View
            style={[
              styles.header,
              isLandscape && styles.headerLandscape,
            ]}
          >
            <View style={styles.headerContent}>
              <Text style={styles.greeting}>
                Selamat Datang,
              </Text>

              <Text
                style={[
                  styles.title,
                  {
                    fontSize: width < 360 ? 24 : 27,
                  },
                ]}
              >
                SehatSigap
              </Text>

              <Text style={styles.subtitle}>
                Smart Health & Emergency Response System
              </Text>
            </View>

            <ConnectionStatus status={networkStatus} />
          </View>

          {/* EMERGENCY INFORMATION */}

          <View
            style={[
              styles.emergencyCard,
              isLandscape && styles.emergencyCardLandscape,
            ]}
          >
            <Text style={styles.emergencyTitle}>
              Tetap Siaga, Tetap Aman
            </Text>

            <Text style={styles.emergencyDescription}>
              Pastikan seluruh fitur keamanan dan informasi
              kesehatan telah disiapkan untuk keadaan darurat.
            </Text>
          </View>

          {/* OFFLINE WARNING */}

          <OfflineBanner
            visible={networkStatus === 'offline'}
          />

          {/* SECURITY STATUS */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Status Keamanan
            </Text>

            <SecurityStatus isSecure={true} />
          </View>

          {/* PERMISSION STATUS */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Status Perangkat
            </Text>

            <PermissionStatus isGranted={false} />
          </View>

          {/* DOCUMENT STATUS */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Informasi Kesehatan
            </Text>

            <DocumentStatus isAvailable={false} />
          </View>

          {/* SEARCH */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Cari Fasilitas Medis
            </Text>

            <SearchBar
              value={search}
              onChangeText={setSearch}
            />
          </View>

          {/* FILTER */}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Kategori Fasilitas
            </Text>

            <View style={styles.filterContainer}>
              {FILTERS.map((filter) => (
                <AnimatedFilterButton
                  key={filter.value}
                  label={filter.label}
                  selected={
                    activeFilter === filter.value
                  }
                  onPress={() =>
                    handleFilterChange(filter.value)
                  }
                />
              ))}
            </View>
          </View>

          {/* FACILITY LIST */}

          <View style={styles.section}>
            <View style={styles.listHeader}>
              <Text style={styles.sectionTitle}>
                Fasilitas Kesehatan
              </Text>

              <Text style={styles.count}>
                {filteredFacilities.length} ditemukan
              </Text>
            </View>

            {isSyncing && facilities.length === 0 ? (
              <View
                accessibilityLabel="Memuat fasilitas kesehatan"
                accessibilityRole="progressbar"
              >
                <FacilitySkeleton />
                <FacilitySkeleton />
                <FacilitySkeleton />
              </View>
            ) : (
              <>
                {isSyncing && (
                  <ActivityIndicator
                    color={colors.primary}
                    style={styles.loader}
                  />
                )}

                {filteredFacilities.length > 0 ? (
                  filteredFacilities.map((facility) => (
                    <View
                      key={facility.id}
                      style={styles.facilityCard}
                    >
                      <View style={styles.facilityIcon}>
                        <Text style={styles.facilityIconText}>
                          +
                        </Text>
                      </View>

                      <View style={styles.facilityInfo}>
                        <Text
                          style={styles.facilityName}
                          numberOfLines={2}
                        >
                          {facility.name}
                        </Text>

                        <Text style={styles.facilityType}>
                          {facility.type ?? 'Fasilitas kesehatan'}
                        </Text>

                        <Text style={styles.coordinates}>
                          {facility.coordinate?.latitude != null &&
                          facility.coordinate?.longitude != null
                            ? `${facility.coordinate.latitude}, ${facility.coordinate.longitude}`
                            : facility.address ?? 'Koordinat belum tersedia'}
                        </Text>
                      </View>
                    </View>
                  ))
                ) : (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyTitle}>
                      Tidak ada fasilitas ditemukan
                    </Text>

                    <Text style={styles.emptyDescription}>
                      {facilities.length === 0
                        ? 'Data fasilitas kesehatan belum tersedia.'
                        : 'Coba kata kunci atau kategori lainnya.'}
                    </Text>
                  </View>
                )}
              </>
            )}
          </View>

          {/* LAST UPDATE */}

          <View style={styles.updateCard}>
            <Text style={styles.updateTitle}>
              Informasi Pembaruan Data
            </Text>

            <Text style={styles.updateText}>
              Terakhir diperbarui:
            </Text>

            <Text style={styles.updateDate}>
              {formattedLastSync}
            </Text>

            <Text style={styles.updateNote}>
              Data fasilitas tersimpan secara lokal untuk
              membantu akses ketika offline.
            </Text>
          </View>

          {/* LOGOUT */}

          <Pressable
            onPress={handleLogout}
            disabled={isLoggingOut}
            accessibilityRole="button"
            accessibilityLabel="Logout dari akun"
            accessibilityState={{
              disabled: isLoggingOut,
            }}
            style={({ pressed }) => [
              styles.logoutButton,
              isLoggingOut && styles.logoutDisabled,
              pressed && !isLoggingOut && styles.logoutPressed,
            ]}
          >
            {isLoggingOut ? (
              <ActivityIndicator color="#E5484D" />
            ) : (
              <>
                <Text style={styles.logoutIcon}>
                  ↪
                </Text>

                <Text style={styles.logoutText}>
                  Logout
                </Text>
              </>
            )}
          </Pressable>

          {/* FOOTER */}

          <Text style={styles.footer}>
            SehatSigap © 2026
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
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

  keyboardContainer: {
    flex: 1,
  },

  container: {
    paddingTop: 18,
    paddingBottom: 40,
    gap: 20,
    flexGrow: 1,
  },

  // HEADER

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 10,
  },

  headerLandscape: {
    alignItems: 'flex-start',
  },

  headerContent: {
    flex: 1,
    minWidth: 0,
  },

  greeting: {
    fontSize: 14,
    color: colors.muted,
  },

  title: {
    fontWeight: 'bold',
    color: colors.dark,
    marginTop: 4,
  },

  subtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 6,
    flexShrink: 1,
  },

  // EMERGENCY CARD

  emergencyCard: {
    backgroundColor: colors.primary,
    padding: 20,
    borderRadius: 18,
  },

  emergencyCardLandscape: {
    paddingVertical: 16,
  },

  emergencyTitle: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },

  emergencyDescription: {
    color: colors.white,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },

  // SECTION

  section: {
    gap: 10,
    width: '100%',
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
    flexShrink: 1,
  },

  // FILTER

  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },

  filterButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },

  activeFilter: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },

  filterText: {
    fontSize: 12,
    color: colors.dark,
    fontWeight: '500',
  },

  activeFilterText: {
    color: colors.white,
  },

  // FACILITY LIST

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },

  count: {
    fontSize: 11,
    color: colors.muted,
  },

  loader: {
    marginVertical: 12,
  },

  facilityCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },

  facilityIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.paleGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },

  facilityIconText: {
    fontSize: 25,
    fontWeight: 'bold',
    color: colors.primary,
  },

  facilityInfo: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },

  facilityName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.dark,
  },

  facilityType: {
    fontSize: 12,
    color: colors.primary,
    textTransform: 'capitalize',
  },

  coordinates: {
    fontSize: 10,
    color: colors.muted,
  },

  // EMPTY STATE

  emptyContainer: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 24,
    gap: 7,
  },

  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 12,
    color: colors.muted,
    textAlign: 'center',
  },

  // SKELETON LOADER

  skeletonCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
    marginBottom: 10,
  },

  skeletonIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.paleGreen,
  },

  skeletonInfo: {
    flex: 1,
    gap: 8,
  },

  skeletonTitle: {
    width: '65%',
    height: 12,
    borderRadius: 6,
    backgroundColor: colors.border,
  },

  skeletonSubtitle: {
    width: '45%',
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.border,
  },

  skeletonCoordinate: {
    width: '30%',
    height: 8,
    borderRadius: 5,
    backgroundColor: colors.border,
  },

  // UPDATE INFORMATION

  updateCard: {
    backgroundColor: colors.paleGreen,
    borderRadius: 14,
    padding: 15,
    gap: 5,
  },

  updateTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: 5,
  },

  updateText: {
    fontSize: 12,
    color: colors.muted,
  },

  updateDate: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },

  updateNote: {
    fontSize: 11,
    color: colors.dark,
    lineHeight: 17,
    marginTop: 5,
  },

  // LOGOUT

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEECEC',
    padding: 14,
    borderRadius: 12,
    marginTop: 5,
  },

  logoutDisabled: {
    opacity: 0.6,
  },

  logoutPressed: {
    opacity: 0.7,
  },

  logoutIcon: {
    fontSize: 21,
    color: '#E5484D',
    marginRight: 8,
    fontWeight: 'bold',
  },

  logoutText: {
    color: '#E5484D',
    fontWeight: '700',
    fontSize: 14,
  },

  // FOOTER

  footer: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 12,
  },
});