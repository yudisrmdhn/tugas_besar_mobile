
import React, { useState } from 'react';

import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import colors from '../constants/colors';
import { loginUser } from '../services/authService';

interface LoginProps {
  onRegister: () => void;
  onLoginSuccess: () => void;
}

export default function LoginScreen({
  onRegister,
  onLoginSuccess,
}: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert(
        'Perhatian',
        'Email dan password wajib diisi.'
      );
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      Alert.alert(
        'Perhatian',
        'Format email tidak valid.'
      );
      return;
    }

    try {
      setLoading(true);

      await loginUser(email.trim(), password);

      // Tampilkan notifikasi terlebih dahulu.
      // Halaman utama dibuka setelah tombol OK ditekan.
      Alert.alert(
        'Login Berhasil',
        'Selamat datang kembali di SehatSigap!',
        [
          {
            text: 'OK',
            onPress: onLoginSuccess,
          },
        ],
        {
          cancelable: false,
        }
      );
    } catch (error: any) {
      Alert.alert(
        'Login Gagal',
        error.message || 'Terjadi kesalahan saat login.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.logo}>
            <Ionicons
              name="medical"
              size={38}
              color={colors.white}
            />
          </View>

          <Text style={styles.title}>
            Selamat Datang
          </Text>

          <Text style={styles.subtitle}>
            Masuk ke akun SehatSigap Anda
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>
              Email
            </Text>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="mail-outline"
                size={20}
                color={colors.muted}
              />

              <TextInput
                style={styles.input}
                placeholder="Masukkan email"
                placeholderTextColor={colors.muted}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
                editable={!loading}
              />
            </View>

            <Text style={styles.label}>
              Password
            </Text>

            <View style={styles.inputWrapper}>
              <Ionicons
                name="lock-closed-outline"
                size={20}
                color={colors.muted}
              />

              <TextInput
                style={styles.input}
                placeholder="Masukkan password"
                placeholderTextColor={colors.muted}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />

              <Pressable
                onPress={() =>
                  setShowPassword(!showPassword)
                }
                disabled={loading}
              >
                <Ionicons
                  name={
                    showPassword
                      ? 'eye-off-outline'
                      : 'eye-outline'
                  }
                  size={20}
                  color={colors.muted}
                />
              </Pressable>
            </View>

            <Pressable
              style={[
                styles.loginButton,
                loading && styles.disabledButton,
              ]}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <>
                  <Text style={styles.loginText}>
                    Masuk
                  </Text>

                  <Ionicons
                    name="arrow-forward"
                    size={19}
                    color={colors.white}
                  />
                </>
              )}
            </Pressable>
          </View>

          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
              Belum memiliki akun?{' '}
            </Text>

            <Pressable
              onPress={onRegister}
              disabled={loading}
            >
              <Text style={styles.registerLink}>
                Daftar Sekarang
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },

  container: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 30,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 25,
  },

  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: colors.dark,
    textAlign: 'center',
  },

  subtitle: {
    fontSize: 14,
    color: colors.muted,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 35,
  },

  form: {
    gap: 12,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
    marginTop: 8,
  },

  inputWrapper: {
    height: 54,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    gap: 12,
  },

  input: {
    flex: 1,
    color: colors.dark,
    fontSize: 14,
  },

  loginButton: {
    height: 54,
    backgroundColor: colors.primary,
    borderRadius: 13,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  disabledButton: {
    opacity: 0.6,
  },

  loginText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: 'bold',
  },

  registerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 28,
  },

  registerText: {
    color: colors.muted,
    fontSize: 13,
  },

  registerLink: {
    color: colors.primary,
    fontWeight: 'bold',
    fontSize: 13,
  },
});
