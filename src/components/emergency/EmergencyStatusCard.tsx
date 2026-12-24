
import React from 'react';
import {
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { EmergencyStatus } from '../../types';

interface EmergencyStatusCardProps {
  status: EmergencyStatus;
}

const STATUS_CONFIG: Record<
  EmergencyStatus,
  { label: string; description: string; color: string; background: string }
> = {
  idle: {
    label: 'Belum Ada Permintaan',
    description: 'Belum ada keadaan darurat aktif.',
    color: '#64748B',
    background: '#F1F5F9',
  },
  pending: {
    label: 'Menunggu Respons',
    description: 'Permintaan darurat sedang menunggu respons.',
    color: '#D97706',
    background: '#FEF3C7',
  },
  searching: {
    label: 'Mencari Bantuan',
    description: 'Sistem sedang mencari bantuan terdekat.',
    color: '#2563EB',
    background: '#DBEAFE',
  },
  accepted: {
    label: 'Permintaan Diterima',
    description: 'Permintaan darurat telah diterima.',
    color: '#16A34A',
    background: '#DCFCE7',
  },
  en_route: {
    label: 'Dalam Perjalanan',
    description: 'Petugas sedang menuju lokasi Anda.',
    color: '#2563EB',
    background: '#DBEAFE',
  },
  arrived: {
    label: 'Petugas Tiba',
    description: 'Petugas telah tiba di lokasi.',
    color: '#16A34A',
    background: '#DCFCE7',
  },
  completed: {
    label: 'Selesai',
    description: 'Permintaan darurat telah diselesaikan.',
    color: '#16A34A',
    background: '#DCFCE7',
  },
  cancelled: {
    label: 'Dibatalkan',
    description: 'Permintaan darurat telah dibatalkan.',
    color: '#DC2626',
    background: '#FEE2E2',
  },
};

const EmergencyStatusCard = ({
  status,
}: EmergencyStatusCardProps) => {
  const config = STATUS_CONFIG[status];

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: config.background },
      ]}
    >
      <View
        style={[
          styles.indicator,
          { backgroundColor: config.color },
        ]}
      />

      <View style={styles.content}>
        <Text style={[styles.title, { color: config.color }]}>
          {config.label}
        </Text>

        <Text style={styles.description}>
          {config.description}
        </Text>
      </View>
    </View>
  );
};

export default React.memo(EmergencyStatusCard);

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 14,
    gap: 12,
  },
  indicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
  },
  description: {
    fontSize: 12,
    color: '#475569',
    marginTop: 4,
  },
});
