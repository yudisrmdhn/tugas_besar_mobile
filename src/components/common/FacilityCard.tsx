
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { MedicalFacility } from '../../types';

import colors from '../../constants/colors';

interface FacilityCardProps {
  facility: MedicalFacility;
  onPress?: (facility: MedicalFacility) => void;
}

const getFacilityType = (type: MedicalFacility['type']) => {
  switch (type) {
    case 'hospital':
      return 'Rumah Sakit';
    case 'clinic':
      return 'Klinik';
    case 'pharmacy':
      return 'Apotek';
    case 'ambulance':
      return 'Ambulans';
    default:
      return 'Fasilitas Kesehatan';
  }
};

const FacilityCard = ({
  facility,
  onPress,
}: FacilityCardProps) => {
  const coordinateText =
    facility.coordinate?.latitude != null &&
    facility.coordinate?.longitude != null
      ? `${facility.coordinate.latitude}, ${facility.coordinate.longitude}`
      : 'Koordinat belum tersedia';

  const content = (
    <>
      <View style={styles.iconContainer}>
        <Text style={styles.icon}>+</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.name} numberOfLines={2}>
          {facility.name}
        </Text>

        <Text style={styles.type}>
          {getFacilityType(facility.type)}
        </Text>

        {facility.address ? (
          <Text style={styles.address} numberOfLines={2}>
            {facility.address}
          </Text>
        ) : (
          <Text style={styles.coordinates} numberOfLines={1}>
            {coordinateText}
          </Text>
        )}

        {facility.formattedDistance ? (
          <Text style={styles.distance}>
            {facility.formattedDistance}
          </Text>
        ) : null}
      </View>

      {onPress ? (
        <Text style={styles.arrow}>›</Text>
      ) : null}
    </>
  );

  if (!onPress) {
    return (
      <View style={styles.container}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
      onPress={() => onPress(facility)}
      accessibilityRole="button"
    >
      {content}
    </Pressable>
  );
};

export default React.memo(FacilityCard);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    padding: 14,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 12,
  },
  pressed: {
    opacity: 0.75,
  },
  iconContainer: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.paleGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    fontSize: 25,
    fontWeight: '700',
    color: colors.primary,
  },
  content: {
    flex: 1,
    minWidth: 0,
    gap: 3,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.dark,
  },
  type: {
    fontSize: 12,
    color: colors.primary,
    textTransform: 'capitalize',
  },
  address: {
    fontSize: 11,
    color: colors.muted,
  },
  coordinates: {
    fontSize: 10,
    color: colors.muted,
  },
  distance: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.primary,
  },
  arrow: {
    fontSize: 26,
    color: colors.muted,
    marginLeft: 8,
  },
});
