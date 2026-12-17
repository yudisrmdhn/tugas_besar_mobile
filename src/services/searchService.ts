import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export function searchService<T>(
  items: T[],
  query: string,
  getSearchText: (item: T) => string
): Observable<T[]> {
  const keyword = query.trim().toLowerCase();

  return of(items).pipe(
    map((data) => {
      if (!keyword) {
        return data;
      }

      return data.filter((item) => {
        const searchText = getSearchText(item);
        return searchText.toLowerCase().includes(keyword);
      });
    }),
    catchError((error) => {
      console.error('Search error:', error);
      return of([]);
    })
  );
}
