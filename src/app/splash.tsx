
import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import colors from '../constants/colors';

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({
  onFinish,
}: SplashScreenProps) {
  useEffect(() => {
    const timer = setTimeout(onFinish, 2000);
    return () => clearTimeout(timer);
  }, [onFinish]);

  return (
    <View style={styles.container}>
      <View style={styles.logo}>
        <Ionicons
          name="medical"
          size={54}
          color={colors.white}
        />
      </View>

      <Text style={styles.title}>SehatSigap</Text>

      <Text style={styles.subtitle}>
        Smart Health & Emergency Response System
      </Text>

      <ActivityIndicator
        size="small"
        color={colors.primary}
        style={styles.loader}
      />

      <Text style={styles.footer}>
        Your Health, Our Priority
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  logo: {
    width: 110,
    height: 110,
    borderRadius: 32,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
  },
  subtitle: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 8,
    textAlign: 'center',
  },
  loader: {
    marginTop: 45,
  },
  footer: {
    position: 'absolute',
    bottom: 35,
    color: colors.muted,
    fontSize: 12,
  },
});
