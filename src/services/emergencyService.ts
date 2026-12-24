
import { supabase } from './supabase';

import type {
  EmergencyRequest,
  EmergencyStatus,
  Location,
} from '../types';

// ==========================================
// DATABASE TYPE
// ==========================================

interface EmergencyRow {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  status: EmergencyStatus;
  description: string | null;
  assigned_ambulance_id: string | null;
  nearest_hospital_id: string | null;
  created_at: string;
}

// Kolom yang diperlukan oleh frontend
const EMERGENCY_COLUMNS =
  'id, user_id, latitude, longitude, status, description, assigned_ambulance_id, nearest_hospital_id, created_at';

// ==========================================
// MAP DATABASE TO FRONTEND MODEL
// ==========================================

const mapEmergencyRequest = (
  row: EmergencyRow
): EmergencyRequest => {
  const latitude = Number(row.latitude);
  const longitude = Number(row.longitude);

  return {
    id: row.id,
    userId: row.user_id,
    location: {
      latitude,
      longitude,
    },
    status: row.status,
    createdAt: row.created_at,
    description: row.description ?? undefined,
    assignedAmbulanceId:
      row.assigned_ambulance_id ?? undefined,
    nearestHospitalId:
      row.nearest_hospital_id ?? undefined,
  };
};

// ==========================================
// VALIDATE LOCATION
// ==========================================

const validateLocation = (
  location: Location
): void => {
  if (!location) {
    throw new Error(
      'Lokasi pengguna tidak ditemukan.'
    );
  }

  const { latitude, longitude } = location;

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new Error(
      'Koordinat lokasi tidak valid.'
    );
  }
};

// ==========================================
// NORMALIZE DESCRIPTION
// ==========================================

const normalizeDescription = (
  description?: string
): string | null => {
  if (
    description === undefined ||
    description === null
  ) {
    return null;
  }

  const normalizedDescription = description.trim();

  return normalizedDescription || null;
};

// ==========================================
// GET AUTHENTICATED USER
// ==========================================

const getAuthenticatedUser = async () => {
  const {
    data,
    error,
  } = await supabase.auth.getUser();

  if (error) {
    console.error(
      'Gagal memverifikasi pengguna:',
      error.message
    );

    throw error;
  }

  if (!data.user) {
    throw new Error(
      'Sesi pengguna tidak ditemukan. Silakan login kembali.'
    );
  }

  return data.user;
};

// ==========================================
// CREATE EMERGENCY REQUEST
// ==========================================

export async function createEmergencyRequest(
  location: Location,
  description?: string
): Promise<EmergencyRequest> {
  validateLocation(location);

  const user = await getAuthenticatedUser();

  const normalizedDescription =
    normalizeDescription(description);

  const {
    data,
    error,
  } = await supabase
    .from('emergency_requests')
    .insert({
      user_id: user.id,
      latitude: location.latitude,
      longitude: location.longitude,
      status: 'pending',
      description: normalizedDescription,
    })
    .select(EMERGENCY_COLUMNS)
    .single();

  if (error) {
    console.error(
      'Gagal membuat permintaan darurat:',
      error.message
    );

    throw error;
  }

  if (!data) {
    throw new Error(
      'Permintaan darurat gagal disimpan.'
    );
  }

  return mapEmergencyRequest(
    data as EmergencyRow
  );
}

// ==========================================
// GET ALL USER EMERGENCY REQUESTS
// ==========================================

export async function getMyEmergencyRequests():
  Promise<EmergencyRequest[]> {
  const user = await getAuthenticatedUser();

  const {
    data,
    error,
  } = await supabase
    .from('emergency_requests')
    .select(EMERGENCY_COLUMNS)
    .eq('user_id', user.id)
    .order('created_at', {
      ascending: false,
    });

  if (error) {
    console.error(
      'Gagal mengambil riwayat emergency:',
      error.message
    );

    throw error;
  }

  return (data ?? []).map((row) =>
    mapEmergencyRequest(row as EmergencyRow)
  );
}

// ==========================================
// GET LATEST EMERGENCY REQUEST
// ==========================================

export async function getLatestEmergencyRequest():
  Promise<EmergencyRequest | null> {
  const user = await getAuthenticatedUser();

  const {
    data,
    error,
  } = await supabase
    .from('emergency_requests')
    .select(EMERGENCY_COLUMNS)
    .eq('user_id', user.id)
    .order('created_at', {
      ascending: false,
    })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(
      'Gagal mengambil permintaan darurat terbaru:',
      error.message
    );

    throw error;
  }

  return data
    ? mapEmergencyRequest(data as EmergencyRow)
    : null;
}

// ==========================================
// SUBSCRIBE TO REQUEST CHANGES
// ==========================================

export function subscribeToMyEmergencyRequests(
  userId: string,
  onChange: () => void
) {
  if (!userId.trim()) {
    throw new Error(
      'User ID diperlukan untuk berlangganan Realtime.'
    );
  }

  const channel = supabase
    .channel(`emergency-requests-${userId}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'emergency_requests',
        filter: `user_id=eq.${userId}`,
      },
      () => {
        onChange();
      }
    );

  return channel.subscribe((status, error) => {
    switch (status) {
      case 'SUBSCRIBED':
        console.log(
          'Realtime emergency berhasil terhubung.'
        );
        break;

      case 'CHANNEL_ERROR':
        console.error(
          'Realtime emergency mengalami error:',
          error?.message ??
            'Kesalahan channel tidak diketahui.'
        );
        break;

      case 'TIMED_OUT':
        console.warn(
          'Koneksi Realtime emergency mengalami timeout.'
        );
        break;

      case 'CLOSED':
        console.warn(
          'Channel Realtime emergency telah ditutup.'
        );
        break;
    }
  });
}
