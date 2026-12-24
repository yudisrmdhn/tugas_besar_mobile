
import React, {
  memo,
  useCallback,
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
  useWindowDimensions,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import SearchBar from '../components/SearchBar';
import ConnectionStatus from '../components/ConnectionStatus';
import OfflineBanner from '../components/OfflineBanner';
import SecurityStatus from '../components/SecurityStatus';
import PermissionStatus from '../components/PermissionStatus';
import DocumentStatus from '../components/DocumentStatus';

import FacilityCard from '../components/common/FacilityCard';
import FacilitySkeleton from '../components/common/FacilitySkeleton';

import { useAppStore } from '../store/useAppStore';
import colors from '../constants/colors';
import type { MedicalFacility } from '../types';

// ==========================================
// TYPES
// ==========================================

type FacilityFilter =
  | 'all'
  | 'hospital'
  | 'clinic'
  | 'pharmacy';

interface AnimatedFilterButtonProps {
  label: string;
  value: FacilityFilter;
  selected: boolean;
  onSelect: (value: FacilityFilter) => void;
}

// ==========================================
// FILTER DATA
// ==========================================

const FILTERS: {
  label: string;
  value: FacilityFilter;
}[] = [
  { label: 'Semua', value: 'all' },
  { label: 'Rumah Sakit', value: 'hospital' },
  { label: 'Klinik', value: 'clinic' },
  { label: 'Apotek', value: 'pharmacy' },
];

// ==========================================
// FACILITY TYPE NORMALIZATION
// ==========================================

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
// ANIMATED FILTER BUTTON
// ==========================================

const AnimatedFilterButton = memo(
  function AnimatedFilterButton({
    label,
    value,
    selected,
    onSelect,
  }: AnimatedFilterButtonProps) {
    const scale = useSharedValue(1);

    const animatedStyle = useAnimatedStyle(() => ({
      transform: [
        { scale: scale.value },
      ],
    }));

    const handlePress = useCallback(() => {
      onSelect(value);
    }, [onSelect, value]);

    const handlePressIn = useCallback(() => {
      scale.value = withTiming(0.96, {
        duration: 100,
      });
    }, [scale]);

    const handlePressOut = useCallback(() => {
      scale.value = withTiming(1, {
        duration: 140,
      });
    }, [scale]);

    return (
      <Animated.View style={animatedStyle}>
        <Pressable
          onPress={handlePress}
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
  const navigation = useNavigation<any>();

  // ==========================================
  // RESPONSIVE LAYOUT
  // ==========================================

  const isLandscape = width > height;
  const isTablet = width >= 768;

  const horizontalPadding = isTablet
    ? 32
    : width < 360
      ? 14
      : 18;

  // ==========================================
  // LOCAL STATE
  // ==========================================

  const [search, setSearch] = useState('');

  const [activeFilter, setActiveFilter] =
    useState<FacilityFilter>('all');

  // ==========================================
  // ZUSTAND STORE
  // ==========================================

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

  // ==========================================
  // NAVIGATION HANDLER
  // ==========================================

  const handleOpenProfile = useCallback(() => {
    navigation.getParent()?.navigate('Profile');
  }, [navigation]);

  // ==========================================
  // FILTER HANDLER
  // ==========================================

  const handleFilterChange = useCallback(
    (filter: FacilityFilter) => {
      setActiveFilter(filter);
    },
    []
  );

  // ==========================================
  // SEARCH HANDLER
  // ==========================================

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
    },
    []
  );

  // ==========================================
  // SEARCH & FILTER
  // ==========================================

  const filteredFacilities = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    const normalizedKeyword =
      normalizeFacilityType(keyword);

    return facilities.filter((facility) => {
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
    });
  }, [facilities, search, activeFilter]);

  // ==========================================
  // LAST SYNC INFORMATION
  // ==========================================

  const formattedLastSync = useMemo(() => {
    if (!lastSyncedAt) {
      return 'Belum ada pembaruan';
    }

    const date = new Date(lastSyncedAt);

    if (Number.isNaN(date.getTime())) {
      return 'Belum ada pembaruan';
    }

    return date.toLocaleString('id-ID');
  }, [lastSyncedAt]);

  // ==========================================
  // RESPONSIVE CONTENT STYLE
  // ==========================================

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

  // ==========================================
  // RENDER
  // ==========================================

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

            <View style={styles.headerActions}>
              <Pressable
                onPress={handleOpenProfile}
                accessibilityRole="button"
                accessibilityLabel="Buka profil akun"
                style={({ pressed }) => [
                  styles.profileButton,
                  pressed && styles.profileButtonPressed,
                ]}
              >
                <Ionicons
                  name="person-circle-outline"
                  size={29}
                  color={colors.primary}
                />
              </Pressable>

              <ConnectionStatus status={networkStatus} />
            </View>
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
              onChangeText={handleSearchChange}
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
                  value={filter.value}
                  selected={
                    activeFilter === filter.value
                  }
                  onSelect={handleFilterChange}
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
                    <FacilityCard
                      key={facility.id}
                      facility={facility}
                    />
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

  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },

  profileButtonPressed: {
    opacity: 0.7,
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

  // FOOTER

  footer: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 12,
  },
});
