
import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
} from 'react-native';

interface EmergencyButtonProps {
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  label?: string;
  onPressIn?: () => void;
  onPressOut?: () => void;
}

const EmergencyButton = ({
  onPress,
  loading = false,
  disabled = false,
  label = 'KIRIM SINYAL DARURAT',
  onPressIn,
  onPressOut,
}: EmergencyButtonProps) => {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.button,
        isDisabled && styles.disabled,
        pressed && !isDisabled && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" />
      ) : (
        <Text style={styles.icon}>SOS</Text>
      )}

      <Text style={styles.label}>
        {loading ? 'Mengirim permintaan...' : label}
      </Text>
    </Pressable>
  );
};

export default React.memo(EmergencyButton);

const styles = StyleSheet.create({
  button: {
    minHeight: 58,
    backgroundColor: '#DC2626',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  disabled: {
    opacity: 0.6,
  },
  pressed: {
    backgroundColor: '#B91C1C',
  },
  icon: {
    fontSize: 18,
    fontWeight: '900',
    color: '#FFFFFF',
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FFFFFF',
  },
});
