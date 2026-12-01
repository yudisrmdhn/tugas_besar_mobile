export interface RealtimeData<T = unknown> {
  id: string;
  type: string;
  data: T;
  timestamp: number;
}

export interface RealtimeEvent<T = unknown> {
  event: "INSERT" | "UPDATE" | "DELETE";
  payload: RealtimeData<T>;
}

export interface SearchState<T> {
  results: T[];
  loading: boolean;
  error: string | null;
}