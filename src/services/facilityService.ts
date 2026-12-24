
import { supabase } from './supabase';

import type {
  MedicalFacility,
  FacilityType,
} from '../types';

// ==========================================
// DATABASE TYPE
// ==========================================

interface FacilityRow {
  id: string;
  name: string;
  type: FacilityType;
  address: string | null;
  phone: string | null;
  latitude: number | string;
  longitude: number | string;
}

// ==========================================
// DATABASE QUERY CONFIGURATION
// ==========================================

const FACILITY_COLUMNS =
  'id, name, type, address, phone, latitude, longitude';

// ==========================================
// VALIDATE COORDINATES
// ==========================================

const isValidCoordinate = (
  latitude: number,
  longitude: number
): boolean => {
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
};

// ==========================================
// MAP DATABASE TO FRONTEND MODEL
// ==========================================

const mapMedicalFacility = (
  item: FacilityRow
): MedicalFacility | null => {
  if (
    !item.id?.trim() ||
    !item.name?.trim() ||
    item.latitude === null ||
    item.longitude === null ||
    String(item.latitude).trim() === '' ||
    String(item.longitude).trim() === ''
  ) {
    return null;
  }

  const latitude = Number(item.latitude);
  const longitude = Number(item.longitude);

  if (!isValidCoordinate(latitude, longitude)) {
    return null;
  }

  return {
    id: item.id,
    name: item.name.trim(),
    type: item.type,
    address: item.address?.trim() || undefined,
    phone: item.phone?.trim() || undefined,
    coordinate: {
      latitude,
      longitude,
    },
  };
};

// ==========================================
// GET MEDICAL FACILITIES
// ==========================================

export const getMedicalFacilities =
  async (): Promise<MedicalFacility[]> => {
    try {
      const { data, error } = await supabase
        .from('medical_facilities')
        .select(FACILITY_COLUMNS)
        .order('name', {
          ascending: true,
        });

      if (error) {
        throw error;
      }

      if (!data || data.length === 0) {
        return [];
      }

      return (data as FacilityRow[])
        .map(mapMedicalFacility)
        .filter(
          (item): item is MedicalFacility => item !== null
        );
    } catch (error) {
      console.error(
        'Gagal mengambil fasilitas medis:',
        error instanceof Error ? error.message : error
      );

      throw error;
    }
  };
