import { supabase } from './supabase';
import type { MedicalFacility, FacilityType } from '../types';

interface FacilityRow {
  id: string;
  name: string;
  type: FacilityType;
  address: string | null;
  phone: string | null;
  latitude: number | string;
  longitude: number | string;
}

export const getMedicalFacilities = async (): Promise<MedicalFacility[]> => {
  const { data, error } = await supabase
    .from('medical_facilities')
    .select(
      'id, name, type, address, phone, latitude, longitude'
    )
    .order('name', { ascending: true });

  if (error) {
    console.error('Gagal mengambil fasilitas:', error.message);
    throw error;
  }

  if (!data) {
    return [];
  }

  return (data as FacilityRow[])
    .map((item): MedicalFacility => ({
      id: item.id,
      name: item.name,
      type: item.type,
      address: item.address ?? undefined,
      phone: item.phone ?? undefined,
      coordinate: {
        latitude: Number(item.latitude),
        longitude: Number(item.longitude),
      },
    }))
    .filter((item) => {
      const { latitude, longitude } = item.coordinate;

      return (
        Number.isFinite(latitude) &&
        Number.isFinite(longitude) &&
        latitude >= -90 &&
        latitude <= 90 &&
        longitude >= -180 &&
        longitude <= 180
      );
    });
};