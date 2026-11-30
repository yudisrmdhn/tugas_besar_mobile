
export type NetworkStatus = 'online' | 'offline';

export interface OfflineState {
  networkStatus: NetworkStatus;
  isSyncing: boolean;
  lastSyncedAt: string | null;
}

export interface CachedData<T> {
  data: T;
  savedAt: string;
}
