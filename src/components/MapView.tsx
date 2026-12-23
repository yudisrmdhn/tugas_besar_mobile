
import React, {
  memo,
  useMemo,
  useCallback,
} from 'react';

import {
  StyleSheet,
  View,
  Text,
} from 'react-native';

import MapViewNative, {
  type Region,
} from 'react-native-maps';

import CustomMarker from './CustomMarker';
import colors from '../constants/colors';
import type { Location } from '../types';
import { useAppStore } from '../store/useAppStore';

interface MapViewProps {
  currentLocation?: Location | null;
}

type FacilityMarkerType = 'hospital' | 'clinic' | 'pharmacy';

const DEFAULT_LOCATION: Location = {
  latitude: -7.9797,
  longitude: 112.6304,
};

function MapView({ currentLocation }: MapViewProps) {
  const facilities = useAppStore(
    (state) => state.facilities
  );

  const userLocation = currentLocation ?? DEFAULT_LOCATION;

  const initialRegion = useMemo<Region>(
    () => ({
      latitude: userLocation.latitude,
      longitude: userLocation.longitude,
      latitudeDelta: 0.04,
      longitudeDelta: 0.04,
    }),
    [userLocation.latitude, userLocation.longitude]
  );

  // Hanya fasilitas yang memiliki koordinat valid ditampilkan.
  const facilitiesWithCoordinates = useMemo(
    () =>
      facilities.filter((facility) => {
        const latitude = Number(facility.coordinate?.latitude);
        const longitude = Number(facility.coordinate?.longitude);

        return (
          Number.isFinite(latitude) &&
          Number.isFinite(longitude) &&
          latitude !== 0 &&
          longitude !== 0 &&
          latitude >= -90 &&
          latitude <= 90 &&
          longitude >= -180 &&
          longitude <= 180
        );
      }),
    [facilities]
  );

  // Membuat marker berdasarkan kategori fasilitas.
  const facilityMarkers = useMemo(
    () =>
      facilitiesWithCoordinates.map((facility) => {
        const markerType: FacilityMarkerType =
          facility.type === 'hospital'
            ? 'hospital'
            : facility.type === 'clinic'
              ? 'clinic'
              : 'pharmacy';

        return (
          <CustomMarker
            key={facility.id}
            coordinate={{
              latitude: Number(facility.coordinate.latitude),
              longitude: Number(facility.coordinate.longitude),
            }}
            title={facility.name}
            type={markerType}
          />
        );
      }),
    [facilitiesWithCoordinates]
  );

  const handleMapReady = useCallback(() => {
    console.log('Peta SehatSigap siap digunakan');
    console.log(
      'Jumlah fasilitas dengan koordinat:',
      facilitiesWithCoordinates.length
    );
  }, [facilitiesWithCoordinates.length]);

  return (
    <View style={styles.container}>
      <MapViewNative
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={false}
        showsMyLocationButton={false}
        showsCompass
        showsScale
        mapType="standard"
        onMapReady={handleMapReady}
        accessibilityLabel="Peta lokasi SehatSigap"
      >
        {/* Marker lokasi pengguna */}
        <CustomMarker
          coordinate={userLocation}
          title="Lokasi Pengguna"
          type="user"
        />

        {/* Marker fasilitas kesehatan dari Supabase */}
        {facilityMarkers}
      </MapViewNative>

      <View
        style={styles.mapLabel}
        accessible
        accessibilityRole="text"
        accessibilityLabel="Lokasi Darurat SehatSigap"
      >
        <Text style={styles.mapLabelText}>
          Lokasi Darurat SehatSigap
        </Text>

        <Text style={styles.mapCount}>
          {facilitiesWithCoordinates.length} fasilitas tersedia
        </Text>
      </View>
    </View>
  );
}

export default memo(MapView);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    borderRadius: 18,
  },

  map: {
    flex: 1,
  },

  mapLabel: {
    position: 'absolute',
    top: 14,
    left: 14,
    right: 14,
    backgroundColor: colors.white,
    padding: 12,
    borderRadius: 12,
    elevation: 4,
  },

  mapLabelText: {
    color: colors.dark,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },

  mapCount: {
    color: colors.dark,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
});