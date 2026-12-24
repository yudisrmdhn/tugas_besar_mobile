import React, { useEffect, useState, useCallback } from 'react';

import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import colors from '../constants/colors';
import { supabase } from '../services/supabase';

interface UserProfile {
  id: string;
  full_name: string | null;
  email: string | null;
  phone_number: string | null;
  role: 'user' | 'admin';
}

interface ProfileScreenProps {
  onBack: () => void;
}

export default function ProfileScreen({
  onBack,
}: ProfileScreenProps) {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // AMBIL PROFIL DARI SUPABASE
  const loadProfile = useCallback(async () => {
    try {
      setIsLoading(true);

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) throw userError;

      if (!user) {
        throw new Error('Pengguna belum login.');
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, email, phone_number, role')
        .eq('id', user.id)
        .single();

      if (error) throw error;

      setProfile(data as UserProfile);
    } catch (error) {
      console.error('Gagal mengambil profil:', error);

      Alert.alert(
        'Gagal Memuat Profil',
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat mengambil data profil.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  // LOGOUT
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

              const { error } = await supabase.auth.signOut();

              if (error) throw error;
            } catch (error) {
              Alert.alert(
                'Logout Gagal',
                error instanceof Error
                  ? error.message
                  : 'Terjadi kesalahan saat logout.'
              );

              setIsLoggingOut(false);
            }
          },
        },
      ]
    );
  }, [isLoggingOut]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.header}>
        <Pressable
          onPress={onBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke dashboard"
        >
          <Ionicons
            name="arrow-back"
            size={24}
            color={colors.dark}
          />
        </Pressable>

        <Text style={styles.headerTitle}>
          Profil Saya
        </Text>

        <View style={styles.headerSpacer} />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator
            size="large"
            color={colors.primary}
          />
          <Text style={styles.loadingText}>
            Memuat profil...
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.container}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.profileHeader}>
            <View style={styles.avatar}>
              <Ionicons
                name="person"
                size={48}
                color={colors.primary}
              />
            </View>

            <Text style={styles.profileName}>
              {profile?.full_name || 'Nama belum tersedia'}
            </Text>

            <Text style={styles.profileRole}>
              {profile?.role === 'admin' ? 'Administrator' : 'Pengguna'}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.sectionTitle}>
              Informasi Akun
            </Text>

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="person-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>
                  Nama Lengkap
                </Text>
                <Text style={styles.infoValue}>
                  {profile?.full_name || '-'}
                </Text>
              </View>
            </View>

            <View style={styles.separator} />

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>
                  Email
                </Text>
                <Text style={styles.infoValue}>
                  {profile?.email || '-'}
                </Text>
              </View>
            </View>

            <View style={styles.separator} />

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="call-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>
                  Nomor Telepon
                </Text>
                <Text style={styles.infoValue}>
                  {profile?.phone_number || '-'}
                </Text>
              </View>
            </View>

            <View style={styles.separator} />

            <View style={styles.infoItem}>
              <View style={styles.infoIcon}>
                <Ionicons
                  name="shield-checkmark-outline"
                  size={20}
                  color={colors.primary}
                />
              </View>

              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>
                  Role Akun
                </Text>
                <Text style={styles.infoValue}>
                  {profile?.role || '-'}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={handleLogout}
            disabled={isLoggingOut}
            accessibilityRole="button"
            style={({ pressed }) => [
              styles.logoutButton,
              pressed && !isLoggingOut && styles.logoutPressed,
              isLoggingOut && styles.logoutDisabled,
            ]}
          >
            {isLoggingOut ? (
              <ActivityIndicator color="#E5484D" />
            ) : (
              <>
                <Ionicons
                  name="log-out-outline"
                  size={21}
                  color="#E5484D"
                />

                <Text style={styles.logoutText}>
                  Logout
                </Text>
              </>
            )}
          </Pressable>

          <Text style={styles.footer}>
            SehatSigap © 2026
          </Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },

  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.dark,
  },

  headerSpacer: {
    width: 40,
  },

  container: {
    padding: 20,
    paddingBottom: 40,
    gap: 20,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },

  loadingText: {
    color: colors.muted,
    fontSize: 13,
  },

  profileHeader: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },

  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: colors.paleGreen,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },

  profileName: {
    fontSize: 21,
    fontWeight: '700',
    color: colors.dark,
  },

  profileRole: {
    fontSize: 13,
    color: colors.primary,
    fontWeight: '600',
  },

  infoCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: 18,
  },

  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
    paddingVertical: 8,
  },

  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.paleGreen,
    justifyContent: 'center',
    alignItems: 'center',
  },

  infoContent: {
    flex: 1,
    gap: 4,
  },

  infoLabel: {
    fontSize: 12,
    color: colors.muted,
  },

  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
  },

  separator: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 8,
  },

  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: '#FEECEC',
    padding: 15,
    borderRadius: 12,
    marginTop: 8,
  },

  logoutPressed: {
    opacity: 0.7,
  },

  logoutDisabled: {
    opacity: 0.6,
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