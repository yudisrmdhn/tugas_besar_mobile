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
import { registerUser } from '../services/authService';
import { supabase } from '../services/supabase';

interface RegisterProps {
  onLogin: () => void;
}

export default function RegisterScreen({
  onLogin,
}: RegisterProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { width } = useWindowDimensions();

  const isTablet = width >= 768;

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

  const handleRegister = async () => {
    if (loading) return;

    if (
      !name.trim() ||
      !email.trim() ||
      !phone.trim() ||
      !password ||
      !confirmPassword
    ) {
      Alert.alert('Perhatian', 'Semua kolom wajib diisi.');
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email.trim())) {
      Alert.alert('Perhatian', 'Format email tidak valid.');
      return;
    }

    if (password.length < 8) {
      Alert.alert('Perhatian', 'Password minimal 8 karakter.');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Perhatian', 'Konfirmasi password tidak cocok.');
      return;
    }

    try {
      setLoading(true);

      const data = await registerUser(
        name.trim(),
        email.trim(),
        phone.trim(),
        password
      );

      if (data.session) {
        const { error } = await supabase.auth.signOut();

        if (error) {
          Alert.alert(
            'Registrasi Berhasil',
            'Akun berhasil dibuat, tetapi sesi belum berhasil ditutup. Silakan coba logout terlebih dahulu.'
          );
          return;
        }
      }

      const message = data.session
        ? 'Akun berhasil dibuat. Silakan login menggunakan akun yang baru didaftarkan.'
        : 'Akun berhasil didaftarkan. Silakan periksa email untuk melakukan konfirmasi sebelum login.';

      Alert.alert(
        'Registrasi Berhasil',
        message,
        [
          {
            text: 'OK',
            onPress: onLogin,
          },
        ],
        { cancelable: false }
      );
    } catch (error: unknown) {
      Alert.alert(
        'Registrasi Gagal',
        error instanceof Error
          ? error.message
          : 'Terjadi kesalahan saat membuat akun.'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (
    label: string,
    placeholder: string,
    value: string,
    setter: (value: string) => void,
    keyboardType: 'default' | 'email-address' | 'phone-pad' = 'default',
    secure = false,
    autoCapitalize: 'none' | 'words' = 'none',
    showToggle = false,
    visible = false,
    toggleVisibility?: () => void
  ) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          placeholder={placeholder}
          placeholderTextColor={colors.muted}
          value={value}
          onChangeText={setter}
          keyboardType={keyboardType}
          secureTextEntry={secure && !visible}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          editable={!loading}
          accessibilityLabel={label}
          returnKeyType="next"
        />

        {showToggle && (
          <Pressable
            onPress={toggleVisibility}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel={
              visible ? `Sembunyikan ${label}` : `Tampilkan ${label}`
            }
            hitSlop={10}
          >
            <Ionicons
              name={visible ? 'eye-off-outline' : 'eye-outline'}
              size={20}
              color={colors.muted}
            />
          </Pressable>
        )}
      </View>
    </View>
  );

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
              { maxWidth: isTablet ? 520 : 500 },
            ]}
          >
            {/* BACK BUTTON */}
            <Pressable
              onPress={onLogin}
              style={styles.backButton}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel="Kembali ke Login"
              hitSlop={8}
            >
              <Ionicons
                name="arrow-back"
                size={22}
                color={colors.dark}
              />

              <Text style={styles.backText}>
                Kembali ke Login
              </Text>
            </Pressable>

            {/* HEADER */}
            <Text
              style={[
                styles.title,
                { fontSize: isTablet ? 32 : 28 },
              ]}
            >
              Buat Akun
            </Text>

            <Text style={styles.subtitle}>
              Daftarkan diri Anda untuk menggunakan SehatSigap.
            </Text>

            {/* FORM */}
            <View style={styles.form}>
              {renderInput(
                'Nama Lengkap',
                'Masukkan nama lengkap',
                name,
                setName,
                'default',
                false,
                'words'
              )}

              {renderInput(
                'Email',
                'Masukkan email',
                email,
                setEmail,
                'email-address'
              )}

              {renderInput(
                'Nomor Telepon',
                'Contoh: 081234567890',
                phone,
                setPhone,
                'phone-pad'
              )}

              {renderInput(
                'Password',
                'Minimal 8 karakter',
                password,
                setPassword,
                'default',
                true,
                'none',
                true,
                showPassword,
                () => setShowPassword((previous) => !previous)
              )}

              {renderInput(
                'Konfirmasi Password',
                'Ulangi password',
                confirmPassword,
                setConfirmPassword,
                'default',
                true,
                'none',
                true,
                showConfirmPassword,
                () => setShowConfirmPassword((previous) => !previous)
              )}

              {/* REGISTER BUTTON */}
              <Animated.View style={animatedButtonStyle}>
                <Pressable
                  style={[
                    styles.button,
                    loading && styles.disabledButton,
                  ]}
                  onPress={handleRegister}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                  disabled={loading}
                  accessibilityRole="button"
                  accessibilityLabel="Daftar sekarang"
                  accessibilityState={{
                    disabled: loading,
                    busy: loading,
                  }}
                >
                  {loading ? (
                    <ActivityIndicator color={colors.white} />
                  ) : (
                    <Text style={styles.buttonText}>
                      Daftar Sekarang
                    </Text>
                  )}
                </Pressable>
              </Animated.View>
            </View>

            {/* LOGIN LINK */}
            <View style={styles.loginRow}>
              <Text style={styles.loginText}>
                Sudah memiliki akun?{' '}
              </Text>

              <Pressable
                onPress={onLogin}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Masuk ke akun"
              >
                <Text style={styles.loginLink}>
                  Masuk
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
    paddingVertical: 25,
    alignItems: 'center',
  },

  content: {
    width: '100%',
    alignSelf: 'center',
  },

  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 35,
  },

  backText: {
    fontSize: 13,
    color: colors.dark,
  },

  title: {
    fontWeight: 'bold',
    color: colors.dark,
  },

  subtitle: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 8,
    marginBottom: 25,
  },

  form: {
    gap: 15,
  },

  field: {
    gap: 8,
  },

  label: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.dark,
  },

  inputWrapper: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 15,
    backgroundColor: colors.white,
    flexDirection: 'row',
    alignItems: 'center',
  },

  input: {
    flex: 1,
    minWidth: 0,
    color: colors.dark,
    fontSize: 14,
    paddingVertical: 12,
  },

  button: {
    minHeight: 54,
    backgroundColor: colors.primary,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },

  disabledButton: {
    opacity: 0.6,
  },

  buttonText: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 15,
  },

  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: 25,
  },

  loginText: {
    color: colors.muted,
    fontSize: 13,
  },

  loginLink: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: 'bold',
  },
});