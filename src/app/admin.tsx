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
  FlatList,
  ActivityIndicator,
  Alert,
  Pressable,
  RefreshControl,
  StatusBar,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { supabase } from '../services/supabase';
import { useAppStore } from '../store/useAppStore';

interface EmergencyRequest {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  status: string;
  description: string | null;
  created_at: string;
}

type FilterStatus = 'all' | 'pending' | 'accepted' | 'rejected';

export default function AdminScreen() {
  const [requests, setRequests] = useState<EmergencyRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterStatus>('all');
  const networkStatus = useAppStore(state => state.networkStatus);

  const mountedRef = React.useRef(true);
  const loadingRef = React.useRef(false);
  const processingRef = React.useRef<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Ambil data hanya saat perangkat terhubung ke internet.
  const loadRequests = useCallback(async (manual = false) => {
    if (networkStatus !== 'online') {
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
        if (manual) {
          Alert.alert('Tidak Ada Koneksi', 'Hubungkan perangkat ke internet untuk memperbarui permintaan.');
        }
      }
      return;
    }

    if (loadingRef.current) return;
    loadingRef.current = true;
    if (mountedRef.current && manual) setRefreshing(true);

    try {
      const { data, error } = await supabase
        .from('emergency_requests')
        .select('id, user_id, latitude, longitude, status, description, created_at')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (mountedRef.current) setRequests((data ?? []) as EmergencyRequest[]);
    } catch (error) {
      console.error('Gagal mengambil permintaan:', error);
      if (mountedRef.current) {
        Alert.alert('Gagal Memuat Data', 'Permintaan darurat tidak dapat dimuat. Periksa koneksi dan izin akses Admin.');
      }
    } finally {
      loadingRef.current = false;
      if (mountedRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [networkStatus]);

  useEffect(() => {
    if (networkStatus === 'online') {
      void loadRequests();
    } else {
      setLoading(false);
    }
  }, [networkStatus, loadRequests]);

  // ==========================================
  // STATISTICS
  // ==========================================

  const statistics = useMemo(() => ({
    total: requests.length,
    pending: requests.filter(r => r.status === 'pending').length,
    accepted: requests.filter(r => r.status === 'accepted').length,
    rejected: requests.filter(r => r.status === 'rejected').length,
  }), [requests]);

  // ==========================================
  // FILTER REQUESTS
  // ==========================================

  const filteredRequests = useMemo(() => {
    if (filter === 'all') return requests;

    return requests.filter(request => request.status === filter);
  }, [requests, filter]);

  // ==========================================
  // UPDATE REQUEST STATUS
  // ==========================================

  const updateRequestStatus = useCallback(async (
    id: string,
    status: 'accepted' | 'rejected'
  ) => {
    if (networkStatus !== 'online') {
      Alert.alert('Tidak Ada Koneksi', 'Status permintaan hanya dapat diperbarui saat online.');
      return;
    }
    if (processingRef.current !== null) return;

    processingRef.current = id;
    setProcessingId(id);
    try {
      const { data, error } = await supabase
        .from('emergency_requests')
        .update({ status })
        .eq('id', id)
        .eq('status', 'pending')
        .select('id');

      if (error) throw error;
      if (!data || data.length === 0) {
        Alert.alert('Permintaan Berubah', 'Permintaan ini sudah diproses atau tidak dapat diperbarui.');
        await loadRequests();
        return;
      }

      setRequests(previous => previous.map(request =>
        request.id === id ? { ...request, status } : request
      ));
      Alert.alert('Berhasil', status === 'accepted'
        ? 'Permintaan berhasil diterima.'
        : 'Permintaan berhasil ditolak.');
    } catch (error) {
      console.error('Gagal memperbarui status:', error);
      Alert.alert('Gagal', 'Status tidak dapat diperbarui. Periksa koneksi dan izin akses.');
    } finally {
      processingRef.current = null;
      if (mountedRef.current) setProcessingId(null);
    }
  }, [networkStatus, loadRequests]);

  const confirmDecision = useCallback((
    id: string,
    status: 'accepted' | 'rejected'
  ) => {
    Alert.alert(
      status === 'accepted'
        ? 'Terima Permintaan'
        : 'Tolak Permintaan',
      'Apakah Anda yakin ingin memproses permintaan ini?',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: status === 'accepted' ? 'Terima' : 'Tolak',
          style: status === 'rejected' ? 'destructive' : 'default',
          onPress: () => updateRequestStatus(id, status),
        },
      ]
    );
  }, [updateRequestStatus]);

  // ==========================================
  // LOGOUT
  // ==========================================

  const handleLogout = () => {
    Alert.alert(
      'Keluar dari Admin?',
      'Apakah Anda yakin ingin keluar dari akun Admin?',
      [
        {
          text: 'Batal',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            const { error } = await supabase.auth.signOut();

            if (error) {
              Alert.alert('Gagal Logout', error.message);
            }
          },
        },
      ]
    );
  };

  // ==========================================
  // STATUS BADGE
  // ==========================================

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'accepted':
        return {
          backgroundColor: '#DCFCE7',
          color: '#15803D',
          label: 'DITERIMA',
        };

      case 'rejected':
        return {
          backgroundColor: '#FEE2E2',
          color: '#DC2626',
          label: 'DITOLAK',
        };

      case 'completed':
        return {
          backgroundColor: '#DBEAFE',
          color: '#1D4ED8',
          label: 'SELESAI',
        };

      default:
        return {
          backgroundColor: '#FEF3C7',
          color: '#B45309',
          label: status.toUpperCase(),
        };
    }
  };

  // ==========================================
  // REQUEST CARD
  // ==========================================

  const renderRequest = useCallback(({ item }: { item: EmergencyRequest }) => {
    const status = getStatusStyle(item.status);
    const isPending = item.status === 'pending';
    const isProcessing = processingId === item.id;

    return (
      <View style={styles.requestCard}>
        <View style={styles.requestHeader}>
          <View style={styles.requestIcon}>
            <Ionicons
              name="medical"
              size={22}
              color="#15966B"
            />
          </View>

          <View style={styles.requestTitleContainer}>
            <Text style={styles.requestTitle}>
              Permintaan Bantuan
            </Text>

            <Text style={styles.requestDate}>
              {new Date(item.created_at).toLocaleString('id-ID')}
            </Text>
          </View>

          <View style={[
            styles.statusBadge,
            { backgroundColor: status.backgroundColor },
          ]}>
            <Text style={[
              styles.statusText,
              { color: status.color },
            ]}>
              {status.label}
            </Text>
          </View>
        </View>

        <View style={styles.separator} />

        <View style={styles.detailRow}>
          <Ionicons name="person-outline" size={17} color="#7A8985" />
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>ID Pengguna</Text>
            <Text style={styles.detailValue}>
              {item.user_id}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={17} color="#7A8985" />
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Koordinat Lokasi</Text>
            <Text style={styles.detailValue}>
              {item.latitude}, {item.longitude}
            </Text>
          </View>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="document-text-outline" size={17} color="#7A8985" />
          <View style={styles.detailContent}>
            <Text style={styles.detailLabel}>Deskripsi</Text>
            <Text style={styles.detailValue}>
              {item.description || 'Tidak ada deskripsi'}
            </Text>
          </View>
        </View>

        {isPending && (
          <View style={styles.actionContainer}>
            <Pressable
              style={[
                styles.rejectButton,
                isProcessing && styles.disabledButton,
              ]}
              disabled={isProcessing}
              onPress={() => confirmDecision(item.id, 'rejected')}
            >
              <Ionicons name="close-circle-outline" size={18} color="#DC2626" />
              <Text style={styles.rejectText}>Tolak</Text>
            </Pressable>

            <Pressable
              style={[
                styles.acceptButton,
                isProcessing && styles.disabledButton,
              ]}
              disabled={isProcessing}
              onPress={() => confirmDecision(item.id, 'accepted')}
            >
              <Ionicons name="checkmark-circle-outline" size={18} color="#FFFFFF" />
              <Text style={styles.acceptText}>Terima Permintaan</Text>
            </Pressable>
          </View>
        )}

        {isProcessing && (
          <ActivityIndicator
            color="#15966B"
            style={{ marginTop: 14 }}
          />
        )}
      </View>
    );
  }, [processingId, confirmDecision]);

  // ==========================================
  // MAIN RENDER
  // ==========================================

  return (
    <SafeAreaView style={styles.container}>
     <StatusBar barStyle="dark-content" />

      <FlatList
        data={filteredRequests}
        extraData={processingId}
        keyExtractor={item => item.id}
        renderItem={renderRequest}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              void loadRequests(true);
            }}
            tintColor="#15966B"
          />
        }
        ListHeaderComponent={
          <View>
            {networkStatus !== 'online' && (
              <View style={styles.offlineNotice}>
                <Ionicons name="cloud-offline-outline" size={16} color="#B45309" />
                <Text style={styles.offlineNoticeText}>Offline — data yang tampil mungkin belum terbaru.</Text>
              </View>
            )}
            {/* HEADER */}
            <View style={styles.header}>
              <View>
                <View style={styles.brandRow}>
                  <View style={styles.brandIcon}>
                    <Ionicons name="medical" size={19} color="#FFFFFF" />
                  </View>
                  <Text style={styles.brandName}>SehatSigap</Text>
                </View>

                <Text style={styles.title}>Admin Dashboard</Text>
                <Text style={styles.subtitle}>
                  Pusat Manajemen Permintaan Darurat
                </Text>
              </View>

              <Pressable
                testID="admin-logout-button"
                accessibilityRole="button"
                accessibilityLabel="Logout Admin"
                style={styles.logoutButton}
                onPress={handleLogout}
              >
                <Ionicons name="log-out-outline" size={21} color="#DC2626" />
              </Pressable>
            </View>

            {/* WELCOME */}
            <View style={styles.welcomeCard}>
              <View style={{ flex: 1 }}>
                <Text style={styles.welcomeTitle}>
                  Selamat Datang, Admin
                </Text>
                <Text style={styles.welcomeSubtitle}>
                  Pantau dan kelola permintaan bantuan medis.
                </Text>
              </View>

              <Ionicons
                name="shield-checkmark"
                size={48}
                color="#FFFFFF"
              />
            </View>

            {/* STATISTICS */}
            <Text style={styles.sectionTitle}>
              Ringkasan Permintaan
            </Text>

            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#E8F0FE' }]}>
                  <Ionicons name="layers-outline" size={21} color="#2563EB" />
                </View>
                <Text style={styles.statNumber}>{statistics.total}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#FEF3C7' }]}>
                  <Ionicons name="time-outline" size={21} color="#B45309" />
                </View>
                <Text style={styles.statNumber}>{statistics.pending}</Text>
                <Text style={styles.statLabel}>Menunggu</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#DCFCE7' }]}>
                  <Ionicons name="checkmark-circle-outline" size={21} color="#15803D" />
                </View>
                <Text style={styles.statNumber}>{statistics.accepted}</Text>
                <Text style={styles.statLabel}>Diterima</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: '#FEE2E2' }]}>
                  <Ionicons name="close-circle-outline" size={21} color="#DC2626" />
                </View>
                <Text style={styles.statNumber}>{statistics.rejected}</Text>
                <Text style={styles.statLabel}>Ditolak</Text>
              </View>
            </View>

            {/* REQUEST SECTION */}
            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionTitle}>
                  Permintaan Bantuan
                </Text>
                <Text style={styles.sectionSubtitle}>
                  Kelola permintaan dari pengguna
                </Text>
              </View>

              <Pressable
                style={styles.refreshButton}
                onPress={() => {
                  void loadRequests(true);
                }}
              >
                <Ionicons name="refresh" size={18} color="#15966B" />
              </Pressable>
            </View>

            {/* FILTER */}
            <View style={styles.filterContainer}>
              {([
                { key: 'all', label: 'Semua' },
                { key: 'pending', label: 'Menunggu' },
                { key: 'accepted', label: 'Diterima' },
                { key: 'rejected', label: 'Ditolak' },
              ] as const).map(item => (
                <Pressable
                  key={item.key}
                  style={[
                    styles.filterButton,
                    filter === item.key && styles.activeFilter,
                  ]}
                  onPress={() => setFilter(item.key)}
                >
                  <Text style={[
                    styles.filterText,
                    filter === item.key && styles.activeFilterText,
                  ]}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              size="large"
              color="#15966B"
              style={{ marginTop: 40 }}
            />
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="file-tray-outline"
                size={48}
                color="#AAB9B3"
              />
              <Text style={styles.emptyTitle}>
                Tidak Ada Permintaan
              </Text>
              <Text style={styles.emptySubtitle}>
                Belum ada data pada kategori ini.
              </Text>
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

// ==========================================
// STYLES
// ==========================================

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8F6',
  },

  listContent: {
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 35,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 22,
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },

  brandIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: '#15966B',
    justifyContent: 'center',
    alignItems: 'center',
  },

  brandName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#15966B',
  },

  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#183B30',
  },

  subtitle: {
    fontSize: 12,
    color: '#82918B',
    marginTop: 5,
  },

  logoutButton: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: '#FEECEC',
    justifyContent: 'center',
    alignItems: 'center',
  },

  welcomeCard: {
    backgroundColor: '#15966B',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
  },

  welcomeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },

  welcomeSubtitle: {
    color: '#E2F7EC',
    fontSize: 12,
    marginTop: 7,
    lineHeight: 19,
    maxWidth: 230,
  },

  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#183B30',
  },

  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 11,
    marginTop: 14,
    marginBottom: 27,
  },

  statCard: {
    width: '48%',
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 15,
    elevation: 1,
  },

  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  statNumber: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#183B30',
  },

  statLabel: {
    fontSize: 12,
    color: '#82918B',
    marginTop: 4,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionSubtitle: {
    color: '#82918B',
    fontSize: 12,
    marginTop: 5,
  },

  refreshButton: {
    backgroundColor: '#E5F5ED',
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  filterContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 17,
    marginBottom: 16,
  },

  filterButton: {
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },

  activeFilter: {
    backgroundColor: '#15966B',
  },

  filterText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#82918B',
  },

  activeFilterText: {
    color: '#FFFFFF',
  },

  requestCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 16,
    marginBottom: 14,
    elevation: 2,
  },

  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  requestIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    backgroundColor: '#E5F5ED',
    justifyContent: 'center',
    alignItems: 'center',
  },

  requestTitleContainer: {
    flex: 1,
  },

  requestTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#183B30',
  },

  requestDate: {
    fontSize: 10,
    color: '#82918B',
    marginTop: 5,
  },

  statusBadge: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 8,
  },

  statusText: {
    fontSize: 9,
    fontWeight: 'bold',
  },

  separator: {
    height: 1,
    backgroundColor: '#EEF2EF',
    marginVertical: 15,
  },

  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 13,
  },

  detailContent: {
    flex: 1,
  },

  detailLabel: {
    fontSize: 11,
    color: '#82918B',
    marginBottom: 4,
  },

  detailValue: {
    fontSize: 12,
    color: '#344A40',
    lineHeight: 18,
  },

  actionContainer: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 7,
  },

  rejectButton: {
    flex: 0.8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 11,
    backgroundColor: '#FEECEC',
  },

  rejectText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: 'bold',
  },

  acceptButton: {
    flex: 1.4,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    padding: 12,
    borderRadius: 11,
    backgroundColor: '#15966B',
  },

  acceptText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },

  disabledButton: {
    opacity: 0.5,
  },

  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 45,
  },

  emptyTitle: {
    color: '#344A40',
    fontWeight: 'bold',
    fontSize: 15,
    marginTop: 12,
  },

  emptySubtitle: {
    color: '#82918B',
    fontSize: 12,
    marginTop: 6,
  },
  offlineNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FEF3C7',
    padding: 11,
    borderRadius: 10,
    marginBottom: 14,
  },
  offlineNoticeText: {
    flex: 1,
    color: '#92400E',
    fontSize: 11,
  },
});