import React, { useState, useCallback } from 'react';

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
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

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

  const { width } = useWindowDimensions();

  const isTablet = width >= 768;
  const isSmallScreen = width < 360;

  const buttonScale = useSharedValue(1);

  const animatedButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = useCallback(() => {
    buttonScale.value = withTiming(0.97, {
      duration: 120,
      easing: Easing.out(Easing.ease),
    });
  }, [buttonScale]);

  const handlePressOut = useCallback(() => {
    buttonScale.value = withTiming(1, {
      duration: 180,
      easing: Easing.out(Easing.ease),
    });
  }, [buttonScale]);

  const handleLogin = async () => {
    if (loading) return;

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
    } catch (error: unknown) {
      Alert.alert(
        'Login Gagal',
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat login.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={[
            styles.container,
            {
              paddingHorizontal: isTablet ? 60 : 25,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.content,
              {
                maxWidth: isTablet ? 480 : 500,
              },
            ]}
          >
            {/* LOGO */}
            <View style={styles.logo}>
              <Ionicons
                name="medical"
                size={38}
                color={colors.white}
              />
            </View>

            {/* HEADER */}
            <Text
              style={[
                styles.title,
                {
                  fontSize: isSmallScreen ? 24 : isTablet ? 32 : 27,
                },
              ]}
            >
              Selamat Datang
            </Text>

            <Text style={styles.subtitle}>
              Masuk ke akun SehatSigap Anda
            </Text>

            {/* FORM */}
            <View style={styles.form}>
              <Text style={styles.label}>Email</Text>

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
                  autoComplete="email"
                  textContentType="emailAddress"
                  value={email}
                  onChangeText={setEmail}
                  editable={!loading}
                  accessibilityLabel="Email"
                  returnKeyType="next"
                />
              </View>

              <Text style={styles.label}>Password</Text>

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
                  autoComplete="current-password"
                  textContentType="password"
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                  accessibilityLabel="Password"
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />

                <Pressable
                  onPress={() => setShowPassword((previous) => !previous)}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword
                      ? 'Sembunyikan password'
                      : 'Tampilkan password'
                  }
                  hitSlop={10}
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

              {/* LOGIN BUTTON */}
              <Animated.View style={animatedButtonStyle}>
                <Pressable
                  style={[
                    styles.loginButton,
                    loading && styles.disabledButton,
                  ]}
                  onPress={handleLogin}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel="Masuk ke akun"
                  accessibilityState={{ disabled: loading, busy: loading }}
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
              </Animated.View>
            </View>

            {/* REGISTER */}
            <View style={styles.registerRow}>
              <Text style={styles.registerText}>
                Belum memiliki akun?{' '}
              </Text>

              <Pressable
                onPress={onRegister}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Daftar sekarang"
              >
                <Text style={styles.registerLink}>
                  Daftar Sekarang
                </Text>
              </Pressable>
            </View>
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

  keyboardContainer: {
    flex: 1,
  },

  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 30,
  },

  content: {
    width: '100%',
    alignSelf: 'center',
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
    minHeight: 54,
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
    minWidth: 0,
    color: colors.dark,
    fontSize: 14,
    paddingVertical: 12,
  },

  loginButton: {
    minHeight: 54,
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
    flexWrap: 'wrap',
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