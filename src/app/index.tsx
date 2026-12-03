import React, { useCallback, useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Alert,
  Pressable,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import MapView from '../components/MapView';
import EmergencyButton from '../components/EmergencyButton';
import ConnectionStatus from '../components/ConnectionStatus';
import OfflineBanner from '../components/OfflineBanner';

import { useAppStore } from '../store/useAppStore';
import colors from '../constants/colors';

interface HomeScreenProps {
  onOpenDashboard?: () => void;
}

export default function HomeScreen({
  onOpenDashboard,
}: HomeScreenProps) {
  const networkStatus = useAppStore(
    (state) => state.networkStatus
  );

  const initializeNetworkListener = useAppStore(
    (state) => state.initializeNetworkListener
  );

  // Memantau perubahan koneksi internet
  useEffect(() => {
    let unsubscribe: (() => void) | undefined;
    let mounted = true;

    initializeNetworkListener().then((stopListening) => {
      if (mounted) {
        unsubscribe = stopListening;
      } else {
        stopListening();
      }
    });

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, [initializeNetworkListener]);

  // Konfirmasi permintaan darurat
  const handleEmergency = useCallback(() => {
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
          onPress: () => {
            Alert.alert(
              'Informasi',
              'Fitur pengiriman permintaan darurat akan diintegrasikan berikutnya.'
            );
          },
        },
      ]
    );
  }, []);

  return (
    <SafeAreaView
      style={styles.safeArea}
      edges={['top', 'left', 'right']}
    >
      <View style={styles.container}>

        {/* HEADER */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>
              SehatSigap
            </Text>

            <Text style={styles.subtitle}>
              Smart Health & Emergency Response System
            </Text>
          </View>

          <View style={styles.headerActions}>
            <ConnectionStatus status={networkStatus} />

            {onOpenDashboard && (
              <Pressable
                style={({ pressed }) => [
                  styles.dashboardButton,
                  pressed && styles.dashboardButtonPressed,
                ]}
                onPress={onOpenDashboard}
                accessibilityRole="button"
                accessibilityLabel="Buka Dashboard"
              >
                <Text style={styles.dashboardButtonText}>
                  Dashboard
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        {/* OFFLINE WARNING */}
        <OfflineBanner
          visible={networkStatus === 'offline'}
        />

        {/* MAP */}
        <View style={styles.mapContainer}>
          <MapView />
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.information}>
            Butuh bantuan medis?
          </Text>

          <EmergencyButton
            onPress={handleEmergency}
          />

          <Text style={styles.disclaimer}>
            Gunakan tombol ini hanya untuk keadaan darurat.
          </Text>
        </View>

      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 14,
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
    fontSize: 25,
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

  // DASHBOARD BUTTON
  dashboardButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },

  dashboardButtonPressed: {
    opacity: 0.7,
  },

  dashboardButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '600',
  },

  // MAP
  mapContainer: {
    flex: 1,
    minHeight: 250,
    overflow: 'hidden',
    borderRadius: 20,
  },

  footer: {
    gap: 10,
    paddingBottom: 12,
  },

  information: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
  },

  disclaimer: {
    fontSize: 11,
    color: colors.muted,
    textAlign: 'center',
  },
});