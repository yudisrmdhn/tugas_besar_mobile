import { useEffect, useState } from 'react';
import { realtimeData$ , subscribeEmergencyRequests } from '../services/realtimeService';

interface Identifiable {
  id: string;
}

export function useRealtimeData<T extends Identifiable>() {
  const [data, setData] = useState<T[]>([]);

  useEffect(() => {
    // Mulai koneksi Supabase Realtime.
    const stopRealtime = subscribeEmergencyRequests();

    // Dengarkan event melalui RxJS.
    const subscription = realtimeData$.subscribe((event) => {
      const incomingData = event.payload.data as T;

      setData((previousData) => {
        switch (event.event) {
          case 'INSERT':
            return [
              ...previousData,
              incomingData,
            ];

          case 'UPDATE':
            return previousData.map((item) =>
              item.id === event.payload.id
                ? incomingData
                : item
            );

          case 'DELETE':
            return previousData.filter(
              (item) => item.id !== event.payload.id
            );

          default:
            return previousData;
        }
      });
    });

    // Bersihkan subscription dan channel ketika hook dilepas.
    return () => {
      subscription.unsubscribe();
      stopRealtime();
    };
  }, []);

  return { data };
}
