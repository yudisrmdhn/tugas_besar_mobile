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

// ==========================================
// MAP DATABASE TO FRONTEND MODEL
// ==========================================

const mapEmergencyRequest = (
  row: EmergencyRow
): EmergencyRequest => ({
  id: row.id,
  userId: row.user_id,

  location: {
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
  },

  status: row.status,
  createdAt: row.created_at,

  description: row.description ?? undefined,
  assignedAmbulanceId:
    row.assigned_ambulance_id ?? undefined,
  nearestHospitalId:
    row.nearest_hospital_id ?? undefined,
});

// ==========================================
// VALIDATE LOCATION
// ==========================================

const validateLocation = (location: Location): void => {
  if (
    !Number.isFinite(location.latitude) ||
    !Number.isFinite(location.longitude) ||
    location.latitude < -90 ||
    location.latitude > 90 ||
    location.longitude < -180 ||
    location.longitude > 180
  ) {
    throw new Error('Koordinat lokasi tidak valid.');
  }
};

// ==========================================
// GET AUTHENTICATED USER
// ==========================================

const getAuthenticatedUser = async () => {
  const { data, error } = await supabase.auth.getUser();

  if (error) {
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
  try {
    validateLocation(location);

    const user = await getAuthenticatedUser();

    const { data, error } = await supabase
      .from('emergency_requests')
      .insert({
        user_id: user.id,
        latitude: location.latitude,
        longitude: location.longitude,
        status: 'pending',
        description: description?.trim() || null,
      })
      .select('*')
      .single();

    if (error) {
      throw error;
    }

    if (!data) {
      throw new Error(
        'Permintaan darurat gagal disimpan.'
      );
    }

    return mapEmergencyRequest(data as EmergencyRow);
  } catch (error) {
    console.error(
      'Gagal membuat permintaan darurat:',
      error
    );

    throw error;
  }
}

// ==========================================
// GET USER EMERGENCY REQUESTS
// ==========================================

export async function getMyEmergencyRequests():
  Promise<EmergencyRequest[]> {
  try {
    const user = await getAuthenticatedUser();

    const { data, error } = await supabase
      .from('emergency_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', {
        ascending: false,
      });

    if (error) {
      throw error;
    }

    return (data ?? []).map((row) =>
      mapEmergencyRequest(row as EmergencyRow)
    );
  } catch (error) {
    console.error(
      'Gagal mengambil riwayat permintaan darurat:',
      error
    );

    throw error;
  }
}

// ==========================================
// GET LATEST EMERGENCY REQUEST
// ==========================================

export async function getLatestEmergencyRequest():
  Promise<EmergencyRequest | null> {
  try {
    const user = await getAuthenticatedUser();

    const { data, error } = await supabase
      .from('emergency_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', {
        ascending: false,
      })
      .limit(1)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return mapEmergencyRequest(data as EmergencyRow);
  } catch (error) {
    console.error(
      'Gagal mengambil permintaan darurat terbaru:',
      error
    );

    throw error;
  }
}