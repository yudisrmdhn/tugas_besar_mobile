import { useEffect, useRef, useState } from "react";
import { Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  switchMap,
} from "rxjs/operators";

import { searchService } from "../services/searchService";

export function useSearch<T>(
  items: T[],
  getSearchText: (item: T) => string
) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<T[]>(items);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchSubject = useRef(new Subject<string>());

  useEffect(() => {
    const subscription = searchSubject.current
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((keyword) => {
          setLoading(true);
          setError(null);

          return searchService(items, keyword, getSearchText);
        })
      )
      .subscribe({
        next: (data) => {
          setResults(data);
          setLoading(false);
        },
        error: (err) => {
          setError(err.message || "Pencarian gagal");
          setLoading(false);
        },
      });

    return () => subscription.unsubscribe();
  }, [items, getSearchText]);

  const handleSearch = (value: string) => {
    setQuery(value);
    searchSubject.current.next(value);
  };

  return {
    query,
    setQuery: handleSearch,
    results,
    loading,
    error,
  };
}