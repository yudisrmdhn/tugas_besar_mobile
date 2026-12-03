import { Subject } from "rxjs";
import { RealtimeEvent } from "../types/realtime.types";

const realtimeSubject = new Subject<RealtimeEvent<any>>();

export const realtimeData$ = realtimeSubject.asObservable();

export function publishRealtimeEvent<T>(
  event: RealtimeEvent<T>
): void {
  realtimeSubject.next(event);
}