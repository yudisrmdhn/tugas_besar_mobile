import { Subject } from 'rxjs';
import { supabase } from './supabase';
import type { RealtimeEvent } from '../types/realtime.types';

type EmergencyRow = Record<string, unknown>;

const realtimeSubject = new Subject<RealtimeEvent<EmergencyRow>>();

export const realtimeData$ = realtimeSubject.asObservable();

export function publishRealtimeEvent<T>(
  event: RealtimeEvent<T>
): void {
  realtimeSubject.next(event as RealtimeEvent<EmergencyRow>);
}

export function subscribeEmergencyRequests() {
  const channel = supabase
    .channel('emergency-requests-realtime')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'emergency_requests',
      },
      (payload) => {
        const eventType = payload.eventType;

        if (
          eventType !== 'INSERT' &&
          eventType !== 'UPDATE' &&
          eventType !== 'DELETE'
        ) {
          return;
        }

        const row = (
          eventType === 'DELETE'
            ? payload.old
            : payload.new
        ) as EmergencyRow;

        const id = String(row.id ?? '');

        if (!id) return;

        publishRealtimeEvent({
          event: eventType,
          payload: {
            id,
            type: 'emergency_request',
            data: row,
            timestamp: Date.now(),
          },
        });
      }
    )
    .subscribe((status) => {
      console.log('Supabase Realtime:', status);
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}
