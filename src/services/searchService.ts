import { Observable, of } from "rxjs";
import { map, catchError } from "rxjs/operators";

export function searchService<T>(
  items: T[],
  query: string,
  getSearchText: (item: T) => string
): Observable<T[]> {
  return of(items).pipe(
    map((data) => {
      const keyword = query.trim().toLowerCase();

      if (!keyword) {
        return data;
      }

      return data.filter((item) =>
        getSearchText(item).toLowerCase().includes(keyword)
      );
    }),
    catchError((error) => {
      console.error("Search error:", error);
      return of([]);
    })
  );
}