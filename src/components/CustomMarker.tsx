import React, { memo } from 'react';
import {
  View,
  Text,
  StyleSheet,
} from 'react-native';
import { Marker } from 'react-native-maps';

import type { Location } from '../types';
import colors from '../constants/colors';

type MarkerType =
  | 'user'
  | 'hospital'
  | 'clinic'
  | 'pharmacy'
  | 'ambulance';

interface CustomMarkerProps {
  coordinate: Location;
  title: string;
  type: MarkerType;
}

const markerConfig: Record<
  MarkerType,
  {
    symbol: string;
    label: string;
    color: string;
  }
> = {
  user: {
    symbol: '●',
    label: 'Lokasi Pengguna',
    color: colors.blue,
  },
  hospital: {
    symbol: '+',
    label: 'Rumah Sakit',
    color: colors.emergency,
  },
  clinic: {
    symbol: 'C',
    label: 'Klinik',
    color: colors.blue,
  },
  pharmacy: {
    symbol: 'Rx',
    label: 'Apotek',
    color: colors.primary,
  },
  ambulance: {
    symbol: 'A',
    label: 'Ambulans',
    color: colors.emergency,
  },
};

function CustomMarker({
  coordinate,
  title,
  type,
}: CustomMarkerProps) {
  const config = markerConfig[type];

  const latitude = coordinate.latitude;
  const longitude = coordinate.longitude;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude)
  ) {
    return null;
  }

  return (
    <Marker
      coordinate={{ latitude, longitude }}
      title={title}
      description={config.label}
      tracksViewChanges={false}
    >
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${config.label}: ${title}`}
        style={[
          styles.marker,
          { backgroundColor: config.color },
        ]}
      >
        <Text style={styles.symbol}>
          {config.symbol}
        </Text>
      </View>
    </Marker>
  );
}

export default memo(CustomMarker);

const styles = StyleSheet.create({
  marker: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 3,
    borderColor: colors.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
  },
  symbol: {
    color: colors.white,
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  },
});
