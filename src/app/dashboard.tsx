
import React, {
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
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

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

type FacilityFilter = 'all' | 'hospital' | 'clinic' | 'pharmacy';

const FILTERS: {
  label: string;
  value: FacilityFilter;
}[] = [
  { label: 'Semua', value: 'all' },
  { label: 'Rumah Sakit', value: 'hospital' },
  { label: 'Klinik', value: 'clinic' },
  { label: 'Apotek', value: 'pharmacy' },
];

// Normalisasi kategori fasilitas
const normalizeFacilityType = (type?: string): string => {
  const normalized = (type ?? '').trim().toLowerCase();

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

export default function DashboardScreen() {
  const [search, setSearch] = useState('');

  const [activeFilter, setActiveFilter] =
    useState<FacilityFilter>('all');

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Mengambil data dari Zustand Store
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

  // Handler perubahan filter
  const handleFilterChange = useCallback(
    (filter: FacilityFilter) => {
      setActiveFilter(filter);
    },
    []
  );

  // Handler Logout
  const handleLogout = () => {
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

              const { error } = await supabase.auth.signOut();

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
                [
                  {
                    text: 'OK',
                  },
                ],
                {
                  cancelable: false,
                }
              );
            } catch (error: any) {
              Alert.alert(
                'Logout Gagal',
                error.message ||
                  'Terjadi kesalahan saat logout.'
              );
            } finally {
              setIsLoggingOut(false);
            }
          },
        },
      ],
      {
        cancelable: true,
      }
    );
  };

  // Inisialisasi koneksi dan data fasilitas
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    const initialize = async () => {
      try {
        await loadCachedFacilities();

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

  // Pencarian dan filter fasilitas
  const filteredFacilities = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return facilities.filter(
      (facility: MedicalFacility) => {
        const name = facility.name.toLowerCase();
        const type = (facility.type ?? '').toLowerCase();

        const matchesSearch =
          name.includes(keyword) ||
          type.includes(keyword);

        const normalizedType =
          normalizeFacilityType(facility.type);

        const matchesFilter =
          activeFilter === 'all' ||
          normalizedType === activeFilter;

        return matchesSearch && matchesFilter;
      }
    );
  }, [facilities, search, activeFilter]);

  // Format waktu pembaruan
  const formattedLastSync = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleString('id-ID')
    : 'Belum ada pembaruan';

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
          <View style={styles.headerContent}>
            <Text style={styles.greeting}>
              Selamat Datang,
            </Text>

            <Text style={styles.title}>
              SehatSigap
            </Text>

            <Text style={styles.subtitle}>
              Smart Health & Emergency Response System
            </Text>
          </View>

          <ConnectionStatus status={networkStatus} />
        </View>

        {/* EMERGENCY INFORMATION */}
        <View style={styles.emergencyCard}>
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
            {FILTERS.map((filter) => {
              const selected =
                activeFilter === filter.value;

              return (
                <Pressable
                  key={filter.value}
                  onPress={() =>
                    handleFilterChange(filter.value)
                  }
                  accessibilityRole="button"
                  accessibilityState={{
                    selected,
                  }}
                  style={[
                    styles.filterButton,
                    selected && styles.activeFilter,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterText,
                      selected &&
                        styles.activeFilterText,
                    ]}
                  >
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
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
                  <Text style={styles.facilityName}>
                    {facility.name}
                  </Text>

                  <Text style={styles.facilityType}>
                    {facility.type ?? 'Fasilitas kesehatan'}
                  </Text>

                  <Text style={styles.coordinates}>
                    {facility.coordinate?.latitude},{' '}
                    {facility.coordinate?.longitude}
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

        {/* LOGOUT BUTTON */}
        <Pressable
          onPress={handleLogout}
          disabled={isLoggingOut}
          accessibilityRole="button"
          style={[
            styles.logoutButton,
            isLoggingOut && styles.logoutDisabled,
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

  headerContent: {
    flex: 1,
  },

  greeting: {
    fontSize: 14,
    color: colors.muted,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: colors.dark,
    marginTop: 4,
  },

  subtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 6,
  },

  emergencyCard: {
    backgroundColor: colors.primary,
    padding: 20,
    borderRadius: 18,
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

  section: {
    gap: 10,
  },

  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.dark,
  },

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

  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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

  footer: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 12,
  },
});
