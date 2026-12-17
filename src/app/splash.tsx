import React, { useEffect } from 'react';

import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  Easing,
} from 'react-native-reanimated';

import colors from '../constants/colors';

interface SplashScreenProps {
  onFinish: () => void;
}

export default function SplashScreen({
  onFinish,
}: SplashScreenProps) {
  const { width } = useWindowDimensions();

  const isTablet = width >= 768;

  const logoScale = useSharedValue(0.6);
  const logoOpacity = useSharedValue(0);

  const textOpacity = useSharedValue(0);
  const textTranslateY = useSharedValue(20);

  const animatedLogoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value,
    transform: [{ translateY: textTranslateY.value }],
  }));

  useEffect(() => {
    logoOpacity.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.ease),
    });

    logoScale.value = withTiming(1, {
      duration: 600,
      easing: Easing.out(Easing.back(1.5)),
    });

    textOpacity.value = withDelay(
      250,
      withTiming(1, { duration: 600 })
    );

    textTranslateY.value = withDelay(
      250,
      withTiming(0, {
        duration: 600,
        easing: Easing.out(Easing.ease),
      })
    );

    const timer = setTimeout(onFinish, 2000);

    return () => clearTimeout(timer);
  }, [
    onFinish,
    logoOpacity,
    logoScale,
    textOpacity,
    textTranslateY,
  ]);

  return (
    <View style={styles.container}>
      {/* LOGO */}
      <Animated.View
        style={[
          styles.logo,
          {
            width: isTablet ? 130 : 110,
            height: isTablet ? 130 : 110,
            borderRadius: isTablet ? 38 : 32,
          },
          animatedLogoStyle,
        ]}
        accessibilityLabel="Logo SehatSigap"
      >
        <Ionicons
          name="medical"
          size={isTablet ? 64 : 54}
          color={colors.white}
        />
      </Animated.View>

      {/* APP TITLE */}
      <Animated.View
        style={[
          styles.textContainer,
          animatedTextStyle,
        ]}
      >
        <Text
          style={[
            styles.title,
            { fontSize: isTablet ? 38 : 32 },
          ]}
        >
          SehatSigap
        </Text>

        <Text style={styles.subtitle}>
          Smart Health & Emergency Response System
        </Text>
      </Animated.View>

      {/* LOADING */}
      <ActivityIndicator
        size="small"
        color={colors.primary}
        style={styles.loader}
        accessibilityLabel="Memuat aplikasi"
      />

      {/* FOOTER */}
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
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 22,
  },

  textContainer: {
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  title: {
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