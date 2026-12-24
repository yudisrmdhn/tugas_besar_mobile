
import React from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { EmergencyRequest } from '../../types';
import EmergencyStatusCard from './EmergencyStatusCard';

interface EmergencyRequestCardProps {
  request: EmergencyRequest;
  onPress?: (request: EmergencyRequest) => void;
}

const EmergencyRequestCard = ({
  request,
  onPress,
}: EmergencyRequestCardProps) => {
  const formattedDate = new Date(
    request.createdAt
  ).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <Pressable
      onPress={() => onPress?.(request)}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.container,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>
          Permintaan Darurat
        </Text>

        <Text style={styles.date}>
          {formattedDate}
        </Text>
      </View>

      <EmergencyStatusCard status={request.status} />

      {request.description ? (
        <View style={styles.section}>
          <Text style={styles.label}>Keterangan</Text>
          <Text style={styles.value}>
            {request.description}
          </Text>
        </View>
      ) : null}

      <View style={styles.section}>
        <Text style={styles.label}>Koordinat Lokasi</Text>
        <Text style={styles.value}>
          {request.location.latitude.toFixed(6)},{' '}
          {request.location.longitude.toFixed(6)}
        </Text>
      </View>

      {request.assignedAmbulanceId ? (
        <View style={styles.section}>
          <Text style={styles.label}>ID Ambulans</Text>
          <Text style={styles.value}>
            {request.assignedAmbulanceId}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
};

export default React.memo(EmergencyRequestCard);

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    padding: 15,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 12,
    gap: 12,
  },
  pressed: {
    opacity: 0.8,
  },
  header: {
    gap: 4,
  },
  title: {
    fontSize: 15,
    fontWeight: '800',
    color: '#1E293B',
  },
  date: {
    fontSize: 11,
    color: '#64748B',
  },
  section: {
    gap: 4,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
  },
  value: {
    fontSize: 12,
    color: '#334155',
  },
});
