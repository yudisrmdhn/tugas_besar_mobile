import { useEffect, useState } from "react";
import { realtimeData$ } from "../services/realtimeService";
import { RealtimeEvent } from "../types/realtime.types";

export function useRealtimeData<T>() {
  const [data, setData] = useState<T[]>([]);

  useEffect(() => {
    const subscription = realtimeData$.subscribe(
      (event: RealtimeEvent<T>) => {
        setData((previousData) => {
          switch (event.event) {
            case "INSERT":
              return [
                ...previousData,
                event.payload.data,
              ];

            case "UPDATE":
              return previousData.map((item: any) =>
                item.id === event.payload.id
                  ? event.payload.data
                  : item
              );

            case "DELETE":
              return previousData.filter(
                (item: any) => item.id !== event.payload.id
              );

            default:
              return previousData;
          }
        });
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  return { data };
}