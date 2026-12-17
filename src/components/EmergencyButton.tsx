import React, {
  memo,
  useCallback,
  useEffect,
  useRef,
} from 'react';

import {
  Pressable,
  Text,
  StyleSheet,
  View,
} from 'react-native';

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
  cancelAnimation,
} from 'react-native-reanimated';

import colors from '../constants/colors';

interface EmergencyButtonProps {
  onPress: () => void;
  disabled?: boolean;
}

const PRESS_COOLDOWN = 1500;

function EmergencyButton({
  onPress,
  disabled = false,
}: EmergencyButtonProps) {
  const lastPressTime = useRef(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    if (disabled) {
      cancelAnimation(scale);
      scale.value = withTiming(1, { duration: 150 });
      return;
    }

    scale.value = withRepeat(
      withSequence(
        withTiming(1.025, {
          duration: 900,
          easing: Easing.inOut(Easing.ease),
        }),
        withTiming(1, {
          duration: 900,
          easing: Easing.inOut(Easing.ease),
        }),
      ),
      -1,
      false,
    );

    return () => {
      cancelAnimation(scale);
    };
  }, [disabled, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = useCallback(() => {
    if (disabled) return;

    cancelAnimation(scale);

    scale.value = withTiming(0.96, {
      duration: 100,
      easing: Easing.out(Easing.ease),
    });
  }, [disabled, scale]);

  const handlePressOut = useCallback(() => {
    if (disabled) return;

    scale.value = withSequence(
      withTiming(1, { duration: 120 }),
      withRepeat(
        withSequence(
          withTiming(1.025, { duration: 900 }),
          withTiming(1, { duration: 900 }),
        ),
        -1,
        false,
      ),
    );
  }, [disabled, scale]);

  const handlePress = useCallback(() => {
    if (disabled) return;

    const now = Date.now();

    if (
      now - lastPressTime.current <
      PRESS_COOLDOWN
    ) {
      return;
    }

    lastPressTime.current = now;
    onPress();
  }, [disabled, onPress]);

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel="Tombol darurat"
        accessibilityHint="Tekan untuk memulai permintaan bantuan darurat"
        accessibilityState={{ disabled }}
        hitSlop={8}
        style={[
          styles.button,
          disabled && styles.disabled,
        ]}
      >
        <View style={styles.content}>
          <Text style={styles.icon}>!</Text>

          <Text style={styles.title}>
            DARURAT
          </Text>

          <Text style={styles.subtitle}>
            Tekan untuk meminta bantuan
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default memo(EmergencyButton);

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.emergency,
    borderRadius: 18,
    paddingVertical: 18,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },

  disabled: {
    opacity: 0.5,
  },

  content: {
    alignItems: 'center',
    gap: 4,
  },

  icon: {
    color: colors.white,
    fontSize: 28,
    fontWeight: 'bold',
  },

  title: {
    color: colors.white,
    fontSize: 20,
    fontWeight: 'bold',
  },

  subtitle: {
    color: colors.white,
    fontSize: 12,
  },
});